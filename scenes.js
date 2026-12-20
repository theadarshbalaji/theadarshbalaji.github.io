import * as THREE from 'three';

const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const colors = () => ({ acc: new THREE.Color(css('--acc') || '#22d3ee'), ink: new THREE.Color(css('--ink') || '#f3f4f8') });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PALETTE = ['#ff5f5f', '#ff9f43', '#facc15', '#4ade80', '#22d3ee', '#60a5fa', '#a78bfa'];

// Shared mount: renderer, camera, resize, visibility-gated loop, gentle pointer parallax, drag to rotate.
function stage(canvas, { fov = 40, pos = [0, 2, 9], look = [0, 0, 0], drag = true } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 200);
  cam.position.set(...pos); cam.lookAt(...look);
  const pivot = new THREE.Group(); scene.add(pivot);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222233, 1.7));
  const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(4, 8, 6); scene.add(d);
  const accMats = [], inkMats = [];
  const acc = m => (accMats.push(m), m), ink = m => (inkMats.push(m), m);
  const paint = () => { const c = colors(); accMats.forEach(m => m.color.copy(c.acc)); inkMats.forEach(m => m.color.copy(c.ink)); };
  let w = 0, h = 0;
  const resize = () => { const b = canvas.getBoundingClientRect(); if (b.width === w && b.height === h) return; w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / Math.max(h, 1); cam.updateProjectionMatrix(); };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 }, rot = { y: 0, ty: 0, down: false, sx: 0, base: 0 };
  const onMove = e => { const b = canvas.getBoundingClientRect(); ptr.tx = ((e.clientX - b.left) / b.width - .5) * 2; ptr.ty = ((e.clientY - b.top) / b.height - .5) * 2; if (rot.down) rot.ty = rot.base + (e.clientX - rot.sx) * .008; };
  const onDown = e => { if (!drag) return; rot.down = true; rot.sx = e.clientX; rot.base = rot.ty; };
  const onUp = () => { rot.down = false; };
  addEventListener('pointermove', onMove, { passive: true }); canvas.addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp);
  const onTheme = () => paint(); addEventListener('themechange', onTheme);
  let vis = true, raf = 0, tick = () => {}; const t0 = performance.now();
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) loop(); }); io.observe(canvas);
  const loop = () => {
    raf = 0; if (!vis || document.hidden) return;
    resize(); const t = (performance.now() - t0) / 1000;
    ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05; rot.y += (rot.ty - rot.y) * .08;
    pivot.rotation.y = rot.y + ptr.x * .2; pivot.rotation.x = ptr.y * .06;
    tick(reduce ? 2 : t); r.render(scene, cam);
    if (!reduce) raf = requestAnimationFrame(loop);
  };
  const onVis = () => { if (!document.hidden && !raf) loop(); }; document.addEventListener('visibilitychange', onVis);
  return { scene, cam, pivot, acc, ink, get tick() { return tick; }, set tick(f) { tick = f; }, start() { paint(); loop(); },
    dispose() { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('themechange', onTheme); document.removeEventListener('visibilitychange', onVis); scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); }); r.dispose(); } };
}

const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: .5, metalness: .2, ...o });
const glow = (o = {}) => new THREE.MeshBasicMaterial({ transparent: true, ...o });
const line = (pts, mat) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);

// A clean, simple quadcopter: body, four arms, four rotor discs.
function makeDrone(S) {
  const g = new THREE.Group(), rotors = [], dark = std({ color: 0x1d1d24, metalness: .4 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1, .3, 1), dark));
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), S.acc(std())); cap.position.y = .15; g.add(cap);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * 1.2, z = Math.sin(a) * 1.2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, .08, .1), dark); arm.position.set(x / 2, 0, z / 2); arm.rotation.y = -a; g.add(arm);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .02, 32), S.acc(glow({ opacity: .35 }))); disc.position.set(x, .12, z); g.add(disc); rotors.push(disc);
  }
  g.userData.spin = t => rotors.forEach((r, i) => r.scale.setScalar(.96 + Math.sin(t * 30 + i) * .04));
  return g;
}

// ---------- Hero ----------
function hero(canvas, style = 'planet') {
  const S = stage(canvas, { pos: [0, 0, 11], drag: false }), grp = new THREE.Group(); S.pivot.add(grp);
  const wide = () => canvas.clientWidth >= 820;
  if (style === 'wave') {
    const N = 64, geo = new THREE.BufferGeometry(), p = new Float32Array(N * N * 3), col = new Float32Array(N * N * 3);
    for (let i = 0, k = 0; i < N; i++) for (let j = 0; j < N; j++, k += 3) { const c = new THREE.Color(PALETTE[Math.floor(i / N * PALETTE.length)]); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    grp.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: .05, vertexColors: true, transparent: true, opacity: .9 })));
    grp.rotation.x = -1.15;
    S.tick = t => { grp.position.set(wide() ? 3.4 : 0, wide() ? -1.6 : -2.6, 0); let k = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i - N / 2) * .13, y = (j - N / 2) * .13; p[k++] = x; p[k++] = y; p[k++] = Math.sin(x * .9 + t) * .35 + Math.cos(y * .8 + t * .7) * .35; } geo.attributes.position.needsUpdate = true; };
  } else if (style === 'knot') {
    const m = new THREE.Mesh(new THREE.TorusKnotGeometry(2, .5, 180, 20, 2, 3), new THREE.MeshNormalMaterial({ wireframe: true, transparent: true, opacity: .45 }));
    grp.add(m); S.tick = t => { grp.position.set(wide() ? 3.4 : 0, wide() ? 0 : 1.6, 0); grp.rotation.set(t * .15, t * .2, 0); };
  } else {
    const geo = new THREE.IcosahedronGeometry(2.6, 18), n = geo.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const y = geo.attributes.position.getY(i); const c = new THREE.Color(PALETTE[Math.min(5, Math.floor((y / 2.6 + 1) / 2 * 6))]); col.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sphere = new THREE.Points(geo, new THREE.PointsMaterial({ size: .045, vertexColors: true }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.8, .015, 6, 160), S.ink(glow({ opacity: .35 }))); ring.rotation.x = 1.25;
    grp.add(sphere, ring); grp.scale.setScalar(.85);
    S.tick = t => { grp.position.set(wide() ? 4.4 : 0, wide() ? 0 : 1.8, 0); sphere.rotation.y = t * .1; ring.rotation.z = t * .08; };
  }
  S.start(); return S;
}

// ---------- Project scenes (kept deliberately simple) ----------
function droneGap(canvas) {
  const S = stage(canvas, { pos: [0, 5, 16], look: [0, 1.6, 0] });
  const crop = S.ink(std({ transparent: true, opacity: .4 })), geo = new THREE.BoxGeometry(.5, 1, 3.6);
  for (let x = -9; x <= 9; x += 1) { if (x > -1.6 && x < 1.6) continue; const m = new THREE.Mesh(geo, crop); m.position.set(x, .5, 0); S.pivot.add(m); }
  const well = new THREE.Mesh(new THREE.TorusGeometry(1.2, .05, 8, 60), S.acc(glow({ opacity: .9 }))); well.rotation.x = Math.PI / 2; S.pivot.add(well);
  S.pivot.add(line([new THREE.Vector3(-10, 4, 0), new THREE.Vector3(10, 4, 0)], S.acc(new THREE.LineBasicMaterial())));
  const drone = makeDrone(S); drone.scale.setScalar(.7); S.pivot.add(drone);
  S.tick = t => { drone.position.set(((t * 2 + 6) % 22) - 11, 4.3, 0); drone.userData.spin(t); };
  S.start(); return S;
}
function droneRadar(canvas) {
  const S = stage(canvas, { pos: [2, 2.5, 10], look: [1, 0, 0] });
  const drone = makeDrone(S); drone.rotation.z = -.26; S.pivot.add(drone);
  const cone = (len, rad, rz, pos) => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 32, 1, true), S.acc(glow({ opacity: .14, side: THREE.DoubleSide, depthWrite: false }))); c.position.y = -len / 2; g.add(c); g.rotation.z = rz; g.position.set(...pos); drone.add(g); const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 6, 48), S.acc(glow())); ring.rotation.x = Math.PI / 2; g.add(ring); return { ring, len, rad }; };
  const cs = [cone(3.6, 1.2, .26, [0, -.2, 0]), cone(5.5, 2.2, Math.PI / 2 + .26, [.5, 0, 0])];
  S.tick = t => { drone.userData.spin(t); drone.position.y = Math.sin(t * 1.5) * .1; cs.forEach(c => { const k = (t * .8) % 1; c.ring.position.y = -k * c.len; c.ring.scale.setScalar(k * c.rad + .01); c.ring.material.opacity = 1 - k; }); };
  S.start(); return S;
}
function droneTerrace(canvas) {
  const S = stage(canvas, { pos: [0, 4, 20], look: [0, 3, 0] });
  const W = 2.4, H = 1, X0 = -7.2, mat = S.ink(std({ transparent: true, opacity: .35 }));
  for (let i = 0; i < 6; i++) { const h = (i + 1) * H, b = new THREE.Mesh(new THREE.BoxGeometry(W, h, 3), mat); b.position.set(X0 + W * i + W / 2, h / 2, 0); S.pivot.add(b); }
  const pts = []; for (let i = 0; i < 6; i++) { const y = (i + 1) * H + 1.2, x = X0 + W * i; pts.push(new THREE.Vector3(x - 1.1, y - H, 0), new THREE.Vector3(x + .5, y, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts); S.pivot.add(line(curve.getPoints(200), S.acc(new THREE.LineBasicMaterial())));
  const drone = makeDrone(S); drone.scale.setScalar(.45); S.pivot.add(drone);
  S.tick = t => { const p = curve.getPointAt((t * .06) % 1); drone.position.copy(p); drone.userData.spin(t); };
  S.start(); return S;
}
function robot(canvas) {
  const S = stage(canvas, { pos: [0, 9, 10.5], look: [0, -.3, 0] });
  S.pivot.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(9, 6).rotateX(-Math.PI / 2)), S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .5 }))));
  const pm = S.ink(std({ transparent: true, opacity: .8 }));
  [[-2.5, -1], [1.5, 1.5], [2.8, -1.6], [-1, 1.8]].forEach(([x, z], i) => { const r = i % 2 ? .35 : .18, p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.4, 20), pm); p.position.set(x, .7, z); S.pivot.add(p); });
  const bot = new THREE.Group(); S.pivot.add(bot);
  bot.add(new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .3, 40), std({ color: 0x1d1d24 })));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.66, .66, .06, 40), S.acc(std())); top.position.y = .18; bot.add(top);
  const scan = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32, -.4, .8), S.acc(glow({ opacity: .22, side: THREE.DoubleSide, depthWrite: false }))); scan.rotation.x = -Math.PI / 2; scan.position.y = .25; bot.add(scan);
  const trail = [], tl = new THREE.Line(new THREE.BufferGeometry(), S.acc(new THREE.LineBasicMaterial({ transparent: true, opacity: .6 }))); S.pivot.add(tl);
  S.tick = t => { const a = t * .35, x = Math.cos(a) * 3.2, z = Math.sin(a * 2) * 1.4; bot.position.set(x, .15, z); bot.rotation.y = Math.atan2(-Math.sin(a) * 3.2, Math.cos(a * 2) * 2.8) - Math.PI / 2; scan.rotation.z = Math.sin(t * 2) * .7; trail.unshift(new THREE.Vector3(x, .02, z)); if (trail.length > 60) trail.pop(); tl.geometry.setFromPoints(trail); };
  S.start(); return S;
}
function chip(canvas) {
  const S = stage(canvas, { pos: [0, 5, 10], look: [0, 1, 0] });
  S.pivot.add(new THREE.Mesh(new THREE.BoxGeometry(3, .3, 3), std({ color: 0x1d1d24, metalness: .6 })));
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.6, .05, 1.6), S.acc(std())); lid.position.y = .18; S.pivot.add(lid);
  const layers = [8, 4, 2, 1], nodes = [], net = new THREE.Group(); net.position.y = 1.4; S.pivot.add(net);
  const nm = S.acc(glow({ opacity: 1 })), em = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .15 }));
  layers.forEach((n, li) => { nodes[li] = []; for (let k = 0; k < n; k++) { const v = new THREE.Vector3((k - (n - 1) / 2) * .55, li * .8, 0); const s = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 12), nm); s.position.copy(v); net.add(s); nodes[li].push(v); } });
  const edges = []; for (let li = 0; li < 3; li++) nodes[li].forEach(a => nodes[li + 1].forEach(b => { net.add(line([a, b], em)); edges.push([a, b]); }));
  const sparks = Array.from({ length: 16 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), nm); net.add(s); return { s, e: edges[(Math.random() * edges.length) | 0], o: Math.random() }; });
  S.tick = t => sparks.forEach(p => { const k = (t * .7 + p.o) % 1; if (k < .02) p.e = edges[(Math.random() * edges.length) | 0]; p.s.position.lerpVectors(p.e[0], p.e[1], k); });
  S.start(); return S;
}
function cores(canvas) {
  const S = stage(canvas, { pos: [0, 8, 12], look: [0, -.3, 0] });
  const tasks = [3.2, 2.8, 2.4, 1.2, 1.1, 1, .9, .8, .7, .6, .5, .5], fin = [-3, -3, -3, -3], blocks = [];
  const big = S.acc(std()), small = S.ink(std({ transparent: true, opacity: .5 }));
  tasks.forEach((len, k) => { const l = fin.indexOf(Math.min(...fin)), m = new THREE.Mesh(new THREE.BoxGeometry(len - .08, .4, .8), len > 2 ? big : small); blocks.push({ m, to: new THREE.Vector3(fin[l] + len / 2, .2, (l - 1.5) * 1.1), d: k * .2 }); fin[l] += len; S.pivot.add(m); });
  S.tick = t => { const c = t % 7; blocks.forEach(b => { const k = Math.min(1, Math.max(0, (c - b.d) / .7)), e = 1 - (1 - k) ** 3; b.m.position.set(-7 + (b.to.x + 7) * e, b.to.y + Math.sin(e * Math.PI) * .8, b.to.z); b.m.visible = c < 6.5; }); };
  S.start(); return S;
}
function rack(canvas) {
  const S = stage(canvas, { pos: [5, 4, 9], look: [0, 1.6, 0] });
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6, 3.6, 2)), S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .5 }))); frame.position.y = 1.8; S.pivot.add(frame);
  const plants = [], leaf = S.acc(std());
  for (let c = 0; c < 2; c++) { const ch = new THREE.Mesh(new THREE.BoxGeometry(5.4, .12, .3), S.ink(std({ transparent: true, opacity: .6 }))); ch.position.set(0, 1.8, c ? .45 : -.45); S.pivot.add(ch); for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), leaf); p.position.set(-2.4 + k * .53, 2, c ? .45 : -.45); S.pivot.add(p); plants.push(p); } }
  S.tick = t => { const g = (t * .15) % 1; plants.forEach((p, i) => p.scale.setScalar(.4 + Math.min(1, g * 1.5 + (i % 4) * .05))); };
  S.start(); return S;
}
function db(canvas) {
  const S = stage(canvas, { pos: [0, 2.5, 12], look: [0, 1.5, 0] });
  const off = S.ink(std({ transparent: true, opacity: .6 })), on = S.acc(std()), em = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .3 }));
  const pos = [[0, 4], [-2.5, 2], [2.5, 2], [-3.75, 0], [-1.25, 0], [1.25, 0], [3.75, 0]], par = [-1, 0, 0, 1, 1, 2, 2], path = [0, 2, 5];
  const ms = pos.map(([x, y], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, .4, .5), off); m.position.set(x, y, 0); S.pivot.add(m); if (par[i] >= 0) S.pivot.add(line([new THREE.Vector3(pos[par[i]][0], pos[par[i]][1] - .2, 0), new THREE.Vector3(x, y + .2, 0)], em)); return m; });
  S.tick = t => { const s = Math.floor(t * 1.2) % 5; ms.forEach((m, i) => m.material = path.indexOf(i) > -1 && path.indexOf(i) <= s ? on : off); };
  S.start(); return S;
}
function tree(canvas) {
  const S = stage(canvas, { pos: [0, 2, 15], look: [0, 1, 0] });
  const nm = S.ink(std({ transparent: true, opacity: .7 })), lm = S.acc(std()), em = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .3 }));
  const leaves = [];
  [-4, 0, 4].forEach(ox => { const build = (x, y, d, w) => { const leaf = d === 2, m = new THREE.Mesh(leaf ? new THREE.SphereGeometry(.22, 16, 12) : new THREE.BoxGeometry(.45, .45, .45), leaf ? lm : nm); m.position.set(ox + x, y, 0); S.pivot.add(m); if (leaf) { leaves.push(m); return; } for (const s of [-1, 1]) { S.pivot.add(line([new THREE.Vector3(ox + x, y, 0), new THREE.Vector3(ox + x + s * w, y - 1.5, 0)], em)); build(x + s * w, y - 1.5, d + 1, w / 2); } }; build(0, 3, 0, 1.2); });
  S.tick = t => leaves.forEach((l, k) => l.scale.setScalar(1 + .35 * Math.max(0, Math.sin(t * 2 - k * .6))));
  S.start(); return S;
}
function graph(canvas) {
  const S = stage(canvas, { pos: [0, 1.5, 15] });
  const pts = [[-5, 0, 0], [-1.7, 1, 0], [1.7, -1, 0], [5, 0, 0]].map(p => new THREE.Vector3(...p));
  pts.forEach((p, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(i % 3 ? .55 : .75, 24, 16), i % 3 ? S.acc(std()) : S.ink(std({ transparent: true, opacity: .8 }))); m.position.copy(p); S.pivot.add(m); });
  const curve = new THREE.CatmullRomCurve3(pts); S.pivot.add(line(curve.getPoints(100), S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .3 }))));
  const pk = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 10), S.acc(glow())); S.pivot.add(m); return m; });
  S.tick = t => pk.forEach((m, i) => { let k = (t * .2 + i / 3) % 2; k = k > 1 ? 2 - k : k; m.position.copy(curve.getPointAt(k)); });
  S.start(); return S;
}

// ---------- Badminton: a racket and a shuttlecock ----------
function badminton(canvas) {
  const S = stage(canvas, { fov: 35, pos: [0, .6, 12], look: [.4, .6, 0] });
  const racket = new THREE.Group(); S.pivot.add(racket);
  const frameM = S.acc(std({ metalness: .5, roughness: .3 })), dark = std({ color: 0x1d1d24 });
  const head = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 12, 64), frameM); head.scale.set(1, 1.28, 1); head.position.y = 1.6; racket.add(head);
  const sm = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .35 }));
  for (let i = -4; i <= 4; i++) { const x = i * .2, yy = 1.28 * Math.sqrt(Math.max(0, 1 - x * x)); racket.add(line([new THREE.Vector3(x, 1.6 - yy, 0), new THREE.Vector3(x, 1.6 + yy, 0)], sm)); const y = i * .26, xx = Math.sqrt(Math.max(0, 1 - (y / 1.28) ** 2)); racket.add(line([new THREE.Vector3(-xx, 1.6 + y, 0), new THREE.Vector3(xx, 1.6 + y, 0)], sm)); }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.7, 10), frameM); shaft.position.y = -.5; racket.add(shaft);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.13, .11, 1.1, 16), dark); grip.position.y = -1.85; racket.add(grip);
  racket.position.x = -1.4;
  const shuttle = new THREE.Group(); S.pivot.add(shuttle);
  const cork = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0xf3f4f8 })); cork.rotation.x = Math.PI; shuttle.add(cork);
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(.42, .75, 16, 1, true), S.ink(std({ transparent: true, opacity: .85, side: THREE.DoubleSide }))); skirt.position.y = .4; skirt.rotation.x = Math.PI; shuttle.add(skirt);
  const band = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24), S.acc(std())); band.rotation.x = Math.PI / 2; band.position.y = .02; shuttle.add(band);
  S.tick = t => {
    const k = (t * .4) % 1, x = -1 + k * 4.5, y = 1.8 + Math.sin(k * Math.PI) * 1.6 - k * .8;
    shuttle.position.set(x, y, 0); shuttle.rotation.z = Math.PI / 2 - Math.atan2(Math.cos(k * Math.PI) * 1.6 * Math.PI - .8, 4.5) ; shuttle.rotation.x = t * 3;
    const swing = k < .12 ? Math.sin(k / .12 * Math.PI) : 0; racket.rotation.z = -.25 - swing * .5;
  };
  S.start(); return S;
}

const map = { 'drone-gap': droneGap, 'drone-radar': droneRadar, 'drone-terrace': droneTerrace, robot, chip, cores, rack, db, tree, graph, badminton };
export function mountScene(canvas, kind) { return (map[kind] || graph)(canvas); }
export function mountHero(canvas, style) { return hero(canvas, style); }
