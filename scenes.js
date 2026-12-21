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

// ---------- Labels, grids and small helpers for richer scenes ----------
function label(text, { size = 34, color, sub, scale = 1 } = {}) {
  const acc = color || css('--acc') || '#22d3ee', ink = css('--ink') || '#f5f5f5';
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = `600 ${size}px Inter, system-ui, sans-serif`, fs = `500 ${size * .62}px Inter, system-ui, sans-serif`;
  x.font = f; const w1 = x.measureText(text).width; x.font = fs; const w2 = sub ? x.measureText(sub).width : 0;
  const pad = size * .55, W = Math.ceil(Math.max(w1, w2) + pad * 2 + size * .5), H = Math.ceil(size * (sub ? 2.3 : 1.55));
  c.width = W * 2; c.height = H * 2; x.scale(2, 2);
  x.fillStyle = 'rgba(8,8,8,.82)'; x.strokeStyle = acc; x.lineWidth = 2; x.beginPath(); x.roundRect(1, 1, W - 2, H - 2, H / 2.4); x.fill(); x.stroke();
  x.fillStyle = acc; x.beginPath(); x.arc(pad * .75, sub ? H * .36 : H / 2, size * .14, 0, 7); x.fill();
  x.fillStyle = ink; x.font = f; x.textBaseline = 'middle'; x.fillText(text, pad * .75 + size * .4, sub ? H * .36 : H / 2);
  if (sub) { x.fillStyle = 'rgba(245,245,245,.6)'; x.font = fs; x.fillText(sub, pad * .75 + size * .4, H * .72); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  const k = .0095 * scale; s.scale.set(W * k, H * k, 1); s.renderOrder = 10; return s;
}
const at = (obj, x, y, z = 0) => (obj.position.set(x, y, z), obj);
function grid(S, size = 20, div = 20, y = 0, op = .12) { const g = new THREE.GridHelper(size, div, 0xffffff, 0xffffff); g.material.transparent = true; g.material.opacity = op; g.position.y = y; S.pivot.add(g); return g; }
const dashed = (pts, color, op = .6) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: .2, gapSize: .14, transparent: true, opacity: op })); l.computeLineDistances(); return l; };

// ---------- Project scenes ----------
function droneGap(canvas) {
  const S = stage(canvas, { pos: [0, 6, 19.5], look: [0, 2, 0] });
  grid(S, 24, 24, 0, .08);
  const crop = S.ink(std({ transparent: true, opacity: .45 })), top = new THREE.MeshStandardMaterial({ color: 0x6ee7a0, roughness: .8 });
  for (let x = -10; x <= 10; x += .9) { if (x > -1.6 && x < 1.6) continue; for (const z of [-1.2, 0, 1.2]) { const h = .9 + ((x * 7 + z * 3) % 1 + 1) % 1 * .4; const m = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, h, 6), crop); m.position.set(x, h / 2, z); S.pivot.add(m); const l = new THREE.Mesh(new THREE.ConeGeometry(.32, .5, 6), top); l.position.set(x, h + .15, z); S.pivot.add(l); } }
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.5, 40, 1, true), S.acc(glow({ opacity: .12, side: THREE.DoubleSide }))); hole.position.y = -1.2; S.pivot.add(hole);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, .05, 8, 60), S.acc(glow())); rim.rotation.x = Math.PI / 2; S.pivot.add(rim);
  S.pivot.add(line([new THREE.Vector3(-11, 4.3, 0), new THREE.Vector3(11, 4.3, 0)], S.acc(new THREE.LineBasicMaterial())));
  const stockPts = []; for (let x = -11; x <= 11; x += .1) { const d = x < -1.4 ? 0 : x < 1.4 ? (x + 1.4) / 2.8 * 2 : Math.max(0, 2 - (x - 1.4) * .9); stockPts.push(new THREE.Vector3(x, 4.3 - d, 0)); }
  S.pivot.add(dashed(stockPts, 0xff5f5f, .7));
  S.pivot.add(at(label('With filter', { sub: 'holds 3 m over the gap' }), -4.6, 6));
  S.pivot.add(at(label('Stock ArduPilot', { color: '#ff5f5f', sub: 'dips toward the crop' }), 3.6, 1.6, 1.5));
  S.pivot.add(at(label('Irrigation well', { scale: .85 }), 0, -.6, 2));
  const drone = makeDrone(S); drone.scale.setScalar(.85); S.pivot.add(drone);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.8, 24, 1, true), S.acc(glow({ opacity: .14, side: THREE.DoubleSide, depthWrite: false }))); S.pivot.add(beam);
  S.tick = t => { const x = ((t * 2 + 6) % 22) - 11; drone.position.set(x, 4.5, 0); drone.userData.spin(t); beam.position.set(x, 2.5, 0); beam.material.opacity = Math.abs(x) < 1.3 ? .3 : .12; };
  S.start(); return S;
}
function droneRadar(canvas) {
  const S = stage(canvas, { pos: [2.5, 3, 12], look: [1.5, -.3, 0] });
  grid(S, 30, 30, -3.6, .1);
  const drone = makeDrone(S); drone.rotation.z = -.26; S.pivot.add(drone);
  const cone = (len, rad, rz, pos, col) => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false })); c.position.y = -len / 2; g.add(c); g.rotation.z = rz; g.position.set(...pos); drone.add(g); const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 6, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true })); r.rotation.x = Math.PI / 2; g.add(r); return r; }); return { rings, len, rad }; };
  const cs = [cone(3.4, 1.1, .26, [0, -.2, 0], 0x4ade80), cone(6, 2.3, Math.PI / 2 + .26, [.5, 0, 0], 0x22d3ee)];
  const poles = [0, 1, 2, 3].map(i => { const p = new THREE.Group(); p.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, 4.2, 10), S.ink(std({ transparent: true, opacity: .8 }))), 0, -1.5)); p.add(at(new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 10), new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: .9, transparent: true, opacity: .55 })), 0, .9)); p.position.set(5 + i * 3.5, 0, i % 2 ? 1.4 : -1.4); S.pivot.add(p); return p; });
  S.pivot.add(at(label('MR72 · 77 GHz', { color: '#22d3ee', sub: 'sees obstacles ahead' }), 4.2, 2.4));
  S.pivot.add(at(label('NRA24', { color: '#4ade80', sub: 'measures height' }), -.6, -2.6, 1));
  S.pivot.add(at(label('15° pre-tilt', { scale: .85 }), -.6, 1.7));
  S.tick = t => { drone.userData.spin(t); drone.position.y = Math.sin(t * 1.5) * .1; cs.forEach(c => c.rings.forEach((r, i) => { const k = (t * .7 + i / 3) % 1; r.position.y = -k * c.len; r.scale.setScalar(k * c.rad + .01); r.material.opacity = (1 - k) * .9; })); poles.forEach(p => { p.position.x -= .025; if (p.position.x < -7) p.position.x += 14; }); };
  S.start(); return S;
}
function droneTerrace(canvas) {
  const S = stage(canvas, { pos: [0, 5, 21], look: [0, 3.2, 0] });
  const W = 2.4, H = 1, X0 = -7.2, soil = new THREE.MeshStandardMaterial({ color: 0x8b6b4a, roughness: 1, transparent: true, opacity: .75 }), grass = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: .9 });
  for (let i = 0; i < 6; i++) { const h = (i + 1) * H, b = new THREE.Mesh(new THREE.BoxGeometry(W, h, 3.4), soil); b.position.set(X0 + W * i + W / 2, h / 2, 0); S.pivot.add(b); const g = new THREE.Mesh(new THREE.BoxGeometry(W, .08, 3.4), grass); g.position.set(X0 + W * i + W / 2, h + .04, 0); S.pivot.add(g); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 5), grass); c.position.set(X0 + W * i + .4 + k * .5, h + .25, 1.1); S.pivot.add(c); } }
  const pts = []; for (let i = 0; i < 6; i++) { const y = (i + 1) * H + 1.3, x = X0 + W * i; pts.push(new THREE.Vector3(x - 1.1, y - H, 0), new THREE.Vector3(x + .5, y, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts); S.pivot.add(line(curve.getPoints(200), S.acc(new THREE.LineBasicMaterial())));
  const stair = []; for (let i = 0; i < 6; i++) { const y = i * H + 1.3, x = X0 + W * i; stair.push(new THREE.Vector3(x - 1.6, y, 0), new THREE.Vector3(x - .2, y, 0), new THREE.Vector3(x - .2, y + H, 0)); }
  S.pivot.add(dashed(stair, 0xff9f43, .7));
  const drone = makeDrone(S); drone.scale.setScalar(.45); S.pivot.add(drone);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.8, 20, 1, true), S.acc(glow({ opacity: .2, side: THREE.DoubleSide, depthWrite: false }))); cone.rotation.z = Math.PI / 2; S.pivot.add(cone);
  S.pivot.add(at(label('Smooth slanted climb', { sub: 'Method B · custom Loiter' }), -3.5, 7.6));
  S.pivot.add(at(label('Stop-climb-go', { color: '#ff9f43', sub: 'Method A · parameters' }), 4.6, 1.4, 2));
  S.pivot.add(at(label('wall < 4 m → climb', { scale: .8 }), -5.5, 3.6, 1.5));
  S.tick = t => { const u = (t * .05) % 1, p = curve.getPointAt(u); drone.position.copy(p); drone.userData.spin(t); cone.position.set(p.x + 1.2, p.y, 0); };
  S.start(); return S;
}
function robot(canvas) {
  const S = stage(canvas, { pos: [0, 9.5, 10.5], look: [0, -.4, 0] });
  grid(S, 9, 9, 0, .12);
  const tape = (w, h, col) => { const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2)), new THREE.LineBasicMaterial({ color: col })); m.position.y = .01; return m; };
  S.pivot.add(tape(9, 6, 0xffffff), tape(8.8, 5.8, 0xffffff));
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5f5f, transparent: true, opacity: .7 })); hole.position.set(.2, .02, -.6); S.pivot.add(hole);
  const bay = (x, z, n) => { const b = tape(1.2, 1.2, 0xfacc15); b.position.set(x, .02, z); S.pivot.add(b); S.pivot.add(at(label(n, { color: '#facc15', scale: .7 }), x, .9, z)); };
  bay(3.6, 2.2, 'BAY 1'); bay(-3.6, 2.2, 'Supply');
  const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 });
  [[-2.5, -1.2, .18], [1.6, 1.4, .18], [2.8, -1.7, .4], [-1.2, 1.8, .4]].forEach(([x, z, r]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.3, 20), pm); p.position.set(x, .65, z); S.pivot.add(p); });
  S.pivot.add(at(label('Pillar', { color: '#60a5fa', sub: '< 8 cm wide', scale: .75 }), -2.5, 2, -1.2));
  S.pivot.add(at(label('Cart', { color: '#22d3ee', sub: '≥ 8 cm wide', scale: .75 }), 2.8, 2, -1.7));
  S.pivot.add(at(label('Hole', { color: '#ff5f5f', scale: .75 }), .2, 1, -.6));
  const bot = new THREE.Group(); S.pivot.add(bot);
  bot.add(new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .28, 40), new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: .6 })));
  const board = new THREE.Mesh(new THREE.BoxGeometry(.7, .06, .55), new THREE.MeshStandardMaterial({ color: 0xe11d48 })); board.position.y = .2; bot.add(board);
  const turret = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, .18), std({ color: 0x1d1d24 })); turret.position.set(.45, .3, 0); bot.add(turret);
  const scan = new THREE.Mesh(new THREE.CircleGeometry(2, 32, -.5, 1), S.acc(glow({ opacity: .22, side: THREE.DoubleSide, depthWrite: false }))); scan.rotation.x = -Math.PI / 2; scan.position.set(.45, .3, 0); bot.add(scan);
  const tag = label('Cyclops', { sub: 'scanning…', scale: .8 }); S.pivot.add(tag);
  const trail = [], tl = new THREE.Line(new THREE.BufferGeometry(), S.acc(new THREE.LineBasicMaterial({ transparent: true, opacity: .7 }))); S.pivot.add(tl);
  S.tick = t => { const a = t * .3, x = Math.cos(a) * 3, z = Math.sin(a * 2) * 1.3 + .2; const dx = -Math.sin(a) * 3, dz = Math.cos(a * 2) * 2.6; bot.position.set(x, .14, z); bot.rotation.y = -Math.atan2(dz, dx); scan.rotation.z = Math.sin(t * 2) * .6; tag.position.set(x, 1.4, z); trail.unshift(new THREE.Vector3(x, .03, z)); if (trail.length > 90) trail.pop(); tl.geometry.setFromPoints(trail); };
  S.start(); return S;
}
function chip(canvas) {
  const S = stage(canvas, { pos: [0, 5, 11], look: [0, 1.4, 0] });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(6, .12, 4.2), new THREE.MeshStandardMaterial({ color: 0x0f3d2e, roughness: .8 })); pcb.position.y = -.2; S.pivot.add(pcb);
  S.pivot.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, .3, 2.4), std({ color: 0x1d1d24, metalness: .6 })));
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.4, .04, 1.4), S.acc(std())); lid.position.y = .17; S.pivot.add(lid);
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.06, .03, .3), std({ color: 0xd4d4d4, metalness: .9 })); p.position.set(-1.05 + i * .233, -.1, s * 1.35); S.pivot.add(p); }
  const relays = ['Fridge', 'Washer', 'EV'].map((n, i) => { const r = new THREE.Mesh(new THREE.BoxGeometry(.6, .45, .5), std({ color: 0x2b2b35 })); r.position.set(2.3, .05, -1.2 + i * 1.2); S.pivot.add(r); const led = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 10), new THREE.MeshBasicMaterial({ color: 0x4ade80 })); led.position.set(2.3, .32, -1.2 + i * 1.2); S.pivot.add(led); S.pivot.add(at(label(n, { scale: .6 }), 3.3, .3, -1.2 + i * 1.2)); return led; });
  const layers = [8, 4, 2, 1], nodes = [], net = new THREE.Group(); net.position.y = 1.2; S.pivot.add(net);
  const nm = S.acc(glow({ opacity: 1 })), em = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .15 }));
  layers.forEach((n, li) => { nodes[li] = []; for (let k = 0; k < n; k++) { const v = new THREE.Vector3((k - (n - 1) / 2) * .5, li * .75, 0); const s = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 12), nm); s.position.copy(v); net.add(s); nodes[li].push(v); } });
  const edges = []; for (let li = 0; li < 3; li++) nodes[li].forEach(a => nodes[li + 1].forEach(b => { net.add(line([a, b], em)); edges.push([a, b]); }));
  const sparks = Array.from({ length: 18 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 8), nm); net.add(s); return { s, e: edges[(Math.random() * edges.length) | 0], o: Math.random() }; });
  net.add(at(label('16 → 4 → 2 → 1 MLP', { scale: .75 }), -1.9, .9)); net.add(at(label('peak?', { scale: .7 }), .9, 2.3));
  S.pivot.add(at(label('Kintex-7 FPGA', { sub: '285 LUTs · 1 DSP' }), -1.2, -.5, 2.2));
  S.tick = t => { sparks.forEach(p => { const k = (t * .7 + p.o) % 1; if (k < .02) p.e = edges[(Math.random() * edges.length) | 0]; p.s.position.lerpVectors(p.e[0], p.e[1], k); }); const peak = Math.sin(t * .8) > .3; relays.forEach((l, i) => l.material.color.set(peak && i > 0 ? 0xff9f43 : 0x4ade80)); };
  S.start(); return S;
}
function cores(canvas) {
  const S = stage(canvas, { pos: [-.6, 7, 10], look: [-.6, -.3, 0] });
  const tasks = [3.2, 2.8, 2.4, 1.2, 1.1, 1, .9, .8, .7, .6, .5, .5], fin = [-3, -3, -3, -3], blocks = [];
  for (let l = 0; l < 4; l++) { const z = (l - 1.5) * 1.1, lane = new THREE.Mesh(new THREE.PlaneGeometry(5.4, .9).rotateX(-Math.PI / 2), S.ink(glow({ opacity: .05 }))); lane.position.set(-.3, 0, z); S.pivot.add(lane); S.pivot.add(at(label(`core ${l + 1}`, { scale: .6 }), -3.7, .2, z)); }
  const big = S.acc(std()), small = S.ink(std({ transparent: true, opacity: .55 }));
  tasks.forEach((len, k) => { const l = fin.indexOf(Math.min(...fin)), m = new THREE.Mesh(new THREE.BoxGeometry(len - .08, .4, .8), len > 2 ? big : small); blocks.push({ m, to: new THREE.Vector3(fin[l] + len / 2, .2, (l - 1.5) * 1.1), d: k * .2 }); fin[l] += len; S.pivot.add(m); });
  const mk = Math.max(...fin); S.pivot.add(line([new THREE.Vector3(mk, 0, -2.4), new THREE.Vector3(mk, 0, 2.4)], S.acc(new THREE.LineBasicMaterial())));
  S.pivot.add(at(label('finish line', { sub: 'longest tasks first (LPT)', scale: .8 }), mk + .4, 1.2, -2.6));
  S.pivot.add(at(label('ML predicts runtime', { scale: .8 }), -2, 2.6, -1));
  S.tick = t => { const c = t % 7; blocks.forEach(b => { const k = Math.min(1, Math.max(0, (c - b.d) / .7)), e = 1 - (1 - k) ** 3; b.m.position.set(-7 + (b.to.x + 7) * e, b.to.y + Math.sin(e * Math.PI) * .8, b.to.z); b.m.visible = c < 6.5; }); };
  S.start(); return S;
}
function rack(canvas) {
  const S = stage(canvas, { pos: [7, 5, 13], look: [1.2, 1.8, 0] });
  grid(S, 16, 16, 0, .08);
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6, 4.2, 2)), S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .55 }))); frame.position.y = 2.1; S.pivot.add(frame);
  for (const y of [1.2, 2.4, 3.6]) { const s = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6, .02, 2)), S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .25 }))); s.position.y = y; S.pivot.add(s); }
  const plants = [], leaf = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: .7 });
  for (let c = 0; c < 2; c++) { const ch = new THREE.Mesh(new THREE.BoxGeometry(5.4, .12, .3), std({ color: 0xe5e7eb })); ch.position.set(0, 2.4, c ? .45 : -.45); S.pivot.add(ch); for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 0), leaf); p.position.set(-2.4 + k * .53, 2.6, c ? .45 : -.45); S.pivot.add(p); plants.push(p); } }
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(5.4, .06, 1.2), new THREE.MeshBasicMaterial({ color: 0xc084fc })); lamp.position.y = 3.5; S.pivot.add(lamp);
  const lightCone = new THREE.Mesh(new THREE.BoxGeometry(5.4, .9, 1.2), new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: .08, depthWrite: false })); lightCone.position.y = 3; S.pivot.add(lightCone);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .9, 24), new THREE.MeshStandardMaterial({ color: 0x60a5fa, transparent: true, opacity: .6 })); tank.position.set(-2.2, .45, 0); S.pivot.add(tank);
  const pump = new THREE.Mesh(new THREE.BoxGeometry(.45, .35, .35), std({ color: 0x2b2b35 })); pump.position.set(-1.3, .18, 0); S.pivot.add(pump);
  const drops = Array.from({ length: 24 }, (_, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0x60a5fa })); S.pivot.add(d); return { d, o: i / 24, z: i % 2 ? .45 : -.45 }; });
  // sensors
  const dark = std({ color: 0x1d1d24, metalness: .4 });
  const cam = (x) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(.35, .22, .25), dark)); const lens = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .1, 16), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490 })); lens.position.y = -.14; g.add(lens); g.position.set(x, 4.05, 0); S.pivot.add(g); const fov = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.4, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })); fov.position.set(x, 3.25, 0); fov.rotation.y = Math.PI / 4; S.pivot.add(fov); return g; };
  const cams = [cam(-1.6), cam(1.6)];
  const probe = (x, y, z, col) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .5, 10), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .4 })); p.position.set(x, y, z); S.pivot.add(p); return p; };
  const ph = probe(-2.05, 1.05, .25, 0xfacc15), lvl = probe(-2.35, 1.05, -.25, 0x60a5fa);
  const th = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .12), new THREE.MeshStandardMaterial({ color: 0xff9f43, emissive: 0xff9f43, emissiveIntensity: .3 })); th.position.set(2.9, 3, 1.02); S.pivot.add(th);
  const plc = new THREE.Mesh(new THREE.BoxGeometry(.7, .9, .4), std({ color: 0x334155 })); plc.position.set(4.6, .45, 1.4); S.pivot.add(plc);
  const plcLed = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 10), new THREE.MeshBasicMaterial({ color: 0x4ade80 })); plcLed.position.set(4.6, .75, 1.61); S.pivot.add(plcLed);
  const pc = new THREE.Group(); const scr = new THREE.Mesh(new THREE.BoxGeometry(1.1, .7, .05), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })); scr.position.y = .75; pc.add(scr); const stand = new THREE.Mesh(new THREE.BoxGeometry(.08, .4, .08), dark); stand.position.y = .2; pc.add(stand); pc.position.set(4.6, 0, -1.2); S.pivot.add(pc);
  const hub = new THREE.Vector3(4.6, .95, 1.4), pcIn = new THREE.Vector3(4.6, .75, -1.2);
  const wires = [[cams[0].position, 0x22d3ee], [cams[1].position, 0x22d3ee], [ph.position, 0xfacc15], [lvl.position, 0x60a5fa], [th.position, 0xff9f43]].map(([p, col]) => { const mid = new THREE.Vector3((p.x + hub.x) / 2, Math.max(p.y, hub.y) + .6, (p.z + hub.z) / 2 + .6); const c = new THREE.QuadraticBezierCurve3(p.clone(), mid, hub); S.pivot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(40)), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .35 }))); const pk = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: col })); S.pivot.add(pk); return { c, pk, o: Math.random() }; });
  const link = new THREE.LineCurve3(hub, pcIn); S.pivot.add(line([hub, pcIn], S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .4 }))));
  const linkPk = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); S.pivot.add(linkPk);
  S.pivot.add(at(label('NFT cassettes', { sub: 'tier 3 · bay A1 · 32 plants' }), -.3, 5.2, 1));
  S.pivot.add(at(label('Crop cameras', { color: '#22d3ee', scale: .7 }), -1.6, 4.55, 0));
  S.pivot.add(at(label('pH · EC', { color: '#facc15', scale: .65 }), -2.9, 1.5, 1));
  S.pivot.add(at(label('Water level', { color: '#60a5fa', scale: .65 }), -3.3, .6, -.6));
  S.pivot.add(at(label('Temp · humidity', { color: '#ff9f43', scale: .65 }), 3.1, 3.55, 1.1));
  S.pivot.add(at(label('PLC · Modbus', { color: '#4ade80', sub: 'safety interlocks', scale: .7 }), 4.6, 1.5, 1.8));
  S.pivot.add(at(label('Lab computer', { color: '#0ea5e9', sub: 'logs + MPC control', scale: .7 }), 4.6, 1.75, -1.2));
  S.pivot.add(at(label('Grow light', { color: '#c084fc', scale: .65 }), 1.2, 3.85, 1.1));
  S.tick = t => {
    const g = (t * .12) % 1; plants.forEach((p, i) => p.scale.setScalar(.4 + Math.min(1, g * 1.5 + (i % 4) * .05)));
    drops.forEach(o => { const k = (t * .3 + o.o) % 1; o.d.position.set(-2.7 + k * 5.4, 2.5, o.z); });
    wires.forEach(w => w.pk.position.copy(w.c.getPointAt((t * .35 + w.o) % 1)));
    linkPk.position.copy(link.getPointAt((t * .6) % 1)); plcLed.visible = Math.sin(t * 6) > -.3;
  };
  S.start(); return S;
}
function db(canvas) {
  const S = stage(canvas, { pos: [0, 2.5, 14.5], look: [0, 1.4, 0] });
  const off = S.ink(std({ transparent: true, opacity: .55 })), on = S.acc(std()), em = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .3 }));
  const pos = [[0, 4], [-2.5, 2], [2.5, 2], [-3.75, 0], [-1.25, 0], [1.25, 0], [3.75, 0]], par = [-1, 0, 0, 1, 1, 2, 2], path = [0, 2, 5], keys = ['50', '20', '75', '10·15', '30·40', '60·65', '80·90'];
  const ms = pos.map(([x, y], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, .45, .5), off); m.position.set(x, y, 0); S.pivot.add(m); S.pivot.add(at(label(keys[i], { scale: .55 }), x, y + .55, .3)); if (par[i] >= 0) S.pivot.add(line([new THREE.Vector3(pos[par[i]][0], pos[par[i]][1] - .22, 0), new THREE.Vector3(x, y + .22, 0)], em)); return m; });
  const rows = Array.from({ length: 14 }, (_, i) => { const r = new THREE.Mesh(new THREE.BoxGeometry(.42, .28, .3), off); r.position.set(-4.2 + i * .65, -1.6, 0); S.pivot.add(r); return r; });
  S.pivot.add(at(label('Index lookup', { sub: 'find key 65' }), -2.6, 5.2));
  S.pivot.add(at(label('table rows', { scale: .65 }), -3.4, -2.3));
  S.pivot.add(at(label('18 min → 0.15 s', { color: '#4ade80', scale: .85 }), 2.6, 5.2));
  S.tick = t => { const s = Math.floor(t * 1.2) % 5; ms.forEach((m, i) => m.material = path.indexOf(i) > -1 && path.indexOf(i) <= s ? on : off); rows.forEach((r, i) => r.material = s >= 3 && i === 10 ? on : off); };
  S.start(); return S;
}
function tree(canvas) {
  const S = stage(canvas, { pos: [0, 2, 19], look: [0, .8, 0] });
  const nm = S.ink(std({ transparent: true, opacity: .7 })), em = S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .3 }));
  const yes = new THREE.MeshStandardMaterial({ color: 0x4ade80 }), no = new THREE.MeshStandardMaterial({ color: 0xff5f5f });
  const qs = [['Sex?', 'Pclass?', 'Age?'], ['Title?', 'Fare?', 'Family?'], ['Pclass?', 'Sex?', 'Age?']];
  const leaves = [];
  [-4.2, 0, 4.2].forEach((ox, ti) => { let qi = 0; const build = (x, y, d, w) => { const leaf = d === 2, idx = leaves.length; const m = new THREE.Mesh(leaf ? new THREE.SphereGeometry(.22, 16, 12) : new THREE.BoxGeometry(.45, .45, .45), leaf ? (((ti + idx) % 3) ? yes : no) : nm); m.position.set(ox + x, y, 0); S.pivot.add(m); if (leaf) { leaves.push(m); return; } if (d === 0 || qi < 3) S.pivot.add(at(label(qs[ti][Math.min(qi++, 2)], { scale: .5 }), ox + x, y + .55, .3)); for (const s of [-1, 1]) { S.pivot.add(line([new THREE.Vector3(ox + x, y, 0), new THREE.Vector3(ox + x + s * w, y - 1.5, 0)], em)); build(x + s * w, y - 1.5, d + 1, w / 2); } }; build(0, 3, 0, 1.2); S.pivot.add(at(label(`Tree ${ti + 1}`, { scale: .6 }), ox, 4.3)); });
  const vote = new THREE.Mesh(new THREE.TorusGeometry(.5, .06, 8, 50), S.acc(std())); vote.position.set(0, -1.6, 0); S.pivot.add(vote);
  S.pivot.add(at(label('Majority vote', { sub: 'survived · 83.2% accuracy' }), 0, -2.6));
  S.tick = t => { leaves.forEach((l, k) => l.scale.setScalar(1 + .3 * Math.max(0, Math.sin(t * 2 - k * .6)))); vote.rotation.set(t, t * .6, 0); };
  S.start(); return S;
}
function graph(canvas, names = [['You', '“Raining in Hyderabad?”'], ['Chat client', 'finds the city'], ['MCP server', 'get_weather tool'], ['OpenWeather', 'live data']], result = '“Clear sky, 30°C”') {
  const S = stage(canvas, { pos: [0, 2, 18.5] });
  const pts = [[-5.2, 0, 0], [-1.8, 1.1, 0], [1.8, -1.1, 0], [5.2, 0, 0]].map(p => new THREE.Vector3(...p));
  const cols = [0xf5f5f5, 0x22d3ee, 0xa78bfa, 0xfacc15];
  pts.forEach((p, i) => { const m = new THREE.Mesh(i === 2 ? new THREE.OctahedronGeometry(.7) : i === 3 ? new THREE.SphereGeometry(.7, 24, 16) : new THREE.BoxGeometry(.9, .9, .9), new THREE.MeshStandardMaterial({ color: cols[i], roughness: .4 })); m.position.copy(p); S.pivot.add(m); S.pivot.add(at(label(names[i][0], { color: '#' + cols[i].toString(16).padStart(6, '0'), sub: names[i][1], scale: .75 }), p.x, p.y + (i % 2 ? 1.4 : -1.4))); });
  const curve = new THREE.CatmullRomCurve3(pts); S.pivot.add(line(curve.getPoints(100), S.ink(new THREE.LineBasicMaterial({ transparent: true, opacity: .3 }))));
  const pk = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 10), S.acc(glow())); S.pivot.add(m); return m; });
  S.pivot.add(at(label(result, { color: '#4ade80', scale: .7 }), -3.2, -2.6));
  S.tick = t => pk.forEach((m, i) => { let k = (t * .2 + i / 4) % 2; k = k > 1 ? 2 - k : k; m.position.copy(curve.getPointAt(k)); });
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

function thermo(canvas) {
  const S = stage(canvas, { pos: [0, 4.6, 10], look: [0, 1.3, 0] });
  const board = new THREE.Mesh(new THREE.BoxGeometry(6.4, .2, 3.4), std({ color: 0xe8e6e1, roughness: .9 })); board.position.y = -.1; S.pivot.add(board);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 24; k++) { const h = new THREE.Mesh(new THREE.BoxGeometry(.06, .02, .06), std({ color: 0x9ca3af })); h.position.set(-2.9 + k * .25, .01, r ? 1.4 : -1.4); S.pivot.add(h); }
  const ic = new THREE.Mesh(new THREE.BoxGeometry(1.2, .22, .55), std({ color: 0x1d1d24 })); ic.position.set(-.6, .11, 0); S.pivot.add(ic);
  S.pivot.add(at(label('LMC660', { sub: '2 comparators + hysteresis', scale: .7 }), -.2, .8, 1.4));
  const sensor = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .45, 20, 1, false, 0, Math.PI * 1.2), std({ color: 0x1d1d24 })); sensor.position.set(-2.4, .3, 0); S.pivot.add(sensor);
  S.pivot.add(at(label('LM35', { sub: '10 mV / °C', scale: .7 }), -1.75, 1.45, .6));
  const cols = [0x4ade80, 0xfacc15, 0xff5f5f], leds = cols.map((c, i) => { const g = new THREE.Group(); g.position.set(1.4 + i * .7, 0, 0); const dome = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .32, 6, 16), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, transparent: true, opacity: .9 })); dome.position.y = .45; g.add(dome); for (const x of [-.06, .06]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .3), std({ color: 0xd4d4d4, metalness: .9 })); leg.position.set(x, .12, 0); g.add(leg); } const halo = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 16), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })); halo.position.y = .5; g.add(halo); S.pivot.add(g); return { dome, halo }; });
  // thermometer
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 2.6, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .15, depthWrite: false })); tube.position.set(-2.4, 2.6, -1); S.pivot.add(tube);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1, 16), new THREE.MeshBasicMaterial({ color: 0xff9f43 })); S.pivot.add(fill);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.26, 18, 18), fill.material); bulb.position.set(-2.4, 1.2, -1); S.pivot.add(bulb);
  S.pivot.add(at(label('temperature', { scale: .6 }), -2.4, 4.2, -1));
  S.pivot.add(at(label('rises: 40 °C → yellow, 100 °C → red', { scale: .6 }), 2.1, 2.2, -1)); S.pivot.add(at(label('falls: 80 °C → red off, 30 °C → green', { scale: .6 }), 2.1, 1.7, -1));
  let warm = false, hot = false;
  S.tick = t => {
    const T = 62 - 50 * Math.cos(t * .45);
    if (T > 40) warm = true; if (T < 30) warm = false; if (T > 100) hot = true; if (T < 80) hot = false;
    const h = 2.4 * (T - 10) / 110; fill.scale.y = Math.max(.01, h); fill.position.set(-2.4, 1.3 + h / 2, -1);
    [!warm, warm, hot].forEach((on, i) => { leds[i].dome.material.emissiveIntensity = on ? 1.6 : 0; leds[i].dome.material.opacity = on ? 1 : .35; leds[i].halo.material.opacity = on ? .22 : 0; });
  };
  S.start(); return S;
}

const market = c => graph(c, [['Wholesaler', 'bulk stock'], ['Retailer', 'restocks · sells'], ['placeOrder', 'one transaction'], ['Customer', 'nearby shops']], 'stock never goes negative');
const agent = c => graph(c, [['GitHub repo', 'manifests · PRs · commits'], ['Fetcher', 'LLM-ready bundle'], ['Bedrock', 'Mistral 7B'], ['DynamoDB', 'report history']], '“Health score: 92/100”');
const map = { market, agent, 'drone-gap': droneGap, 'drone-radar': droneRadar, 'drone-terrace': droneTerrace, robot, chip, thermo, cores, rack, db, tree, graph, badminton };
export function mountScene(canvas, kind) { return (map[kind] || graph)(canvas); }
export function mountHero(canvas, style) { return hero(canvas, style); }
