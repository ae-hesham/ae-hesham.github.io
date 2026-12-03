// build.mjs: writes index.html, contact.html and project/<slug>.html from content/*.json (English)
// and content/ar/*.json (Arabic) plus content/ui-ar.json (interface strings).
// Run:  node build.mjs      (Node 22+, no packages). Edit the JSON, run it again, publish the files.
import fs from 'node:fs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
// the same merge the old site used: Arabic over English, by slug or id, English where Arabic is missing
function merge(e, t) {
  if (t == null) return e;
  if (Array.isArray(e) && Array.isArray(t)) {
    return t.every((n) => typeof n !== 'object' || n === null) ? t : e.map((n, r) => {
      if (isObj(n)) {
        const k = n.slug !== undefined ? 'slug' : n.id !== undefined ? 'id' : '';
        const s = k ? t.find((a) => isObj(a) && a[k] === n[k]) : t[r];
        return s === undefined ? n : merge(n, s);
      }
      return t[r] ?? n;
    });
  }
  if (isObj(e) && isObj(t)) { const o = { ...e }; for (const k of Object.keys(t)) o[k] = k in e ? merge(e[k], t[k]) : t[k]; return o; }
  return t;
}
const load = (n) => { const en = read(`content/${n}.json`); let ar = en; try { ar = merge(en, read(`content/ar/${n}.json`)); } catch {} return { en, ar }; };
const D = read('content/ui-ar.json');
const U = (s) => D[s] ?? s;                                   // English interface string to Arabic

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const A = (ar, en) => (ar && ar !== en ? ` data-ar="${esc(ar)}"` : '');            // text swap
const AT = (name, en, ar) => ` ${name}="${esc(en)}"${ar && ar !== en ? ` data-ar-${name}="${esc(ar)}"` : ''}`; // attribute swap
const X = (tag, attrs, en, ar) => `<${tag}${attrs ? ' ' + attrs : ''}${A(ar, en)}>${esc(en)}</${tag}>`;
const XU = (tag, attrs, en) => X(tag, attrs, en, U(en));                           // interface string
const arrow = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';

const site = load('site'), about = load('about'), stats = load('stats'), work = load('workflow'), skills = load('skills'),
  services = load('services'), exp = load('experience'), projects = load('projects'), req = read('content/request-form.json');
const S = site.en, SA = site.ar;
const YEAR = new Date().getFullYear();
const ORIGIN = S.url.replace(/\/$/, '');

/* ---------- the dealt look (start.mjs: clay-pine, Schibsted Grotesk, soft, arrow buttons, initial mark) ---------- */
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..700&family=IBM+Plex+Sans+Arabic:wght@400;500&display=swap" rel="stylesheet">`;
const ROOT = `<style>
:root {
  --p-bg: #efe9e0; --p-surface: #e2d9cb; --p-ink: #22261f; --p-muted: #5a5c53;
  --p-accent: #2e5b44; --p-accent-ink: #ffffff; --p-action: #2e5b44; --p-action-ink: #ffffff;
  --p-inv-bg: #22261f; --p-inv-surface: #2e322a; --p-inv-ink: #efe9e0; --p-inv-muted: #a19e96;
  --p-inv-accent: #efe9e0; --p-inv-accent-ink: #22261f; --p-inv-action: #efe9e0; --p-inv-action-ink: #22261f;
  --font-display: "Schibsted Grotesk", system-ui, sans-serif;
  --font-text: "Schibsted Grotesk", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.035em;
  --display-tracking-xl: -0.042em;
  --ly-scale: 0.98;
}
html[lang="ar"] { --font-display: "IBM Plex Sans Arabic", "Schibsted Grotesk", system-ui, sans-serif; --font-text: "IBM Plex Sans Arabic", "Schibsted Grotesk", system-ui, sans-serif; --display-tracking: 0; --display-tracking-xl: 0; }
</style>`;

const MOMENTS = `<script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
<link rel="modulepreload" href="assets/moments/moments.js">
<link rel="modulepreload" href="assets/moments/lib.js">
<link rel="modulepreload" href="assets/moments/word-highlight/moment.js">
<link rel="modulepreload" href="assets/moments/pinned-chapters/moment.js">`;

function head({ title, desc, root = '', moments = false, ld = '', canonical = '', image = 'share.jpg' }) {
  const r = (p) => root + p;
  return `<!doctype html>
<html lang="en" data-type="service" data-radius="soft" data-buttons="arrow" data-motion>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(S.name)}">
<link rel="canonical" href="${ORIGIN}/${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(S.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${ORIGIN}/${canonical}">
<meta property="og:image" content="${ORIGIN}/${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ORIGIN}/${image}">
<link rel="icon" href="${r('favicon.svg')}" type="image/svg+xml">
<meta name="theme-color" content="#efe9e0">
<meta name="site-kind" content="other">
<meta name="page-type" content="service">
<script>(function(){try{var l=localStorage.getItem("portfolio-lang");if(l==="ar"){var r=document.documentElement;r.lang="ar";r.dir="rtl"}}catch(e){}})()</script>
<link rel="preload" href="${r('assets/fonts/schibsted-grotesk-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r('assets/fonts.css')}">
<link rel="stylesheet" href="${r('assets/system.css')}">
<link rel="stylesheet" href="${r('assets/ui/cards.css')}">
<link rel="stylesheet" href="${r('assets/motion/motion.css')}">
<link rel="stylesheet" href="${r('assets/layout/layout.css')}">
<link rel="stylesheet" href="${r('assets/icons/icon.css')}">
${ROOT}
<link rel="stylesheet" href="${r('assets/site.css')}">
<script>window.SITE_ENDPOINT=${JSON.stringify(S.formEndpoint ?? '')};window.SITE_EMAIL=${JSON.stringify(S.email)}</script>
<script src="${r('assets/ui-ar.js')}"></script>
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
${moments ? MOMENTS : ''}${ld}
</head>`;
}

/* ---------- navigation, footer ---------- */
const PROJ = projects.en, PROJA = projects.ar;
const cat0 = (p) => p.categories[0];
const navLinks = (root, onHome) => {
  const h = (id) => (onHome ? '' : root + 'index.html') + '#' + id;
  // projects panel: the first four in column one, the rest in column two, and one picture card
  const link = (i) => `<a href="${root}project/${PROJ[i].slug}.html"><b${A(PROJA[i].title, PROJ[i].title)}>${esc(PROJ[i].title)}</b><span${A(U(cat0(PROJ[i])), cat0(PROJ[i]))}>${esc(cat0(PROJ[i]))}</span></a>`;
  const idx = PROJ.map((_, i) => i);
  const feat = PROJ.findIndex((p) => p.image);
  const chev = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return `<nav class="nav__links" aria-label="Main"${AT('aria-label', 'Main', U('Main'))}>
      <div class="nav__item"><a class="nav__link" href="${h('about')}"${A(U('About'), 'About')}>About</a></div>
      <div class="nav__item">
        <a class="nav__link" href="${h('projects')}"><span${A(U('Projects'), 'Projects')}>Projects</span> ${chev}</a>
        <div class="nav__menu">
          <div class="wrap grid">
            <div class="menu-col span-3"><p class="t-label"${A(U('Selected Works.'), 'Selected Works.')}>Selected works</p>${idx.slice(0, 4).map(link).join('')}</div>
            <div class="menu-col span-3"><p class="t-label">&nbsp;</p>${idx.slice(4).map(link).join('')}</div>
            <a class="menu-card span-3 start-10" href="${root}project/${PROJ[feat].slug}.html">
              <div class="panel"><img class="frame__img" src="${root}${PROJ[feat].image.src}"${AT('alt', PROJ[feat].image.alt, PROJA[feat].image?.alt)} loading="lazy"></div>
              <span class="t-card"${A(PROJA[feat].title, PROJ[feat].title)}>${esc(PROJ[feat].title)}</span>
              <span class="t-small muted"${A(U(cat0(PROJ[feat])), cat0(PROJ[feat]))}>${esc(cat0(PROJ[feat]))}</span>
            </a>
          </div>
        </div>
      </div>
      <div class="nav__item"><a class="nav__link" href="${h('process')}"${A(U('Process'), 'Process')}>Process</a></div>
      <div class="nav__item"><a class="nav__link" href="${h('services')}"${A(U('Services'), 'Services')}>Services</a></div>
      <div class="nav__item"><a class="nav__link" href="${h('experience')}"${A(U('Experience'), 'Experience')}>Experience</a></div>
    </nav>`;
};
const MAIN_ACTION = 'Start a project';
const SMALLCAPS = /^(PCB|SMPS|EMC|DFM|DMM|SCADA|HMI|PLC|PID|MBD|CV|UART|I2C|LTspice|KiCad|MATLAB|Simulink|Altium|Designer|AVR|STM32|PIC|Git|Python|Raspberry|Pi|TIA|Portal|IPC|BMS|IoT|NDA|ELKO|EP|NTI|ITI)$/;
const sentence = (s) => s.replace(/[A-Za-z][A-Za-z']*/g, (w, off, all) => {
  const before = all.slice(0, off).trimEnd();
  const first = before === '' || /[.?!]$/.test(before);
  if (first || SMALLCAPS.test(w) || !/^[A-Z][a-z']+$/.test(w)) return w;
  return w[0].toLowerCase() + w.slice(1);
});
const XS = (tag, attrs, en) => X(tag, attrs, sentence(en), U(en));            // a heading: sentence case, Arabic from the dictionary
function nav(root, onHome, current) {
  return `<header class="nav">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top"${A(U('Skip to content'), 'Skip to content')}>Skip to content</a>
    <a class="nav__logo" href="${onHome ? '#top' : root + 'index.html'}"><img class="logo-mark" src="${root}favicon.svg" alt="" width="28" height="28"><span${A(SA.name, S.name)}>${esc(S.name)}</span></a>
    ${navLinks(root, onHome)}
    <div class="nav__actions">
      <button class="nav__link lang-toggle" id="lang-toggle" type="button" lang="ar" aria-label="Switch language to Arabic">عربي</button>
      <a class="btn btn--primary" href="${root}contact.html"${A(U(MAIN_ACTION), MAIN_ACTION)}>${MAIN_ACTION}</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu"${AT('aria-label', 'Menu', 'القائمة')}><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
  </div>
</header>`;
}

function footer(root, onHome) {
  const h = (id) => (onHome ? '' : root + 'index.html') + '#' + id;
  const col = (title, ar, items) => `<div class="span-2 footer__col"><h3${A(ar, title)}>${esc(title)}</h3><ul>${items.join('')}</ul></div>`;
  const li = (href, en, ar, ext = '') => `<li><a href="${href}"${ext}${A(ar, en)}>${esc(en)}</a></li>`;
  return `<footer class="footer closing" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--type">
      <div class="section-head">
        ${XS('h2', 'id="close-h"', "Have an Idea? Let's Build It.")}
        ${XU('p', 'class="t-lead"', "Whether you need a custom PCB, a complete electronics solution, or an embedded system, let's discuss how we can bring your project to life.")}
      </div>
      <a class="btn btn--primary btn--xl" href="${root}contact.html"${A(U(MAIN_ACTION), MAIN_ACTION)}>${MAIN_ACTION}${arrow}</a>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4">
          <a class="nav__logo" href="${onHome ? '#top' : root + 'index.html'}"><img class="logo-mark" src="${root}favicon.svg" alt="" width="28" height="28"><span${A(SA.name, S.name)}>${esc(S.name)}</span></a>
          <p class="footer__lede"${A(SA.location, S.location)}>${esc(S.location)}</p>
        </div>
        ${col('Pages', 'الصفحات', [li(h('about'), 'About', U('About')), li(h('projects'), 'Projects', U('Projects')), li(h('process'), 'Process', U('Process')), li(h('services'), 'Services', U('Services')), li(h('experience'), 'Experience', U('Experience'))])}
        ${col('Contact', U('Contact'), [li(h('hire'), 'Contact', U('Contact')), li(root + 'contact.html', 'Request Form', U('Request Form')), li('mailto:' + S.email, 'Email', U('Email')), li(root + S.cv, 'Download My CV', U('Download My CV'))])}
        ${col('Links', U('Links'), [li(S.linkedin, 'LinkedIn', 'LinkedIn', ' target="_blank" rel="noopener noreferrer"'), li(S.github, 'GitHub', 'GitHub', ' target="_blank" rel="noopener noreferrer"')])}
        <div class="span-2 footer__col"><h3${A(U('Tools'), 'Tools')}>Tools</h3><p class="t-small muted">Product names and logos are trademarks of their owners.</p></div>
      </div>
      <div class="footer__legal">
        <span>&copy; ${YEAR} <span${A(SA.fullName, S.fullName)}>${esc(S.fullName)}</span></span>
        <a class="link" href="${onHome ? '#top' : root + 'index.html#top'}"${A(U('Back to Top'), 'Back to Top')}>Back to Top</a>
      </div>
    </div>
  </div>
</footer>`;
}
const SCRIPTS = (root, moments) => `<script type="module" src="${root}assets/site.js"></script>
<script type="module" src="${root}assets/system.js"></script>
<script type="module" src="${root}assets/motion/motion.js"></script>
<script type="module" src="${root}assets/layout/layout.js"></script>
</body>
</html>
`;

/* ---------- home: sections ---------- */
const years = (since) => { const m = /^(\d{4})-(\d{2})/.exec(since); if (!m) return 0; const t = new Date(); return Math.max(0, Math.floor(((t.getFullYear() - +m[1]) * 12 + (t.getMonth() + 1 - +m[2])) / 12)); };
const figures = () => {
  const out = [];
  stats.en.forEach((s, i) => {
    const a = stats.ar[i];
    if (s.hidden) return;
    let v = 0;
    if (s.source === 'since') v = years(s.since);
    else if (s.source === 'value') v = s.value ?? 0;
    else if (s.source === 'projects') v = PROJ.filter((p) => (!s.match?.category || p.categories.includes(s.match.category)) && (!s.match?.tag || (p.tags ?? []).includes(s.match.tag))).length;
    else if (s.source === 'live') { out.push({ s, a, live: true, v: 0 }); return; }
    if (v > 0) out.push({ s, a, v });
  });
  return out;
};

function hero() {
  const p = about.en;
  return `<section class="hero hero--split" id="home" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        <p class="hero__kicker"><span class="dot" aria-hidden="true"></span><span${A(SA.availability.label, S.availability.label)}>${esc(S.availability.label)}</span> · <span${A(SA.roleAvailability.label, S.roleAvailability.label)}>${esc(S.roleAvailability.label)}</span></p>
        <h1 id="hero-h"${A(SA.name, S.name)}>${esc(S.name)}</h1>
        <p class="hero__role"${A(SA.title, S.title)}>${esc(S.title)}</p>
        <p class="hero__lead"${A(SA.description, S.description)}>${esc(S.description)}</p>
        <div class="btn-row"><a class="btn btn--primary" href="contact.html"${A(U(MAIN_ACTION), MAIN_ACTION)}>${MAIN_ACTION}${arrow}</a><a class="btn btn--secondary" href="#projects"${A(U('Explore My Work'), 'Explore My Work')}>Explore my work</a></div>
        <p class="hero__links"><a class="link" href="contact.html?service=employment"${A(U('Offer a Role'), 'Offer a Role')}>Offer a role</a><a class="link" href="${S.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a class="link" href="${S.github}" target="_blank" rel="noopener noreferrer">GitHub</a><a class="link" href="mailto:${S.email}">${S.email}</a></p>
      </div>
      <div class="hero__media span-6 start-7">
        <img src="images/portrait.webp" data-ar-src="images/portrait-ar.webp"${AT('alt', 'Portrait of ' + S.name, U('Portrait of {name}').replace('{name}', SA.name))} style="--ly-pos: 50% 8%" width="1024" height="1536" fetchpriority="high">
      </div>
    </div></div>
  </section>`;
}

function aboutSection() {
  const E = about.en, R = about.ar;
  // the paragraph about the field fault becomes the statement section; the rest stay here
  const stmtIdx = E.paragraphs.findIndex((t) => /misbehaves/.test(t));
  const paras = E.paragraphs.map((t, i) => [t, R.paragraphs[i], i]).filter(([, , i]) => i !== stmtIdx);
  const f = figures();
  const rowF = (x) => `<li><span class="rows__name"><span${A(x.a.label, x.s.label)}>${esc(x.s.label)}</span><small${A(x.a.note, x.s.note)}>${esc(x.s.note)}</small></span><span class="rows__value"${x.live ? ' data-live-count' : ''}${x.s.source === 'since' ? ` data-since="${x.s.since}"` : ''} data-suffix="${esc(x.s.suffix ?? '')}">${x.live ? '' : x.v + esc(x.s.suffix ?? '')}</span></li>`;
  const live = f.find((x) => x.live);
  return `<section class="section g2" id="about" aria-labelledby="about-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head">${X('h2', 'id="about-h"', sentence(E.heading), R.heading)}</div>
        <div class="grid grid--top fill">
          <div class="span-6 prose">${paras.map(([t, a]) => `<p${A(a, t)}>${esc(t)}</p>`).join('')}</div>
          <div class="frame frame--photo frame--fill span-6 start-7"><img class="frame__img" src="images/projects/solar-pcb-3d.webp"${AT('alt', PROJ[1].image.alt, PROJA[1].image?.alt)} loading="lazy"></div>
        </div>
      </div>
      <div class="grid grid--top">
        <ul class="rows span-6">${E.facts.map((x, i) => `<li><span class="rows__name"><span${A(R.facts[i].label, x.label)}>${esc(x.label)}</span><small${A(R.facts[i].value, x.value)}>${esc(x.value)}</small></span></li>`).join('')}</ul>
        <ul class="rows span-6 start-7" aria-label="Key figures"${AT('aria-label', 'Key figures', U('Key figures'))} id="figures">${f.filter((x) => !x.live).map(rowF).join('')}${live ? rowF(live).replace('<li>', '<li hidden data-live-row>') : ''}</ul>
      </div>
    </div>
  </section>`;
}

function statement() {
  const t = about.en.paragraphs.find((x) => /misbehaves/.test(x));
  const i = about.en.paragraphs.indexOf(t);
  const a = about.ar.paragraphs[i];
  const strong = (s, w) => esc(s).replace(w, `<strong>${w}</strong>`);
  return `<section class="section statement" id="field" data-moment="word-highlight" aria-label="${esc(sentence(about.en.heading))}"${AT('aria-label', sentence(about.en.heading), sentence(about.ar.heading))}>
    <div class="wrap">
      <p class="mo-wh__text" data-ar-html="${esc(strong(a, a.match(/الفيزيائي|مادي/)?.[0] ?? 'السبب المادي'))}">${strong(t, 'physical cause')}</p>
    </div>
  </section>`;
}

const ICONS = { 'KiCad': 'kicad', 'Python': 'python', 'Raspberry Pi': 'raspberry-pi', 'C / C++': 'c-plusplus', 'Git': 'git', 'STM32': 'stmicroelectronics', 'Siemens TIA Portal': 'siemens' };
function expertise() {
  const rows = skills.en.map((g, gi) => {
    const R = skills.ar[gi];
    return `<div class="ex-row"><h3${A(R.group, g.group)}>${esc(g.group)}</h3><ul aria-label="${esc(g.group)}: tools and skills"${AT('aria-label', g.group + ': tools and skills', U('{name}: tools and skills').replace('{name}', R.group))}>${g.items.map((it, i) => {
      const ic = ICONS[it];
      return `<li dir="auto">${ic ? `<img class="ic" src="assets/icons/${ic}.svg" alt="" width="18" height="18">` : ''}<span${A(R.items[i], it)}>${esc(it)}</span></li>`;
    }).join('')}</ul></div>`;
  }).join('');
  return `<section class="section" id="expertise" aria-labelledby="expertise-h">
    <div class="wrap grid grid--top">
      <div class="span-6 stack-5">
        <div class="section-head">${XS('h2', 'id="expertise-h"', 'Technical Expertise')}${XU('p', '', 'The tools and disciplines I use day to day, taken from my CV.')}</div>
        <div class="ex-table">${rows}</div>
      </div>
      <div class="span-6 start-7 frame frame--photo frame--fill ex-photo"><img class="frame__img" src="images/projects/core-pcb-top.webp" alt="" loading="lazy"></div>
    </div>
  </section>`;
}

const FILTERS = ['All Projects', 'PCB Design', 'Embedded Systems', 'Electronics'];
const ELEC = ['Electronics Development', 'Battery Management Systems', 'IoT Projects', 'Hardware Prototyping', 'Complete Electronics Solutions'];
const isNda = (p) => !!p.nda || p.categories.includes('NDA Protected');
function tile(p, pa, root = '', ratioClass = '') {
  const flt = ['All Projects', ...(p.categories.includes('PCB Design') ? ['PCB Design'] : []), ...(p.categories.includes('Embedded Systems') ? ['Embedded Systems'] : []), ...(p.categories.some((c) => ELEC.includes(c)) ? ['Electronics'] : [])];
  const catA = pa.categories ?? p.categories;
  const facts = `${p.categories[0]} · ${p.tech.join(', ')}`;
  const factsA = `${U(p.categories[0])} · ${p.tech.join(', ')}`;
  if (isNda(p)) {
    return `<article class="tile tile--nda" data-filter="${flt.join('|')}|NDA Protected"><div class="tile__media tile__media--mono"><span>NDA</span></div>
      <div class="tile__head">${XU('h3', '', 'Confidential Engineering Project')}</div>
      ${XU('p', '', 'This project is protected by a Non-Disclosure Agreement. Technical documentation, design files, and visual materials cannot be publicly disclosed.')}
      ${XU('p', 'class="tile__facts"', 'Further project information may be discussed privately, subject to applicable confidentiality restrictions.')}</article>`;
  }
  const media = p.image
    ? `<div class="tile__media"><img src="${root}${p.image.src}"${AT('alt', p.image.alt, pa.image?.alt)} loading="lazy"></div>`
    : `<div class="tile__media tile__media--mono" aria-hidden="true"><span>${esc(p.monogram ?? p.title.slice(0, 3))}</span></div>`;
  return `<a class="tile${ratioClass}" href="${root}project/${p.slug}.html" data-filter="${flt.join('|')}" aria-label="View project: ${esc(p.title)}"${AT('aria-label', 'View project: ' + p.title, U('View project: {title}').replace('{title}', pa.title))}>
        ${media}
        <div class="tile__head"><h3${A(pa.title, p.title)}>${esc(p.title)}</h3></div>
        <p${A(pa.summary, p.summary)}>${esc(p.summary)}</p>
        <p class="tile__facts"${A(factsA, facts)}>${esc(facts)}</p>
        <span class="link"${A(U('View Project'), 'View Project')}>View project</span>
      </a>`;
}
function projectsSection() {
  const cards = PROJ.map((p, i) => [p, PROJA[i]]);
  const first = cards.slice(0, 3).map(([p, a]) => tile(p, a).replace('class="tile"', 'class="tile span-4"').replace('class="tile tile--nda"', 'class="tile tile--nda span-4"')).join('\n      ');
  const rest = cards.slice(3).map(([p, a]) => tile(p, a).replace('class="tile"', 'class="tile span-3"').replace('class="tile tile--nda"', 'class="tile tile--nda span-3"')).join('\n      ');
  const flt = FILTERS.filter((f) => f !== 'NDA Protected');
  return `<section class="section g2" id="projects" aria-labelledby="projects-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head section-head--row">
          <div>${XS('h2', 'id="projects-h"', 'Selected Works.')}${XU('p', '', 'Engineering solutions built with precision, creativity, and technical excellence.')}</div>
          <div class="filters" role="group" aria-label="Filter projects"${AT('aria-label', 'Filter projects', U('Filter projects'))}>${flt.map((f, i) => `<button class="pill" type="button" data-filter-btn="${f}" aria-pressed="${i === 0}"${A(U(f), f)}>${esc(sentence(f))}</button>`).join('')}</div>
        </div>
        <div class="grid grid--top" data-projects>
      ${first}
        </div>
      </div>
      <div class="grid grid--top" data-projects>
      ${rest}
      </div>
    </div>
  </section>`;
}

const STEP_IMG = [
  ['images/projects/solar-simulink.webp', 'Top-level Simulink block diagram of the solar tracker system', 'مخطط كتل Simulink للنظام الشمسي'],
  ['images/projects/core-schematic.webp', 'Rev A schematic of the CORE-328PB', 'مخطط الدائرة Rev A للوحة CORE-328PB'],
  ['images/projects/fan-pcb-layout.webp', 'Top copper layer of the fan board', 'الطبقة النحاسية العلوية للوحة المروحة'],
  ['images/projects/core-pcb-3d.webp', '3D render of the CORE-328PB module, top side', 'تصيير ثلاثي الأبعاد لوحدة CORE-328PB']
];
function process() {
  const E = work.en, R = work.ar;
  return `<section class="section" id="process" style="--h: 2" data-moment="pinned-chapters" aria-labelledby="process-h">
    <div class="wrap mo-pc__grid">
      <div class="mo-pc__text">
        ${X('h2', 'id="process-h"', sentence(E.heading), R.heading)}
        <ol class="mo-pc__steps">${E.steps.map((s, i) => `
          <li class="mo-pc__step">
            <h3><span class="step-num">0${i + 1}</span> <span${A(R.steps[i].title, s.title)}>${esc(s.title)}</span></h3>
            <p${A(R.steps[i].text, s.text)}>${esc(s.text)}</p>
            <figure class="mo-pc__visual"><img src="${STEP_IMG[i][0]}"${AT('alt', STEP_IMG[i][1], STEP_IMG[i][2])} width="1600" height="1000" loading="lazy"></figure>
          </li>`).join('')}
        </ol>
      </div>
      <div class="mo-pc__visuals frame"></div>
    </div>
  </section>`;
}

const SERVICE_IMG = { pcb: 'images/projects/fan-pcb-3d-top.webp', complete: 'images/projects/solar-pcb-3d.webp', embedded: 'images/projects/core-pcb-top.webp', custom: 'images/projects/solar-simulink.webp', collab: 'images/projects/core-schematic.webp' };
function servicesSection() {
  const E = services.en, R = services.ar;
  const card = (s, i, span) => `<article class="card card--row card--open ${span}">
          <h3${A(R[i].name, s.name)}><span class="step-num">0${i + 1}</span> ${esc(s.name)}</h3>
          <p${A(R[i].text, s.text)}>${esc(s.text)}</p>
          <ul class="bullets" aria-label="${esc(s.name)}: what is included"${AT('aria-label', s.name + ': what is included', U('{name}: what is included').replace('{name}', R[i].name))}>${s.capabilities.map((c, k) => `<li${A(R[i].capabilities[k], c)}>${esc(c)}</li>`).join('')}</ul>
          <a class="link" href="contact.html?service=${s.id}"${AT('aria-label', 'Request this service: ' + s.name, U('Request this service: {name}').replace('{name}', R[i].name))}${A(U('Request This Service'), 'Request This Service')}>Request this service</a>
          <div class="panel"><img class="frame__img" src="${SERVICE_IMG[s.id]}" alt="" loading="lazy"></div>
        </article>`;
  return `<section class="section g2" id="services" aria-labelledby="services-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head">${XS('h2', 'id="services-h"', 'Engineering Services.')}${XU('p', '', 'From individual PCB designs to complete electronic products, I provide engineering solutions tailored to your requirements.')}</div>
        <div class="grid grid--top">${E.slice(0, 2).map((s, i) => card(s, i, 'span-6')).join('\n        ')}</div>
      </div>
      <div class="grid grid--top">${E.slice(2).map((s, i) => card(s, i + 2, 'span-4')).join('\n        ')}</div>
    </div>
  </section>`;
}

function experience() {
  const E = exp.en, R = exp.ar;
  const entry = (e, a) => `<li><span class="rows__name"><span${A(a.role, e.role)}>${esc(e.role)}</span><small${A(a.org, e.org)}>${esc(e.org)}</small></span><span class="rows__value rows__date"${A(a.date, e.date)}>${esc(e.date)}</span>${e.text ? `<p${A(a.text, e.text)}>${esc(e.text)}</p>` : ''}<p class="tags">${e.skills.map((k, i) => `<span${A(a.skills?.[i], k)}>${esc(k)}</span>`).join('')}</p></li>`;
  const grp = (g, gi) => `<div class="exp-group stack-4"><h3${A(R[gi].group, sentence(g.group))}>${esc(sentence(g.group))}</h3><ul class="rows">${g.entries.map((e, i) => entry(e, R[gi].entries[i])).join('')}</ul></div>`;
  return `<section class="section g2" id="experience" aria-labelledby="experience-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head section-head--row"><div>${XS('h2', 'id="experience-h"', 'Professional Journey.')}</div><a class="link" href="${S.cv}" download${A(U('Download My CV'), 'Download My CV')}>Download my CV</a></div>
        <div class="grid grid--top">
          <div class="span-6">${grp(E[0], 0)}</div>
          <div class="span-6 start-7">${grp(E[1], 1)}</div>
        </div>
      </div>
      <div class="grid grid--top">
        <div class="span-6">${grp(E[2], 2)}</div>
        <div class="span-6 start-7 exp-photo"><img src="images/projects/solar-simulink.webp" alt="" loading="lazy"></div>
      </div>
    </div>
  </section>`;
}

const TOPICS = [['question', 'A question'], ['project', 'A project or quote'], ['hiring', 'Hiring me (job or contract)'], ['other', 'Something else']];
function hire() {
  return `<section class="section" id="hire" aria-labelledby="hire-h">
    <div class="wrap grid grid--top">
      <div class="span-6 stack-5">
        <div class="section-head">${XS('h2', 'id="hire-h"', 'Send a quick message')}${XU('p', '', 'Project and hiring requests go through the full request form, so I get the details I need to reply properly.')}</div>
        <div class="btn-row"><a class="link" href="mailto:${S.email}"${A(U('Email Me'), 'Email Me')}>Email me</a></div>
      <div class="hire__form">
        <form class="form" data-quick data-endpoint="" action="mailto:${S.email}" method="post" enctype="text/plain" novalidate aria-label="Quick message"${AT('aria-label', 'Quick message', U('Quick message'))}>
          <div class="field"><label for="q-topic"${A(U('I am writing about'), 'I am writing about')}>I am writing about</label>
            <select id="q-topic" name="Topic">${TOPICS.map(([v, l], i) => `<option value="${v}"${A(U(l), l)}${i === 0 ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
          <div class="notice" id="q-notice" role="status" hidden><p></p><a class="btn btn--secondary btn--sm" href="contact.html"${A(U('Open the request form'), 'Open the request form')}>Open the request form</a></div>
          <div class="field-row">
            <div class="field"><label for="q-name"${A(U('Name'), 'Name')}>Name</label><input id="q-name" name="Name" type="text" autocomplete="name" required aria-describedby="q-name-e"><p class="field__error" id="q-name-e" hidden${A(U('Enter your name.'), 'Enter your name.')}>Enter your name.</p></div>
            <div class="field"><label for="q-email"${A(U('Email'), 'Email')}>Email</label><input id="q-email" name="Email" type="email" autocomplete="email" inputmode="email" required aria-describedby="q-email-e"><p class="field__error" id="q-email-e" hidden${A(U('Enter a valid email address, like name@company.com.'), 'Enter a valid email address, like name@company.com.')}>Enter a valid email address, like name@company.com.</p></div>
          </div>
          <div class="field"><label for="q-message"${A(U('Message'), 'Message')}>Message</label><textarea id="q-message" name="Message" rows="4" required aria-describedby="q-message-e"></textarea><p class="field__error" id="q-message-e" hidden${A(U('Write a short message.'), 'Write a short message.')}>Write a short message.</p></div>
          <div class="trap" aria-hidden="true"><label for="q-website">Website</label><input id="q-website" name="botcheck" type="text" tabindex="-1" autocomplete="off"></div>
          <div class="btn-row"><button class="btn btn--primary" type="submit"${A(U('Send Message'), 'Send Message')}>Send message</button></div>
          <p class="form__status" role="status" data-form-status></p>
        </form>
        <div class="form__done" hidden role="status"><h3${A(U('Message sent.'), 'Message sent.')}>Message sent.</h3><p data-done-text></p><button class="btn btn--secondary" type="button" data-again${A(U('Send another message'), 'Send another message')}>Send another message</button></div>
      </div>
      </div>
      <div class="span-6 start-7 frame frame--photo frame--fill hire__photo"><img class="frame__img" src="images/projects/fan-pcb-3d.webp"${AT('alt', PROJ[2].image.alt, PROJA[2].image?.alt)} loading="lazy"></div>
    </div>
  </section>`;
}

const jsonLd = () => `<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'Person', name: S.fullName, alternateName: S.name, jobTitle: 'Electronics Engineer', url: S.url, image: ORIGIN + '/share.jpg', address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' }, alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Ain Shams University' }, { '@type': 'CollegeOrUniversity', name: 'Higher Technological Institute' }], knowsAbout: ['PCB design', 'Power electronics', 'Embedded systems', 'Altium Designer'], sameAs: [S.github, S.linkedin] },
  { '@type': 'WebSite', name: S.name, url: S.url }] }, null, 2)}
</script>`;

function home() {
  const title = `${S.name} | Electronics Engineer, PCB Designer`;
  const desc = 'Abdelrahman Hesham is an electronics engineer in Cairo. PCB design, power electronics and embedded systems, from schematic to a working unit. Available for selected projects.';
  return head({ title, desc, moments: true, ld: jsonLd(), canonical: '' }) + `
<body>
<!-- type: service. deal: hero split, nav-mega, close-type, footer-columns, rhythm space, buttons arrow, mark: the client's AH logo.
     palette clay-pine (solder-mask green on a warm board-grey stone), type schibsted (Arabic: IBM Plex Sans Arabic), radius soft.
     moments: word-highlight (the field-fault statement), pinned-chapters (the process, four steps with the client's own drawings). -->
${nav('', true)}
<noscript><p class="noscript">${esc(S.title)}. ${esc(S.location)}. <a href="mailto:${S.email}">${S.email}</a> · <a href="${S.linkedin}">LinkedIn</a> · <a href="${S.github}">GitHub</a></p></noscript>
<main id="top">
  ${hero()}
  ${aboutSection()}
  ${statement()}
  ${expertise()}
  ${projectsSection()}
  ${process()}
  ${servicesSection()}
  ${experience()}
  ${hire()}
</main>
${footer('', true)}
<nav class="actionbar" aria-label="Quick actions"><a class="btn btn--primary" href="contact.html"${A(U(MAIN_ACTION), MAIN_ACTION)}>${MAIN_ACTION}</a></nav>
` + SCRIPTS('', true);
}

/* ---------- project pages ---------- */
const SEC = [['overview', 'Project Overview'], ['objectives', 'Project Objectives'], ['problem', 'Problem Statement'], ['challenges', 'Engineering Challenges'], ['solution', 'Proposed Solution'], ['architecture', 'Hardware Architecture'], ['circuit', 'Circuit Design'], ['pcb', 'PCB Design'], ['components', 'Components Used'], ['firmware', 'Firmware and Software'], ['testing', 'Testing and Validation'], ['results', 'Final Results'], ['tools', 'Technologies and Tools']];
function projectPage(i) {
  const p = PROJ[i], a = PROJA[i], root = '../';
  const title = `${p.title}: ${p.categories[0]} by ${S.name}`;
  const desc = p.summary;
  const sections = SEC.map(([k, label]) => {
    const v = p.sections?.[k]; if (!v || (Array.isArray(v) && !v.length)) return '';
    const va = a.sections?.[k] ?? v;
    const body = Array.isArray(v) ? `<ul class="bullets bullets--lg">${v.map((x, n) => `<li${A(va[n], x)}>${esc(x)}</li>`).join('')}</ul>` : `<p class="measure"${A(va, v)}>${esc(v)}</p>`;
    return `<div class="detail-sec grid grid--top" aria-labelledby="sec-${k}"><h2 class="span-4" id="sec-${k}"${A(U(label), sentence(label))}>${esc(sentence(label))}</h2><div class="span-8">${body}</div></div>`;
  }).join('\n      ');
  const gal = (p.gallery ?? []).map((g, n) => `<a class="tile" href="${root}${g.src}" target="_blank" rel="noopener"${AT('aria-label', 'Open image: ' + g.alt, U('Open image: {name}').replace('{name}', a.gallery?.[n]?.alt ?? g.alt))}><div class="tile__media tile__media--contain"><img src="${root}${g.src}"${AT('alt', g.alt, a.gallery?.[n]?.alt)} loading="lazy"></div></a>`).join('');
  const links = (p.links ?? []).map((l, n) => `<a class="btn btn--secondary" href="${l.href}" target="_blank" rel="noopener noreferrer"${A(a.links?.[n]?.label, l.label)}>${esc(l.label)}</a>`).join('');
  const rel = (p.related ?? []).map((s) => PROJ.findIndex((x) => x.slug === s)).filter((n) => n >= 0);
  const relHtml = rel.length ? `<div class="detail-block"><h2${A(U('Related Projects'), 'Related Projects')}>Related projects</h2><div class="grid grid--top rel">${rel.map((n) => tile(PROJ[n], PROJA[n], root).replace('class="tile"', 'class="tile span-6"').replace('class="tile tile--nda"', 'class="tile tile--nda span-6"')).join('')}</div></div>` : '';
  return head({ title, desc, root, canonical: `project/${p.slug}.html` }) + `
<body class="inner">
${nav(root, false)}
<main id="top" class="inner-main">
  <div class="wrap detail">
    <a class="back link" href="${root}index.html#projects"${A(U('All projects'), 'All projects')}>All projects</a>
    <header class="detail-head grid grid--top">
      <div class="span-7">
        <p class="t-label muted">${p.categories.map((c, n) => `<span${A(U(c), c)}>${esc(c)}</span>`).join(' / ')}</p>
        <h1${A(a.title, p.title)}>${esc(p.title)}</h1>
        <p class="t-lead"${A(a.summary, p.summary)}>${esc(p.summary)}</p>
        ${p.status ? `<p class="status-line"><b${A(U('Status'), 'Status')}>Status</b> <span${A(a.status, p.status)}>${esc(p.status)}</span></p>` : ''}
      </div>
    </header>
    ${p.image ? `<div class="frame frame--photo detail-hero"><img class="frame__img" src="${root}${p.image.src}"${AT('alt', p.image.alt, a.image?.alt)} fetchpriority="high"></div>` : `<div class="frame detail-hero detail-hero--mono" aria-hidden="true"><span>${esc(p.monogram ?? '')}</span></div>`}
    <div class="detail-body">
      ${sections}
    </div>
    ${gal ? `<div class="detail-block"><h2${A(U('Project images'), 'Project images')}>Project images</h2><div class="grid grid--top gallery">${gal}</div></div>` : ''}
    ${links ? `<div class="btn-row detail-links">${links}</div>` : ''}
    ${relHtml}
    <div class="detail-cta">
      <p class="t-lead"${A(U('Have a similar project in mind?'), 'Have a similar project in mind?')}>Have a similar project in mind?</p>
      <div class="btn-row"><a class="btn btn--primary" href="${root}contact.html"${A(U(MAIN_ACTION), MAIN_ACTION)}>${MAIN_ACTION}${arrow}</a><a class="btn btn--secondary" href="${root}index.html#projects"${A(U('See all projects'), 'See all projects')}>See all projects</a></div>
    </div>
  </div>
</main>
${footer(root, false)}
<nav class="actionbar" aria-label="Quick actions"><a class="btn btn--primary" href="${root}contact.html"${A(U(MAIN_ACTION), MAIN_ACTION)}>${MAIN_ACTION}</a></nav>
` + SCRIPTS(root, false);
}

/* ---------- the request page (the multi-step form) ---------- */
function contact() {
  const title = `Request form: start a project with ${S.name}`;
  const desc = 'Send a project, hiring or collaboration request. The form asks for scope, requirements, timeline and budget so the reply can be specific.';
  const cfg = { Ec: req.Ec, bi: req.bi, Jl: req.Jl, Wp: req.Wp, Hp: req.Hp, Vp: req.Vp, qp: req.qp, Qp: req.Qp, Yp: req.Yp, Kp: req.Kp, bp: req.bp, email: S.email, endpoint: S.formEndpoint ?? '', ui: D };
  // one set of fields; request.js sets each label and placeholder for the chosen service
  const f = (id, input, cls = '') => `<div class="field${cls ? ' ' + cls : ''}" data-field="${id}"><label for="f-${id}"><span data-lab></span> <em data-opt data-l="(optional)">(optional)</em></label>${input}<p class="field__error" id="e-${id}" hidden></p></div>`;
  const sel = (id, opts) => `<select id="f-${id}" name="${id}" aria-describedby="e-${id}"><option value="" data-first></option>${opts.map((o) => `<option value="${esc(o)}" data-l="${esc(o)}">${esc(o)}</option>`).join('')}</select>`;
  const inp = (id, type = 'text', ac = 'off') => `<input id="f-${id}" name="${id}" type="${type}" autocomplete="${ac}"${type === 'email' ? ' inputmode="email"' : ''}${type === 'tel' ? ' inputmode="tel"' : ''} aria-describedby="e-${id}">`;
  const ta = (id, rows) => `<textarea id="f-${id}" name="${id}" rows="${rows}" aria-describedby="e-${id}"></textarea>`;
  return head({ title, desc, canonical: 'contact.html' }) + `
<body class="inner">
${nav('', false)}
<main id="top" class="inner-main">
  <div class="wrap detail">
    <a class="back link" href="index.html" data-l="Back to the portfolio">Back to the portfolio</a>
    <div class="grid grid--top req">
      <aside class="span-5 req__side">
        <p class="t-label muted" id="req-eyebrow"></p>
        <h1 id="req-title"></h1>
        <p class="t-lead" id="req-lead"></p>
        <p class="notice" id="req-notice" hidden></p>
        <ul class="rows" id="req-include"></ul>
      </aside>
      <div class="span-6 start-7 req__panel">
        <ol class="steps" id="steps" aria-label="Form progress" data-l-aria="Form progress"></ol>
        <form class="form" id="flow" data-flow novalidate aria-label="Project inquiry" data-l-aria="Project inquiry">
          <div class="trap" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
          <div class="step-body" data-step="0">
            <h2 tabindex="-1" data-l="What do you need?">What do you need?</h2>
            <div class="choices" role="radiogroup" aria-label="What do you need?" data-l-aria="What do you need?">${req.Jl.map((s) => `<label class="choice"><input type="radio" name="service" value="${s.id}"><span class="choice-t" data-l="${esc(s.label)}">${esc(s.label)}</span><span class="choice-h" data-l="${esc(s.hint)}">${esc(s.hint)}</span></label>`).join('')}</div>
            <p class="field__error" id="e-service" hidden></p>
          </div>
          <div class="step-body" data-step="1" hidden>
            <h2 tabindex="-1" id="s1-title"></h2>
            ${f('projectName', inp('projectName'))}
            <div class="field-row" data-emp hidden>${f('employmentType', sel('employmentType', req.Qp))}${f('workMode', sel('workMode', req.Yp))}</div>
            <div data-emp hidden>${f('location', inp('location'))}</div>
            ${f('description', ta('description', 5))}
            ${f('requirements', ta('requirements', 3))}
            <div data-std>${f('stage', sel('stage', req.Hp))}</div>
          </div>
          <div class="step-body" data-step="2" hidden>
            <h2 tabindex="-1" data-l="Details">Details</h2>
            <p class="t-small" data-emp hidden data-l="Sharing the offered range lets me reply with a clear answer sooner. Please say whether it is net (after tax) or gross.">Sharing the offered range lets me reply with a clear answer sooner. Please say whether it is net (after tax) or gross.</p>
            <div class="field-row">${f('budget', inp('budget'))}${f('timeline', inp('timeline'))}</div>
            <div class="field-row" data-emp hidden>${f('currency', `<select id="f-currency" name="currency" aria-describedby="e-currency">${req.Kp.map((k) => `<option value="${k}"${k === 'USD' ? ' selected' : ''}>${k}</option>`).join('')}</select>`)}${f('payBasis', sel('payBasis', req.bp))}</div>
            <div data-contract hidden>${f('contractLength', inp('contractLength'))}</div>
            <div data-emp hidden>${f('hiringProcess', inp('hiringProcess'))}</div>
            ${f('extra', ta('extra', 4))}
          </div>
          <div class="step-body" data-step="3" hidden>
            <h2 tabindex="-1" data-l="Your contact details">Your contact details</h2>
            <div class="field-row"><div data-field-wrap>${f('company', inp('company', 'text', 'organization'))}</div><div data-emp hidden>${f('companySite', inp('companySite', 'url', 'url'))}</div></div>
            <div class="field-row">${f('name', inp('name', 'text', 'name'))}${f('email', inp('email', 'email', 'email'))}</div>
            <div class="field-row" data-emp hidden>${f('contactRole', inp('contactRole'))}${f('phone', inp('phone', 'tel', 'tel'))}</div>
            <p class="t-small muted" data-l="Your details are used only to reply to this request.">Your details are used only to reply to this request.</p>
          </div>
          <div class="step-body" data-step="4" hidden>
            <h2 tabindex="-1" id="s4-title"></h2>
            <dl class="review" id="review"></dl>
            <p class="notice" id="flow-mailto" role="status" hidden></p>
            <p class="notice is-error" id="flow-error" role="alert" hidden></p>
          </div>
          <div class="form-nav">
            <button class="btn btn--secondary" type="button" id="flow-back" hidden data-l="Back">Back</button>
            <button class="btn btn--primary" type="submit" id="flow-next" data-l="Continue">Continue</button>
          </div>
          <p class="form__status" role="status" data-form-status></p>
        </form>
        <div class="form__done" id="flow-done" hidden role="status"><h2 id="done-title" tabindex="-1"></h2><p id="done-text"></p><button class="btn btn--secondary" type="button" id="flow-again" data-l="Send another request">Send another request</button></div>
      </div>
    </div>
  </div>
</main>
${footer('', false)}
<script>window.REQ=${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
` + SCRIPTS('', false).replace('<script type="module" src="assets/site.js"></script>', '<script type="module" src="assets/site.js"></script>\n<script type="module" src="assets/request.js"></script>');
}

/* ---------- write ---------- */
fs.mkdirSync('project', { recursive: true });
fs.writeFileSync('index.html', home());
fs.writeFileSync('contact.html', contact());
PROJ.forEach((p, i) => fs.writeFileSync(`project/${p.slug}.html`, projectPage(i)));
// old addresses keep working: the two older form pages send visitors to the new request form
const redirect = (to, label) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${label}</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${ORIGIN}/contact.html"><script>location.replace(${JSON.stringify(to)}+(location.search?(${JSON.stringify(to)}.indexOf("?")>-1?"&":"?")+location.search.slice(1):""))</script></head><body><p><a href="${to}">${label}</a></p></body></html>\n`;
fs.writeFileSync('project-inquiry.html', redirect('contact.html', 'Request form'));
fs.writeFileSync('employment-opportunity.html', redirect('contact.html?service=employment', 'Request form'));
const urls = ['', 'contact.html', ...PROJ.map((p) => `project/${p.slug}.html`)];
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${ORIGIN}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('assets/ui-ar.js', 'window.SITE_UI=' + JSON.stringify(D) + ';\n');
console.log('built', 2 + PROJ.length, 'pages');
