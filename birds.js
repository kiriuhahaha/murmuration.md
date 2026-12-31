/* Одна сплочённая стая стрижей на фоне, за текстом и фото. Летит общей дугой, внимания не требует.
   Каждая птица заранее нарисована с размытием, поэтому на телефоне это почти ничего не стоит. */
(() => {
"use strict";
if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
const TOUCH = !matchMedia("(hover:hover) and (pointer:fine)").matches, DECK = document.documentElement.classList.contains("deck");
const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
cv.className = "sky"; cv.setAttribute("aria-hidden", "true");
document.body.insertBefore(cv, document.querySelector("main"));
const CALM = document.body.matches(".p2");
const B = "#0635FF", L = "#D9FF0B", O = "#FC6728";
const COL = { dark: [L, O, B, O, L, B], blue: [L, O, L, O, O, L], light: [B, O, B, L, O, B], lime: [B, O, B, O, O, B], orange: [L, B, L, B, B, L] }; /* только цвета бренда; цвет самого фона на нём не виден, поэтому там два других */
const ALPHA = { dark: .46, blue: .56, light: .34, lime: .34, orange: .46 };
const FRAMES = 10, SIZE = 96, SOFT = [2.6, 4.2, 6]; /* близкие, средние, дальние */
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

/* место птицы в стае: u вдоль курса (0 впереди), v поперёк; между собой не слипаются */
let LEN = 1, WID = 1, AX = 1, AY = 1, w1 = .1, w2 = .1;
const slots = n => {
  const p = [];
  for (let i = 0; i < n; i++) {
    let best = null, bd = -1;
    for (let k = 0; k < 14; k++) {
      const u = Math.random(), v = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * (.1 + u * .84)), .7);
      let d = 9; for (const q of p) d = Math.min(d, Math.hypot((u - q.u) * LEN, (v - q.v) * WID) / 100);
      if (d > bd) { bd = d; best = { u, v }; }
    }
    p.push(best);
  }
  return p;
};
const make = (s, i) => {
  const depth = i % 5 < 2 ? 0 : i % 5 < 4 ? 1 : 2, small = W < 700;
  return { u: s.u, v: s.v, x: 0, y: 0, a: 0, depth, r: (small ? [25, 20, 15] : [34, 27, 20])[depth] * (.9 + Math.random() * .25), f: Math.random() * 6.28, g: s.u * 3 + Math.random(), ci: i % 6, k: Math.random() * 6.28 };
};
const resize = () => {
  const same = innerWidth === W && birds.length;
  W = innerWidth; H = innerHeight; dpr = Math.min(TOUCH ? .8 : .7, Math.sqrt(8e5 / (W * H))); /* птицы размыты, поэтому холст маленький: видеокарте почти нечего рисовать */
  cv.width = W * dpr; cv.height = H * dpr;
  if (same) return;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
  const small = W < 700, n = Math.round((small ? 26 : Math.min(58, W * H / 23000)) * (weak ? .75 : 1) * (CALM ? .6 : 1)); /* у партнёров спокойнее: птиц меньше, летят медленнее */
  LEN = small ? 280 : Math.min(620, W * .4); WID = small ? 105 : Math.min(190, H * .2);
  AX = W * .5; AY = H * .3; w1 = (small ? 46 : 74) / AX; w2 = w1 * 1.62;
  birds.length = 0; slots(n).forEach((s, i) => birds.push(make(s, i)));
};
const first = document.querySelector(".scene.on") || document.querySelector(".scene");
const name = el => el.dataset.bg === "lime" ? "lime" : el.dataset.tone;
let tone = first ? name(first) : "dark";

const step = dt => {
  time += dt * .0167 * (CALM ? .75 : 1);
  lx += (px - lx) * .02 * dt; ly += (py - ly) * .02 * dt;
  /* вся стая идёт одной дорогой: кто дальше от вожака, проходит её чуть позже. Поэтому стая гнётся, но не рассыпается */
  const wide = 1 + .22 * Math.sin(time * .31), lag = LEN / (w1 * AX);
  for (const b of birds) {
    const t = time - b.u * lag, sx = Math.sin(t * w1), cx = Math.cos(t * w1), sy = Math.sin(t * w2 + .6), cy = Math.cos(t * w2 + .6);
    const dx = AX * w1 * cx, dy = AY * w2 * cy, l = Math.hypot(dx, dy) || 1, o = b.v * WID * wide + Math.sin(time * .9 + b.k) * 5;
    /* на повороте стая ложится в вираж */
    const a = Math.atan2(dy, dx + (dx < 0 ? -8 : 8)), z = Math.min(1, l / 30);
    b.x = W * .5 + AX * sx - dy / l * o * z; b.y = H * .46 + AY * sy + dx / l * o * z - (1 - z) * o * .4;
    b.a += Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a)) * Math.min(1, .07 * dt);
    b.g += .012 * dt; b.f += (Math.sin(b.g) > -.1 ? .2 : .02) * dt;
  }
};
const draw = () => {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const cols = COL[tone] || COL.dark, al = ALPHA[tone] || .4;
  for (let d = 2; d >= 0; d--) for (const b of birds) {
    if (b.depth !== d) continue;
    const fr = Math.round((.5 + .5 * Math.sin(b.f)) * (FRAMES - 1)), s = b.r / .38, sh = (3 - d) * 7, c = Math.cos(b.a) * dpr, q = Math.sin(b.a) * dpr;
    ctx.globalAlpha = al * [1, .8, .6][d] * (cols[b.ci] === O ? 1.25 : 1);
    ctx.setTransform(c, q, -q, c, (b.x + lx * sh) * dpr, (b.y + ly * sh) * dpr);
    ctx.drawImage(sheet(cols[b.ci], d), fr * SIZE, 0, SIZE, SIZE, -s / 2, -s / 2, s, s);
  }
};
let back = 0, gone = 0;
const loop = now => {
  raf = requestAnimationFrame(loop);
  if (TOUCH && now - last < 30) return; /* на телефоне 30 кадров в секунду: беречь батарею */
  const dt = Math.min(2.4, (now - last) / 16.67); last = now;
  if (now < hold) return;
  step(dt); draw();
};
const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
document.addEventListener("visibilitychange", run);
addEventListener("mm-calm", e => { hold = Math.max(hold, performance.now() + e.detail); }); /* карусель крутится: телефон занят только ей */
addEventListener("resize", resize);
/* при смене экрана стая на миг тает и появляется в цветах нового блока */
addEventListener("scene", e => {
  const next = name(e.detail.el); if (CALM) e.detail.el.prepend(cv); if (!e.detail.dir) { tone = next; return; }
  cv.classList.add("away"); hold = Math.max(hold, performance.now() + 380);
  /* возвращаем стаю, только когда ленты уже ушли: под ними браузер ждёт невидимый холст и подвисает */
  clearTimeout(gone); gone = setTimeout(() => { cv.style.display = "none"; }, 160);
  clearTimeout(back); back = setTimeout(() => { tone = next; draw(); cv.style.display = ""; cv.getBoundingClientRect(); cv.classList.remove("away"); }, hold - performance.now() + 20);
});
if (!TOUCH) addEventListener("pointermove", e => { px = e.clientX / W - .5; py = e.clientY / H - .5; }, { passive: true });
if (!DECK) addEventListener("scroll", () => { for (const s of document.querySelectorAll(".scene")) { const r = s.getBoundingClientRect(); if (r.top < H / 2 && r.bottom > H / 2) tone = name(s); } }, { passive: true });
if (CALM && first && DECK) first.prepend(cv); /* экраны партнёров непрозрачные: стая живёт внутри текущего экрана, под текстом */
resize(); run();
})();
