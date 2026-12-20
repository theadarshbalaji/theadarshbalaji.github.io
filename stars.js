// A quiet, multicoloured starfield behind the whole site. On navigation it surges forward
// (or backward), so moving between pages feels like travelling through one space.
const COLORS = ['#ff5f5f', '#ff9f43', '#facc15', '#4ade80', '#22d3ee', '#60a5fa', '#a78bfa', '#f3f4f8', '#f3f4f8', '#f3f4f8'];
export function createStars(canvas) {
  const c = canvas.getContext('2d'), N = 260, stars = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, speed = .0016, boost = 0, dir = 1, mx = 0, my = 0;
  const reset = s => { s.x = (Math.random() - .5) * 2; s.y = (Math.random() - .5) * 2; s.z = Math.random() * .9 + .1; s.c = COLORS[(Math.random() * COLORS.length) | 0]; return s; };
  for (let i = 0; i < N; i++) stars.push(reset({}));
  const size = () => { dpr = Math.min(devicePixelRatio, 2); w = innerWidth; h = innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = (e.clientX / w - .5) * 2; my = (e.clientY / h - .5) * 2; }, { passive: true });
  const frame = () => {
    c.clearRect(0, 0, w, h);
    const v = (speed + boost) * dir, cx = w / 2 - mx * 18, cy = h / 2 - my * 12, f = Math.max(w, h) * .6;
    boost *= .92;
    for (const s of stars) {
      const pz = s.z; s.z -= v;
      if (s.z <= .02 || s.z > 1) { reset(s); s.z = v > 0 ? 1 : .05; continue; }
      const x = cx + s.x / s.z * f, y = cy + s.y / s.z * f;
      if (x < -50 || x > w + 50 || y < -50 || y > h + 50) { reset(s); s.z = v > 0 ? 1 : .05; continue; }
      const px = cx + s.x / pz * f, py = cy + s.y / pz * f, a = Math.min(1, (1 - s.z) * 1.3);
      c.globalAlpha = a * .8; c.strokeStyle = s.c; c.fillStyle = s.c;
      if (Math.abs(boost) > .004) { c.lineWidth = (1 - s.z) * 2.2; c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); }
      else { const r = (1 - s.z) * 1.6 + .2; c.fillRect(x - r / 2, y - r / 2, r, r); }
    }
    c.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(frame);
  };
  frame();
  return { warp(forward = true) { dir = forward ? 1 : -1; boost = .045; setTimeout(() => { dir = 1; }, 700); } };
}
