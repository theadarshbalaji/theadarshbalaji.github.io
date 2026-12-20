import { projects, jobs, leadership, clubs, letters, certs, education, GH } from './data.js?v=1797789554';
import { mountScene, mountHero } from './scenes.js?v=1797789554';
import { mountDemo } from './demos.js?v=1797789554';
import { createStars } from './stars.js?v=1797789554';
const RESUME = 'Adarsh_Balaji_Resume.pdf';
const DEFAULT_ACC = '#22d3ee';
const CAT_ACC = { hw: '#ff9f43', sw: '#22d3ee' };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), prog = $('.progress'), root = document.documentElement;
const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tags = L => L ? `<span class="tags-ov" aria-hidden="true">${L.map(([x, y, t, side]) => `<span class="tg ${side === 'l' ? 'l' : ''}" style="left:${x}%;top:${y}%"><i></i><b>${t}</b></span>`).join('')}</span>` : '';
const logo = (k, alt) => `<img src="logos/${k}.webp" alt="${alt}" loading="lazy" decoding="async">`;
const arrow = '<span class="arr" aria-hidden="true">→</span>';
const repoUrl = p => p.repoUrl || (p.repo ? `${GH}/${p.repo}` : '');
const ghBtn = p => repoUrl(p) ? `<a class="pill solid mag" href="${repoUrl(p)}" target="_blank" rel="noopener">View code on GitHub ${arrow}</a>` : '';
let scenes = [], cleanups = [];

// ---------- pages ----------
const card = (p, i) => `
  <a class="card tilt reveal cat-${p.tag}" href="#/projects/${p.slug}" data-tag="${p.tag}" data-slug="${p.slug}">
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

const SECTIONS = [
  { id: 'education', n: 'Education', icon: 'cap', title: 'Where I study.', lede: 'Computer Engineering at Iowa State, by way of BITS Pilani through the 2+2 program.' },
  { id: 'work', n: 'Work', icon: 'brief', title: 'Where I’ve worked.', lede: 'Industry, research and the field: AI for a farmer-owned cooperative, sensing and control for a hydroponics testbed, and firmware on real spray drones.' },
  { id: 'projects', n: 'Projects', icon: 'grid', title: 'Things I’ve built.', lede: 'Drone firmware, FPGA neural networks, robots and AI systems. Each one opens into a full walkthrough: the problem, the engineering and the results.' },
  { id: 'leadership', n: 'Beyond engineering', icon: 'flag', title: 'Leading, serving, competing.', lede: 'Leading teams, representing my cohort and competing on the badminton court.' },
  { id: 'certifications', n: 'Certifications', icon: 'badge', title: 'Certifications.', lede: 'Coursework I’ve taken on beyond the degree.' },
  { id: 'letters', n: 'Letters', icon: 'quote', title: 'In their words.', lede: 'What the people I’ve worked for say about my work.' },
  { id: 'contact', n: 'Contact', icon: 'mail', title: 'Let’s build something real.', lede: 'Open to Summer 2027 internships and new opportunities. The fastest way to reach me is email.' },
];
const IC = {
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',
  badge: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
};
const icon = (k, sz = 22) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const preview = {
  projects: () => `${projects.length} projects · drones, FPGAs, robots, AI`,
  work: () => jobs.map(j => j.org.replace(' Cooperative', '').replace(' (TrAC)', '').replace('Translational AI Center', 'TrAC')).join(' · '),
  education: () => 'Iowa State · BITS Pilani',
  leadership: () => 'Team lead · Student rep · Iowa Open gold',
  letters: () => 'Recommendation from Marut Drones',
  certifications: () => `${certs.length} certificates · DeepLearning.AI · Google`,
  contact: () => 'Write to me from here',
};

const HOME = new URLSearchParams(location.search).get('home') || 'about';
const HPIC = { projects: 'img/cyclops/cybot.webp', work: 'img/photos/marut_team.webp', education: 'img/photos/rack.webp', leadership: 'img/photos/runner_up_trophy.webp', letters: 'img/photos/marut_team.webp', certifications: 'img/me/standing.webp', contact: 'img/me/seated.webp' };
const intro = `<p class="kicker hero-name">Adarsh Balaji</p><p class="avail"><i aria-hidden="true"></i>Open to Summer 2027 internships</p>`;
const nowline = () => `<p class="nowline"><span>${icon('brief', 16)} AI Intern, <b>Landus</b></span><span>${icon('cap', 16)} Research Assistant, <b>TrAC</b></span><span>${icon('badge', 16)} <b>3.84</b> GPA</span></p>`;
const STORY = [
  ['me_offclock', 'Off the clock', `<p>I’m Adarsh, a Computer Engineering junior at Iowa State with a minor in Cyber-Physical Systems. I spent my first two years studying Computer Science at <b>BITS Pilani</b>, one of India’s premier engineering institutes, before transferring through its 2+2 program with Iowa State.</p>
    <p>I work where software meets the physical world: embedded firmware, sensing and controls, and automation, with machine learning where it earns its place. I care about systems that behave the same in the field as they did on the bench.</p>`],
  ['rack_wide', 'The Cy4CEA grow rack at TrAC', `<p>I do research at Iowa State’s <b>Translational AI Center (TrAC)</b>, the university’s hub for taking AI out of the paper and into the real world, with faculty from all seven of its colleges. There, I’m building the sensing and controls for Cy4CEA, an indoor hydroponics testbed: tying crop cameras, Modbus sensor networks and PLC safety interlocks into one data pipeline, and developing nutrient-dosing and lighting controllers designed for model predictive control.</p>
    <p>At <b>Landus Cooperative</b>, I’m using AI to drive smarter business decisions for an Iowa farmer-owned cooperative. I’m building forecasting models that anticipate what growers will buy and where grain prices are heading, and an agentic AI layer that turns those forecasts into decisions the business can act on.</p>`],
  ['marut_team', 'With the engineering team at Marut Drones', `<p>Before that, I spent a summer at <b>Marut Drones</b> in Hyderabad writing ArduPilot firmware for agricultural spray drones and flight-testing it on real aircraft: a filter that stops false descents over irrigation wells, faster radar response, and a hill-climb assist for terraced farms.</p>`],
  ['court_days', 'Team runner-up with BITS Pilani', `<p>Away from my laptop, you’ll find me on the badminton court, where I won Men’s Singles gold at the 2026 Iowa Open, or hunting down the next great place to eat. I’m a big foodie.</p>`],
];
function homeAbout() {
  return `<section class="habout"><div class="wrap">
    <div class="ha-main">
      <header class="ha-head">
        <img class="ha-face" src="img/photos/me_headshot.webp" alt="Adarsh Balaji" width="900" height="900" decoding="async" fetchpriority="high">
        <div><h1 class="hs-name">Adarsh Balaji</h1>
          <p class="ha-role">Computer Engineering @ Iowa State · Embedded systems, sensing & controls · AI & business analytics @ Landus · Research @ TrAC</p>
          <p class="avail"><i aria-hidden="true"></i>Open to Summer 2027 internships</p></div>
      </header>
      <div class="story">${STORY.map(([img, cap, html], i) => `<div class="srow${i % 2 ? ' flip' : ''} reveal">
        <figure><img src="img/photos/${img}.webp" alt="${cap}" loading="${i ? 'lazy' : 'eager'}" decoding="async"><figcaption>${cap}</figcaption></figure>
        <div class="stext">${html}</div></div>`).join('')}</div>
    </div>
    <nav class="ha-nav" aria-label="Sections"><p class="sk">Explore</p>${SECTIONS.map((x, i) => `<a href="#/${x.id}"><span class="tn">${String(i + 1).padStart(2, '0')}</span><b>${x.n}</b><span class="go" aria-hidden="true">→</span></a>`).join('')}
    </nav>
  </div></section>`;
}
function homeSplit() {
  return `<section class="hsplit"><div class="wrap">
    <div class="hs-l">
      <h1 class="hs-name">Adarsh Balaji</h1>
      <p class="hs-focus">Embedded systems, controls and automation, with the software that ties them together.</p>
      <p class="avail"><i aria-hidden="true"></i>Open to Summer 2027 internships</p>
    </div>
    <figure class="hs-me"><img src="img/me/standing.webp" alt="Adarsh Balaji in a navy suit, arms crossed" decoding="async" fetchpriority="high"></figure>
    <nav class="hs-list hub" aria-label="Sections">${SECTIONS.map((x, i) => `<a class="tile" href="#/${x.id}"><span class="tn">${String(i + 1).padStart(2, '0')}</span><b>${x.n}</b><span class="go" aria-hidden="true">→</span></a>`).join('')}</nav>
  </div></section>`;
}
function homeType() {
  return `<section class="htype"><div class="wrap">
    <div class="ht-top">${intro}<p class="lede">Computer Engineering at Iowa State. I build systems that sense, <em>decide</em> and act.</p></div>
    <nav class="ht-list hub" aria-label="Sections">${SECTIONS.map((x, i) => `<a class="tile" href="#/${x.id}" data-pic="${HPIC[x.id]}"><b>${x.n}</b><span class="tn">${String(i + 1).padStart(2, '0')}</span></a>`).join('')}</nav>
    <figure class="ht-pic" aria-hidden="true"><img alt="" src="${HPIC.projects}"></figure>
  </div></section>`;
}
function homeIcons() {
  return `<section class="hicons"><div class="wrap">
    <div class="hi-top">${intro}<h1>I build systems that sense, <em>decide</em> and act.</h1>${nowline()}</div>
    <nav class="hi-grid hub" aria-label="Sections">${SECTIONS.map((x, i) => `<a class="tile" href="#/${x.id}"><span class="ti">${icon(x.icon, 30)}</span><b>${x.n.replace(' & activities', '')}</b></a>`).join('')}</nav>
    <p class="hint" aria-hidden="true">Use the arrow keys and Enter, or press <kbd>1</kbd>–<kbd>${SECTIONS.length}</kbd></p>
  </div></section>`;
}

function home() {
  if (HOME === 'about') return homeAbout();
  if (HOME === 'split') return homeSplit();
  if (HOME === 'type') return homeType();
  if (HOME === 'icons') return homeIcons();

  return `
  <section class="hero">
    <figure class="me portrait spot"><span class="pimg"><img src="img/me/standing.webp" alt="Adarsh Balaji in a navy suit, arms crossed" width="519" height="1778" decoding="async" fetchpriority="high"></span></figure>
    <div class="wrap">
      <p class="kicker hero-name">Adarsh Balaji</p>
      <p class="avail"><i aria-hidden="true"></i>Open to Summer 2027 internships</p>
      <h1><span class="line"><span>I build systems</span></span><span class="line"><span>that sense,</span></span><span class="line"><span><em>decide</em> and act.</span></span></h1>
      <p class="lede">Computer Engineering at Iowa State. I write flight firmware that flies on real drones, put neural networks into FPGA logic, and build AI that helps farmers decide.</p>
      <p class="nowline"><span>${icon('brief', 16)} AI Intern, <b>Landus</b></span><span>${icon('cap', 16)} Research Assistant, <b>TrAC</b></span><span>${icon('badge', 16)} <b>3.84</b> GPA</span></p>
    </div>
  </section>
  <section class="hubsec"><div class="wrap">
    <div class="hubhead"><h2>Explore</h2><p class="hint" aria-hidden="true">Press <kbd>1</kbd>–<kbd>${SECTIONS.length}</kbd> or use the arrow keys</p></div>
    <nav class="hub" aria-label="Sections">${SECTIONS.map((x, i) => `<a class="tile reveal" href="#/${x.id}" data-k="${i + 1}"><span class="tn">${String(i + 1).padStart(2, '0')}</span><span class="ti">${icon(x.icon, 26)}</span><b>${x.n}</b><span class="go" aria-hidden="true">→</span></a>`).join('')}</nav>
  </div></section>`;
}

// shared section frame: back to home, numbered header, prev/next between sections
function frame(id, body, nav = true) {
  const k = SECTIONS.findIndex(x => x.id === id), x = SECTIONS[k], prev = SECTIONS[k - 1], next = SECTIONS[k + 1];
  return `<section class="shead"><div class="wrap">
    <a class="back" href="#/">← Home</a>
    <p class="kicker">${String(k + 1).padStart(2, '0')} / ${String(SECTIONS.length).padStart(2, '0')} · ${x.n}</p>
    <h1 class="title">${x.title}</h1><p class="lede">${x.lede}</p>
  </div></section>
  ${body}
  ${nav ? `<div class="wrap"><nav class="snav" aria-label="Sections">
    ${prev ? `<a href="#/${prev.id}"><small>← ${String(k).padStart(2, '0')}</small><b>${prev.n}</b></a>` : `<a href="#/"><small>←</small><b>Home</b></a>`}
    ${next ? `<a href="#/${next.id}" class="nx"><small>${String(k + 2).padStart(2, '0')} →</small><b>${next.n}</b></a>` : `<a href="#/" class="nx"><small>→</small><b>Back to home</b></a>`}
  </nav></div>` : ''}`;
}

function projectsPage() {
  const tags = [['all', 'All'], ['hw', 'Hardware & robotics'], ['sw', 'Software & AI']];
  return frame('projects', `<section class="sec tight" style="padding-top:10px"><div class="wrap">
    <div class="chips" role="group" aria-label="Filter projects">${tags.map(([k, l], i) => `<button type="button" data-f="${k}" class="cat-${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div>
    <div class="grid" id="cards">${projects.map(card).join('')}</div>
  </div></section>`);
}

function section(s) {
  let b = '';
  if (s.gallery) return `<section class="gal reveal"><h2 class="title" style="font-size:clamp(28px,3vw,40px)">${s.h}</h2><div class="gallery">${s.gallery.map(([f, cap, L]) => `<figure><button type="button" class="zoom" data-src="img/cyclops/${f}.webp" data-cap="${cap}" aria-label="Enlarge photo: ${cap}"><img src="img/cyclops/${f}.webp" alt="${cap}" loading="lazy" decoding="async">${tags(L)}</button><figcaption>${cap}</figcaption></figure>`).join('')}</div></section>`;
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
      <div><a class="back" href="#/projects">← All projects</a><p class="kicker" style="margin:14px 0 0">${p.tagLabel} <span class="pdate">${p.date}</span></p><h1 class="ptitle">${p.title}</h1><p class="lede">${p.short}</p>
        <div class="row" style="margin-top:28px">${links || '<span class="pill" style="cursor:default">Code not public</span>'}</div></div>
      <canvas id="p3d" aria-label="3D illustration of ${p.title}" role="img"></canvas>
    </section>
    <div class="facts reveal">${p.facts.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>
    <div class="tldr reveal"><h2>In one paragraph</h2><p>${p.tldr}</p></div>
    ${p.photo ? `<figure class="pphoto reveal"><span class="lblwrap"><img src="img/photos/${p.photo[0]}.webp" alt="${p.photo[1]}" loading="lazy" decoding="async">${tags(p.photo[2])}</span><figcaption>${p.photo[1]}</figcaption></figure>` : ''}
    ${p.video ? `<section class="vid reveal" id="demo-video"><h2 class="title" style="font-size:clamp(28px,3vw,40px)">Watch it run</h2><div class="vframe"><video controls playsinline preload="metadata" poster="${p.poster}"><source src="${p.videoFile}" type="video/mp4">Your browser can’t play this video.</video></div></section>` : ''}
    ${p.demo ? '<section class="demo reveal" id="demo"></section>' : ''}
    ${p.sections.map(section).join('')}
    <section class="block reveal"><h2>Built with</h2><div class="body"><div class="stack">${p.stack.map(s => `<span>${s}</span>`).join('')}</div></div></section>
    <nav class="pnav" aria-label="More projects"><a href="#/projects/${prev.slug}" class="cat-${prev.tag}"><small>← Previous</small><b>${prev.title}</b></a><a href="#/projects/${next.slug}" class="cat-${next.tag}"><small>Next →</small><b>${next.title}</b></a></nav>
  </div>`;
}

function workPage() {
  const hues = ['#ff9f43', '#22d3ee', '#4ade80'];
  return frame('work', `<section class="sec tight" style="padding-top:10px"><div class="wrap">
    <div class="tl">${jobs.map((j, i) => `<article class="job reveal${j.photo ? ' hasph' : ''}" id="job-${j.logo}" style="--acc:${hues[i]}"><div class="lg" style="background:${j.bg}">${logo(j.logo, j.org)}</div><div class="jbody">
      <div class="jhead"><div><h3>${j.role}</h3><p class="org">${j.org}</p></div><span class="type">${j.type}</span></div>
      <div class="meta"><span>${ico.cal}${j.time}</span><span>${ico.pin}${j.place}</span><span>${ico.org}${j.via}</span></div>
      <p class="jsum">${j.summary}</p>
      <ul>${j.points.map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="sk">Skills</p><div class="stack">${j.stack.map(s => `<span>${s}</span>`).join('')}</div>
      ${j.link ? `<a class="pill mag" style="margin-top:20px" href="${j.link}">${j.linkLabel} ${arrow}</a>` : ''}</div>
      ${j.photo ? `<figure class="jphoto"><button type="button" class="zoom" data-src="img/photos/${j.photo[0]}.webp" data-cap="${j.photo[1]}" aria-label="Enlarge photo: ${j.photo[1]}"><img src="img/photos/${j.photo[0]}.webp" alt="${j.photo[1]}" loading="lazy" decoding="async"></button><figcaption>${j.photo[1]}</figcaption></figure>` : ''}</article>`).join('')}</div>
  </div></section>`);
}

function educationPage() {
  return frame('education', `<section class="sec tight" style="padding-top:10px"><div class="wrap"><div class="edus">
    ${education.map(e => `<article class="box edu2 reveal"><div class="lg" style="background:#fff">${logo(e.logo, e.org)}</div><div>
      <h3>${e.title}</h3><p class="org">${e.org}</p>
      <div class="meta"><span>${ico.cal}${e.time}</span><span>${ico.pin}${e.place}</span></div>
      <ul>${e.lines.map(l => `<li>${l}</li>`).join('')}</ul>
      <p class="sk">Relevant coursework</p><div class="stack">${e.courses.map(c => `<span>${c}</span>`).join('')}</div></div></article>`).join('')}
  </div></div></section>`);
}

function leadershipPage() {
  return frame('leadership', `<section class="sec tight" style="padding-top:10px"><div class="wrap">
    <ol class="lead">${leadership.map((l, i) => `<li class="reveal${l.photos ? ' wide' : ''}">
      <div class="lstat"><b>${l.stat}</b><span>${l.statLabel}</span></div>
      <div class="lbody"><p class="ln">${String(i + 1).padStart(2, '0')}</p><h3>${l.title}</h3><p class="org">${l.org} <time>${l.time}</time></p>
        <ul>${l.points.map(x => `<li>${x}</li>`).join('')}</ul>
        ${l.badge ? `<span class="badge">★ ${l.badge}</span>` : ''}
        ${l.link ? `<a class="pill mag" style="margin-top:14px" href="${l.link}">${l.linkLabel} ${arrow}</a>` : ''}
        ${l.photos ? `<div class="lphotos">${l.photos.map(([f, c]) => `<figure><button type="button" class="zoom" data-src="img/photos/${f}.webp" data-cap="${c}" aria-label="Enlarge photo: ${c}"><img src="img/photos/${f}.webp" alt="${c}" loading="lazy" decoding="async"></button><figcaption>${c}</figcaption></figure>`).join('')}</div>` : ''}
      </div></li>`).join('')}</ol>
    <div class="clubs reveal"><p class="sk">Clubs & societies</p><div class="stack">${clubs.map(c => `<span>${c}</span>`).join('')}</div></div>
  </div></section>`);
}

function lettersPage() {
  return frame('letters', `<section class="sec tight" style="padding-top:10px"><div class="wrap">
    ${letters.map(L => `<article class="letter reveal">
      <blockquote>“${L.quotes[0]}”</blockquote>
      <div class="lfoot"><div><b>${L.from}</b><span>${L.role}, ${L.org} · ${L.date}</span><span class="ctx">${L.context}</span></div>
      <div class="lrel"><p class="sk">Related work</p><div class="row" style="gap:8px">${L.related.map(([t, h]) => `<a class="pill" href="${h}">${t} ${arrow}</a>`).join('')}</div></div></div>
    </article>`).join('')}
  </div></section>`);
}

function certsPage() {
  return frame('certifications', `<section class="sec tight" style="padding-top:10px"><div class="wrap"><div class="certs">
    ${certs.map(c => `<article class="cert2 reveal"><div class="lg" style="background:#fff">${logo(c.logo, c.by)}</div><div>
      <div class="jhead"><div><h3>${c.title}</h3><p class="org">${c.by}</p></div><time>${c.time}</time></div>
      <p class="csum">${c.summary}</p>
      ${c.courses ? `<p class="sk">Courses</p><ol class="clist">${c.courses.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}
      <p class="sk">What I learned</p><div class="stack">${c.skills.map(x => `<span>${x}</span>`).join('')}</div>
      ${c.url ? `<a class="pill" style="margin-top:18px" href="${c.url}" target="_blank" rel="noopener">View credential ${ico.ext}</a>` : ''}
    </div></article>`).join('')}
  </div></div></section>`);
}

const EMAIL = 'adarshbhyd@gmail.com';
const CONTACTS = [
  ['mailto:adarshbhyd@gmail.com', `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`, 'Email', 'adarshbhyd@gmail.com', '↗', ''],
  ['https://www.linkedin.com/in/theadarshbalaji/', `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/></svg>`, 'LinkedIn', 'linkedin.com/in/theadarshbalaji', '↗', 'target="_blank" rel="noopener"'],
  ['https://github.com/theadarshbalaji', `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>`, 'GitHub', 'github.com/theadarshbalaji', '↗', 'target="_blank" rel="noopener"'],
  ['Adarsh_Balaji_Resume.pdf', `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/><path d="M12 11v6M9 14l3 3 3-3"/></svg>`, 'Résumé', 'Download the PDF', '↓', 'target="_blank" rel="noopener"'],
];
function contactPage() {
  const k = SECTIONS.findIndex(x => x.id === 'contact'), x = SECTIONS[k];
  return `<section class="ctwrap"><div class="wrap ct2">
    <div class="cmain">
      <a class="back" href="#/">← Home</a>
      <p class="kicker">${String(k + 1).padStart(2, '0')} / ${String(SECTIONS.length).padStart(2, '0')} · ${x.n}</p>
      <h1 class="title">${x.title}</h1><p class="lede">${x.lede}</p>
      <div class="clist2">${CONTACTS.map(([h, ic, t, sub, arr, attr], i) => `<a class="cl reveal${i ? '' : ' primary'}" href="${h}" ${attr}><span class="mi">${ic}</span><span><small>${t}</small><b>${sub}</b></span><span class="go" aria-hidden="true">${arr}</span></a>`).join('')}</div>
      <div><button class="pill" type="button" id="copyEmail">Copy email <span aria-hidden="true">⧉</span></button><p class="copy" id="copyMsg" aria-live="polite"></p></div>
    </div>
    <figure class="ct-me"><img src="img/me/seated.webp" alt="Adarsh Balaji sitting on a stool in a navy suit" width="780" height="1768" decoding="async" fetchpriority="high"></figure>
  </div></section>`;
}

const notFound = () => `<section class="shead"><div class="wrap"><a class="back" href="#/">← Home</a><h1 class="title">Lost in space.</h1><p class="lede">That page doesn’t exist.</p></div></section>`;

// ---------- router + "travel" transitions ----------
const routes = [[/^#?\/?$/, home, 'home', 0], [/^#\/projects$/, projectsPage, 'projects', 1], [/^#\/projects\/([\w-]+)$/, project, 'projects', 2], [/^#\/work$/, workPage, 'work', 1], [/^#\/education$/, educationPage, 'education', 1], [/^#\/leadership$/, leadershipPage, 'leadership', 1], [/^#\/letters$/, lettersPage, 'letters', 1], [/^#\/certifications$/, certsPage, 'certifications', 1], [/^#\/contact$/, contactPage, 'contact', 1]];
const ORDER = Object.fromEntries([['home', 0], ...SECTIONS.map((x, i) => [x.id, i + 1])]);
// old links keep working
const LEGACY = [[/^#\/work\/([\w-]+)$/, m => `#/projects/${m[1]}`], [/^#\/experience$/, () => '#/work'], [/^#\/about$/, () => '#/leadership']];
const stars = createStars($('#stars'));
let first = true, lastDepth = 0, lastNav = 'home', clickedSlug = null, pendingJump = null;
addEventListener('click', e => { const j = e.target.closest('[data-jump]'); pendingJump = j ? j.dataset.jump : null; if (j && location.hash === j.getAttribute('href')) { e.preventDefault(); jumpTo(j.dataset.jump); } }, true);
function jumpTo(id) { const t = document.getElementById('job-' + id); if (!t) return; t.classList.add('in'); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
addEventListener('click', e => { const c = e.target.closest('a.card[data-slug]'); clickedSlug = c ? c.dataset.slug : null; if (c) c.querySelector('h3').style.viewTransitionName = 'ptitle'; }, true);

function route() {
  for (const [re, to] of LEGACY) { const m = location.hash.match(re); if (m) { history.replaceState(null, '', to(m)); break; } }
  const h = location.hash || '#/';
  let html = notFound(), nav = '', depth = 1, slug = null;
  for (const [re, fn, n, d] of routes) { const m = h.match(re); if (m) { html = fn(m[1]); nav = n; depth = d; slug = m[1] || null; break; } }
  const pr = slug && projects.find(x => x.slug === slug);
  const title = pr ? pr.title : nav === 'home' ? 'Home' : (SECTIONS.find(x => x.id === nav)?.n || 'Not found');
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
  const hp = $('.ht-pic img', app); $$('.ht-list .tile', app).forEach(t => ['pointerenter', 'focus'].forEach(ev => t.addEventListener(ev, () => { hp.src = t.dataset.pic; hp.parentElement.classList.add('on'); })));
  $$('.hub .tile', app).forEach((t, i, all) => t.addEventListener('keydown', e => { const cols = getComputedStyle(t.parentElement).gridTemplateColumns.split(' ').length; const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]; if (d) { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, i + d))].focus(); } }));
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

addEventListener('scroll', () => { $('.top').classList.toggle('solid', scrollY > 30); const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = location.hash.startsWith('#/projects/') && h > 0 ? `${scrollY / h * 100}%` : '0'; }, { passive: true });

// number keys open sections from home
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return; const n = +e.key; if ((location.hash || '#/').match(/^#?\/?$/) && n >= 1 && n <= SECTIONS.length) location.hash = '#/' + SECTIONS[n - 1].id; if (e.key === 'Escape' && !$('#lightbox').open && location.hash.length > 2) location.hash = location.hash.startsWith('#/projects/') ? '#/projects' : '#/'; });

async function sendMail(e) {
  e.preventDefault();
  const f = e.target, st = $('#cstat'), btn = $('#send');
  if (!f.checkValidity()) { st.textContent = 'Add your name, a subject and a message.'; f.reportValidity(); return; }
  const d = Object.fromEntries(new FormData(f)); if (d._honey) return;
  btn.disabled = true; st.textContent = 'Sending…';
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(d._subject)}&body=${encodeURIComponent(d.message + '\n\n— ' + d.name)}`;
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: d.name, _subject: d._subject, message: d.message, _template: 'table', _captcha: 'false' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || 'failed');
    f.reset(); st.innerHTML = 'Sent. Thanks, I’ll get back to you soon.';
  } catch { st.innerHTML = `Opening your mail app to finish sending… <a href="${mailto}">Click here</a> if it doesn’t open.`; location.href = mailto; }
  btn.disabled = false;
}

addEventListener('hashchange', route);
route();
