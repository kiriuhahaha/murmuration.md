/* Стая стрижей на фоне: крупнее, мягче, за текстом и фото. Просто летит, внимания не требует.
   Каждая птица заранее нарисована с размытием, поэтому на телефоне это почти ничего не стоит. */
(() => {
"use strict";
if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
const TOUCH = !matchMedia("(hover:hover) and (pointer:fine)").matches, DECK = document.documentElement.classList.contains("deck");
const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
cv.className = "sky"; cv.setAttribute("aria-hidden", "true");
document.body.insertBefore(cv, document.querySelector("main"));
const N = "#13162c", B = "#0635FF", L = "#D9FF0B", O = "#FC6728", F = "#F7F8FF";
const COL = { dark: [F, F, B, F, L, O], blue: [F, F, F, L, F, F], light: [B, N, B, O, B, N], lime: [N, N, B, N, N, B], orange: [N, F, N, F, N, F] };
const ALPHA = { dark: .42, blue: .5, light: .3, lime: .26, orange: .42 };
const FRAMES = 10, SIZE = 96, SOFT = [1.4, 2.8, 4.6]; /* близкие, средние, дальние */
const birds = [];
let W = 0, H = 0, dpr = 1, time = 0, last = 0, raf = 0, hold = 0, px = 0, py = 0, lx = 0, ly = 0;

/* силуэт стрижа сверху, клювом вправо. w: размах крыльев от 0 до 1 */
const swift = (c, w) => {
  const y = .34 + .66 * w, t = -.3 - .5 * (1 - w);
  c.beginPath(); c.moveTo(.5, 0); c.quadraticCurveTo(.4, .085, .22, .09);
  c.bezierCurveTo(.2, .42 * y, .02, .8 * y, t, y); c.bezierCurveTo(-.12 + t * .2, .66 * y, -.06, .34 * y, -.12, .1);
  c.quadraticCurveTo(-.34, .075, -.74, .2); c.lineTo(-.5, 0); c.lineTo(-.74, -.2); c.quadraticCurveTo(-.34, -.075, -.12, -.1);
  c.bezierCurveTo(-.06, -.34 * y, -.12 + t * .2, -.66 * y, t, -y); c.bezierCurveTo(.02, -.8 * y, .2, -.42 * y, .22, -.09);
  c.quadraticCurveTo(.4, -.085, .5, 0); c.closePath(); c.fill();
};
/* размытие через тень: работает и в Safari */
const cache = {};
const sheet = (col, soft) => cache[col + soft] || (cache[col + soft] = (() => {
  const s = document.createElement("canvas"); s.width = SIZE * FRAMES; s.height = SIZE; const c = s.getContext("2d");
  c.shadowColor = col; c.shadowBlur = SOFT[soft] * 2; c.shadowOffsetX = 4000;
  for (let i = 0; i < FRAMES; i++) { c.save(); c.translate(SIZE * (i + .5) - 4000, SIZE / 2); c.scale(SIZE * .38, SIZE * .38); swift(c, i / (FRAMES - 1)); c.restore(); }
  return s;
})());

const make = i => {
  const depth = i % 5 < 1 ? 0 : i % 5 < 3 ? 1 : 2, small = W < 700, a = Math.random() * 6.28;
  return { x: Math.random() * W, y: Math.random() * H, vx: 1, vy: 0, a, depth, r: (small ? [20, 15, 11] : [23, 16, 11])[depth] * (.85 + Math.random() * .4),
    v: [1.25, 1, .75][depth] * (.85 + Math.random() * .3), f: Math.random() * 6.28, g: Math.random() * 6.28, ci: i % 6, k: Math.random() };
};
const resize = () => {
  const same = innerWidth === W && birds.length;
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, TOUCH ? 1.25 : 1.5, Math.sqrt(2.6e6 / (W * H)));
  cv.width = W * dpr; cv.height = H * dpr;
  if (same) return;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
  birds.length = 0; const n = Math.round((W < 700 ? 24 : Math.min(84, W * H / 17000)) * (weak ? .7 : 1)); for (let i = 0; i < n; i++) birds.push(make(i));
};
const first = document.querySelector(".scene.on") || document.querySelector(".scene");
const name = el => el.dataset.bg === "lime" ? "lime" : el.dataset.tone;
let tone = first ? name(first) : "dark";

const step = dt => {
  time += dt * .0167;
  lx += (px - lx) * .02 * dt; ly += (py - ly) * .02 * dt;
  /* две волны ведут стаю по широкой дуге, рядом птицы держат общий курс */
  const wind = Math.sin(time * .11) * .55 + Math.sin(time * .047 + 2) * .35;
  for (const b of birds) {
    const want = wind + Math.sin(b.x * .0032 + time * .22 + b.k) * .5 + Math.cos(b.y * .0041 - time * .17) * .4;
    let d = want - b.a; d = Math.atan2(Math.sin(d), Math.cos(d));
    b.a += d * .012 * dt; b.bank = d;
    b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt;
    const m = b.r * 2.2; if (b.x > W + m) { b.x = -m; b.y = Math.random() * H; } else if (b.x < -m) b.x = W + m;
    if (b.y > H + m) b.y = -m; else if (b.y < -m) b.y = H + m;
    /* несколько взмахов, потом планирует */
    b.g += .012 * dt; b.f += (Math.sin(b.g) > -.1 ? .2 : .02) * dt;
  }
};
const draw = () => {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const cols = COL[tone] || COL.dark, al = ALPHA[tone] || .4;
  for (let d = 2; d >= 0; d--) for (const b of birds) {
    if (b.depth !== d) continue;
    const fr = Math.round((.5 + .5 * Math.sin(b.f)) * (FRAMES - 1)), s = b.r / .38, sh = (3 - d) * 7, c = Math.cos(b.a) * dpr, q = Math.sin(b.a) * dpr;
    ctx.globalAlpha = al * [1, .8, .6][d];
    ctx.setTransform(c, q, -q, c, (b.x + lx * sh) * dpr, (b.y + ly * sh) * dpr);
    ctx.drawImage(sheet(cols[b.ci], d), fr * SIZE, 0, SIZE, SIZE, -s / 2, -s / 2, s, s);
  }
};
const loop = now => {
  raf = requestAnimationFrame(loop);
  if (TOUCH && now - last < 30) return; /* на телефоне 30 кадров в секунду: беречь батарею */
  const dt = Math.min(2.4, (now - last) / 16.67); last = now;
  if (now < hold) return;
  step(dt); draw();
};
const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
document.addEventListener("visibilitychange", run);
addEventListener("resize", resize);
/* при смене экрана стая на миг тает и появляется в цветах нового блока */
addEventListener("scene", e => {
  const next = name(e.detail.el); if (!e.detail.dir) { tone = next; return; }
  cv.classList.add("away"); if (TOUCH) hold = performance.now() + 620;
  setTimeout(() => { tone = next; cv.classList.remove("away"); }, TOUCH ? 640 : 380);
});
if (!TOUCH) addEventListener("pointermove", e => { px = e.clientX / W - .5; py = e.clientY / H - .5; }, { passive: true });
if (!DECK) addEventListener("scroll", () => { for (const s of document.querySelectorAll(".scene")) { const r = s.getBoundingClientRect(); if (r.top < H / 2 && r.bottom > H / 2) tone = name(s); } }, { passive: true });
resize(); run();
})();
