/* Одна стая на фоне, за текстом и фото: летит, как скворцы в мурмурации.
   Каждая птица заранее нарисована с размытием, поэтому на телефоне это почти ничего не стоит.
   Считается и рисуется в отдельном потоке: текст и переходы стаю не ждут. Если браузер так не умеет, всё работает на странице. */
(() => {
"use strict";
const B = "#0635FF", L = "#D9FF0B", O = "#FC6728";
const COL = { dark: [L, O, B, O, L, B], blue: [L, O, L, O, O, L], light: [B, O, B, L, O, B], lime: [B, O, B, O, O, B], orange: [L, B, L, B, B, L] }; /* только цвета бренда; цвет самого фона на нём не виден, поэтому там два других */
const ALPHA = { dark: .46, blue: .56, light: .34, lime: .34, orange: .46 };
/* Safari: холст в отдельном потоке рисует процессор, а не видеокарта. Он маленький, это дёшево, а движок Safari с таким холстом на видеокарте иногда роняет страницу */
const SAFARI = /AppleWebKit/.test(navigator.userAgent) && !/Chrom/.test(navigator.userAgent), TWO = { willReadFrequently: SAFARI };
const FRAMES = 10, SIZE = 96, SOFT = [2.6, 4.2, 6]; /* близкие, средние, дальние: все мягкие, чтобы не спорить с текстом */
/* силуэт стрижа сверху, клювом вправо. w: размах крыльев от 0 до 1 */
const swift = (c, w, edge) => {
  const y = .34 + .66 * w, t = -.3 - .5 * (1 - w);
  c.beginPath(); c.moveTo(.5, 0); c.quadraticCurveTo(.4, .085, .22, .09);
  c.bezierCurveTo(.2, .42 * y, .02, .8 * y, t, y); c.bezierCurveTo(-.12 + t * .2, .66 * y, -.06, .34 * y, -.12, .1);
  c.quadraticCurveTo(-.34, .075, -.74, .2); c.lineTo(-.5, 0); c.lineTo(-.74, -.2); c.quadraticCurveTo(-.34, -.075, -.12, -.1);
  c.bezierCurveTo(-.06, -.34 * y, -.12 + t * .2, -.66 * y, t, -y); c.bezierCurveTo(.02, -.8 * y, .2, -.42 * y, .22, -.09);
  c.quadraticCurveTo(.4, -.085, .5, 0); c.closePath(); if (edge) c.stroke(); else c.fill();
};
const Flock = (cv, { TOUCH, CALM }, out) => {
const ctx = cv.getContext("2d", TWO);
let tone = "dark", raf = 0, sent = 0, vis = 0, aim = 1, span = 1600; /* vis: насколько стая видна. Тает и проявляется она здесь, в рисунке. Прозрачность самого холста не трогаем: из-за неё браузер заново раскладывал страницу и замирал в переходах на 0,7 секунды */
const birds = [];
let W = 0, H = 0, dpr = 1, time = 0, last = 0, hold = 0, px = 0, py = 0, lx = 0, ly = 0, pull = 0, pulled = -1e9;

/* размытие через тень: работает и в Safari */
const cache = {};
const sheet = (col, soft) => cache[col + soft] || (cache[col + soft] = (() => {
  const s = typeof document === "undefined" ? new OffscreenCanvas(SIZE * FRAMES, SIZE) : document.createElement("canvas"); s.width = SIZE * FRAMES; s.height = SIZE; const c = s.getContext("2d", TWO);
  c.shadowColor = col; c.shadowBlur = SOFT[soft] * 2; c.shadowOffsetX = 4000;
  for (let i = 0; i < FRAMES; i++) { c.save(); c.translate(SIZE * (i + .5) - 4000, SIZE / 2); c.scale(SIZE * .38, SIZE * .38); swift(c, i / (FRAMES - 1)); c.restore(); }
  return s;
})());

/* Мурмурация. Птицы живут в объёме (x, y, глубина z) и никогда не останавливаются.
   Поворот начинает один край стаи и волной проходит через неё: все поворачивают одинаковым радиусом, поэтому стая
   перетекает и тянется, а не сжимается в кучу. Каждая птица следит за шестью ближайшими и держит с ними расстояние. */
const NB = 6, PAST = 128;
let n = 0, P, V, A, Q, Z, V0 = 100, R0 = 40, RX = 200, RY = 90, RZ = 90, tick = 0, head = 0, acc = 0;
const C = [0, 0, 0], D = [1, 0, 0], log = new Float32Array(PAST * 3); /* центр стаи, её курс и недавние курсы */
const resize = (w, h) => {
  const same = w === W && birds.length;
  W = w; H = h; dpr = Math.min(TOUCH ? .9 : .8, Math.sqrt(9e5 / (W * H))); /* птицы мягкие, поэтому холст маленький: видеокарте почти нечего рисовать */
  cv.width = W * dpr; cv.height = H * dpr;
  if (same) return;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3, small = W < 700;
  n = Math.round((small ? 96 : Math.min(220, 80 + W * H / 11000)) * (weak ? .85 : 1) * (CALM ? .7 : 1)); /* у партнёров спокойнее: птиц меньше, летят медленнее */
  const big = Math.min(1.25, W / 1440, H / 860);
  RX = small ? W * .4 : 330 * big; RY = small ? 78 : 118 * big; RZ = small ? 76 : 120 * big;
  R0 = 1.06 * Math.cbrt(4.19 * RX * RY * RZ / n); V0 = (small ? 74 : 128 * Math.sqrt(big)) * (CALM ? .8 : 1);
  P = new Float32Array(n * 3); V = new Float32Array(n * 3); A = new Float32Array(n * 3); Q = new Int16Array(n * NB); Z = new Float32Array(n);
  C[0] = W * .3; C[1] = H * .4; C[2] = 0; birds.length = 0; for (let k = 0; k < PAST; k++) log[k * 3] = 1;
  for (let i = 0; i < n; i++) {
    let x, y, z; do { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1; } while (x * x + y * y + z * z > 1);
    P[i * 3] = C[0] + x * RX; P[i * 3 + 1] = C[1] + y * RY; P[i * 3 + 2] = z * RZ; V[i * 3] = V0;
    birds.push({ a: 0, b: 0, r: (small ? 10.5 : 15.5 * Math.sqrt(big)) * (.88 + Math.random() * .24), f: Math.random() * 6.28, g: Math.random() * 6.28, w: .85 + Math.random() * .3, ci: i % 6 });
  }
  for (let i = 0; i < n; i++) near(i);
};
const bd = new Float32Array(NB);
const near = i => { /* шесть ближайших соседей: так же делают настоящие скворцы */
  bd.fill(1e9); const o = i * NB, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    const a = P[j * 3] - x, b = P[j * 3 + 1] - y, c = P[j * 3 + 2] - z, d = a * a + b * b + c * c;
    if (d >= bd[NB - 1]) continue;
    let k = NB - 1; while (k > 0 && bd[k - 1] > d) { bd[k] = bd[k - 1]; Q[o + k] = Q[o + k - 1]; k--; } bd[k] = d; Q[o + k] = j;
  }
};
const STEP = 1 / 30;
const fly = () => {
  const t = time += STEP, h = STEP;
  /* куда тянет стаю: плавная дорога далеко от краёв экрана. Курс меняется не быстрее, чем могут повернуть птицы */
  let gx = W * (.5 + (W < 700 ? .14 : .24) * Math.sin(t * .29) + .05 * Math.sin(t * .13 + 2)), gy = H * (.45 + .23 * Math.sin(t * .41 + 1.1)), gz = RZ * 1.3 * Math.sin(t * .53 + .5);
  /* на компьютере стая слетается к курсору: кружит рядом с ним, а если он давно стоит, улетает по своей дороге */
  pull += ((time - pulled < 7 ? 1 : 0) - pull) * (time - pulled < 7 ? .03 : .008);
  if (pull > .01) { const kx = (px + .5) * W + RX * .35 * Math.sin(t * .9), ky = (py + .5) * H + RY * .5 * Math.cos(t * .7); gx += (Math.max(W * .1, Math.min(W * .9, kx)) - gx) * pull; gy += (Math.max(H * .14, Math.min(H * .86, ky)) - gy) * pull; }
  const see = V0 * 1.9; /* смотрит чуть вперёд, поэтому разворачивается до края, а не у него */
  let ex = gx - C[0] - D[0] * see, ey = gy - C[1] - D[1] * see, ez = gz - C[2] - D[2] * see; const el = Math.hypot(ex, ey, ez) || 1;
  const out = Math.max(Math.abs((C[0] + D[0] * V0 * .8) / W - .5) - .24, Math.abs((C[1] + D[1] * V0 * .8) / H - .47) - .24, 0) * (1 - .75 * pull), w = h * Math.min(1.9, .35 + el / (W < 700 ? 200 : 420)) * (1 + out * 5); /* ближе к краю поворот круче */
  ex /= el; ey /= el; ez /= el;
  D[0] += ex * w; D[1] += ey * w; D[2] += ez * w; const dl = Math.hypot(D[0], D[1], D[2]) || 1; D[0] /= dl; D[1] /= dl; D[2] /= dl;
  head = (head + 1) % PAST; log[head * 3] = D[0]; log[head * 3 + 1] = D[1]; log[head * 3 + 2] = D[2];
  /* форма облака: то длинная лента, то капля, то дуга; медленно поворачивается */
  const th = .55 * Math.sin(t * .17) + .5 * Math.sin(t * .31 + 1), ct = Math.cos(th), st = Math.sin(th), br = .38 * Math.sin(t * .37), ax = 1 / (RX * (1 + br)), ay = 1 / (RY * (1 - br * .7)), az = 1 / (RZ * (1 - br * .35)), bow = .95 * Math.sin(t * .23 + 2), drop = .5 * Math.sin(t * .27);
  const from = Math.sin(t * .11) * 3, fx = Math.cos(from), fy = Math.sin(from), lag = 1.5 / RX, K = 1 / R0;
  const mx = (px + .5) * W, my = (py + .5) * H;
  let cx = 0, cy = 0, cz = 0;
  tick = (tick + 1) & 3; for (let i = tick; i < n; i += 4) near(i);
  for (let i = 0; i < n; i++) {
    const o = i * 3, x = P[o], y = P[o + 1], z = P[o + 2], dx = x - C[0], dy = y - C[1], dz = z - C[2], vx = V[o], vy = V[o + 1], vz = V[o + 2];
    /* волна поворота доходит до этой птицы чуть позже */
    const late = Math.max(0, Math.min(PAST - 2, (.95 + (dx * fx + dy * fy) * lag * .6) * 30 | 0)), q = ((head - late + PAST) % PAST) * 3;
    let X = (log[q] * V0 - vx) * 1.7, Y = (log[q + 1] * V0 - vy) * 1.7, S = (log[q + 2] * V0 - vz) * 1.7;
    let sx = 0, sy = 0, sz = 0, ux = 0, uy = 0, uz = 0;
    /* по стае бегут волны: где-то птицы сходятся, где-то расходятся */
    const wave = 1 + .42 * Math.sin((dx * ct + dy * st) * 2.6 / RX - t * 2.1);
    for (let k = 0; k < NB; k++) {
      const j = Q[i * NB + k] * 3, a = x - P[j], b = y - P[j + 1], c = z - P[j + 2], d = Math.hypot(a, b, c) || 1, f = 1 - d * K / wave;
      if (f > 0) { sx += a / d * f; sy += b / d * f; sz += c / d * f; }
      ux += V[j]; uy += V[j + 1]; uz += V[j + 2];
    }
    X += sx * V0 * 2.1 + (ux / NB - vx) * 1.5; Y += sy * V0 * 2.1 + (uy / NB - vy) * 1.5; S += sz * V0 * 2.1 + (uz / NB - vz) * 1.5;
    /* кто отбился, плавно возвращается в облако */
    const lx2 = (dx * ct + dy * st) * ax, ly2 = ((dy * ct - dx * st) * ay - bow * (lx2 * lx2 - .25)) / (1 + drop * Math.max(-1, Math.min(1, lx2))), lz2 = dz * az, e = Math.hypot(lx2, ly2, lz2);
    if (e > .7) { const f = Math.min(1.8, e - .7) * V0 * 2.1 / e, a = lx2 * f, b = ly2 * f; X -= a * ct - b * st; Y -= a * st + b * ct; S -= lz2 * f; }
    /* внутренние потоки: стая перемешивается и тянется */
    X += V0 * .34 * Math.sin(dy * 1.7 / RY + t * .7); Y += V0 * .26 * Math.sin(dx * 2.3 / RX - t * .9); S += V0 * .26 * Math.sin((dx - dy) * 1.6 / RX + t * .6);
    /* ближние птицы тянутся к курсору, но не садятся на него */
    if (pull > .05) { const a = mx - x, b = my - y, d = Math.hypot(a, b) || 1; if (d < 380) { const f = (d < 70 ? (d / 70 - 1) * 2.4 : .75 * (1 - d / 380)) * V0 * pull / d; X += a * f; Y += b * f; } }
    A[o] = X; A[o + 1] = Y; A[o + 2] = S; cx += x; cy += y; cz += z;
  }
  for (let i = 0; i < n; i++) {
    const o = i * 3; let x = V[o] + A[o] * h, y = V[o + 1] + A[o + 1] * h, z = V[o + 2] + A[o + 2] * h;
    const l = Math.hypot(x, y, z) || 1, k = Math.max(.72, Math.min(1.4, l / V0)) * V0 / l; x *= k; y *= k; z *= k;
    Z[i] += ((V[o] * y - V[o + 1] * x) / (V0 * V0 * h) - Z[i]) * .18; /* вираж: насколько резко птица поворачивает */
    V[o] = x; V[o + 1] = y; V[o + 2] = z; P[o] += x * h; P[o + 1] += y * h; P[o + 2] += z * h;
  }
  C[0] = cx / n; C[1] = cy / n; C[2] = cz / n;
};
const step = dt => {
  lx += (px - lx) * .02 * dt; ly += (py - ly) * .02 * dt;
  acc = Math.min(acc + dt * .01667, STEP * 2.5); while (acc >= STEP) { acc -= STEP; fly(); }
  for (let i = 0; i < n; i++) {
    const b = birds[i], o = i * 3, a = Math.atan2(V[o + 1], V[o]);
    b.a += Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a)) * Math.min(1, .16 * dt);
    b.b += (Math.max(-1, Math.min(1, Z[i] * .9)) - b.b) * Math.min(1, .1 * dt);
    b.g += .014 * dt; b.f += (Math.sin(b.g) > -.35 ? .27 * b.w : .03) * dt; /* несколько взмахов, потом скользит */
  }
};
const draw = () => {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const cols = COL[tone] || COL.dark, al = (ALPHA[tone] || .4) * (TOUCH ? (W < 700 ? .82 : 1) : .74) * vis * vis * (3 - 2 * vis); /* на телефоне текст стоит во всю ширину, поэтому стая бледнее */
  for (let d = 2; d >= 0; d--) for (let i = 0; i < n; i++) {
    const o = i * 3, zz = P[o + 2] / RZ, lay = zz > .45 ? 0 : zz > -.45 ? 1 : 2; if (lay !== d) continue;
    const b = birds[i], k = 1 + .3 * Math.max(-1.4, Math.min(1.4, zz)), x = P[o] + V[o] * acc + lx * 14 * k, y = P[o + 1] + V[o + 1] * acc + ly * 14 * k;
    if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
    const v = Math.hypot(V[o], V[o + 1], V[o + 2]), flat = .55 + .45 * Math.hypot(V[o], V[o + 1]) / v, bank = Math.abs(b.b), s = b.r * k / .38;
    const fr = Math.round((.5 + .5 * Math.sin(b.f)) * (FRAMES - 1)), c = Math.cos(b.a) * dpr, q = Math.sin(b.a) * dpr, m = 1 - .5 * bank; /* в вираже видно крыло сбоку */
    ctx.globalAlpha = Math.min(1, al * (1.02 - .17 * d) * (.82 + .55 * bank) * (cols[b.ci] === O ? 1.2 : 1));
    ctx.setTransform(c * flat, q * flat, -q * m, c * m, x * dpr, y * dpr);
    ctx.drawImage(sheet(cols[b.ci], d), fr * SIZE, 0, SIZE, SIZE, -s / 2, -s / 2, s, s);
  }
};
const paint = () => { draw(); if (out) { out(); sent = performance.now(); } };
const loop = now => {
  raf = requestAnimationFrame(loop);
  if (now - last < (TOUCH ? 30 : 11) || (out && out.busy)) return; /* на телефоне 30 кадров в секунду: беречь батарею; на экранах 144 Гц хватает 72 */
  const ms = now - last, dt = Math.min(2.4, ms / 16.67); last = now;
  if (aim ? now < hold : !vis) {
    /* последний кадр доходит до экрана, только когда поток рисует что-то ещё. Если сразу замолчать, страница ждёт его и замирает почти на секунду */
    if (out && now - sent < 700) { ctx.fillRect(0, 0, 1, 1); cv.transferToImageBitmap().close(); }
    return;
  }
  if (vis !== aim) vis = aim ? Math.min(1, vis + Math.min(50, ms) / span) : Math.max(0, vis - ms / span);
  step(dt); paint();
};
const run = show => { cancelAnimationFrame(raf); if (show) { last = performance.now(); raf = requestAnimationFrame(loop); } };
return m => {
  if (m.size) resize(...m.size);
  if (m.tone) tone = m.tone;
  if (m.fade) [aim, span] = m.fade;
  if (m.hold) hold = Math.max(hold, performance.now() + m.hold);
  if (m.draw) paint();
  if (m.at) { px = m.at[0]; py = m.at[1]; pulled = time; }
  if (m.run !== undefined) run(m.run);
};
};

/* ---------- отдельный поток ---------- */
if (typeof document === "undefined") {
  let F = null;
  onmessage = e => {
    const m = e.data;
    if (m.ask) { let ok = false; try { const c = new OffscreenCanvas(2, 2).getContext("2d", TWO); ok = !!self.requestAnimationFrame && !!c && "shadowBlur" in c && !!OffscreenCanvas.prototype.transferToImageBitmap; } catch (x) {} postMessage(ok); }
    else if (m.o) {
      /* готовый кадр отдаём странице картинкой. Если холст принадлежит потоку, браузер в переходах ждёт от него кадра и замирает до секунды */
      const cv = new OffscreenCanvas(2, 2), out = () => { const b = cv.transferToImageBitmap(); out.busy = true; postMessage({ b }, [b]); }; F = Flock(cv, m.o, out); F.out = out;
    } else if (m.ok) { if (F) F.out.busy = false; } else if (F) F(m);
  };
  return;
}

/* ---------- страница ---------- */
if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
const TOUCH = !matchMedia("(hover:hover) and (pointer:fine)").matches, DECK = document.documentElement.classList.contains("deck"), CALM = document.body.matches(".p2");
const cv = document.createElement("canvas"); cv.className = "sky"; cv.setAttribute("aria-hidden", "true");
document.body.insertBefore(cv, document.querySelector("main"));
const first = document.querySelector(".scene.on") || document.querySelector(".scene"), name = el => el.dataset.bg === "lime" ? "lime" : el.dataset.tone;
let tone = first ? name(first) : "dark", until = document.documentElement.classList.contains("intro") ? performance.now() + 3000 : 0, feed = null, back = 0, mx = 0, my = 0, queued = false;
const send = m => { if (feed) feed(m); }, calm = ms => { until = Math.max(until, performance.now() + ms); send({ hold: ms }); };
const start = f => { feed = f; f({ size: [innerWidth, innerHeight], tone, hold: Math.max(1, until - performance.now()), run: !document.hidden }); };
const o = { TOUCH, CALM }, here = () => start(Flock(cv, o));
let w = null; try { if (window.OffscreenCanvas && window.ImageBitmapRenderingContext && window.Worker) w = new Worker((document.currentScript || {}).src || "birds.js"); } catch (e) {}
if (!w) here();
else {
  let done = false; const bad = () => { if (!done) { done = true; w.terminate(); here(); } }, t = setTimeout(bad, 2500); w.onerror = bad;
  let show = null;
  w.onmessage = e => {
    if (e.data && e.data.b) { if (cv.width !== e.data.b.width || cv.height !== e.data.b.height) { cv.width = e.data.b.width; cv.height = e.data.b.height; } show.transferFromImageBitmap(e.data.b); return w.postMessage({ ok: 1 }); }
    if (done) return; clearTimeout(t); if (!e.data || !(show = cv.getContext("bitmaprenderer"))) return bad(); done = true; w.postMessage({ o }); start(m => w.postMessage(m));
  };
  w.postMessage({ ask: 1 });
}
document.addEventListener("visibilitychange", () => send({ run: !document.hidden }));
addEventListener("mm-calm", e => calm(e.detail)); /* карусель крутится: телефон занят только ей */
addEventListener("resize", () => send({ size: [innerWidth, innerHeight], draw: 1 }));
/* при смене экрана стая тает и плавно появляется в цветах нового блока */
addEventListener("scene", e => {
  const next = name(e.detail.el), crowd = e.detail.el.matches(".crowd"); /* там фото людей на весь экран: птицы поверх них не летают */ if (CALM) e.detail.el.prepend(cv); if (!e.detail.dir) { tone = next; send({ tone, fade: [crowd ? 0 : 1, 1500] }); return; }
  send({ fade: [0, 230] }); calm(460);
  /* возвращаем стаю, только когда ленты уже ушли */
  clearTimeout(back); back = setTimeout(() => { tone = next; send({ tone, fade: [crowd ? 0 : 1, 1500] }); }, until - performance.now() + 20);
});
if (!TOUCH) addEventListener("pointermove", e => {
  mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
  if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; send({ at: [mx, my, 0] }); }); }
}, { passive: true });
if (!DECK) addEventListener("scroll", () => { for (const s of document.querySelectorAll(".scene")) { const r = s.getBoundingClientRect(); if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2 && tone !== name(s)) { tone = name(s); send({ tone }); } } }, { passive: true });
/* курсор на компьютере: одна из птиц. Клюв точно там, куда показывает мышка, тело мягко доворачивается следом, крылья машут без рывков.
   Меняются только сдвиг, поворот и масштаб готовой картинки, поэтому это почти ничего не стоит. Мышка стоит: птица складывается в планирование и расчёт засыпает */
if (!TOUCH) (() => {
  const S = 84, K = 21, root = document.documentElement, q = Math.max(1, devicePixelRatio || 1) * 1.3, c = document.createElement("canvas"), x = c.getContext("2d"); if (!x) return;
  c.width = c.height = Math.round(S * q); c.className = "me"; c.setAttribute("aria-hidden", "true"); x.scale(q, q); x.translate(S / 2, S / 2); x.scale(K, K); x.translate(-.5, 0); /* клюв в центре картинки */
  x.strokeStyle = "#13162c"; x.lineWidth = 3.4 / K; x.lineJoin = "round"; swift(x, .9, 1); x.fillStyle = L; swift(x, .9);
  const HOT = "a[href],button,summary,label,[role=button]", TYPE = "input:not([type=checkbox]):not([type=radio]),textarea,select";
  let tx = 0, ty = 0, X = 0, Y = 0, ang = -2.1, want = -2.1, turn = 0, vx = 0, vy = 0, flap = 0, amp = 0, size = 1, hot = false, down = false, raf = 0, was = 0, moved = 0, live = false, open = false, seat = null;
  const frame = now => {
    const dt = Math.min(.05, (now - was) / 1000) || .007, e = t => 1 - Math.exp(-dt / t); was = now;
    X += (tx - X) * e(.022); Y += (ty - Y) * e(.022); vx *= Math.exp(-dt / .11); vy *= Math.exp(-dt / .11);
    const sp = Math.hypot(vx, vy); if (hot) want = -Math.PI * .72; else if (sp > 9) want = Math.atan2(vy, vx);
    /* поворот как на пружине без отскока: мягко набирает и мягко останавливается */
    const d = Math.atan2(Math.sin(want - ang), Math.cos(want - ang)), w = hot ? 13 : 11; turn += (d * w * w - turn * 2 * w) * dt; ang += turn * dt;
    amp += ((now - moved < 260 ? Math.min(1, .45 + sp / 90) : 0) - amp) * e(.28); flap += dt * (9 + 7 * amp); size += ((down ? .86 : hot ? 1.22 : 1) - size) * e(.1);
    const wing = .9 - .3 * amp * (.5 - .5 * Math.cos(flap));
    c.style.transform = `translate3d(${(X - S / 2).toFixed(2)}px,${(Y - S / 2).toFixed(2)}px,0) rotate(${ang.toFixed(4)}rad) scale(${size.toFixed(3)},${(size * wing).toFixed(3)})`;
    raf = now - moved < 300 || amp > .004 || Math.abs(d) > .004 || Math.abs(turn) > .01 || Math.abs((down ? .86 : hot ? 1.22 : 1) - size) > .003 ? requestAnimationFrame(frame) : 0;
  };
  const wake = () => { if (!raf) { was = performance.now(); raf = requestAnimationFrame(frame); } };
  const show = on => { if (live !== on) { live = on; c.classList.toggle("in", on); root.classList.toggle("bird", on); } };
  const over = t => { const el = t && t.closest ? t : null; hot = !!(el && el.closest(HOT)); return !(el && el.closest(TYPE)); };
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return show(false);
    if (!open) { seat = e.target; tx = e.clientX; ty = e.clientY; return; }
    if (!live) { X = e.clientX; Y = e.clientY; vx = vy = 0; } else { vx += e.clientX - tx; vy += e.clientY - ty; }
    tx = e.clientX; ty = e.clientY; moved = performance.now(); show(over(e.target)); wake();
  }, { passive: true });
  /* пока сайт открывается, остаётся обычный курсор: он не зависит от загрузки. Птица садится на его место, когда вступление закончилось */
  const begin = () => { if (open) return; open = true; document.body.append(c); setTimeout(() => { if (seat && !live) { X = tx; Y = ty; moved = performance.now(); show(over(document.elementFromPoint(tx, ty))); wake(); } }, 120); };
  if (root.classList.contains("intro")) { addEventListener("mm-open", () => setTimeout(begin, 250), { once: true }); setTimeout(begin, 7000); } else if (document.readyState === "complete") setTimeout(begin, 1200); else addEventListener("load", () => setTimeout(begin, 1200), { once: true });
  addEventListener("pointerdown", () => { down = true; wake(); }, { passive: true }); ["pointerup", "pointercancel"].forEach(k => addEventListener(k, () => { down = false; wake(); }, { passive: true }));
  root.addEventListener("mouseleave", () => show(false)); addEventListener("blur", () => show(false));
  addEventListener("scene", () => setTimeout(() => { if (live) { show(over(document.elementFromPoint(tx, ty))); wake(); } }, 900));
})();
if (CALM && first && DECK) first.prepend(cv); /* экраны партнёров непрозрачные: стая живёт внутри текущего экрана, под текстом */
})();
