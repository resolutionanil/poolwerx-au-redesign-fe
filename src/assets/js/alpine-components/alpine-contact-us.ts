// src/assets/js/alpine-components/alpine-contact-us.ts
import type { AlpineComponent } from 'alpinejs';

export type contactData = {
  addressee_email: string;
  from_addressee: string;
  mailchimp_list_id?: string;
  success_message?: string;
  failure_message?: string;

  // NEW:
  recaptcha_site_key?: string;
  recaptcha_version?: 'v2' | 'v3'; // default v2 if omitted
};

const defaultConfigData: contactData = {
  addressee_email: '',
  from_addressee: '',
  mailchimp_list_id: '',
  success_message: 'The form submission was successful',
  failure_message: 'There was a problem processing this request',
  recaptcha_site_key: '',
  recaptcha_version: 'v2',
};

type Config = { data: contactData };

type FileLike = { name: string; mimetype: string; encoding?: string; data: string };

type ContactUs = AlpineComponent<{
  configData: contactData;

  // form state (yours)
  firstName: string;
  lastName: string;
  emailAddress: string;
  phoneNumber: string;
  preferredReply: '' | 'email' | 'phone' | 'sms';
  topic: string;
  message: string;
  termsAccepted: boolean;

  // files
  files: File[];
  filesPayload: FileLike[];

  // reCAPTCHA
  recaptchaToken: string | null;
  recaptchaWidgetId: number | null; // v2 only

  // ui
  submitting: boolean;
  submitSuccess: boolean | null;
  submitMessage: string;

  // validation state
  errors: Record<string, string>;
  touched: Record<string, boolean>;

  // lifecycle
  init: () => void;

  // files
  onFilePick: (ev: Event) => Promise<void>;
  toBase64: (f: File) => Promise<string>;

  // validation + submit
  validate: () => string[];
  validateField: (field: string) => string;
  markTouched: (field: string) => void;
  hasError: (field: string) => boolean;
  getErrorMessage: (field: string) => string;
  onFieldInput: (field: string, value: string) => void;
  onPhoneInput: (event: Event) => void;
  onNameInput: (event: Event) => void;
  submit: () => Promise<void>;

  // reCAPTCHA helpers (internal)
  loadRecaptchaScript: (url: string) => Promise<void>;
  waitFor: (test: () => boolean, timeoutMs?: number, stepMs?: number) => Promise<void>;
  renderRecaptchaV2: () => Promise<void>;
  executeRecaptchaV3: (action?: string) => Promise<string>;
  resetRecaptchaV2: () => void;
}>;

export function contactUsForm(config: Config) {
  return <ContactUs>{
    configData: { ...defaultConfigData, ...(config?.data || {}) },

    // form defaults
    firstName: '',
    lastName: '',
    emailAddress: '',
    phoneNumber: '',
    preferredReply: '',
    topic: '',
    message: '',
    termsAccepted: false,

    files: [],
    filesPayload: [],

    recaptchaToken: null,
    recaptchaWidgetId: null,

    submitting: false,
    submitSuccess: null,
    submitMessage: '',

    // validation state
    errors: {},
    touched: {},

    async init() {
      // Only set up reCAPTCHA if key provided
      const siteKey = this.configData.recaptcha_site_key;
      if (!siteKey) return;

      // Load Google script from here (no custom events)
      if (this.configData.recaptcha_version === 'v3') {
        // v3: script tied to site key
        await this.loadRecaptchaScript(`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`);
        // get an initial token (optional); we’ll also refresh right before submit
        try {
          this.recaptchaToken = await this.executeRecaptchaV3('contact_form_init');
        } catch {
          /* ignore */
        }
      } else {
        // v2: explicit render
        await this.loadRecaptchaScript('https://www.google.com/recaptcha/api.js?render=explicit');
        await this.renderRecaptchaV2();
      }
    },

    // ——— util: load script once
    loadRecaptchaScript(url: string) {
      return new Promise<void>((resolve, reject) => {
        // already loaded?
        if ([...document.scripts].some((s) => s.src === url)) return resolve();

        const s = document.createElement('script');
        s.src = url;
        s.async = true;
        s.defer = true;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Failed to load reCAPTCHA'));
        document.head.appendChild(s);
      });
    },

    // ——— util: waitFor condition with timeout
    async waitFor(test: () => boolean, timeoutMs = 5000, stepMs = 50) {
      const start = Date.now();
      while (!test()) {
        if (Date.now() - start > timeoutMs) throw new Error('waitFor timeout');
        await new Promise((r) => setTimeout(r, stepMs));
      }
    },

    // ——— v2: render into <div x-ref="recaptchaEl">
    async renderRecaptchaV2() {
      await this.waitFor(() => !!(window as any).grecaptcha?.render);
      await this.waitFor(() => !!this.$refs?.recaptchaEl);

      // @ts-expect-error accessing windows
      const g = window.grecaptcha as any;
      this.recaptchaWidgetId = g.render(this.$refs.recaptchaEl, {
        sitekey: this.configData.recaptcha_site_key,
        callback: (token: string) => {
          this.recaptchaToken = token;
          this.errors['recaptcha'] = '';
        },
        'expired-callback': () => {
          this.recaptchaToken = null;
          if (this.touched['recaptcha']) {
            this.errors['recaptcha'] = this.validateField('recaptcha');
          }
        },
        'error-callback': () => {
          this.recaptchaToken = null;
          if (this.touched['recaptcha']) {
            this.errors['recaptcha'] = this.validateField('recaptcha');
          }
        },
      });
    },

    resetRecaptchaV2() {
      // @ts-expect-ignore
      const g = (window as any).grecaptcha;
      if (g && typeof g.reset === 'function' && this.recaptchaWidgetId !== null) {
        g.reset(this.recaptchaWidgetId);
      }
      this.recaptchaToken = null;
    },

    // ——— v3: execute to get a fresh token
    async executeRecaptchaV3(action = 'contact_form') {
      await this.waitFor(() => !!(window as any).grecaptcha?.ready);
      // @ts-expect-ignore
      const g = (window as any).grecaptcha;
      return new Promise<string>((resolve, reject) => {
        g.ready(() => {
          g.execute(this.configData.recaptcha_site_key, { action })
            .then((token: string) => resolve(token))
            .catch(reject);
        });
      });
    },

    // ——— files
    async onFilePick(ev: Event) {
      const input = ev.target as HTMLInputElement;
      const selected = Array.from(input.files || []);
      this.files = selected;
      this.filesPayload = await Promise.all(
        selected.map(async (file) => {
          const data = await this.toBase64(file);
          return { name: file.name, mimetype: file.type, encoding: 'base64', data } as FileLike;
        })
      );
      this.touched['files'] = true;
      this.errors['files'] = this.validateField('files');
    },

    toBase64(file: File) {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const s = (reader.result as string) || '';
          resolve(s.includes('base64,') ? s.split('base64,')[1] : s);
        };
        reader.onerror = () => reject(new Error('file-read-failed'));
        reader.readAsDataURL(file);
      });
    },

    // ——— enhanced validation
    validateField(field: string): string {
      switch (field) {
        case 'firstName': {
          if (!this.firstName?.trim()) return 'First Name - This field is required.';
          break;
        }

        case 'lastName': {
          if (!this.lastName?.trim()) return 'Last Name - This field is required.';
          break;
        }

        case 'emailAddress': {
          if (!this.emailAddress?.trim()) return 'Email Address - This field is required.';
          const emailRegex =
            /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
          if (!emailRegex.test(this.emailAddress.trim())) return 'Email Address - The email provided is invalid.';
          break;
        }

        case 'phoneNumber': {
          if (!this.phoneNumber?.trim()) return 'Phone Number - This field is required.';
          if (this.phoneNumber?.trim()) {
            const cleanPhone = this.phoneNumber.replace(/[\s\-().]/g, '');
            if (cleanPhone.length < 9 || cleanPhone.length > 10) {
              return 'Phone Number - The phone number is invalid.';
            }
            if (!/^\d{9,10}$/.test(cleanPhone)) {
              return 'Phone Number - The phone number is invalid.';
            }
          }
          break;
        }

        case 'topic': {
          if (!this.topic?.trim()) return 'Select a Topic - This field is required.';
          break;
        }

        case 'termsAccepted': {
          if (!this.termsAccepted) return 'You must agree before submitting.';
          break;
        }

        case 'recaptcha': {
          if (!this.recaptchaToken) return 'Please complete the reCAPTCHA.';
          break;
        }

        case 'files': {
          if (this.files.length > 5) return 'Maximum 5 files allowed.';
          const maxFileSize = 10 * 1024 * 1024; // 10MB
          const allowedTypes = [
            'image/png',
            'image/jpeg',
            'video/mp4',
            'video/quicktime',
            'application/pdf',
            'application/msword',
            'application/doc',
            'application/ms-doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          ];

          for (const file of this.files) {
            if (file.size > maxFileSize) return `File "${file.name}" is too large. Maximum size is 10MB.`;
            if (!allowedTypes.includes(file.type)) return `File "${file.name}" type is not allowed.`;
          }
          break;
        }
      }
      return '';
    },

    markTouched(field: string) {
      this.touched[field] = true;
      this.errors[field] = this.validateField(field);
    },

    hasError(field: string): boolean {
      return this.touched[field] && !!this.errors[field];
    },

    getErrorMessage(field: string): string {
      return this.touched[field] ? this.errors[field] || '' : '';
    },

    // Input handlers for real-time validation and restrictions
    onFieldInput(field: string, value: string) {
      // Update the field value
      (this as any)[field] = value;

      // Mark field as touched and validate
      this.touched[field] = true;
      this.errors[field] = this.validateField(field);
    },

    onPhoneInput(event: Event) {
      const input = event.target as HTMLInputElement;
      let value = input.value;

      // Remove any non-digit characters (only allow digits)
      value = value.replace(/[^\d]/g, '');

      // Limit to maximum 10 digits
      if (value.length > 10) {
        value = value.substring(0, 10);
      }

      // Update the input value and model
      input.value = value;
      this.phoneNumber = value;

      // Mark as touched and validate
      this.touched['phoneNumber'] = true;
      this.errors['phoneNumber'] = this.validateField('phoneNumber');
    },

    onNameInput(event: Event) {
      const input = event.target as HTMLInputElement;
      let value = input.value;

      // Allow only letters, spaces, hyphens, and apostrophes
      value = value.replace(/[^a-zA-Z\s'-]/g, '');

      // Update the input value
      input.value = value;

      // Determine which field this is for
      const fieldName = input.name;
      if (fieldName === 'firstName') {
        this.firstName = value;
        this.touched['firstName'] = true;
        this.errors['firstName'] = this.validateField('firstName');
      } else if (fieldName === 'lastName') {
        this.lastName = value;
        this.touched['lastName'] = true;
        this.errors['lastName'] = this.validateField('lastName');
      }
    },

    validate() {
      const fields = [
        'firstName',
        'lastName',
        'emailAddress',
        'phoneNumber',
        'preferredReply',
        'topic',
        'message',
        'termsAccepted',
        'files',
        'recaptcha',
      ];
      const errors: string[] = [];

      // Mark all fields as touched and validate
      fields.forEach((field) => {
        this.touched[field] = true;
        const error = this.validateField(field);
        this.errors[field] = error;
        if (error) errors.push(error);
      });

      return errors;
    },

    // ——— submit
    async submit() {
      this.submitSuccess = null;
      this.submitMessage = '';

      this.touched['recaptcha'] = true;

      if (this.configData.recaptcha_site_key && this.configData.recaptcha_version === 'v3') {
        try {
          this.recaptchaToken = await this.executeRecaptchaV3('contact_form_submit');
        } catch {
          this.submitSuccess = false;
          this.submitMessage = 'reCAPTCHA could not be verified. Please try again.';
          return;
        }
      }

      const errors = this.validate();
      if (errors.length) {
        this.submitSuccess = false;
        this.submitMessage = errors[0];
        return;
      }

      this.submitting = true;
      try {
        const res = await fetch('/api/contact-form', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            data: {
              firstName: this.firstName,
              lastName: this.lastName,
              emailAddress: this.emailAddress,
              phoneNumber: this.phoneNumber,
              preferredReply: this.preferredReply,
              topic: this.topic,
              message: this.message,
              termsAccepted: this.termsAccepted,
              files: this.filesPayload,
              recaptchaToken: this.recaptchaToken,
            },
            meta: this.configData,
          }),
        });

        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.success) throw new Error(json?.message || 'Submission failed');

        this.submitSuccess = true;
        this.submitMessage = this.configData.success_message || 'Submitted!';
        // reset form
        this.firstName = '';
        this.lastName = '';
        this.emailAddress = '';
        this.phoneNumber = '';
        this.preferredReply = '';
        this.topic = '';
        this.message = '';
        this.termsAccepted = false;
        this.files = [];
        this.filesPayload = [];

        // reset validation state
        this.errors = {};
        this.touched = {};

        // reset captcha (v2)
        if (this.configData.recaptcha_version !== 'v3') this.resetRecaptchaV2();
        this.recaptchaToken = null;
      } catch (e: any) {
        this.submitSuccess = false;
        this.submitMessage =
          this.configData.failure_message || e?.message || 'There was a problem processing this request';
        // reset captcha (v2) so user can retry
        if (this.configData.recaptcha_version !== 'v3') this.resetRecaptchaV2();
        this.recaptchaToken = null;
      } finally {
        this.submitting = false;
      }
    },
  };
}
