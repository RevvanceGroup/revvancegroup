import { readFileSync } from 'node:fs';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../functions/api/inquiry.js', import.meta.url));
const { onRequest } = await import('data:text/javascript;base64,' + source.toString('base64'));
const origin = 'https://revvancegroup.com';
const good = {
  name: 'Sample Owner', email: 'owner+qa@example.com', phone: '(804) 555-0100 ext. 42',
  relationship: 'owner', location: 'Central Virginia', website: '', company: 'Example, Inc.',
  industry: 'Equipment services', revenue: '$3M', earnings: '$500k SDE',
  source: '/contact', referrer: 'https://example.net/private/?s=unused',
  utm_source: 'referral', utm_campaign: 'QA', message: 'Test inquiry only.\nPlease disregard.',
};
const env = { ACQUISITION_RESEND_KEY: 'mock-only' };
let calls, entries;

beforeEach(() => {
  calls = [];
  entries = new Map();
  globalThis.caches = { default: {
    async put(key, value) { entries.set(key, { body: await value.text(), headers: value.headers }); },
    async match(key) { if (entries.has(key)) return new Response(entries.get(key).body); },
  } };
  globalThis.fetch = async (url, options) => {
    calls.push({url, ...options});
    return Response.json({id: 'accepted-qa'});
  };
});

async function run(data = good, { method = 'POST', headers = {}, bindings = env } = {}) {
  const request = new Request(origin + '/api/inquiry', {
    method,
    headers: {
      Origin: origin, 'Content-Type': 'application/json; charset=utf-8',
      'CF-Connecting-IP': '192.0.2.1', 'Sec-Fetch-Site': 'same-origin', ...headers,
    },
    body: method === 'POST' ? (typeof data === 'string' ? data : JSON.stringify(data)) : undefined,
  });
  const response = await onRequest({ request, env: bindings });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = await response.json();
  assert.ok(!JSON.stringify(body).includes('mock-only'));
  if (!response.ok) {
    assert.equal(body.ok, false);
    assert.ok(body.error);
  }
  return { status: response.status, body, headers: response.headers };
}

test('GET reports configured or unavailable without sending. POST fails closed without a key', async () => {
  assert.deepEqual((await run(good, { method: 'GET', bindings: {} })).body, { available: false });
  assert.deepEqual((await run(good, { method: 'GET' })).body, { available: true });
  assert.equal((await run(good, { bindings: {} })).status, 503);
  assert.equal((await run(good, { bindings: { ACQUISITION_RESEND_KEY: '  ' } })).status, 503);
  assert.equal(calls.length, 0);
});

test('method, origin, media type, body limit and malformed JSON', async () => {
  assert.equal((await run(good, { method: 'OPTIONS' })).status, 405);
  for (const [headers, expected] of [
    [{Origin:'https://example.org'},403], [{Origin:''},403],
    [{'Sec-Fetch-Site':'cross-site'},403], [{'Content-Type':'text/plain'},415],
    [{'Content-Length':'40000'},413],
  ]) assert.equal((await run(good,{ headers })).status, expected);
  assert.equal((await run('{bad}')).status, 400);
  assert.equal((await run({ ...good, message:'a'.repeat(26000) })).status, 413);
  assert.equal(calls.length, 0);
});

test('validation blocks malformed fields, honeypot, message spam and header injection', async () => {
  for (const values of [
    {relationship:'toString'}, {relationship:'__proto__'}, {name:[]}, {name:' '},
    {industry:'b'.repeat(121)}, {company:'\ta'}, {location:''}, {phone:'short'},
    {name:'A\r\nBcc: bad@example.com'}, {email:'bad\nBcc: x@example.com'},
    {email:'a@example..com'}, {email:'a@a.'}, {email:'a@x.com,a@y.com'},
    {email:'a@@example.com'}, {email:'a@x.com@'}, {email:'a@-example.com'},
    {message:'\n\t  '}, {message:'a'.repeat(4001)}, {message:'https://a.com '.repeat(5)},
    {website:'filled-in'}, {message:'Hi\0there'},
  ]) assert.equal((await run({...good, ...values})).status,422);
  for (const values of [null, [], 42, {}]) assert.equal((await run(values)).status,422);
  assert.equal(calls.length, 0);
});

test('only the designated recipient receives a plain-text inquiry, with restricted attribution and stable retry key', async () => {
  const data = { ...good, to: 'extra@example.com', bcc: 'extra@example.com', utm_term:'bad\nline' };
  const result = await run(data);
  assert.equal(result.status,202);
  assert.deepEqual(result.body, {ok:true});
  await run(data);
  assert.equal(calls.length,2);
  assert.equal(calls[0].url,'https://api.resend.com/emails');
  assert.equal(calls[0].redirect,'manual');
  assert.equal(calls[0].headers.Authorization, 'Bearer mock-only');
  assert.match(calls[0].headers['Idempotency-Key'],/^acquisition\/[a-f0-9]{64}$/);
  assert.equal(calls[0].headers['Idempotency-Key'],calls[1].headers['Idempotency-Key']);
  const email = JSON.parse(calls[0].body);
  assert.deepEqual(email.to,['cody@revvancegroup.com']);
  assert.equal(email.reply_to,good.email);
  assert.equal(email.subject,'Acquisition inquiry | Seller');
  assert.doesNotMatch(calls[0].body,/extra@|unused|bad|mock-only|192\.0\.2\.1|html/);
  for (const value of [good.message,good.email,good.earnings,good.revenue,good.name,'example.net','utm_source: referral','/contact']) {
    assert.ok(email.text.includes(value));
  }
});

test('brokers, advisers and other contacts route separately, optional data may be omitted', async () => {
  for (const relationship of ['broker','adviser','other']) {
    const {name, email, location, message} = good;
    const result = await run({ name, email, location, message, relationship, source:'/intermediaries' });
    assert.equal(result.status,202);
    const mail = JSON.parse(calls.at(-1).body);
    assert.equal(mail.subject.toLowerCase(), 'acquisition inquiry | ' + relationship);
    assert.ok(mail.text.includes('/intermediaries'));
    assert.doesNotMatch(mail.text,/undefined|earnings|revenue/i);
  }
});

test('provider errors, invalid acks, aborts, and cache failures cannot produce success', async () => {
  for (const failure of [
    async () => Response.json({id:'invalid'},{status:400}),
    async () => Response.json({id:' ', error:'no'}),
    async () => new Response('<html>no</html>'),
    async () => Response.json({}),
    async () => { throw new Error('mock-only'); },
  ]) {
    globalThis.fetch = failure;
    assert.equal((await run()).status,502);
  }
  globalThis.caches.default.match = async () => { throw new Error('cache failed'); };
  assert.equal((await run()).status,502);
});

test('rate limiting keeps only counts under hashed, expiring keys. Other visitors remain eligible', async () => {
  const original = Date.now;
  try {
    Date.now = () => 300025000;
    for (let i=0;i<5;i++) assert.equal((await run()).status,202);
    const limited = await run();
    assert.equal(limited.status,429);
    assert.equal(limited.headers.get('Retry-After'),'275');
    assert.equal(calls.length,5);
    assert.equal(entries.size,1);
    const [[key, entry]] = [...entries];
    assert.match(key,/\/_inquiry_limit\/[a-f0-9]{64}$/);
    assert.equal(entry.body,'5');
    assert.equal(entry.headers.get('Cache-Control'),'public, max-age=275');
    assert.equal((await run(good,{headers:{'CF-Connecting-IP':'192.0.2.2'}})).status,202);
    Date.now = () => 300301000;
    assert.equal((await run()).status,202);
  } finally { Date.now=original; }
});
