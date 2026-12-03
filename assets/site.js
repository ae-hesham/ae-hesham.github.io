// site.js: language (English / Arabic), project filter, figures, and the quick message form.
// Loaded before system.js so the quick form's own send runs first (it posts the same JSON the old site did).
const KEY = 'portfolio-lang';
const root = document.documentElement;
const get = () => { try { return localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch { return 'en'; } };
const put = (l) => { try { localStorage.setItem(KEY, l); } catch {} };
let UI = {};
const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());

/* ---- language: every element keeps its English text in the page and its Arabic in data-ar ---- */
const store = new WeakMap();
function applyLang(lang) {
  const ar = lang === 'ar';
  root.lang = ar ? 'ar' : 'en';
  root.dir = ar ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-ar]').forEach((el) => {
    if (!store.has(el)) store.set(el, el.textContent);
    el.textContent = ar ? el.dataset.ar : store.get(el);
  });
  document.querySelectorAll('[data-ar-html]').forEach((el) => {
    if (!store.has(el)) store.set(el, el.innerHTML);
    el.innerHTML = ar ? el.dataset.arHtml : store.get(el);
  });
  document.querySelectorAll('*').forEach((el) => {
    for (const a of el.attributes) {
      if (!a.name.startsWith('data-ar-') || a.name === 'data-ar-html') continue;
      const name = a.name.slice(8);
      const k = 'en-' + name;
      if (!(k in el.dataset)) el.dataset[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = el.getAttribute(name) ?? '';
      el.setAttribute(name, ar ? a.value : el.dataset[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())]);
    }
  });
  const t = document.getElementById('lang-toggle');
  if (t) {
    t.textContent = ar ? 'English' : 'عربي';
    t.lang = ar ? 'en' : 'ar';
    t.setAttribute('aria-label', ar ? 'التبديل إلى الإنجليزية' : 'Switch language to Arabic');
  }
  const title = document.querySelector('title');
  if (title) {
    if (!title.dataset.en) title.dataset.en = title.textContent;
    title.textContent = ar && title.dataset.ar ? title.dataset.ar : title.dataset.en;
  }
  window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}
export const lang = get;
window.siteLang = get;

ready(() => {
  applyLang(get());
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    const next = get() === 'ar' ? 'en' : 'ar';
    put(next);
    // the statement's words are split once by its moment, so on the home page the page reloads in the new language
    if (document.querySelector('[data-moment="word-highlight"]')) location.reload();
    else applyLang(next);
  });

  /* ---- an old link (#/contact, #/project/<slug>) lands on its new page ---- */
  const h = location.hash;
  const m = /^#\/project\/([\w-]+)/.exec(h);
  if (m) location.replace(`project/${m[1]}.html`);
  else if (h === '#/contact') location.replace('contact.html');

  /* ---- years in the field keep counting ---- */
  document.querySelectorAll('[data-since]').forEach((el) => {
    const [y, mo] = el.dataset.since.split('-').map(Number);
    const n = new Date();
    const yrs = Math.max(0, Math.floor(((n.getFullYear() - y) * 12 + (n.getMonth() + 1 - mo)) / 12));
    el.textContent = yrs + (el.dataset.suffix || '');
  });

  /* ---- project filter ---- */
  const btns = [...document.querySelectorAll('[data-filter-btn]')];
  const tiles = [...document.querySelectorAll('[data-projects] > [data-filter]')];
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    tiles.forEach((t) => { t.hidden = !t.dataset.filter.split('|').includes(b.dataset.filterBtn); });
  }));

  /* ---- the live count of people who got in touch (shown from five) ---- */
  const live = document.querySelector('[data-live-row]');
  const ep = window.SITE_ENDPOINT;
  if (live && ep) {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 8000);
    fetch(ep + (ep.includes('?') ? '&' : '?') + 'action=count', { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { if (j.ok === true && typeof j.count === 'number' && j.count >= 5) { live.querySelector('[data-live-count]').textContent = j.count.toLocaleString('en-US'); live.hidden = false; } })
      .catch(() => {}).finally(() => clearTimeout(to));
  }

  /* ---- the quick message form ---- */
  const form = document.querySelector('form[data-quick]');
  if (form) quick(form);
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WORK_RE = /\b(hire|hiring|job|position|vacanc\w*|recruit\w*|project|quote|budget|proposal|prototype|freelance|contract)\b/i;
const tr = (s) => (get() === 'ar' ? (window.SITE_UI?.[s] ?? s) : s);

export async function post(endpoint, body) {
  if (!endpoint) return 'unconfigured';
  try {
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    return r.ok && (await r.json()).ok === true ? 'sent' : 'failed';
  } catch { return 'failed'; }
}
window.sitePost = post;

function quick(form) {
  const $ = (id) => form.querySelector('#' + id);
  const topic = $('q-topic'), notice = $('q-notice'), status = form.querySelector('[data-form-status]');
  const done = form.parentElement.querySelector('.form__done');
  const endpoint = (window.SITE_ENDPOINT || '').trim();
  const email = window.SITE_EMAIL;
  const showNotice = () => {
    const msg = $('q-message').value;
    const hiring = topic.value === 'hiring';
    const need = topic.value === 'project' || hiring || (topic.value === 'question' && WORK_RE.test(msg));
    notice.hidden = !need;
    if (!need) return;
    const en = hiring
      ? 'For a job or contract offer, please use the full request form. It asks about the role, the team and the terms, which lets me give you a proper answer.'
      : 'For a project or a quote, please use the full request form. It asks for the scope, requirements, timeline and budget, which lets me give you a proper answer.';
    const p = notice.querySelector('p');
    p.dataset.ar = window.SITE_UI?.[en] ?? en;
    p.textContent = tr(en);
    notice.querySelector('a').href = hiring ? 'contact.html?service=employment' : 'contact.html';
  };
  topic.addEventListener('change', showNotice);
  $('q-message').addEventListener('input', () => { if (topic.value === 'question') showNotice(); });
  window.addEventListener('langchange', showNotice);

  const err = (id, on) => {
    const el = $(id), e = $(id + '-e');
    if (on) { el.setAttribute('aria-invalid', 'true'); e.hidden = false; } else { el.removeAttribute('aria-invalid'); e.hidden = true; }
  };
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); ev.stopImmediatePropagation();
    const name = $('q-name').value.trim(), mail = $('q-email').value.trim(), msg = $('q-message').value.trim();
    const bad = { 'q-name': !name, 'q-email': !mail || !EMAIL_RE.test(mail), 'q-message': msg.length < 5 };
    // the old wording: an empty email says "Enter your email address."
    $('q-email-e').textContent = tr(mail ? 'Enter a valid email address, like name@company.com.' : 'Enter your email address.');
    Object.entries(bad).forEach(([k, v]) => err(k, v));
    const first = Object.keys(bad).find((k) => bad[k]);
    if (first) { $(first).focus(); return; }
    status.textContent = '';
    if ($('q-website').value) return;                       // the hidden field a person never fills
    const label = topic.selectedOptions[0].dataset.l ?? topic.selectedOptions[0].textContent;
    const enLabel = { question: 'A question', project: 'A project or quote', hiring: 'Hiring me (job or contract)', other: 'Something else' }[topic.value];
    const subject = `Website message: ${enLabel}`;
    const body = { _form: 'Quick Message', _subject: subject, _name: name, _email: mail, _replyto: mail, Topic: enLabel, Name: name, Email: mail, Message: msg };
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); status.textContent = tr('Sending…');
    const res = await post(endpoint, body);
    btn.disabled = false; btn.removeAttribute('aria-busy');
    if (res === 'unconfigured') {
      location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${msg}\n\n${name}\n${mail}`)}`;
      status.textContent = tr('Your email app should open with this message ready to send. Nothing has been sent until you send that email. If nothing opened, write to') + ' ' + email;
    } else if (res === 'sent') {
      form.hidden = true; done.hidden = false;
      done.querySelector('[data-done-text]').textContent = tr('Thank you, {name}. I will reply to {email} by email.').replace('{name}', name.split(' ')[0] || tr('there')).replace('{email}', mail);
      done.querySelector('h3').focus?.();
    } else {
      status.textContent = tr('The message could not be sent, and nothing was delivered. Please try again, or email me at') + ' ' + email + '.';
    }
  });
  done.querySelector('[data-again]').addEventListener('click', () => { form.reset(); form.hidden = false; done.hidden = true; notice.hidden = true; $('q-name').focus(); });
}
