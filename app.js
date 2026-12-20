import { projects, jobs, leadership, certs, education, GH } from './data.js?v=1797745717';
import { mountScene, mountHero } from './scenes.js?v=1797745717';
import { mountDemo } from './demos.js?v=1797745717';
import { createStars } from './stars.js?v=1797745717';
const RESUME = 'Adarsh_Balaji_Resume.pdf';
const DEFAULT_ACC = '#22d3ee';
const CAT_ACC = { hw: '#ff9f43', sw: '#22d3ee' };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), prog = $('.progress'), root = document.documentElement;
const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const logo = (k, alt) => `<img src="logos/${k}.webp" alt="${alt}" loading="lazy" decoding="async">`;
const arrow = '<span class="arr" aria-hidden="true">→</span>';
const repoUrl = p => p.repoUrl || (p.repo ? `${GH}/${p.repo}` : '');
const ghBtn = p => repoUrl(p) ? `<a class="pill solid mag" href="${repoUrl(p)}" target="_blank" rel="noopener">View code on GitHub ${arrow}</a>` : '';
let scenes = [], cleanups = [];

// ---------- pages ----------
const card = (p, i) => `
  <a class="card tilt reveal cat-${p.tag}" href="#/work/${p.slug}" data-tag="${p.tag}" data-slug="${p.slug}">
    <span class="num">${String(i + 1).padStart(2, '0')} · ${p.tagLabel}</span><span class="cdate">${p.date}</span>
    <span class="go" aria-hidden="true">↗</span>
    <h3>${p.title}</h3><p>${p.short}</p>
    <div class="m"><span class="mv">${p.metric}</span><small>${p.metricLabel}</small></div>
  </a>`;

const ico = {
  cal: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  org: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  cap: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  ext: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
};

function home() {
  const feat = ['cyclops', 'loadsense', 'radar-latency'].map(s => projects.find(p => p.slug === s));
  return `
  <section class="hero">
    <figure class="me portrait spot"><span class="pimg"><img src="img/me/standing.webp" alt="Adarsh Balaji in a navy suit, arms crossed" width="519" height="1778" decoding="async" fetchpriority="high"></span></figure>
    <div class="wrap">
      <p class="kicker hero-name">Adarsh Balaji</p>
      <p class="avail"><i aria-hidden="true"></i>Open to Summer 2027 internships</p>
      <h1><span class="line"><span>I build systems</span></span><span class="line"><span>that sense,</span></span><span class="line"><span><em>decide</em> and act.</span></span></h1>
      <p class="lede">I enjoy tackling real-world problems and taking the lead to bring ideas from concept to reality.</p>
      <div class="row"><a class="pill solid mag" href="#/work">See my work ${arrow}</a><a class="pill mag" href="${RESUME}" target="_blank" rel="noopener">Résumé ↓</a></div>
    </div>
  </section>
  <section class="sec tight"><div class="wrap">
    <p class="kicker reveal">Right now</p>
    <div class="now reveal">
      <a class="nowc" href="#/about" style="--acc:#38bdf8"><span class="ni">${ico.cap}</span><b>Iowa State University</b><span>Computer Engineering · Junior</span></a>
      <a class="nowc" href="#/about" style="--acc:#ff5f5f"><span class="ni">${ico.pin}</span><b>Ames, Iowa</b><span>United States</span></a>
      <a class="nowc" href="#/about" style="--acc:#facc15"><span class="ni">${ico.star}</span><b>3.84 GPA</b><span>Minor in Cyber-Physical Systems</span></a>
    </div>
    <div class="roles reveal">
      <a href="#/experience" data-jump="landus" style="--acc:#ff9f43"><i></i>AI Intern <em>@</em> Landus</a>
      <a href="#/experience" data-jump="trac" style="--acc:#a78bfa"><i></i>Research <em>@</em> TrAC</a>
    </div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="row reveal" style="justify-content:space-between;align-items:end;margin-bottom:40px"><div><p class="kicker">Selected work</p><h2 class="title" style="margin:0">Projects I’m proud of</h2></div><a class="pill mag" href="#/work">All ${projects.length} projects ${arrow}</a></div>
    <div class="grid">${feat.map(p => card(p, projects.indexOf(p))).join('')}</div>
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap">
    <p class="kicker reveal">Where I’ve worked</p><h2 class="title reveal">The teams I’ve built with.</h2>
    <div class="grid">${jobs.map(j => `<a class="box tilt reveal" href="#/experience" data-jump="${j.logo}" style="text-decoration:none"><div class="lg" style="background:${j.bg};width:100%;height:110px">${logo(j.logo, j.org)}</div><h3 style="margin-top:12px">${j.role}</h3><span class="org">${j.org}</span><time>${j.time}</time></a>`).join('')}</div>
  </div></section>
  ${cta('Want the full story?', 'Every project has its own page: the problem, how it works, what I built and the results.', '#/work', 'Explore projects')}`;
}

function work() {
  const tags = [['all', 'All'], ['hw', 'Hardware & robotics'], ['sw', 'Software & AI']];
  return `<section class="sec" style="padding-top:150px"><div class="wrap">
    <p class="kicker">Projects</p><h1 class="title">Things I’ve built.</h1>
    <p class="lede">Open any project for a plain-language walkthrough: what the problem was, how it was solved, and what happened. Code is on GitHub wherever it’s public.</p>
    <div class="chips" role="group" aria-label="Filter projects" style="margin-top:36px">${tags.map(([k, l], i) => `<button type="button" data-f="${k}" class="cat-${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div>
    <div class="grid" id="cards">${projects.map(card).join('')}</div>
  </div></section>`;
}

function section(s) {
  let b = '';
  if (s.gallery) return `<section class="gal reveal"><h2 class="title" style="font-size:clamp(28px,3vw,40px)">${s.h}</h2><div class="gallery">${s.gallery.map(([f, cap], i) => `<figure><button type="button" class="zoom" data-src="img/cyclops/${f}.webp" data-cap="${cap}" aria-label="Enlarge photo: ${cap}"><img src="img/cyclops/${f}.webp" alt="${cap}" loading="lazy" decoding="async"></button><figcaption>${cap}</figcaption></figure>`).join('')}</div></section>`;
  if (s.p && !s.flow) b += s.p.map(t => `<p>${t}</p>`).join('');
  if (s.flow) b += `<div class="flow">${s.flow.map((f, i) => `${i ? '<i>→</i>' : ''}<span class="${i === Math.floor(s.flow.length / 2) ? 'hl' : ''}">${f}</span>`).join('')}</div>` + (s.p ? s.p.map(t => `<p>${t}</p>`).join('') : '');
  if (s.steps) b += `<ol class="steps" style="margin:0;padding:0">${s.steps.map(([t, d]) => `<li><div><b>${t}</b>${d}</div></li>`).join('')}</ol>`;
  if (s.results) b = `<div class="results">${s.results.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>` + b;
  if (s.table) b += `<table class="ptable"><thead><tr><th>${s.table[0][0]}</th><th>${s.table[0][1]}</th></tr></thead><tbody>${s.table.slice(1).map(([a, c]) => `<tr><td>${a}</td><td>${c}</td></tr>`).join('')}</tbody></table>`;
  if (s.code) b += `<pre class="code"><code>${s.code}</code></pre>`;
  return `<section class="block reveal"><h2>${s.h}</h2><div class="body">${b}</div></section>`;
}

function project(slug) {
  const i = projects.findIndex(p => p.slug === slug); if (i < 0) return notFound();
  const p = projects[i], prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const links = [ghBtn(p), p.live ? `<a class="pill mag" href="${p.live}" target="_blank" rel="noopener">Open live demo ${ico.ext}</a>` : '', p.video ? `<button type="button" class="pill mag" data-scroll="#demo-video">Watch the demo <span aria-hidden="true">↓</span></button>` : ''].join('');
  return `<div class="wrap cat-${p.tag}">
    <section class="phero">
      <div><a class="back" href="#/work">← All projects</a><p class="kicker" style="margin:14px 0 0">${p.tagLabel} <span class="pdate">${p.date}</span></p><h1 class="ptitle">${p.title}</h1><p class="lede">${p.short}</p>
        <div class="row" style="margin-top:28px">${links || '<span class="pill" style="cursor:default">Code not public</span>'}</div></div>
      <canvas id="p3d" aria-label="3D illustration of ${p.title}" role="img"></canvas>
    </section>
    <div class="facts reveal">${p.facts.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>
    <div class="tldr reveal"><h2>In one paragraph</h2><p>${p.tldr}</p></div>
    ${p.video ? `<section class="vid reveal" id="demo-video"><h2 class="title" style="font-size:clamp(28px,3vw,40px)">Watch it run</h2><div class="vframe"><video controls playsinline preload="metadata" poster="${p.poster}"><source src="${p.videoFile}" type="video/mp4">Your browser can’t play this video.</video></div></section>` : ''}
    ${p.demo ? '<section class="demo reveal" id="demo"></section>' : ''}
    ${p.sections.map(section).join('')}
    <section class="block reveal"><h2>Built with</h2><div class="body"><div class="stack">${p.stack.map(s => `<span>${s}</span>`).join('')}</div></div></section>
    <div class="cta reveal"><div><h3>${repoUrl(p) ? 'Read the code' : 'Want to know more?'}</h3><p class="lede" style="font-size:16px;margin-top:6px">${repoUrl(p) ? 'The repo has the full source, diagrams and instructions to run it yourself.' : 'Happy to walk through this one in person.'}</p></div>${repoUrl(p) ? ghBtn(p) : `<a class="pill solid mag" href="#/contact">Get in touch ${arrow}</a>`}</div>
    <nav class="pnav" aria-label="More projects"><a href="#/work/${prev.slug}" class="cat-${prev.tag}"><small>← Previous</small><b>${prev.title}</b></a><a href="#/work/${next.slug}" class="cat-${next.tag}"><small>Next →</small><b>${next.title}</b></a></nav>
  </div>`;
}

function experience() {
  const hues = ['#ff9f43', '#22d3ee', '#4ade80'];
  return `<section class="sec" style="padding-top:150px"><div class="wrap">
    <p class="kicker">Experience</p><h1 class="title">Where I’ve worked.</h1>
    <div style="height:40px"></div>
    <div class="tl">${jobs.map((j, i) => `<article class="job reveal" id="job-${j.logo}" style="--acc:${hues[i]}"><div class="lg" style="background:${j.bg}">${logo(j.logo, j.org)}</div><div>
      <div class="jhead"><div><h3>${j.role}</h3><p class="org">${j.org}</p></div><span class="type">${j.type}</span></div>
      <div class="meta"><span>${ico.cal}${j.time}</span><span>${ico.pin}${j.place}</span><span>${ico.org}${j.via}</span></div>
      <p class="jsum">${j.summary}</p>
      <ul>${j.points.map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="sk">Skills</p><div class="stack">${j.stack.map(s => `<span>${s}</span>`).join('')}</div>
      ${j.link ? `<a class="pill mag" style="margin-top:20px" href="${j.link}">${j.linkLabel} ${arrow}</a>` : ''}</div></article>`).join('')}</div>
  </div></section>`;
}

function about() {
  const bad = leadership.find(l => /Badminton/.test(l.title)), rest = leadership.filter(l => l !== bad);
  return `<section class="sec" style="padding-top:150px;padding-bottom:0"><div class="wrap">
    <p class="kicker">About</p><h1 class="title">Beyond the code.</h1>
    <p class="lede">I’m a junior in Computer Engineering at Iowa State, with a minor in Cyber-Physical Systems, and I started at BITS Pilani through the 2+2 program. Outside the lab, you’ll find me on the badminton court.</p>
  </div></section>
  <section class="sec tight"><div class="wrap"><h2 class="title reveal" style="font-size:clamp(28px,3vw,40px)">Education</h2>
    <div class="grid two">${education.map(e => `<div class="box edu reveal"><div class="lg" style="background:#fff">${logo(e.logo, e.org)}</div><div><h3>${e.title}</h3><p class="org">${e.org}</p><p>${e.text}</p></div></div>`).join('')}</div></div></section>
  <section class="sec tight"><div class="wrap">
    <div class="court reveal" style="--acc:#4ade80"><div><p class="kicker" style="margin:0">On the court</p><h2 class="title" style="font-size:clamp(28px,3vw,44px);margin:10px 0 14px">${bad.title}</h2><span class="org">${bad.org}</span><time>${bad.time}</time><p style="margin-top:12px">${bad.text}</p><span class="badge">★ ${bad.badge}</span></div><canvas id="bad3d" aria-label="3D badminton racket and shuttlecock" role="img"></canvas></div>
  </div></section>
  <section class="sec tight"><div class="wrap"><h2 class="title reveal" style="font-size:clamp(28px,3vw,40px)">Leadership & activities</h2>
    <div class="grid">${rest.map(l => `<div class="box reveal"><h3>${l.title}</h3><span class="org">${l.org}</span><time>${l.time}</time><p>${l.text}</p>${l.badge ? `<span class="badge">★ ${l.badge}</span>` : ''}${l.tags ? `<div class="tags">${l.tags.map(t => `<span>${t}</span>`).join('')}</div>` : ''}${l.link ? `<a class="pill mag" style="align-self:flex-start;margin-top:8px" href="${l.link}">See LoadSense ${arrow}</a>` : ''}</div>`).join('')}</div></div></section>
  <section class="sec tight"><div class="wrap"><h2 class="title reveal" style="font-size:clamp(28px,3vw,40px)">Certifications</h2>
    <div class="grid">${certs.map(c => `<div class="box cert reveal"><div class="lg" style="background:#fff">${logo(c.logo, c.by)}</div><div><h3 style="font-size:19px">${c.title}</h3><p class="org" style="margin:4px 0 0">${c.by}</p><time>${c.time}</time></div></div>`).join('')}</div></div></section>
  <section class="sec tight" style="padding-bottom:70px"><div class="wrap"><h2 class="title reveal" style="font-size:clamp(28px,3vw,40px)">Volunteering</h2>
    <div class="box reveal"><h3>Education Volunteer</h3><span class="org">Nirmaan Organization</span><time>Jan – May 2025</time><p>Helped local school children with their homework and with topics they found hard.</p></div></div></section>`;
}

function contact() {
  return `<section class="contact"><div class="wrap ctgrid"><div>
    <p class="kicker">Contact</p><h1>Let’s build<br>something <em>real</em>.</h1>
    <p class="lede">Open to internships and new opportunities.<br>Always happy to talk ideas, tech or badminton.</p>
    <div class="row"><button class="pill solid mag" type="button" id="copyEmail">adarshbhyd@gmail.com <span aria-hidden="true">⧉</span></button><a class="pill mag" href="https://www.linkedin.com/in/theadarshbalaji/" target="_blank" rel="noopener">LinkedIn ${ico.ext}</a><a class="pill mag" href="${GH}" target="_blank" rel="noopener">GitHub ${ico.ext}</a><a class="pill mag" href="${RESUME}" target="_blank" rel="noopener">Résumé ↓</a></div>
    <p class="copy" id="copyMsg" aria-live="polite">Click the email to copy it.</p>
  </div><figure class="me-sit portrait"><img src="img/me/seated.webp" alt="Adarsh Balaji sitting on a stool in a navy suit" width="780" height="1768" loading="lazy" decoding="async"></figure></div></section>`;
}

const cta = (h, t, href, l) => `<div class="wrap"><div class="cta reveal"><div><h3>${h}</h3><p class="lede" style="font-size:16px;margin-top:6px">${t}</p></div><a class="pill solid mag" href="${href}">${l} ${arrow}</a></div></div>`;
const notFound = () => `<section class="contact"><div class="wrap"><h1>Lost in <em>space</em>.</h1><p class="lede">That page doesn’t exist.</p><div class="row"><a class="pill solid" href="#/">Go home</a></div></div></section>`;

// ---------- router + "travel" transitions ----------
const routes = [[/^#?\/?$/, home, 'home', 0], [/^#\/work$/, work, 'work', 1], [/^#\/work\/([\w-]+)$/, project, 'work', 2], [/^#\/experience$/, experience, 'experience', 1], [/^#\/about$/, about, 'about', 1], [/^#\/contact$/, contact, 'contact', 1]];
const ORDER = { home: 0, work: 1, experience: 2, about: 3, contact: 4 };
const stars = createStars($('#stars'));
let first = true, lastDepth = 0, lastNav = 'home', clickedSlug = null, pendingJump = null;
addEventListener('click', e => { const j = e.target.closest('[data-jump]'); pendingJump = j ? j.dataset.jump : null; if (j && location.hash === j.getAttribute('href')) { e.preventDefault(); jumpTo(j.dataset.jump); } }, true);
function jumpTo(id) { const t = document.getElementById('job-' + id); if (!t) return; t.classList.add('in'); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
addEventListener('click', e => { const c = e.target.closest('a.card[data-slug]'); clickedSlug = c ? c.dataset.slug : null; if (c) c.querySelector('h3').style.viewTransitionName = 'ptitle'; }, true);

function route() {
  const h = location.hash || '#/';
  let html = notFound(), nav = '', depth = 1, slug = null;
  for (const [re, fn, n, d] of routes) { const m = h.match(re); if (m) { html = fn(m[1]); nav = n; depth = d; slug = m[1] || null; break; } }
  const pr = slug && projects.find(x => x.slug === slug);
  const title = pr ? pr.title : nav ? nav[0].toUpperCase() + nav.slice(1) : 'Not found';
  // direction: deeper / further right in the menu = forward; back up or left = backward
  const forward = depth !== lastDepth ? depth > lastDepth : (ORDER[nav] ?? 0) >= (ORDER[lastNav] ?? 0);
  const swap = () => {
    scenes.forEach(s => s.dispose()); scenes = []; cleanups.forEach(f => f()); cleanups = [];
    root.style.setProperty('--acc', pr ? CAT_ACC[pr.tag] : DEFAULT_ACC);
    app.innerHTML = `<div class="page on">${html}</div><footer><div class="wrap"><span>© 2026 Adarsh Balaji</span></div></footer>`;
    document.title = title === 'Home' ? 'Adarsh Balaji · Portfolio' : `${title} · Adarsh Balaji`;
    $$('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo(0, 0); hydrate(); dispatchEvent(new Event('themechange'));
    if (pendingJump) { const id = pendingJump; pendingJump = null; setTimeout(() => jumpTo(id), wasFirst ? 50 : 650); }
    const h1 = app.querySelector('h1'); h1?.setAttribute('tabindex', '-1'); if (!first) h1?.focus({ preventScroll: true });
    if (pr && clickedSlug === slug) app.querySelector('.ptitle').style.viewTransitionName = 'ptitle';
  };
  const wasFirst = first; first = false; lastDepth = depth; lastNav = nav;
  if (wasFirst || reduce) return swap();
  stars.warp(forward);
  root.dataset.dir = forward ? 'fwd' : 'back';
  if (document.startViewTransition) {
    const vt = document.startViewTransition(swap);
    vt.finished.finally(() => { $$('[style*="view-transition-name"]').forEach(el => el.style.viewTransitionName = ''); clickedSlug = null; });
  } else {
    app.classList.add(forward ? 'out-fwd' : 'out-back');
    setTimeout(() => { app.classList.remove('out-fwd', 'out-back'); swap(); app.classList.add(forward ? 'in-fwd' : 'in-back'); setTimeout(() => app.classList.remove('in-fwd', 'in-back'), 520); }, 260);
  }
}

// ---------- behaviours ----------
function hydrate() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal', app).forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 70}ms`; io.observe(el); });
  const hc = $('#hero3d'); if (hc) scenes.push(mountHero(hc, 'wave'));
  const pc = $('#p3d'); if (pc) { const p = projects.find(x => location.hash.endsWith('/' + x.slug)); scenes.push(mountScene(pc, p.scene)); }
  const bc = $('#bad3d'); if (bc) scenes.push(mountScene(bc, 'badminton'));
  const dm = $('#demo'); if (dm) { const p = projects.find(x => location.hash.endsWith('/' + x.slug)); cleanups.push(mountDemo(dm, p.demo)); }
  const chips = $$('.chips button', app);
  chips.forEach(b => b.addEventListener('click', () => { chips.forEach(c => c.setAttribute('aria-pressed', c === b)); const f = b.dataset.f; $$('#cards .card').forEach(c => { c.hidden = f !== 'all' && c.dataset.tag !== f; }); }));
  $$('[data-scroll]', app).forEach(b => b.addEventListener('click', () => { const t = $(b.dataset.scroll); if (!t) return; t.classList.add('in'); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); t.querySelector('video')?.focus({ preventScroll: true }); }));
  $('#copyEmail')?.addEventListener('click', async () => { const m = $('#copyMsg'); try { await navigator.clipboard.writeText('adarshbhyd@gmail.com'); m.textContent = 'Copied to your clipboard.'; } catch { m.textContent = 'Email: adarshbhyd@gmail.com'; } });
  $$('.zoom', app).forEach(b => b.addEventListener('click', () => openLightbox(b.dataset.src, b.dataset.cap, b)));
  if (matchMedia('(hover:hover)').matches && !reduce) {
    $$('.tilt', app).forEach(el => { el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`); el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`; }); el.addEventListener('pointerleave', () => { el.style.transform = ''; }); });
    $$('.mag', document).forEach(el => { if (el.dataset.m) return; el.dataset.m = 1; el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .15}px, ${(e.clientY - b.top - b.height / 2) * .25}px)`; }); el.addEventListener('pointerleave', () => { el.style.transform = ''; }); });
  }
}

// lightbox for photos
const lb = $('#lightbox');
function openLightbox(src, cap, from) {
  lb.querySelector('img').src = src; lb.querySelector('img').alt = cap; lb.querySelector('p').textContent = cap;
  lb.showModal(); lb.querySelector('button').focus();
  lb.addEventListener('close', () => from.focus(), { once: true });
}
lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('button')) lb.close(); });

addEventListener('scroll', () => { $('.top').classList.toggle('solid', scrollY > 30); const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = location.hash.startsWith('#/work/') && h > 0 ? `${scrollY / h * 100}%` : '0'; }, { passive: true });

addEventListener('hashchange', route);
route();
