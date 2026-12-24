// El texto se deshace en brasas a partir de sus propios píxeles
import { $, calm } from './util.js';
const TONES = ['#ffe2b8', '#ffb14a', '#ff7a24', '#d8401a'];
let parts = [], raf = 0, ctx, dpr;

function stage() {
  const c = $('dust'); dpr = Math.min(2, devicePixelRatio || 1);
  if (c.width !== innerWidth * dpr || c.height !== innerHeight * dpr) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
  ctx = c.getContext('2d'); c.style.display = 'block';
}
function frame(t) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
  const by = [[], [], [], []]; let alive = false;
  for (const p of parts) {
    const u = (t - p.t0) / p.life; if (u >= 1) continue; alive = true;
    if (u <= 0) { by[0].push(p.x, p.y, p.s, 1); continue; }
    const e = u * u * (1.6 - .6 * u), i = 1 - e;
    by[Math.min(3, Math.floor(u * 4.4))].push(i * i * p.x + 2 * i * e * p.cx + e * e * p.ex, i * i * p.y + 2 * i * e * p.cy + e * e * p.ey, p.s * (1 - .35 * u), 1 - u ** 4);
  }
  by.forEach((a, n) => { ctx.fillStyle = TONES[n]; for (let i = 0; i < a.length; i += 4) { ctx.globalAlpha = a[i + 3]; ctx.fillRect(a[i], a[i + 1], a[i + 2], a[i + 2]); } });
  if (alive) raf = requestAnimationFrame(frame); else { parts = []; raf = 0; ctx.canvas.style.display = 'none'; }
}
const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
function goal(target) {
  const r = target && target.getBoundingClientRect();
  return r && r.bottom > 0 && r.top < innerHeight && r.width ? { x: r.x + r.width / 2, y: r.y + r.height * .62 } : null;
}
export function dissolve(el, target) {
  if (calm() || document.hidden) return;
  stage();
  const st = getComputedStyle(el), box = el.getBoundingClientRect(), off = document.createElement('canvas'), g = off.getContext('2d', { willReadFrequently: true });
  off.width = Math.ceil(box.width * dpr); off.height = Math.ceil(box.height * dpr); if (!off.width || !off.height) return;
  g.scale(dpr, dpr); g.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; g.fillStyle = '#fff'; g.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing;
  const node = el.firstChild, asc = g.measureText('M').fontBoundingBoxAscent, range = document.createRange();
  if (!node || node.nodeType !== 3) return;
  for (const w of node.data.matchAll(/\S+/g)) { range.setStart(node, w.index); range.setEnd(node, w.index + w[0].length); const r = range.getBoundingClientRect(); g.fillText(w[0], r.x - box.x, r.y - box.y + asc); }
  const px = g.getImageData(0, 0, off.width, off.height).data, to = goal(target), t0 = performance.now();
  let step = 2; const lit = []; 
  for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (px[(y * off.width + x) * 4 + 3] > 90) lit.push(x / dpr, y / dpr);
  const skip = Math.ceil(lit.length / 2 / 3500);
  for (let i = 0; i < lit.length; i += 2 * skip) {
    const x = box.x + lit[i], y = box.y + lit[i + 1], a = Math.random();
    parts.push({ x, y, s: step / dpr * (skip > 1 ? 1.4 : 1.05), t0: t0 + lit[i] / box.width * 260 + a * 90, life: 480 + Math.random() * 320,
      cx: x + 20 + Math.random() * 90, cy: y - 20 - Math.random() * 90, ex: to ? to.x + (a - .5) * 26 : x + 60 + Math.random() * 120, ey: to ? to.y + (Math.random() - .5) * 26 : y - 60 - Math.random() * 110 });
  }
  start();
}
export function sparks(el, target) {
  if (calm() || document.hidden) return;
  stage(); const r = el.getBoundingClientRect(), to = goal(target), t0 = performance.now();
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * 6.283, x = r.x + r.width / 2 + Math.cos(a) * r.width * .4, y = r.y + r.height / 2 + Math.sin(a) * r.height * .4, q = 30 + Math.random() * 60;
    parts.push({ x, y, s: 1 + Math.random() * 1.8, t0: t0 + Math.random() * 90, life: 480 + Math.random() * 360, cx: x + Math.cos(a) * q, cy: y + Math.sin(a) * q - 20, ex: to ? to.x : x + Math.cos(a) * q * 1.5, ey: to ? to.y : y + Math.sin(a) * q * 1.5 + 20 });
  }
  start();
}
