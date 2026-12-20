// Interactive, hands-on demos embedded in project pages. All are simplified simulations and say so.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ACC = () => css('--acc') || '#22d3ee', INK = () => css('--ink') || '#f3f4f8', MUTE = () => css('--mute') || '#9a9cab', LINE = () => css('--line') || '#23232e';
const BAD = '#ff5b5b';

function fitCanvas(cv, h) {
  const dpr = Math.min(devicePixelRatio, 2), w = cv.clientWidth;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, w, h];
}
const slider = (id, label, min, max, step, val, unit) => `<label class="ctl"><span>${label} <b id="${id}v">${val}${unit}</b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const seg = (name, opts, on) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${k === on}">${l}</button>`).join('')}</div>`;
const onSeg = (root, fn) => root.querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v, g); }));

// ---------- 1. Drone over a well ----------
function simulate({ v, gapW, hold, filter, X = 34, g0 = 12, depth = 3.5 }) {
  const dt = .01, surf = x => (x > g0 && x < g0 + gapW ? -depth : 0);
  let h = 3, vz = 0, x = 0, t = 0, last = 3, gs = -1; const q = [], out = [];
  while (x <= X) {
    const reading = h - surf(x); q.push([t, reading]); while (q.length > 1 && q[1][0] <= t - .25) q.shift();
    const r = q[0][1]; let used = r;
    if (filter) { if (r > last + .5) { if (gs < 0) gs = t; if (t - gs < hold) used = last; else last = r; } else { gs = -1; last = r; } }
    const target = h - used + 3, vt = Math.max(-2.5, Math.min(2.5, 1.6 * (target - h)));
    vz += Math.max(-2.5, Math.min(2.5, (vt - vz) * 3)) * dt; h += vz * dt;
    out.push([x, h, t]); x += v * dt; t += dt;
  }
  return out;
}
function gapDemo(root) {
  root.innerHTML = `<div class="demo-head"><div><p class="kicker" style="margin:0">Try it</p><h3>Fly over a well</h3><p class="dsub">Change the gap and speed, then press Fly. The grey line is stock ArduPilot; the gold line is with my filter.</p></div><button class="pill solid" type="button" id="fly">▶ Fly</button></div>
    <canvas class="dcv" aria-label="Side view of a drone flying over a crop gap"></canvas>
    <div class="ctls">${slider('gw', 'Gap width', 1, 6, .5, 4, ' m')}${slider('sp', 'Speed', 2, 6, .5, 3, ' m/s')}${slider('hd', 'Filter hold', .5, 4, .5, 2.5, ' s')}</div>
    <div class="readout"><div><span>Stock: lowest point after gap</span><b id="rs"></b></div><div><span>With filter</span><b id="rf"></b></div></div>
    <p class="fine">Simplified physics for illustration (0.25 s sensing lag, 2.5 m/s² limit). Not flight data.</p>`;
  const cv = root.querySelector('canvas'); let anim = 0, k = 1, S, F;
  const p = () => ({ gapW: +root.querySelector('#gw').value, v: +root.querySelector('#sp').value, hold: +root.querySelector('#hd').value });
  const run = () => { const o = p(); S = simulate({ ...o, filter: false }); F = simulate({ ...o, filter: true });
    const minA = arr => Math.min(...arr.filter(q => q[0] >= 12 + o.gapW && q[0] < 12 + o.gapW + 8).map(q => q[1]));
    const ms = minA(S), mf = minA(F), lab = m => m < .4 ? `<i class="bad">${m.toFixed(1)} m · crop strike</i>` : `${m.toFixed(1)} m`;
    root.querySelector('#rs').innerHTML = lab(ms); root.querySelector('#rf').innerHTML = lab(mf); draw(); };
  const draw = () => {
    const [c, w, h] = fitCanvas(cv, 300), o = p(), X = 34, sx = x => 20 + x / X * (w - 40), sy = y => h - 70 - y * 34;
    c.clearRect(0, 0, w, h);
    for (let x = 0; x < X; x += .55) { if (x > 12 && x < 12 + o.gapW) continue; const ht = 20 + (Math.sin(x * 7.3) + 1) * 5; c.fillStyle = 'rgba(160,190,120,.35)'; c.fillRect(sx(x), sy(0), Math.max(3, (w - 40) / X * .4), ht); c.fillStyle = 'rgba(160,200,110,.7)'; c.fillRect(sx(x), sy(0), Math.max(3, (w - 40) / X * .4), 4); }
    c.fillStyle = 'rgba(34,211,238,.08)'; c.fillRect(sx(12), sy(0), sx(12 + o.gapW) - sx(12), 70); c.strokeStyle = ACC(); c.setLineDash([4, 4]); c.strokeRect(sx(12), sy(0), sx(12 + o.gapW) - sx(12), 70); c.setLineDash([]);
    c.fillStyle = MUTE(); c.font = '12px Inter, sans-serif'; c.fillText('well', sx(12 + o.gapW / 2) - 12, h - 10);
    c.strokeStyle = LINE(); c.beginPath(); c.moveTo(20, sy(3)); c.lineTo(w - 20, sy(3)); c.stroke(); c.fillText('3 m target', 24, sy(3) - 6);
    const n = Math.floor(S.length * k);
    const path = (arr, col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); for (let i = 0; i < Math.max(2, n); i++) { const [x, y] = arr[i]; i ? c.lineTo(sx(x), sy(y)) : c.moveTo(sx(x), sy(y)); } c.stroke(); c.lineWidth = 1; };
    path(S, 'rgba(200,200,200,.6)', 2); path(F, ACC(), 3);
    const dr = (arr, col) => { const [x, y] = arr[Math.max(0, n - 1)]; c.fillStyle = col; c.fillRect(sx(x) - 14, sy(y) - 5, 28, 6); c.fillRect(sx(x) - 18, sy(y) - 8, 10, 2); c.fillRect(sx(x) + 8, sy(y) - 8, 10, 2); if (y < .4) { c.fillStyle = BAD; c.beginPath(); c.arc(sx(x), sy(y), 12, 0, 7); c.globalAlpha = .35; c.fill(); c.globalAlpha = 1; } };
    dr(S, '#cfcfcf'); dr(F, ACC());
  };
  root.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { root.querySelector(`#${i.id}v`).textContent = i.value + (i.id === 'gw' ? ' m' : i.id === 'sp' ? ' m/s' : ' s'); k = 1; run(); }));
  root.querySelector('#fly').addEventListener('click', () => { cancelAnimationFrame(anim); const t0 = performance.now(), dur = 3200; const f = now => { k = Math.min(1, (now - t0) / dur); draw(); if (k < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); });
  addEventListener('resize', draw); run();
  return () => { cancelAnimationFrame(anim); removeEventListener('resize', draw); };
}

// ---------- 2. LoadSense relay controller ----------
function relayDemo(root) {
  root.innerHTML = `<div class="demo-head"><div><p class="kicker" style="margin:0">Try it</p><h3>Be the controller</h3><p class="dsub">Drag the bars to set the last 16 minutes of power use, then pick a strategy and watch what happens to each load.</p></div><div class="row">${seg('Strategy', [['shift', 'Shift'], ['shed', 'Shed'], ['resched', 'Reschedule']], 'shift')}<button class="pill" type="button" id="spike">Add a spike</button></div></div>
    <canvas class="dcv" aria-label="Bar chart of the last 16 power readings; drag to change"></canvas>
    <div class="loads" id="loads"></div>
    <p class="fine">In the real hardware a trained 81-parameter neural network makes the prediction. This demo uses a simple trend rule in its place so you can see the controller react.</p>`;
  const cv = root.querySelector('canvas'); let vals = [1.1, 1.0, 1.2, 1.1, 1.3, 1.2, 1.1, 1.4, 1.3, 1.5, 1.4, 1.6, 1.7, 1.9, 2.1, 2.3], strat = 'shift', drag = -1;
  const THR = 2.6;
  const predict = () => { const l = vals.slice(-4), slope = (l[3] - l[0]) / 3; return Math.max(0, vals[15] + slope * 1.2); };
  const draw = () => {
    const [c, w, h] = fitCanvas(cv, 260), bw = (w - 80) / 17, sy = v => h - 30 - v / 4 * (h - 50);
    c.clearRect(0, 0, w, h); const nx = predict(), peak = nx > THR;
    vals.forEach((v, i) => { const x = 20 + i * bw; c.fillStyle = 'rgba(246,241,230,.22)'; c.beginPath(); c.roundRect(x + 3, sy(v), bw - 6, h - 30 - sy(v), [5, 5, 0, 0]); c.fill(); c.fillStyle = INK(); c.fillRect(x + 3, sy(v), bw - 6, 2); });
    const x = 20 + 16 * bw + 12; c.fillStyle = peak ? ACC() : 'rgba(34,211,238,.35)'; c.setLineDash([]); c.beginPath(); c.roundRect(x + 3, sy(nx), bw - 6, h - 30 - sy(nx), [5, 5, 0, 0]); c.fill();
    c.strokeStyle = ACC(); c.setLineDash([6, 5]); c.beginPath(); c.moveTo(20, sy(THR)); c.lineTo(w - 20, sy(THR)); c.stroke(); c.setLineDash([]);
    c.fillStyle = MUTE(); c.font = '12px Inter, sans-serif'; c.fillText('85th-percentile peak line', 24, sy(THR) - 8); c.fillText('last 16 min', 24, h - 10); c.fillText('next', x + 4, h - 10);
    c.fillStyle = peak ? ACC() : MUTE(); c.font = '600 13px Inter, sans-serif'; c.fillText(peak ? 'PEAK PREDICTED' : 'normal', x - 30, sy(Math.max(nx, THR)) - 26);
    renderLoads(peak);
  };
  const renderLoads = peak => {
    const st = (crit) => crit ? ['Grid', 'on'] : !peak ? ['Grid', 'on'] : strat === 'shift' ? ['Solar / battery', 'alt'] : strat === 'shed' ? ['Off', 'off'] : ['Off until scheduled time', 'off'];
    root.querySelector('#loads').innerHTML = [['Medical device', 1], ['Fridge', 1], ['Washer', 0], ['EV charger', 0]].map(([n, crit]) => { const [l, cls] = st(crit); return `<div class="load ${cls}"><i></i><div><b>${n}</b><span>${l}</span></div>${crit ? '<em>critical</em>' : ''}</div>`; }).join('');
  };
  const pick = e => { const b = cv.getBoundingClientRect(), bw = (b.width - 80) / 17, i = Math.floor((e.clientX - b.left - 20) / bw); if (i < 0 || i > 15) return -1; return i; };
  const setv = e => { const b = cv.getBoundingClientRect(), v = (b.height - 30 - (e.clientY - b.top)) / (b.height - 50) * 4; vals[drag] = Math.max(.2, Math.min(3.9, v)); draw(); };
  cv.addEventListener('pointerdown', e => { drag = pick(e); if (drag >= 0) { cv.setPointerCapture(e.pointerId); setv(e); } });
  cv.addEventListener('pointermove', e => { if (drag >= 0) setv(e); }); cv.addEventListener('pointerup', () => { drag = -1; });
  onSeg(root, v => { strat = v; draw(); });
  root.querySelector('#spike').addEventListener('click', () => { vals = vals.slice(1).concat([Math.min(3.8, vals[15] + .8 + Math.random() * .4)]); draw(); });
  addEventListener('resize', draw); draw();
  return () => removeEventListener('resize', draw);
}

// ---------- 3. Scheduler race ----------
function schedDemo(root) {
  const base = [1.4, 2.1, 1.1, 1.7, 2.4, 1.2, 1.9, 1.3, 2.2, 1.5, 1.8, 2.0, 1.6, 1.0, 2.3, 9.2, 8.4, 7.6];
  root.innerHTML = `<div class="demo-head"><div><p class="kicker" style="margin:0">Try it</p><h3>Race the schedulers</h3><p class="dsub">18 tasks, three of them long “stragglers”. Pick a policy and a core count, then watch who finishes first.</p></div><div class="row">${seg('Policy', [['fifo', 'FIFO'], ['random', 'Random'], ['ml', 'ML (predicted)'], ['oracle', 'Oracle']], 'fifo')}</div></div>
    <div class="ctls">${slider('wk', 'CPU cores', 2, 6, 1, 4, '')}</div>
    <canvas class="dcv" aria-label="Gantt chart of tasks scheduled on CPU cores"></canvas>
    <div class="readout"><div><span>Finish time (makespan)</span><b id="mk"></b></div><div><span>Best possible</span><b id="lb"></b></div><div><span>Gap to best</span><b id="gp"></b></div></div>
    <p class="fine">Made-up task lengths for illustration. “ML” uses predictions with ±15% error, similar to the rank accuracy in the real experiments.</p>`;
  const cv = root.querySelector('canvas'); let pol = 'fifo', anim = 0, k = 1, seed = 7;
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const order = () => { const ids = base.map((_, i) => i); if (pol === 'random') { const r = rnd(seed++); return ids.sort(() => r() - .5); } if (pol === 'oracle') return ids.sort((a, b) => base[b] - base[a]); if (pol === 'ml') { const r = rnd(99); const pred = base.map(v => v * (1 + (r() - .5) * .3)); return ids.sort((a, b) => pred[b] - pred[a]); } return ids; };
  let plan;
  const schedule = () => { const W = +root.querySelector('#wk').value, fin = Array(W).fill(0), out = []; for (const i of order()) { const w = fin.indexOf(Math.min(...fin)); out.push({ i, w, s: fin[w], d: base[i] }); fin[w] += base[i]; } const mk = Math.max(...fin), tot = base.reduce((a, b) => a + b), lb = Math.max(tot / W, Math.max(...base)); plan = { out, W, mk, lb };
    root.querySelector('#mk').textContent = mk.toFixed(1) + ' s'; root.querySelector('#lb').textContent = lb.toFixed(1) + ' s'; const g = (mk / lb - 1) * 100; root.querySelector('#gp').innerHTML = g < 3 ? `<i class="good">${g.toFixed(0)}%</i>` : `${g.toFixed(0)}%`; };
  const draw = () => { const { out, W, mk, lb } = plan, H = 44 + W * 40, [c, w] = fitCanvas(cv, H), T = Math.max(mk, 22), sx = t => 70 + t / T * (w - 90), now = k * T;
    c.clearRect(0, 0, w, H); c.font = '12px Inter, sans-serif';
    for (let r = 0; r < W; r++) { c.fillStyle = MUTE(); c.fillText(`core ${r + 1}`, 10, 30 + r * 40 + 16); c.fillStyle = 'rgba(246,241,230,.04)'; c.fillRect(70, 30 + r * 40, w - 90, 32); }
    out.forEach(({ i, w: r, s, d }) => { if (s > now) return; const e = Math.min(s + d, now); c.fillStyle = base[i] > 5 ? ACC() : 'rgba(246,241,230,.45)'; c.beginPath(); c.roundRect(sx(s) + 1, 32 + r * 40, Math.max(2, sx(e) - sx(s) - 2), 28, 5); c.fill(); });
    c.strokeStyle = ACC(); c.setLineDash([5, 5]); c.beginPath(); c.moveTo(sx(lb), 22); c.lineTo(sx(lb), H - 8); c.stroke(); c.setLineDash([]); c.fillStyle = ACC(); c.fillText('best possible', sx(lb) + 4, 18);
    if (k >= 1) { c.fillStyle = INK(); c.fillRect(sx(mk), 24, 2, H - 32); c.fillText(`done ${mk.toFixed(1)} s`, Math.min(sx(mk) + 6, w - 80), H - 10); } };
  const play = () => { schedule(); cancelAnimationFrame(anim); const t0 = performance.now(); const f = n => { k = Math.min(1, (n - t0) / 1600); draw(); if (k < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  onSeg(root, v => { pol = v; play(); }); root.querySelector('#wk').addEventListener('input', e => { root.querySelector('#wkv').textContent = e.target.value; play(); });
  const rs = () => draw(); addEventListener('resize', rs); play();
  return () => { cancelAnimationFrame(anim); removeEventListener('resize', rs); };
}

const demos = { gap: gapDemo, relay: relayDemo, sched: schedDemo };
export function mountDemo(root, kind) { return demos[kind] ? demos[kind](root) : () => {}; }
