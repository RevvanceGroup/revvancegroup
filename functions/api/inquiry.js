const inbox = 'cody@revvancegroup.com';
const unavailable = 'We could not confirm your inquiry. Please email ' + inbox + ' directly.';
const relationships = { owner: 'Seller', broker: 'Broker', adviser: 'Adviser', other: 'Other' };
const limits = {
  name: 100, email: 254, phone: 40, company: 150, relationship: 12,
  industry: 120, location: 150, revenue: 80, earnings: 80, message: 4000,
};
const campaignFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
const maxBytes = 24 * 1024;

function respond(status, data, headers = {}) {
  return new Response(JSON.stringify(typeof data === 'string' ? { ok: false, error: data } : data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
      ...headers,
    },
  });
}

// A streamed body can arrive without Content-Length.
async function readBody(request) {
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0, text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode());
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
}

function referralHost(referrer) {
  if (typeof referrer !== 'string' || !referrer || referrer.length > 2048) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(referrer) ? referrer : 'https://' + referrer);
    return url.hostname.slice(0, 253);
  } catch { return ''; }
}

function validate(input) {
  const invalid = 'Please check the form fields and try again.';
  if (!input || typeof input !== 'object' || Array.isArray(input) || input.website) return invalid;
  const record = {};
  for (const [field, limit] of Object.entries(limits)) {
    const raw = input[field] ?? '';
    if (typeof raw !== 'string' || raw.length > limit) return invalid;
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u2028\u2029\u202a-\u202e\u2066-\u2069]/.test(raw)) return invalid;
    if (field !== 'message' && /[\r\n\t]/.test(raw)) return invalid;
    record[field] = raw.trim().replace(/\r\n?/g, '\n');
  }
  if (!record.name || !record.location || !record.message ||
      !Object.hasOwn(relationships, record.relationship)) {
    return 'Please include your name, relationship to the business, location and a message.';
  }
  const [local, domain, extra] = record.email.split('@');
  if (!domain || extra !== undefined || local.length > 64 || !/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+$/i.test(local) ||
      local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
      !domain.includes('.') || !domain.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) {
    return 'Please enter a valid email address.';
  }
  if (record.phone && (!/^[+()\d. xte#-]+$/i.test(record.phone) || record.phone.replace(/\D/g, '').length < 7)) {
    return 'Please check the phone number or leave it blank.';
  }
  if ((record.message.match(/https?:\/\//ig) || []).length > 4) return 'Please include fewer links in your message.';

  // Only retain a referring hostname and the explicitly supported attribution fields.
  record.source = ['/contact', '/intermediaries'].includes(input.source) ? input.source : '';
  record.referrer = referralHost(input.referrer);
  for (const key of campaignFields) {
    const value = input[key];
    if (typeof value === 'string' && /^[^\p{C}\u2028\u2029]{1,120}$/u.test(value)) record[key] = value.trim();
  }
  return record;
}

async function digest(value) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

// Per Cloudflare location. Only a count is cached, never the IP or inquiry.
async function rateLimit(request, secret) {
  const seconds = 300;
  const now = Math.floor(Date.now() / 1000);
  const ttl = seconds - (now % seconds);
  const id = await digest([secret, now + ttl, request.headers.get('CF-Connecting-IP')].join('|'));
  const key = new URL('/_inquiry_limit/' + id, request.url).href;
  const current = await caches.default.match(key);
  const count = current ? Number(await current.text()) : 0;
  if (count >= 5) return ttl;
  await caches.default.put(key, new Response(String(count + 1), {
    headers: { 'Cache-Control': 'public, max-age=' + ttl },
  }));
  return 0;
}

function emailBody(record) {
  const category = relationships[record.relationship];
  const fields = [
    ['Relationship', category], ['Full name', record.name], ['Email', record.email],
    ['Phone', record.phone], ['Company', record.company], ['Industry', record.industry],
    ['Location', record.location], ['Estimated annual revenue', record.revenue],
    ['Estimated EBITDA or SDE', record.earnings], ['Page', record.source],
    ['Referral host', record.referrer], ...campaignFields.map(key => [key, record[key]]),
  ];
  const summary = fields.filter(([, value]) => value).map(([label, value]) => label + ': ' + value);
  return JSON.stringify({
    from: 'Revvance Group <' + inbox + '>',
    to: [inbox],
    reply_to: record.email,
    subject: 'Acquisition inquiry | ' + category,
    text: [...summary, '', 'Message', record.message].join('\n'),
  });
}

async function deliver(record, secret) {
  const body = emailBody(record);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        Authorization: 'Bearer ' + secret,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'acquisition/' + await digest(body),
      },
      body,
    });
    if (!response.ok) return false;
    const result = await response.json();
    return !result.error && typeof result.id === 'string' && result.id.trim().length > 0;
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequest({ request, env }) {
  const secret = env.ACQUISITION_RESEND_KEY?.trim();
  if (request.method === 'GET') return respond(200, { available: Boolean(secret) });
  if (request.method !== 'POST') return respond(405, 'Method not allowed.', { Allow: 'GET, POST' });
  const headers = request.headers;
  const site = headers.get('Sec-Fetch-Site');
  if (headers.get('Origin') !== new URL(request.url).origin || (site && site !== 'same-origin')) {
    return respond(403, 'Please use the contact form on this site.');
  }
  if (headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return respond(415, 'Please use the contact form on this site.');
  }
  if (Number(headers.get('Content-Length')) > maxBytes) return respond(413, 'Please shorten your inquiry.');

  let input;
  try {
    input = await readBody(request);
  } catch (error) {
    return error instanceof RangeError
      ? respond(413, 'Please shorten your inquiry.')
      : respond(400, 'Please check the form fields and try again.');
  }
  const record = validate(input);
  if (typeof record === 'string') return respond(422, record);
  if (!secret) return respond(503, unavailable);
  try {
    const retryAfter = await rateLimit(request, secret);
    if (retryAfter) {
      return respond(429, 'Please wait a few minutes or email us directly.', { 'Retry-After': String(retryAfter) });
    }
    if (await deliver(record, secret)) return respond(202, { ok: true });
  } catch {
    // Never include provider details, personal information or credentials in errors.
  }
  return respond(502, unavailable);
}
