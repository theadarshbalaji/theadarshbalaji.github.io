import * as THREE from 'three';

// A full-turn figure built from four real views (front, right, back, left).
// Each view is a cut-out on a gently rounded surface; as the figure turns, the two nearest
// views swing and blend, so every angle shows a real picture rather than a stretched one.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ORDER = ['front', 'right', 'back', 'left'];

function loadDepth(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); res({ w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }); }; im.onerror = rej; im.src = src; });
}
function glowTexture(inner) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, inner); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function beamTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.15, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,.02)');
  x.fillStyle = g; x.fillRect(0, 0, 8, 256); return new THREE.CanvasTexture(c);
}
function surface(tex, dm, H, bulge) {
  const aspect = tex.image.width / tex.image.height, W = H * aspect;
  const geo = new THREE.PlaneGeometry(W, H, Math.round(90 * aspect) + 10, 180), pos = geo.attributes.position, uv = geo.attributes.uv;
  const g = (x, y) => dm.d[(y * dm.w + x) * 4] / 255;
  for (let i = 0; i < pos.count; i++) {
    const fx = uv.getX(i) * (dm.w - 1), fy = (1 - uv.getY(i)) * (dm.h - 1), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(dm.w - 1, x0 + 1), y1 = Math.min(dm.h - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
    pos.setZ(i, ((g(x0, y0) * (1 - ax) + g(x1, y0) * ax) * (1 - ay) + (g(x0, y1) * (1 - ax) + g(x1, y1) * ax) * ay) * bulge);
  }
  return { geo, W };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function mountAvatar(canvas, { base, height = 4.6, bulge = .2, spot = true, beamLevel = .42, follow = .35 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, .2, 11.5); cam.lookAt(0, -.1, 0);

  const loader = new THREE.TextureLoader();
  const data = await Promise.all(ORDER.map(v => Promise.all([loader.loadAsync(`${base}_${v}.webp`), loadDepth(`${base}_${v}_depth.png`)])));
  const fig = new THREE.Group(); scene.add(fig);
  let maxW = 0;
  const views = data.map(([tex, dm], i) => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const { geo, W } = surface(tex, dm, height, bulge); maxW = Math.max(maxW, W);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .03, depthWrite: false }));
    m.visible = i === 0; fig.add(m); return m;
  });
  const H = height, floorY = -H / 2;

  // soft white spotlight: a beam from above and a pool of light on the floor
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.15, 2, H + 4.5, 64, 1, true), new THREE.MeshBasicMaterial({ map: beamTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: beamLevel }));
  beam.position.set(0, floorY + (H + 4.5) / 2 - .1, -.9); scene.add(beam);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: glowTexture(`rgba(255,255,255,${beamLevel})`), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.scale.set(1, .45, 1); pool.position.set(0, floorY + .02, 0); scene.add(pool);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: glowTexture('rgba(0,0,0,.85)'), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(maxW / 2, .3, 1); shadow.position.set(0, floorY + .03, 0); shadow.renderOrder = -1; scene.add(shadow);
  beam.visible = pool.visible = spot;

  // turning: the cursor nudges it a little; dragging spins it all the way round, then it settles back to face you
  const st = { a: 0, ta: 0, v: 0, drag: false, lastX: 0, idle: 0, tilt: 0, ttilt: 0 };
  const home = () => Math.round(st.ta / (Math.PI * 2)) * Math.PI * 2;
  const onMove = e => {
    const b = canvas.getBoundingClientRect();
    if (st.drag) { const dx = e.clientX - st.lastX; st.lastX = e.clientX; st.ta += dx * .011; st.v = dx * .011; st.idle = performance.now(); return; }
    const nx = ((e.clientX - b.left) / b.width - .5) * 2, ny = ((e.clientY - b.top) / b.height - .5) * 2;
    if (Math.abs(nx) < 2.2 && Math.abs(ny) < 1.6 && performance.now() - st.idle > 2500 && Math.abs(st.v) < .001) st.ta = home() + nx * follow;
    st.ttilt = Math.max(-1, Math.min(1, ny)) * .04;
  };
  const onDown = e => { st.drag = true; st.lastX = e.clientX; st.v = 0; canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = 'grabbing'; };
  const onUp = () => { if (!st.drag) return; st.drag = false; st.idle = performance.now(); canvas.style.cursor = 'grab'; };
  canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y';
  addEventListener('pointermove', onMove, { passive: true }); canvas.addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp);

  const pose = a => {
    const n = (((a / (Math.PI / 2)) % 4) + 4) % 4, i = Math.floor(n), f = n - i, j = (i + 1) % 4;
    const swing = .55, squeeze = 1 - Math.sin(f * Math.PI) * .06;
    views.forEach((m, k) => { m.visible = k === i || k === j; });
    const A = views[i], B = views[j];
    // the incoming view fades in over a solid outgoing view, then the outgoing one fades away underneath it
    A.rotation.y = f * swing; A.material.opacity = 1 - smooth(.5, .62, f); A.renderOrder = f < .5 ? 1 : 2; A.scale.x = squeeze;
    B.rotation.y = (f - 1) * swing; B.material.opacity = smooth(.38, .5, f); B.renderOrder = f < .5 ? 2 : 1; B.scale.x = squeeze;
  };

  let w = 0, h = 0, raf = 0, vis = true; const t0 = performance.now();
  const resize = () => { const b = canvas.getBoundingClientRect(); if (b.width === w && b.height === h) return; w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / Math.max(1, h); const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.position.z = Math.max((H + 1.2) / (2 * tan), (maxW + 2.4) / (2 * tan) / cam.aspect); cam.updateProjectionMatrix(); };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) loop(); }); io.observe(canvas);
  const loop = () => {
    raf = 0; if (!vis || document.hidden) return; resize();
    const now = performance.now(), t = (now - t0) / 1000;
    if (!st.drag) {
      if (Math.abs(st.v) > .0005) { st.ta += st.v; st.v *= .93; }
      else if (now - st.idle > 2500) st.ta += (home() - st.ta) * .02;
    }
    st.a += (st.ta - st.a) * .12; st.tilt += (st.ttilt - st.tilt) * .08;
    pose(st.a + (reduce ? 0 : Math.sin(t * .5) * .03)); fig.rotation.x = st.tilt;
    if (!reduce && beam.visible) beam.material.opacity = beamLevel * (1 + Math.sin(t * 1.7) * .1);
    r.render(scene, cam); if (!reduce) raf = requestAnimationFrame(loop);
  };
  loop();
  return {
    dispose() { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); }); r.dispose(); },
  };
}
