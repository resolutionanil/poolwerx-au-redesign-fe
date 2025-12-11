export const prerender = false;

import { signatureHelper } from '@kontent-ai/webhook-helper';
import type { APIRoute } from 'astro';
import { handler } from '~/utils/algolia';

const isValidSignature = (body: any, secret: string, signature: string) => {
  return signatureHelper.isValidSignatureFromString(
    body, // Use raw body data from the request, i.e., by using body-parser
    secret,
    signature
  );
};

const secret = import.meta.env.WEBHOOK_SECRET || '';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.text();
    const headers = request.headers;
    const signature = headers.get('x-kontent-ai-signature') || '';
    console.log('Body', body, 'Signature', signature, 'Secret', secret, 'headers', headers);
    const isValid = isValidSignature(body, secret, signature);
    console.log('Is valid', isValid);
    if (isValid) {
      const pushToAlogilaStatus = await handler();
      return new Response(JSON.stringify({ success: pushToAlogilaStatus }), { status: 200 });
    }
    return new Response(JSON.stringify({ success: false, message: 'Signature Not Valid' }), { status: 500 });
  } catch (error: any) {
    console.error('Algolia webhook error', error);
    return new Response(JSON.stringify({ success: false, message: 'Server error' }), { status: 500 });
  }
};
