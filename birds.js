/* Стая. На компьютере летит за курсором и обводит кнопки, на телефоне просто летает по странице.
   Движение то же, что в прошлой версии сайта. Над текстом птицы бледнеют, чтобы не мешать читать. */
(() => {
"use strict";
if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
const TOUCH = !matchMedia("(hover:hover) and (pointer:fine)").matches;
const canvas = soft => { const c = document.createElement("canvas"); c.className = "sky" + (soft ? " soft" : ""); c.setAttribute("aria-hidden", "true"); document.body.append(c); return c; };
const cvS = TOUCH ? null : canvas(true), cv = canvas(false);
const ctx = cv.getContext("2d"), ctxS = cvS && cvS.getContext("2d");
const N = "#13162c", B = "#0635FF", L = "#D9FF0B", O = "#FC6728", F = "#F7F8FF";
const COL = { dark: [F,F,F,F,F,F,L,L,O,F], blue: [F,F,F,F,F,L,L,F,F,F], light: [N,N,N,N,B,B,B,N,O,N], orange: [N,N,N,F,F,F,B,B,N,N] };
const CALM = { dark: "#A9AED6", blue: "#C9D3FF", light: N, orange: N };
const ACC = { dark: L, blue: L, light: B, orange: N };
const birds = [], shocks = [], grid = new Map(), CELL = 40;
const pointer = { x: -9999, y: -9999, active: false, last: 0 };
let W = 0, H = 0, target = null, scrollV = 0, lastY = scrollY, time = 0, frame = 0, tones = [], quiet = [];

const makeBird = () => {
  const a = Math.random() * Math.PI * 2, cr = 40 + Math.sqrt(Math.random()) * 150;
  return { x: W + 40 + Math.random() * W * .35, y: H * .6 + (Math.random() - .5) * H * .5, vx: -2 - Math.random(), vy: (Math.random() - .5) * .5,
    r: (W < 700 ? 5 : 3.8) + Math.pow(Math.random(), 2.2) * (W < 700 ? 4.5 : 3.2), flap: Math.random() * Math.PI * 2, fs: .16 + Math.random() * .08, ci: Math.random() * 10 | 0,
    ox: Math.cos(a) * cr, oy: Math.sin(a) * cr * .75, layer: Math.random(), u: 0, hot: 0, eng: 0, dim: 0, soft: 0, pace: .75 + Math.random() * .5 };
};
const resize = () => {
  const same = innerWidth === W && birds.length;
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, TOUCH ? 1.25 : 2, Math.sqrt(3.2e6 / (W * H)));
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (cvS) { cvS.width = Math.round(W * .3); cvS.height = Math.round(H * .3); ctxS.setTransform(.3, 0, 0, .3, 0, 0); }
  if (same) return; /* на телефоне прячется адресная строка: стаю не трогаем */
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
  const want = Math.round((TOUCH ? 40 : Math.min(560, Math.max(180, W * H / 2300))) * (weak ? .6 : 1));
  while (birds.length < want) birds.push(makeBird());
  birds.length = want; birds.forEach((b, i) => { b.u = (i + .5) / want; });
};
const toneEls = [...document.querySelectorAll("section,.ribbon")].map(el => [el, el.matches(".on-blue") ? "blue" : el.matches(".on-orange") ? "orange" : el.matches(".on-white,.on-lime,.ribbon") ? "light" : "dark"]);
const quietEls = [...document.querySelectorAll("h2,h3,.scene p,summary,.top>*,.foot-t,.fan,.foot,.f,.chips,.pick button,.tales,.view,.one-pic,.pic")];
const rects = () => {
  tones = []; quiet = [];
  for (const [el, tone] of toneEls) { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) tones.push([r.top, r.bottom, tone]); }
  for (const el of quietEls) { if (DECK && el.closest(".scene:not(.on)")) continue; const r = el.getBoundingClientRect(); if (r.bottom > -40 && r.top < H + 40 && r.width) quiet.push([r.left - 14, r.top - 14, r.right + 14, r.bottom + 14]); }
};
const DECK = document.documentElement.classList.contains("deck");
let tone = DECK && document.querySelector(".scene.on").dataset.tone || "dark", rush = 0;
const toneAt = y => { if (DECK) return tone; let t = "dark"; for (const q of tones) if (y > q[0] && y < q[1]) t = q[2]; return t; };
/* мягкий контур вокруг кнопки */
const capsule = (r, u, pad) => {
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, h = r.height, e = Math.max(0, r.width / 2 - h * .25), rx = h * .5 + pad * 1.15, ry = h * .5 + pad * .8;
  const arc = Math.PI * (rx + ry) / 2; let d = (u % 1 + 1) % 1 * (4 * e + 2 * arc);
  if (d < 2 * e) return [cx - e + d, cy - ry]; d -= 2 * e;
  if (d < arc) { const a = -Math.PI / 2 + d / arc * Math.PI; return [cx + e + Math.cos(a) * rx, cy + Math.sin(a) * ry]; } d -= arc;
  if (d < 2 * e) return [cx + e - d, cy + ry]; d -= 2 * e;
  const a = Math.PI / 2 + d / arc * Math.PI; return [cx - e + Math.cos(a) * rx, cy + Math.sin(a) * ry];
};
const roam = t => { const s = t * .00005; return TOUCH || W < 700 ? [W * (.5 + .36 * Math.sin(s * 5.2)), H * (.5 + .34 * Math.sin(s * 3.8 + 1))] : [W * (.76 + .16 * Math.sin(s * 1.3)), H * (.5 + .28 * Math.sin(s * 1.9 + 1))]; };
/* плавная пружина: скорость не рвётся при смене цели */
const glide = (b, gx, gy, k, cap, dt) => {
  const kk = k * b.pace, c = 2 * Math.sqrt(kk), sub = dt > 1.2 ? 2 : 1, h = dt / sub;
  for (let s = 0; s < sub; s++) {
    let ax = (gx - b.x) * kk - b.vx * c, ay = (gy - b.y) * kk - b.vy * c; const A = Math.hypot(ax, ay);
    if (A > .55) { ax *= .55 / A; ay *= .55 / A; }
    b.vx += ax * h; b.vy += ay * h;
    const sp = Math.hypot(b.vx, b.vy); if (sp > cap) { b.vx *= cap / sp; b.vy *= cap / sp; }
    b.x += b.vx * h; b.y += b.vy * h;
  }
  return Math.hypot(gx - b.x, gy - b.y);
};
const step = dt => {
  time += dt * 16.67;
  if (pointer.active && performance.now() - pointer.last > 2600) pointer.active = false;
  let tr = target && target.getBoundingClientRect(); if (tr && (tr.bottom < -50 || tr.top > H + 50)) tr = null;
  const mode = performance.now() < rush ? "rush" : tr ? "target" : pointer.active ? "follow" : "idle", sv = scrollV, R = roam(time);
  if (mode === "idle") { grid.clear(); for (const b of birds) { const k = (b.x / CELL | 0) * 1000 + (b.y / CELL | 0); const a = grid.get(k); if (a) a.push(b); else grid.set(k, [b]); } }
  for (const b of birds) {
    let hotT = 0, dimT = 1;
    if (mode === "rush") { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .985; b.vy *= .985; b.dim += (1 - b.dim) * .3; b.eng = 1; b.soft *= .8; b.flap += .5 * dt; continue; }
    if (mode === "target") {
      const [gx, gy] = capsule(tr, b.u + time * .00003, 10 + b.layer * 14 + Math.sin(time * .0018 + b.u * 40) * 1.5);
      if (glide(b, gx, gy, .012, 10, dt) < 60) hotT = 1;
    } else if (mode === "follow") {
      const c = Math.cos(time * .0007), s = Math.sin(time * .0007);
      glide(b, pointer.x + b.ox * c - b.oy * s, pointer.y + b.ox * s + b.oy * c, .0045, 7, dt);
    } else {
      let ax = 0, ay = 0, cx = 0, cy = 0, avx = 0, avy = 0, sx = 0, sy = 0, n = 0; const gx = b.x / CELL | 0, gy = b.y / CELL | 0;
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const arr = grid.get((gx + ox) * 1000 + gy + oy); if (!arr) continue;
        for (const o of arr) { if (o === b) continue; const dx = b.x - o.x, dy = b.y - o.y, d2 = dx * dx + dy * dy;
          if (d2 < 1600) { n++; cx += o.x; cy += o.y; avx += o.vx; avy += o.vy; if (d2 < 256 && d2 > .01) { sx += dx / d2; sy += dy / d2; } } }
      }
      if (n) { ax += (avx / n - b.vx) * .05 + (cx / n - b.x) * .0016; ay += (avy / n - b.vy) * .05 + (cy / n - b.y) * .0016; }
      const dx = R[0] - b.x, dy = R[1] - b.y, dA = Math.hypot(dx, dy) + 1, f = Math.min(1, dA / 160), fa = Math.sin(b.x * .003 + time * .0003) * Math.cos(b.y * .004 - time * .00025) * Math.PI * 2;
      ax += dx / dA * .045 * f + Math.cos(fa) * .02 + sx * 1.1; ay += dy / dA * .045 * f + Math.sin(fa) * .02 + sy * 1.1 - sv * .02;
      dimT = TOUCH ? .9 : .4; b.y -= sv * .16; b.vx += ax * dt; b.vy += ay * dt;
      const sp = Math.hypot(b.vx, b.vy), max = 1.9 * (1 + Math.min(Math.abs(sv) * .05, 1.4));
      if (sp > max) { const q = 1 - Math.min(1, .08 * dt) * (1 - max / sp); b.vx *= q; b.vy *= q; } else if (sp < .6 && sp > 0) { b.vx *= 1 + .02 * dt; b.vy *= 1 + .02 * dt; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      const m = TOUCH ? 20 : 60;
      if (b.x < m) b.vx += .08 * dt; else if (b.x > W - m) b.vx -= .08 * dt;
      if (b.y < m + 40) b.vy += .08 * dt; else if (b.y > H - m) b.vy -= .08 * dt;
    }
    let sT = 0;
    if (!(mode === "target" && b.hot > .4)) for (const q of quiet) { const d = Math.min(b.x - q[0], q[2] - b.x, b.y - q[1], q[3] - b.y); if (d > -16) { sT = Math.max(sT, Math.min(1, (d + 16) / 30)); if (sT === 1) break; } }
    b.soft += (sT - b.soft) * Math.min(1, .12 * dt); b.eng += ((mode === "idle" ? 0 : 1) - b.eng) * Math.min(1, .05 * dt);
    b.dim += (dimT - b.dim) * Math.min(1, .12 * dt); b.hot += (hotT - b.hot) * .1; b.flap += (b.fs + Math.min(Math.hypot(b.vx, b.vy), 6) * .03) * dt;
  }
  scrollV *= .86;
};
const stroke = (c, arr) => {
  c.beginPath();
  for (const b of arr) {
    const s = b.r * (1 + b.hot * .25), f = Math.sin(b.flap), tilt = Math.max(-.55, Math.min(.55, b.vy * .15 + (b.vx > 0 ? 1 : -1) * .1)), ct = Math.cos(tilt), st = Math.sin(tilt);
    const X = (x, y) => b.x + x * ct - y * st, Y = (x, y) => b.y + x * st + y * ct, tip = -s * (.05 + .42 * f), cy = -s * (.55 + .25 * f), m = s * .06, h = s * .48;
    c.moveTo(X(-s, tip), Y(-s, tip)); c.quadraticCurveTo(X(-h, cy), Y(-h, cy), X(0, m), Y(0, m)); c.quadraticCurveTo(X(h, cy), Y(h, cy), X(s, tip), Y(s, tip));
  }
  c.stroke();
};
const put = (map, c, a, b) => { if (a < .03) return; const k = c + "|" + Math.round(a * 20) / 20, l = map.get(k); if (l) l.push(b); else map.set(k, [b]); };
const paint = (c, map, w) => { c.lineCap = c.lineJoin = "round"; c.lineWidth = w; map.forEach((arr, k) => { const [col, a] = k.split("|"); c.strokeStyle = col; c.globalAlpha = +a; stroke(c, arr); }); c.globalAlpha = 1; };
const draw = () => {
  ctx.clearRect(0, 0, W, H); const sharp = new Map(), soft = new Map();
  for (const b of birds) {
    const t = toneAt(b.y), c = b.hot > .5 ? ACC[t] : b.eng > .5 || TOUCH ? COL[t][b.ci] : CALM[t];
    put(sharp, c, b.dim * (1 - b.soft * (TOUCH ? .6 : .96)), b); if (cvS) put(soft, c, b.dim * b.soft * .28, b);
  }
  paint(ctx, sharp, W < 700 ? 1.9 : 1.45);
  if (cvS) { ctxS.clearRect(0, 0, W, H); paint(ctxS, soft, 4); }
  for (let i = shocks.length - 1; i >= 0; i--) { const s = shocks[i]; s.r += (200 - s.r) * .09; s.a *= .93; if (s.a < .02) { shocks.splice(i, 1); continue; } ctx.strokeStyle = s.c; ctx.globalAlpha = s.a; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
};
let last = 0, raf = 0, fresh = 0, hold = 0;
const loop = now => {
  raf = requestAnimationFrame(loop);
  if (TOUCH && now - last < 30) return; /* на телефоне 30 кадров в секунду: беречь батарею */
  const dt = Math.min(2.2, (now - last) / 16.67); last = now;
  if (DECK ? now > fresh : frame % 4 === 0) { rects(); fresh = now + 500; } frame++;
  if (now < hold) return;
  step(dt); draw();
};
const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
document.addEventListener("visibilitychange", run);
addEventListener("resize", resize);
/* касание пальцем вспугивает птиц рядом */
addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse") return;
  for (const b of birds) { const dx = b.x - e.clientX, dy = b.y - e.clientY, d = Math.hypot(dx, dy) || 1; if (d < 240) { const f = (1 - d / 240) * 11; b.vx += dx / d * f; b.vy += dy / d * f; b.dim = 1; } }
}, { passive: true });
/* смена экрана: стая проносится через весь экран в сторону движения */
addEventListener("scene", e => {
  const { dir, tone: t } = e.detail; setTimeout(() => { tone = t; }, 260); target = null; if (!dir) return; fresh = 0;
  /* на телефоне стая прячется на время перелистывания: вся мощность уходит на переход */
  if (TOUCH) { hold = performance.now() + 700; fresh = hold; cv.classList.add("away"); setTimeout(() => cv.classList.remove("away"), 720); return; }
  rush = performance.now() + 620;
  for (const b of birds) { b.vy = -dir * (9 + Math.random() * 12); b.vx += (Math.random() - .5) * 9; if (Math.random() < .55) { b.x = Math.random() * W; b.y = dir > 0 ? H + Math.random() * H * .5 : -Math.random() * H * .5; } }
});
addEventListener("scroll", () => { const d = scrollY - lastY; lastY = scrollY; scrollV = Math.max(-40, Math.min(40, scrollV * .6 + d * .4)); }, { passive: true });
if (!TOUCH) {
  addEventListener("pointermove", e => { if (e.pointerType === "touch") return; pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; pointer.last = performance.now(); }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { pointer.active = false; target = null; });
  addEventListener("pointerdown", e => {
    const t = toneAt(e.clientY); shocks.push({ x: e.clientX, y: e.clientY, r: 4, a: .85, c: ACC[t] });
    for (const b of birds) { const dx = b.x - e.clientX, dy = b.y - e.clientY, d = Math.hypot(dx, dy); if (d < 300 && d > .1) { const f = (1 - d / 300) * 3.2; b.vx += dx / d * f; b.vy += dy / d * f; } }
  }, { passive: true });
  document.querySelectorAll(".btn,.hero h1 .one").forEach(el => { el.addEventListener("pointerenter", () => { target = el; }); el.addEventListener("pointerleave", () => { if (target === el) target = null; }); });
}
resize(); run();
})();
