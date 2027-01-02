/* Слово рассыпается на стаю птиц, стая летит вместе и садится в следующее слово.
   Здесь считается, где стоят буквы (заранее, пока человек читает), сами птицы рисуются в flock-gl.js.
   Нет WebGL или устройство не успевает: motion.js показывает обычные ленты. */
(() => {
"use strict";
if (!document.documentElement.classList.contains("deck") || !document.body.animate) return;
const phone = matchMedia("(max-width:759px)").matches, N = phone ? 1300 : 2400;
const RGB = { navy: [.075, .086, .173], blue: [.024, .208, 1], lime: [.851, 1, .043], white: [.969, .973, 1], orange: [.988, .4, .157] };
const hex = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
/* цвета стаи в полёте: те, что видны на этом фоне */
const FLY = { navy: ["lime", "orange", "blue"], blue: ["lime", "orange", "white"], lime: ["blue", "orange", "blue"], white: ["blue", "orange", "blue"], orange: ["lime", "blue", "navy"] };
const px = () => Math.min(devicePixelRatio || 1, phone ? 1.5 : 1);

/* ---------- холст ---------- */
const layer = document.createElement("div"), cv = document.createElement("canvas"); layer.className = "fx flk"; layer.setAttribute("aria-hidden", "true"); cv.className = "swarm"; layer.append(cv); document.body.append(layer);
let send = null, state = "wait", slow = 0, hideT = 0;
let known; const ready = new Promise(r => { known = r; });
const fps = ms => { if (ms > 30) slow++; };
const set = ok => { if (state !== "wait") return; state = ok ? "ok" : "no"; known(ok); };
const here = () => { /* без отдельного потока */
  const s = document.createElement("script"); s.src = "flock-gl.js"; s.onerror = () => set(false);
  s.onload = async () => { let F = null; try { F = window.FlockGL && await FlockGL(cv, N, fps); if (F) F.warm(innerWidth, innerHeight, px()); } catch (e) { F = null; } if (F) send = m => m.stop ? F.stop() : m.warm ? F.warm(m.w, m.h, m.px) : F.run(m); set(!!F); };
  document.head.append(s);
};
const start = () => {
  let w = null, asked = false; try { if (cv.transferControlToOffscreen && window.Worker) w = new Worker("flock-gl.js"); } catch (e) {}
  if (!w) return here();
  const bad = () => { if (asked || state !== "wait") { set(false); return; } asked = true; w.terminate(); here(); };
  const t = setTimeout(() => { if (!asked) bad(); }, 1500);
  w.onerror = bad;
  w.onmessage = e => {
    const m = e.data; if (m.ms !== undefined) return fps(m.ms); if (m.ready !== undefined) return set(m.ready);
    if (asked) return; if (!m.can) return bad(); clearTimeout(t); asked = true;
    const o = cv.transferControlToOffscreen(); send = x => w.postMessage(x); w.postMessage({ cv: o, N, w: innerWidth, h: innerHeight, px: px() }, [o]);
  };
  w.postMessage({ ask: 1 });
};
start();

/* ---------- где стоят буквы ---------- */
const place = (el, s) => { let x = 0, y = 0, e = el; while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
/* список надписей: { t, x, y, w, h, size, ink } */
const textOf = (el, s) => {
  const out = [];
  const walk = e => {
    if (e.children.length) return [...e.children].forEach(walk);
    if (!e.textContent.trim()) return;
    const c = getComputedStyle(e), r = place(e, s); let t = e.textContent; if (c.textTransform === "uppercase") t = t.toUpperCase();
    out.push({ t, x: r.x, y: r.y, w: r.w, h: r.h, size: parseFloat(c.fontSize), ink: c.color });
  };
  walk(el); return out;
};
const font = v => `700 ${v}px "Benzin"`;
const lines = (words, ink) => {
  const W = innerWidth, H = innerHeight, pad = phone ? 20 : W * .07, c = document.createElement("canvas").getContext("2d"); c.font = font(100);
  const up = words.map(w => w.toUpperCase()), wide = Math.max(...up.map(w => c.measureText(w).width)) / 100, size = Math.min((W - pad * 2) / wide, H * .62 / up.length / 1.06, 190), top = (H - size * 1.06 * up.length) / 2;
  return up.map((t, i) => { const w = c.measureText(t).width / 100 * size; return { t, x: (W - w) / 2, y: top + i * size * 1.06, w, h: size * 1.06, size, ink }; });
};
const paint = (c, list, k) => list.forEach(q => {
  c.font = font(q.size * k); c.fillStyle = q.ink; const m = c.measureText(q.t), a = m.fontBoundingBoxAscent || q.size * k * .9, d = m.fontBoundingBoxDescent || q.size * k * .2;
  c.save(); c.translate(q.x * k, (q.y + q.h / 2) * k + (a - d) / 2); c.scale(q.w * k / (m.width || 1), 1); c.fillText(q.t, 0, 0); c.restore();
});
/* точки посадки внутри букв, слева направо, чтобы соседи летели вместе. У каждой точки цвет своей буквы */
const points = list => {
  if (!list.length) return null;
  const x0 = Math.min(...list.map(q => q.x)), y0 = Math.min(...list.map(q => q.y)), x1 = Math.max(...list.map(q => q.x + q.w)), y1 = Math.max(...list.map(q => q.y + q.h)), k = Math.min(1, 420 / Math.max(x1 - x0, y1 - y0));
  const m = document.createElement("canvas"); m.width = Math.ceil((x1 - x0) * k) + 2; m.height = Math.ceil((y1 - y0) * k) + 2;
  const c = m.getContext("2d", { willReadFrequently: true }); paint(c, list.map(q => Object.assign({}, q, { x: q.x - x0, y: q.y - y0 })), k);
  /* столбцами: точки сразу выходят по порядку слева направо */
  const d = c.getImageData(0, 0, m.width, m.height).data, on = []; for (let x = 0; x < m.width; x++) for (let y = 0; y < m.height; y++) if (d[(y * m.width + x) * 4 + 3] > 120) on.push(y * m.width + x);
  if (on.length < 60) return null;
  const step = on.length / N, ix = new Uint16Array(N); for (let i = 0; i < N; i++) ix[i] = i; for (let i = 0; i < N; i++) { const j = Math.min(N - 1, Math.max(0, i + (Math.random() - .5) * N * .08 | 0)), z = ix[i]; ix[i] = ix[j]; ix[j] = z; }
  const f = new Float32Array(N * 2), col = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { const n = on[Math.min(on.length - 1, (i + Math.random()) * step | 0)], j = ix[i]; f[j * 2] = (n % m.width + Math.random()) / k + x0; f[j * 2 + 1] = ((n / m.width | 0) + Math.random()) / k + y0; col[j * 4] = d[n * 4]; col[j * 4 + 1] = d[n * 4 + 1]; col[j * 4 + 2] = d[n * 4 + 2]; col[j * 4 + 3] = 255; }
  return { f, c: col, size: Math.sqrt(on.length / k / k / N) * 2.7 };
};
/* готовое складываем, чтобы в момент перехода ничего не считать */
let store = new Map(), num = 0; const id = new WeakMap(), tag = s => id.get(s) || (id.set(s, ++num), num);
const head = s => s.querySelector(".giant") || s.querySelector("h2");
const heading = s => { const k = "h" + tag(s); if (!store.has(k)) store.set(k, points(textOf(head(s), s))); return store.get(k); };
const phraseOf = (words, tone) => {
  const k = "w" + words.join(); if (store.has(k)) return store.get(k);
  const list = lines(words, hex[tone === "lime" || tone === "white" ? "blue" : "lime"]), q = Math.min(devicePixelRatio || 1, 2), s = document.createElement("canvas"), x0 = Math.min(...list.map(z => z.x)) - 4, y0 = list[0].y - 4, w = Math.max(...list.map(z => z.x + z.w)) - x0 + 4, h = list[0].h * list.length + 12;
  s.className = "sharp"; s.width = w * q; s.height = h * q; Object.assign(s.style, { left: x0 + "px", top: y0 + "px", width: w + "px", height: h + "px" }); paint(s.getContext("2d"), list.map(z => Object.assign({}, z, { x: z.x - x0, y: z.y - y0 })), q);
  const r = { p: points(list), s }; store.set(k, r); return r;
};
const fresh = () => { store = new Map(); if (send && state === "ok") { send({ warm: 1, w: innerWidth, h: innerHeight, px: px() }); } };
let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(fresh, 400); }); addEventListener("mm-text", () => { store = new Map(); });

const wipe = () => { [...layer.children].forEach(x => { if (x !== cv) x.remove(); }); cv.style.visibility = "hidden"; };
const stop = () => { clearTimeout(hideT); if (send) send({ stop: 1 }); wipe(); };
const shift = (p, y) => { if (!y) return p; const f = p.f.slice(); for (let i = 1; i < f.length; i += 2) f[i] -= y; return { f, c: p.c, size: p.size }; };
const fire = m => {
  cv.style.visibility = "visible"; send(Object.assign({ w: innerWidth, h: innerHeight, px: px(), big: phone ? 13 : 17, t0: performance.timeOrigin + performance.now() + 30 }, m));
  clearTimeout(hideT); hideT = setTimeout(wipe, m.end * 1000 + 120);
};
const can = () => state === "ok" && slow < 2;
/* from, to: экраны, words: строки или null, dir, tone: фон слов. Возвращает, через сколько мс открыт новый экран */
const go = o => {
  if (!can()) return 0;
  const A0 = heading(o.from), C0 = heading(o.to), W = o.words ? phraseOf(o.words, o.tone) : null; if (!A0 || !C0 || (W && !W.p)) return 0;
  const A = shift(A0, o.from.scrollTop), C = shift(C0, o.dir < 0 ? Math.max(0, o.to.scrollHeight - o.to.clientHeight) : 0), bg = W ? o.tone : o.to.dataset.bg;
  /* времена в секундах: [вылет с, вылет до, посадка с, посадка до] */
  const legs = W ? [{ T: [.04, .34, .62, .98] }, { T: [1.7, 1.96, 2.2, 2.5] }] : [{ T: [.04, .38, .92, 1.32] }];
  const open = W ? 2.06 : .86, land = W ? 2.44 : 1.26, end = legs[legs.length - 1].T[3] + .4, c = head(o.to);
  const wall = document.createElement("div"); wall.className = "wall"; wall.style.background = hex[bg]; layer.insertBefore(wall, cv);
  wall.animate([{ opacity: 0, easing: "ease-in-out" }, { opacity: 1, offset: .32 / (open + .22) }, { opacity: 1, offset: 1 - .36 / (open + .22), easing: "ease-in-out" }, { opacity: 0 }], { duration: (open + .22) * 1000, fill: "both" });
  c.animate([{ opacity: 0 }, { opacity: 0, offset: .82 }, { opacity: 1 }], { duration: land * 1000 / .82 });
  if (W) { layer.insertBefore(W.s, cv); W.s.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1, offset: .56 }, { opacity: 1, offset: .84 }, { opacity: 0 }], { duration: 2000, fill: "both" }); }
  fire({ dir: o.dir, fly: FLY[bg].map(x => RGB[x]), pts: W ? [A, W.p, C] : [A, C], legs, mid: 1.52, end });
  return { open: open * 1000, end: end * 1000 };
};
/* первое открытие сайта: стая слетается со всех сторон и собирается в слово. Возвращает секунду, когда слово готово */
const gather = (s, from) => {
  if (!can()) return 0; const B = heading(s); if (!B) return 0;
  const W = innerWidth, H = innerHeight, f = new Float32Array(N * 2), fly = FLY[s.dataset.bg].map(x => RGB[x]);
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = 1 + Math.random() * .5; f[i * 2] = W * (.5 + Math.cos(a) * .72 * r); f[i * 2 + 1] = H * (.45 + Math.sin(a) * .8 * r); }
  fire({ dir: 1, fly, pts: [{ f, c: B.c, size: B.size * .7 }, B], legs: [{ T: [from, from + .3, from + .75, from + 1.2], hub: .62 }], mid: 9, end: from + 1.6 });
  return from + 1.2;
};
window.MMFlock = { wake: () => { if (can()) cv.style.visibility = "visible"; }, go, stop, gather, ready, can, prep: (s, words, tone) => { if (can()) { heading(s); if (words) phraseOf(words, tone); } } };
})();
