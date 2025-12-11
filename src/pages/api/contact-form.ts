// src/pages/api/contact-form.ts
import type { APIRoute } from 'astro';
import { SES, SendRawEmailCommand } from '@aws-sdk/client-ses';
import { createTransport } from 'nodemailer';
import { nanoid } from 'nanoid';
import path from 'node:path';

// Core (required)
const SES_REGION = import.meta.env.SES_REGION; // e.g. "ap-southeast-2"
// Optional: switch to SMTP if you need it (e.g., for CN)
const SMTP_HOST = import.meta.env.SMTP_HOST || '';
const SMTP_PORT = Number(import.meta.env.SMTP_PORT || 465);
const SMTP_USER = import.meta.env.SMTP_USER || '';
const SMTP_PASS = import.meta.env.SMTP_PASS || '';

// Mailchimp (optional)
const MAILCHIMP_API_KEY = import.meta.env.MAILCHIMP_API_KEY || '';
const MAILCHIMP_SERVER_PREFIX = import.meta.env.MAILCHIMP_SERVER_PREFIX || ''; // e.g. "us14"
const MAILCHIMP_ENABLED = !!(MAILCHIMP_API_KEY && MAILCHIMP_SERVER_PREFIX);

// reCAPTCHA (optional server verification, v2/v3)
const RECAPTCHA_SECRET = import.meta.env.RECAPTCHA_SECRET || '';
const RECAPTCHA_ENABLED = !!RECAPTCHA_SECRET;

// ───────────────────────────────────────────────────────────────────────────────
// Types
// ───────────────────────────────────────────────────────────────────────────────
type IncomingBody = {
  data: {
    // Form fields (static)
    firstName?: string;
    lastName?: string;
    emailAddress?: string;
    phoneNumber?: string;
    preferredReply?: 'email' | 'phone' | 'sms' | '';
    topic?: string;
    message?: string;
    termsAccepted?: boolean;

    // Files from client: [{ name, mimetype, encoding, data(base64) }, ...]
    files?: Array<{ name: string; mimetype: string; encoding?: string; data: string }>;

    // reCAPTCHA
    recaptchaToken?: string;
  };

  // These come from x-data config (so we don’t hit CMS here)
  meta: {
    addressee_email: string;
    from_addressee: string;
    mailchimp_list_id?: string;
    success_message?: string;
    failure_message?: string;
  };
};

const validMimeTypes = [
  'image/png',
  'image/jpeg',
  'video/mp4',
  'video/quicktime', // .mov
  'application/pdf',
  'application/msword',
  'application/doc',
  'application/ms-doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
];

const sanitize = (str: string) =>
  // extremely strict: strip all tags/attrs
  str.replace(/<[^>]*>/g, '');

const xmlEscape = (str: string) =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const replaceTags = (data: Record<string, any>, strContent: string, unsanitizedKeys: string[] = []) => {
  if (!strContent) return '';
  const dataKeys = Object.keys(data || {});
  let templateStr = `${strContent}`;

  for (const key of dataKeys) {
    const re = new RegExp(`\\[${key}\\]`, 'gi');
    if (re.test(templateStr)) {
      const rawVal = data[key] ?? '';
      const shouldSanitize = !unsanitizedKeys.includes(key);
      const safeVal = typeof rawVal === 'string' ? (shouldSanitize ? sanitize(rawVal) : rawVal) : String(rawVal ?? '');
      templateStr = templateStr.replace(re, safeVal);
    }
  }

  templateStr = templateStr.replace(/\[\w+_?\w+\]/g, '');
  return templateStr;
};

const parseFiles = (b64Files: IncomingBody['data']['files'] = []) =>
  (b64Files || []).map((file) => ({
    buffer: Buffer.from(file.data, 'base64'),
    ...file,
  }));

const getAttachments = (parsedFiles: ReturnType<typeof parseFiles>) => {
  if (!parsedFiles?.length) return [];
  const filtered = parsedFiles.filter(({ mimetype }) => validMimeTypes.includes(mimetype));
  return filtered.map((file) => ({
    filename: `user-uploaded-file-${nanoid()}${path.extname(file.name)}`,
    content: file.buffer,
    contentType: file.mimetype,
    encoding: file.encoding,
  }));
};

const filterDataForXml = (data: Record<string, any>) => {
  const out: Record<string, string> = {};
  for (const k of Object.keys(data || {})) {
    const v = data[k];
    if (v === undefined || v === null || v === '') continue;
    out[k] = typeof v === 'boolean' ? String(v) : xmlEscape(String(v));
  }
  return out;
};

const objectToXML = (obj: any): string => {
  // very tiny XML builder for our known shape
  const attrs = obj?.contact_form?.['@'] || {};
  const body = obj?.contact_form?.['#'] || {};
  const attrStr = Object.keys(attrs)
    .map((k) => `${k}="${xmlEscape(String(attrs[k]))}"`)
    .join(' ');

  let inner = '';
  for (const k of Object.keys(body)) {
    inner += `\n  <${k}>${body[k]}</${k}>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<contact_form ${attrStr}>${inner}\n</contact_form>`;
};

const getXmlAttachment = (
  data: Record<string, any>,
  subject: string,
  attachedFiles: Array<{ filename: string; contentType: string }>
) => {
  try {
    const filteredData = filterDataForXml(data);
    let filesXml = '';
    for (const f of attachedFiles)
      filesXml += `\n    <file type="${xmlEscape(f.contentType)}">${xmlEscape(f.filename)}</file>`;
    const xmlContent = {
      contact_form: {
        '@': { subject },
        '#': { ...filteredData, ...(filesXml ? { files: `\n  ${filesXml}\n  ` } : {}) },
      },
    };
    return {
      filename: 'contact_form.xml',
      content: Buffer.from(objectToXML(xmlContent), 'utf-8'),
      contentType: 'application/xml',
    };
  } catch (e) {
    console.error('Error building XML attachment', e);
    return null;
  }
};

// Simple server-side reCAPTCHA verify (optional)

const verifyRecaptcha = async (token: string | undefined) => {
  if (!RECAPTCHA_ENABLED) return { ok: true };
  if (!token) return { ok: false, reason: 'missing-token' };

  try {
    const params = new URLSearchParams();
    params.set('secret', RECAPTCHA_SECRET);
    params.set('response', token);
    const resp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      body: params,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    const json = (await resp.json()) as { success: boolean; score?: number };
    if (!json.success) return { ok: false, reason: 'verify-failed' };
    return { ok: true };
  } catch (e) {
    console.error('reCAPTCHA verify error', e);
    return { ok: false, reason: 'network' };
  }
};

// Mailchimp subscription (optional)
const subscribeMailchimp = async (listId: string, data: Record<string, any>) => {
  if (!MAILCHIMP_ENABLED || !listId) return { ok: true };

  const { emailAddress, firstName, lastName, zipCode } = data;

  try {
    const res = await fetch(`https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${listId}/members`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`anystring:${MAILCHIMP_API_KEY}`).toString('base64')}`,
      },
      body: JSON.stringify({
        email_address: emailAddress,
        status: 'subscribed',
        merge_fields: { FNAME: firstName || '', LNAME: lastName || '', ZIPCODE: zipCode || '' },
      }),
    });
    if (res.status === 200) return { ok: true };
    // Silently treat “member exists” as OK (avoid data leaks)
    const j = await res.json();
    if (j?.title === 'Member Exists') return { ok: true };
    console.error('Mailchimp error', res.status, j);
    return { ok: false };
  } catch (e) {
    console.error('Mailchimp network error', e);
    return { ok: false };
  }
};

// Email transport (SES by default, SMTP fallback)
const buildTransporter = () => {
  if (SMTP_HOST) {
    return createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: true,
      auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
  }
  const ses = new SES({ apiVersion: '2010-12-01', region: SES_REGION });
  return createTransport({
    SES: { ses, aws: { SendRawEmailCommand } },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as IncomingBody;
    const { data, meta } = body || {};
    const { addressee_email: toAddress, from_addressee: fromAddress, mailchimp_list_id: listId } = meta || {};

    if (!toAddress || !fromAddress) {
      return new Response(JSON.stringify({ success: false, message: 'Email config missing' }), { status: 400 });
    }

    // Optional server-side captcha verify
    const recaptcha = await verifyRecaptcha(data?.recaptchaToken);
    if (!recaptcha.ok) {
      return new Response(JSON.stringify({ success: false, message: 'Captcha verification failed' }), { status: 400 });
    }

    // Build subject & body with tag replacement
    const subjectTpl = 'a2 Milk Nutrition AU: [firstName], [lastName] —- [topic]';
    const bodyTpl = [
      'First name: [firstName]',
      'Last name: [lastName]',
      'Email: [emailAddress]',
      'Phone: [phoneNumber]',
      'Preferred reply: [preferredReply]',
      'Topic: [topic]',
      '',
      'Message:',
      '[message]',
    ].join('\n');

    const subject = replaceTags(data || {}, subjectTpl, /*allow unsanitized*/ ['subject']);
    const text = replaceTags(data || {}, bodyTpl);

    // Files
    const parsed = parseFiles(data?.files || []);
    const fileAttachments = getAttachments(parsed);
    const xmlAttachment = getXmlAttachment(
      data || {},
      subject,
      fileAttachments.map((f: any) => ({ filename: f.filename, contentType: f.contentType }))
    );
    const attachments = xmlAttachment ? [...fileAttachments, xmlAttachment] : fileAttachments;

    // Send
    const transporter = buildTransporter();
    await transporter.sendMail({
      from: fromAddress,
      to: toAddress,
      cc: '',
      subject,
      text, // keep plain text; if you need HTML, build a safe version
      attachments,
    });

    // Mailchimp (optional)
    if (listId) await subscribeMailchimp(listId, data || {});

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (e) {
    console.error('Contact form error', e);
    return new Response(JSON.stringify({ success: false, message: 'Server error' }), { status: 500 });
  }
};
