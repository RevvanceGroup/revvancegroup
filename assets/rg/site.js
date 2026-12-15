'use strict';
const one = selector => document.querySelector(selector);
const mast = one('.mast'), menu = one('.menu');
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
  menu.querySelector('path').setAttribute('d', open ? 'M4 4l16 16M20 4 4 20' : 'M2 6h20M2 12h20M2 18h20');
  mast.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  const open = !mast.classList.contains('open');
  toggle(open);
  if (open) one('#nav a').focus({preventScroll:true});
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mast.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
for (const type of ['click','focusin']) document.addEventListener(type, event => {
  if (mast.classList.contains('open') && !mast.contains(event.target)) toggle(false);
});
matchMedia('(min-width:1131px)').addEventListener('change', () => toggle(false));

const landscape = one('#landscape');
if (landscape) {
  const views = [
    ['valley', 'Shenandoah Valley, VA', landscape.alt],
    ['river', 'James River, Richmond', 'Sunset over the James River and its bridges in Richmond'],
    ['ridge', 'Blue Ridge Mountains, VA', 'Layers of forested ridges at sunset in Bedford, Virginia']
  ];
  let position = 0, ticket = 0;
  document.querySelectorAll('[data-dir]').forEach(button => {
    button.addEventListener('click', async () => {
      const id = ++ticket;
      position = (position + Number(button.dataset.dir) + views.length) % views.length;
      const [name, label, description] = views[position];
      const preload = new Image();
      preload.sizes = '100vw';
      preload.srcset = [900,1600,2500].map(w => '/assets/rg/' + name + '-' + w + '.webp ' + w + 'w').join(', ');
      preload.src = '/assets/rg/' + name + '-1600.webp';
      try { await preload.decode(); } catch { return; }
      if (ticket !== id) return;
      landscape.srcset = preload.srcset;
      landscape.src = preload.src;
      landscape.className = 'landscape ' + name;
      landscape.alt = description;
      one('.caption span').textContent = label;
    });
  });
}

const query = new URLSearchParams(location.search);
function referral() {
  let current = {};
  try {
    const entry = new URL(document.referrer);
    if (entry.hostname !== location.hostname) current.referrer = entry.hostname;
  } catch {}
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content']) {
    const value = query.get(key);
    if (value && !/[\p{C}\u2028\u2029]/u.test(value)) current[key] = value.slice(0,120);
  }
  try {
    if (Object.keys(current).length) sessionStorage.setItem('rg.entry', JSON.stringify(current));
    else current = JSON.parse(sessionStorage.getItem('rg.entry')) || {};
  } catch {}
  return current;
}
const attribution = referral();
const form = one('form');
if (form) startInquiry();
function startInquiry() {
  const email = 'cody@revvancegroup.com';
  const submit = form.querySelector('[type=submit]');
  const status = one('#status'), draft = one('#draft'), preview = one('#draft textarea');
  const directLabel = location.pathname === '/intermediaries' ? 'Submit an Opportunity' : 'Send Inquiry';
  const categories = {owner:'Seller', broker:'Broker', adviser:'Adviser', other:'Other'};
  const labels = {name:'Name',email:'Email',phone:'Phone',company:'Company',location:'Location',industry:'Industry',
    revenue:'Estimated annual revenue',earnings:'Estimated EBITDA or SDE',source:'Page',referrer:'Referral',
    utm_source:'Source',utm_medium:'Medium',utm_campaign:'Campaign',utm_term:'Term',utm_content:'Content'};
  const role = query.get('role');
  if (Object.prototype.hasOwnProperty.call(categories, role)) form.elements.relationship.value = role;
  let available = false, interacted = false;

  fetch('/api/inquiry', {cache:'no-store',signal:AbortSignal.timeout?.(5000)})
    .then(r => r.ok ? r.json() : null).then(data => {
      if (data?.available === true && !interacted) {
        available = true;
        submit.querySelector('span').textContent = directLabel;
        one('#mode').textContent = 'This inquiry goes directly to Cody Culbreth by email. Required fields are shown without “optional.”';
      }
    }).catch(() => {});
  const message = text => {
    status.textContent = text;
    status.focus({preventScroll:true});
    status.scrollIntoView({block:'nearest'});
  };
  form.addEventListener('input', event => {
    if (event.target === preview) return;
    draft.hidden = true;
    status.textContent = '';
    event.target.setCustomValidity('');
  });
  function prepare(record, error) {
    const subject = 'Acquisition inquiry | ' + categories[record.relationship];
    const body = ['Relationship: ' + categories[record.relationship], ...Object.keys(labels)
      .filter(k => record[k]).map(k => labels[k] + ': ' + record[k]), '',record.message].join('\r\n');
    const link = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    const long = link.length > 1900;
    one('#open-mail').href = long ? 'mailto:' + email + '?subject=' + encodeURIComponent(subject) : link;
    preview.value = body;
    draft.hidden = false;
    message((error ? error + ' ' : 'Your draft is ready. Nothing has been sent. ') +
      (long ? 'Copy the draft and paste it into an email to ' + email + '.' :
        'Open your email app to review and send it, or copy the draft and email ' + email + '.'));
    draft.scrollIntoView({block:'nearest'});
  }
  one('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      message('Draft copied. Paste it into an email and send to ' + email + '.');
    } catch {
      message('Select and copy the draft, then send it to ' + email + '.');
      preview.focus();
      preview.select();
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    interacted = true;
    if (submit.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    for (const field of ['name','email','location','message']) {
      if (!data[field].trim()) {
        form.elements[field].setCustomValidity('Please enter a value.');
        form.reportValidity();
        return;
      }
    }
    if (data.website) return message('Please email ' + email + ' directly.');
    const record = {...attribution,...data,source:location.pathname};
    if (!available) return prepare(record);
    draft.hidden = true;
    submit.disabled = true;
    status.textContent = 'Sending your inquiry…';
    try {
      const response = await fetch('/api/inquiry', {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record),
        signal:AbortSignal.timeout?.(14000)
      });
      const result = await response.json();
      if (response.status === 202 && result.ok === true) {
        form.reset();
        message('Your inquiry was accepted for email delivery to Cody Culbreth. Thank you.');
      } else if (response.status === 422) {
        message(result.error || 'Please review your details and try again.');
      } else {
        prepare(record,result.error || 'We could not confirm your inquiry.');
      }
    } catch {
      prepare(record,'We could not confirm your inquiry.');
    } finally { submit.disabled = false; }
  });
  form.hidden = false;
}
