// request.js: the five-step request form (service, project, details, contact, review).
// Sends the same JSON the old form sent, as text/plain, to the same endpoint; with no endpoint it opens a ready email.
const R = window.REQ;
const form = document.getElementById('flow');
const $ = (id) => document.getElementById(id);
const lang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
const tx = (s) => (lang() === 'ar' ? (R.ui[s] ?? s) : s);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMP_CONTRACT = ['Contract', 'Freelance / project-based'];

const params = new URLSearchParams(location.search);
const state = { service: R.Jl.some((s) => s.id === params.get('service')) ? params.get('service') : '', step: 0, status: 'idle' };
if (state.service) state.step = 1;

const isEmp = () => state.service === 'employment';
const svc = () => R.Jl.find((s) => s.id === state.service);
const copy = () => R.Ec[state.service] ?? R.bi;
const names = () => (isEmp() ? R.qp : R.Vp);
const over = () => R.Wp[state.service];

// label and placeholder per field: [standard, employment]
const LABELS = {
  projectName: () => [over()?.name ?? 'Project name', 'Job title'],
  description: () => [over()?.desc ?? 'Project description', 'Main responsibilities'],
  requirements: () => ['Technical requirements', 'Key requirements'],
  stage: () => ['Project stage'], budget: () => ['Estimated budget', 'Compensation offered'],
  timeline: () => ['Expected timeline', 'Start date'], extra: () => ['Additional requirements', 'Benefits and extras'],
  company: () => ['Company name', 'Company name'], companySite: () => ['Company website'], name: () => ['Your name', 'Contact name'],
  email: () => ['Email address'], employmentType: () => ['Type of employment'], workMode: () => ['Work mode'], location: () => ['Location'],
  currency: () => ['Currency'], payBasis: () => ['Net or gross'], contractLength: () => ['Contract length'], hiringProcess: () => ['Hiring process'],
  contactRole: () => ['Your position'], phone: () => ['Phone or WhatsApp']
};
const PH = {
  projectName: [null, 'e.g. Hardware Design Engineer'],
  requirements: ['Voltages, size limits, interfaces, standards', 'Skills, tools, experience level'],
  budget: ['e.g. 1,500 USD', 'e.g. 60,000 – 75,000'], timeline: ['e.g. prototype in 6 weeks', 'e.g. January'],
  extra: [null, 'Health insurance, bonuses, paid leave, relocation, equipment, training'],
  location: ['', 'City and country, or the time zone for remote roles'], companySite: ['https://'], contractLength: ['e.g. 6 months, renewable'],
  hiringProcess: ['e.g. two interviews and a task'], contactRole: ['e.g. Engineering Manager, HR']
};
const REQUIRED_ALWAYS = ['projectName', 'description', 'name', 'email'];
const REQUIRED_EMP = ['employmentType', 'workMode', 'company'];

function paint() {
  const emp = isEmp(), c = copy();
  // the side column
  $('req-eyebrow').textContent = tx(c.eyebrow);
  $('req-title').textContent = tx(c.title);
  $('req-lead').textContent = tx(c.lead);
  const n = $('req-notice'); n.hidden = !c.notice; if (c.notice) n.textContent = tx(c.notice);
  $('req-include').innerHTML = c.include.map(([a, b]) => `<li><span class="rows__name">${esc(tx(a))}<small>${esc(tx(b))}</small></span></li>`).join('');
  // the progress list
  const st = names();
  $('steps').innerHTML = st.map((s, i) => `<li${i === state.step ? ' aria-current="step"' : ''} class="${i < state.step ? 'is-done' : ''}"><span class="n">${i + 1}</span> <span>${esc(tx(s))}</span></li>`).join('');
  // modes
  form.querySelectorAll('[data-emp]').forEach((e) => { e.hidden = !emp; });
  form.querySelectorAll('[data-std]').forEach((e) => { e.hidden = emp; });
  form.querySelectorAll('[data-contract]').forEach((e) => { e.hidden = !(emp && EMP_CONTRACT.includes(form.employmentType.value)); });
  // labels, placeholders, optional marks
  form.querySelectorAll('[data-field]').forEach((f) => {
    const id = f.dataset.field, map = LABELS[id]?.();
    if (map) f.querySelector('[data-lab]').textContent = tx(map[emp && map[1] ? 1 : 0]);
    const ph = PH[id]; const el = f.querySelector('input,textarea');
    if (ph && el) { const v = ph[emp ? 1 : 0]; if (v) el.placeholder = tx(v); else el.removeAttribute('placeholder'); }
    const req = REQUIRED_ALWAYS.includes(id) || (emp && REQUIRED_EMP.includes(id));
    f.querySelector('[data-opt]').hidden = req || id === 'currency';
    f.querySelector('[data-opt]').textContent = tx('(optional)');
  });
  form.querySelectorAll('select [data-first]').forEach((o) => { o.textContent = tx(o.closest('select').id === 'f-stage' ? 'Choose a stage' : 'Choose one'); });
  form.querySelectorAll('[data-l]').forEach((e) => { if (e.matches('[data-opt]')) return; e.textContent = tx(e.dataset.l); });
  form.querySelectorAll('select option[data-l]').forEach((o) => { o.textContent = tx(o.dataset.l); });
  document.querySelectorAll('[data-l-aria]').forEach((e) => e.setAttribute('aria-label', tx(e.dataset.lAria)));
  document.querySelectorAll('a[data-l]').forEach((e) => { e.textContent = tx(e.dataset.l); });
  $('s1-title').textContent = tx(c.step1);
  $('s4-title').textContent = tx(emp ? 'Review your offer' : 'Review your request');
  // the right step
  form.querySelectorAll('.step-body').forEach((b) => { b.hidden = +b.dataset.step !== state.step; });
  $('flow-back').hidden = state.step === 0;
  const last = state.step === 4;
  $('flow-next').textContent = tx(last ? (emp ? 'Send Offer' : 'Send Project Request') : 'Continue');
  if (last) review();
  const choice = form.querySelector(`input[name=service][value="${state.service}"]`); if (choice) choice.checked = true;
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const val = (id) => (form.elements[id]?.value ?? '').trim();

function errors(step) {
  const e = {}, emp = isEmp();
  if (step === 0 && !state.service) e.service = 'Choose what you need.';
  if (step === 1) {
    if (!val('projectName')) e.projectName = emp ? 'Enter the job title.' : (over()?.nameErr ?? 'Enter a project name.');
    if (emp && !val('employmentType')) e.employmentType = 'Choose the type of employment.';
    if (emp && !val('workMode')) e.workMode = 'Choose how the role is worked.';
    if (val('description').length < 10) e.description = emp ? 'Describe the main responsibilities in at least a sentence.' : 'Describe it in at least a sentence.';
  }
  if (step === 3) {
    if (emp && !val('company')) e.company = 'Enter the company name.';
    if (!val('name')) e.name = 'Enter your name.';
    if (!val('email')) e.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(val('email'))) e.email = 'Enter a valid email address, like name@company.com.';
  }
  return e;
}
function showErrors(e) {
  form.querySelectorAll('.field__error').forEach((p) => { p.hidden = true; p.textContent = ''; });
  form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
  const keys = Object.keys(e);
  keys.forEach((k) => {
    const p = $('e-' + k); if (p) { p.textContent = tx(e[k]); p.hidden = false; }
    const i = form.elements[k]; const el = i?.length && i[0]?.type === 'radio' ? i[0] : i; if (el?.setAttribute) el.setAttribute('aria-invalid', 'true');
  });
  if (keys.length) { const el = form.elements[keys[0]]; (el?.length ? el[0] : el)?.focus(); }
}
function rows() {
  const emp = isEmp(), out = [['Service', svc()?.label ?? '']];
  const L = (k, v) => { if ((v ?? '').trim()) out.push([k, v.trim()]); };
  if (emp) {
    L('Job title', val('projectName')); L('Employment type', val('employmentType')); L('Work mode', val('workMode')); L('Location', val('location'));
    L('Main responsibilities', val('description')); L('Key requirements', val('requirements'));
    const comp = [val('budget'), val('budget') ? val('currency') : '', val('budget') ? val('payBasis') : ''].filter(Boolean).join(' ');
    L('Compensation offered', comp);
    if (!val('budget') && val('payBasis')) L('Pay basis', val('payBasis'));
    L('Benefits and extras', val('extra'));
    if (EMP_CONTRACT.includes(val('employmentType'))) L('Contract length', val('contractLength'));
    L('Start date', val('timeline')); L('Hiring process', val('hiringProcess')); L('Company', val('company')); L('Company website', val('companySite'));
    L('Contact name', val('name')); L('Position at the company', val('contactRole')); L('Email', val('email')); L('Phone', val('phone'));
  } else {
    L(over()?.name ?? 'Project name', val('projectName')); L(over()?.desc ?? 'Description', val('description')); L('Technical requirements', val('requirements'));
    L('Project stage', val('stage')); L('Estimated budget', val('budget')); L('Expected timeline', val('timeline')); L('Additional requirements', val('extra'));
    L('Name', val('name')); L('Email', val('email')); L('Company', val('company'));
  }
  return out;
}
function review() {
  $('review').innerHTML = rows().map(([k, v]) => `<div><dt>${esc(tx(k))}</dt><dd>${esc(k === 'Service' ? tx(v) : v)}</dd></div>`).join('');
}
function go(step) { state.step = step; paint(); window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); form.querySelector(`[data-step="${step}"] h2`)?.focus({ preventScroll: true }); }

form.querySelectorAll('input[name=service]').forEach((r) => r.addEventListener('change', () => {
  state.service = r.value; showErrors({});
  history.replaceState(null, '', '?service=' + r.value);
  paint();
}));
form.employmentType?.addEventListener('change', paint);
$('flow-back').addEventListener('click', () => { if (state.step > 0) go(state.step - 1); });
$('flow-again').addEventListener('click', () => { form.reset(); state.service = ''; state.step = 0; state.status = 'idle'; form.hidden = false; $('steps').hidden = false; $('flow-done').hidden = true; $('flow-mailto').hidden = true; $('flow-error').hidden = true; history.replaceState(null, '', location.pathname); paint(); });

let sending = false;
form.addEventListener('submit', async (ev) => {
  ev.preventDefault(); ev.stopImmediatePropagation();
  if (state.step < 4) {
    const e = errors(state.step); showErrors(e);
    if (!Object.keys(e).length) go(state.step + 1);
    return;
  }
  if (sending) return;
  for (const s of [0, 1, 3]) { const e = errors(s); if (Object.keys(e).length) { go(s); showErrors(e); return; } }
  if (val('website')) { state.service = ''; go(0); return; }
  const r = rows(), emp = isEmp(), label = svc().label;
  const subject = emp ? `Job offer: ${val('projectName')}${val('company') ? ' at ' + val('company') : ''}` : `Project request: ${label}`;
  const body = { _form: label, _subject: subject };
  r.forEach(([k, v]) => { if (k !== 'Service') body[k] = v; });
  body._name = val('name'); body._email = val('email'); body._company = val('company'); body._replyto = val('email');
  sending = true; const btn = $('flow-next'); btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  $('flow-mailto').hidden = true; $('flow-error').hidden = true;
  const res = await window.sitePost((R.endpoint || '').trim(), body);
  sending = false; btn.disabled = false; btn.removeAttribute('aria-busy');
  if (res === 'unconfigured') {
    const text = r.map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:${R.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const m = $('flow-mailto'); m.hidden = false; m.textContent = tx('Your email app should open with this request ready to send. Nothing has been sent until you send that email. If nothing opened, write to') + ' ' + R.email;
  } else if (res === 'sent') {
    form.hidden = true; $('steps').hidden = true; const d = $('flow-done'); d.hidden = false;
    $('done-title').textContent = tx(emp ? 'Offer sent.' : 'Request sent.');
    $('done-text').textContent = tx('Thank you, {name}. I will reply to {email} by email.').replace('{name}', val('name').split(' ')[0]).replace('{email}', val('email'));
    $('done-title').focus();
  } else {
    const m = $('flow-error'); m.hidden = false; m.textContent = tx('The request could not be sent, and nothing was delivered. Please try again, or email me at') + ' ' + R.email;
  }
});
// 'Enter' inside a text field moves on; the textareas keep their line breaks
form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'TEXTAREA') e.stopPropagation(); });
window.addEventListener('langchange', paint);
paint();
