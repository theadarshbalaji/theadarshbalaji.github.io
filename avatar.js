import * as THREE from 'three';

// A 2.5D figure: the cut-out picture on a surface given real depth from a depth map,
// lit in 3D, that turns with the cursor (and by dragging) within a limited range.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function loadDepth(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); res({ w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }); }; im.onerror = rej; im.src = src; });
}
function glowTexture(inner = 'rgba(255,255,255,.55)') {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, inner); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function beamTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(.15, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,.02)');
  x.fillStyle = g; x.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); return t;
}

export async function mountAvatar(canvas, { img, depth, height = 4.6, bulge = .6, spot = true, maxTurn = .7 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, .2, 11.5); cam.lookAt(0, -.1, 0);

  const [tex, dm] = await Promise.all([new THREE.TextureLoader().loadAsync(img), loadDepth(depth)]);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const aspect = tex.image.width / tex.image.height, W = height * aspect, H = height;
  const sx = Math.round(110 * aspect) + 20, sy = 220;
  const geo = new THREE.PlaneGeometry(W, H, sx, sy), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const fx = u * (dm.w - 1), fy = (1 - v) * (dm.h - 1), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(dm.w - 1, x0 + 1), y1 = Math.min(dm.h - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
    const g = (x, y) => dm.d[(y * dm.w + x) * 4] / 255;
    const z = (g(x0, y0) * (1 - ax) + g(x1, y0) * ax) * (1 - ay) + (g(x0, y1) * (1 - ax) + g(x1, y1) * ax) * ay;
    pos.setZ(i, z * bulge);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide });
  const fig = new THREE.Mesh(geo, mat); const pivot = new THREE.Group(); pivot.add(fig); scene.add(pivot);
  fig.position.y = 0;
  const floorY = -H / 2;

  // lighting rigs
  const amb = new THREE.HemisphereLight(0xffffff, 0x20202a, 1);
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(1.5, 2, 6);
  const sp = new THREE.SpotLight(0xffffff, 85, 30, .42, .55, 1.6); sp.position.set(0, H / 2 + 4.2, 3.2); sp.target.position.set(0, -.2, 0);
  const rim = new THREE.DirectionalLight(0xffffff, .9); rim.position.set(-4, 3, -3);
  scene.add(amb, key, sp, sp.target, rim);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.15, 2, H + 4.5, 64, 1, true), new THREE.MeshBasicMaterial({ map: beamTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.position.set(0, floorY + (H + 4.5) / 2 - .1, -.6); scene.add(beam);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.scale.set(1, .45, 1); pool.position.set(0, floorY + .02, 0); scene.add(pool);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: glowTexture('rgba(0,0,0,.8)'), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(W / 2.2, .28, 1); shadow.position.set(0, floorY + .03, .1); scene.add(shadow);

  let on = spot;
  const apply = () => {
    mat.color.setScalar(on ? 1 : .9); sp.visible = false;
    beam.visible = on; pool.visible = on;
  };
  apply();

  // interaction: follows the cursor gently, drag to turn further
  const st = { y: 0, ty: 0, x: 0, tx: 0, drag: false, sx: 0, base: 0, last: performance.now() };
  const onMove = e => {
    const b = canvas.getBoundingClientRect();
    if (st.drag) { st.ty = Math.max(-maxTurn, Math.min(maxTurn, st.base + (e.clientX - st.sx) * .006)); }
    else { const nx = ((e.clientX - b.left) / b.width - .5) * 2, ny = ((e.clientY - b.top) / b.height - .5) * 2; if (Math.abs(nx) < 2.2 && Math.abs(ny) < 1.6) { st.ty = Math.max(-maxTurn, Math.min(maxTurn, nx * .35)); st.tx = ny * .05; } }
  };
  const onDown = e => { st.drag = true; st.sx = e.clientX; st.base = st.ty; canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = 'grabbing'; };
  const onUp = () => { st.drag = false; canvas.style.cursor = 'grab'; };
  canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y';
  addEventListener('pointermove', onMove, { passive: true }); canvas.addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp);

  let w = 0, h = 0, raf = 0, vis = true; const t0 = performance.now();
  const resize = () => { const b = canvas.getBoundingClientRect(); if (b.width === w && b.height === h) return; w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / Math.max(1, h); const fitH = H + 1.2, fitW = W + 2.5; const d = Math.max(fitH / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))), fitW / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / cam.aspect); cam.position.z = d; cam.updateProjectionMatrix(); };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) loop(); }); io.observe(canvas);
  const loop = () => {
    raf = 0; if (!vis || document.hidden) return; resize();
    const t = (performance.now() - t0) / 1000;
    st.y += (st.ty - st.y) * .08; st.x += (st.tx - st.x) * .08;
    pivot.rotation.y = st.y + (reduce ? 0 : Math.sin(t * .5) * .04); pivot.rotation.x = st.x;
    if (!reduce) { beam.material.opacity = .55 + Math.sin(t * 1.7) * .06; }
    r.render(scene, cam); if (!reduce) raf = requestAnimationFrame(loop);
  };
  loop();
  return {
    get spot() { return on; }, setSpot(v) { on = v; apply(); if (reduce) { resize(); r.render(scene, cam); } },
    dispose() { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); }); r.dispose(); },
  };
}
