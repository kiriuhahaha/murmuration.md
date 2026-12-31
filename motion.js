/* Движение страницы участников: цветные ленты и бегущие слова между экранами, фото прилетают шлейфом,
   удар «−50%», плитки переворачиваются. Двигаются только transform и opacity, поэтому на телефоне это делает видеокарта.
   Если телефон не успевает, эффекты сами упрощаются. При системной настройке «меньше движения» файл ничего не делает. */
(() => {
"use strict";
const root = document.documentElement;
if (!root.classList.contains("deck") || document.body.classList.contains("p2") || !document.body.animate) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
const phone = matchMedia("(max-width:759px)").matches, hover = matchMedia("(hover:hover)").matches;
const OUT = "cubic-bezier(.16,1,.3,1)", IN = "cubic-bezier(.5,0,.9,.5)", BOTH = "cubic-bezier(.7,0,.2,1)";
const ro = () => root.lang === "ro";
const add = (box, css, cls = "") => { const d = document.createElement("div"); d.className = cls; Object.assign(d.style, css); box.append(d); return d; };
const back = add(document.body, {}, "fx back"), front = add(document.body, {}, "fx front-l");
[back, front].forEach(x => x.setAttribute("aria-hidden", "true"));
let lite = false, timers = [], run = 0, here = $(".scene.on");
const later = (f, ms) => timers.push(setTimeout(f, ms));

/* ---------- между экранами ---------- */
const WORDS = {
  events: [["Бег", "Пилатес", "Волейбол", "Воркаут"], ["Alergare", "Pilates", "Volei", "Workout"]],
  join: [["Ты не один", "Начнём вместе", "Ты не один", "Начнём вместе"], ["Nu ești singur", "Începem împreună", "Nu ești singur", "Începem împreună"]]
};
const kind = (from, to, dir) => {
  if (hover && from.matches(".hero") && dir > 0) return "";          /* на компьютере здесь пролёт сквозь букву «О» */
  const s = dir > 0 ? to : from;                                     /* назад тот же переход, только в другую сторону */
  if (WORDS[s.id]) return "words";
  return s.matches(".rest, .sale") ? "rows" : s.matches(".story, .faq") || s.matches(".pick, .hero + .scene") ? "cols" : "";
};
const bands = (type, to, dir) => {
  const words = type === "words", n = words ? 4 : 5, cols = type === "cols", all = Object.keys(C).filter(k => k !== to.dataset.bg);
  const list = Array.from({ length: n }, (_, i) => all[(i * 3 + 1) % all.length]);
  const total = words ? 1150 : phone ? 780 : 880, step = words ? 45 : 32, text = words && (WORDS[to.id] || WORDS.events)[ro() ? 1 : 0];
  list.forEach((c, i) => {
    const size = 100 / n, a = cols ? "Y" : "X", sign = words && i % 2 ? -dir : dir;
    const b = add(front, cols ? { left: i * size + "%", width: size + .4 + "%", top: 0, height: "100%", background: C[c] }
      : { top: i * size + "%", height: size + .4 + "%", left: 0, width: "100%", background: C[c] }, "band");
    if (words) {
      const t = add(b, { color: C[c === "navy" || c === "blue" ? "lime" : "navy"] }, "say-l"); t.textContent = (text[i] + "  ").repeat(6);
      t.animate([{ transform: `translate3d(${sign > 0 ? -42 : -8}%,0,0)` }, { transform: `translate3d(${sign > 0 ? -8 : -42}%,0,0)` }], { duration: total + 260, easing: "linear", fill: "both" });
    }
    const at = v => `translate${a}(${v}%)`, d = (words ? i : Math.abs(i - 2)) * step;
    b.animate([{ transform: at(-102 * sign), easing: OUT }, { transform: at(0), offset: words ? .3 : .42, easing: "linear" }, { transform: at(0), offset: words ? .66 : .6, easing: BOTH }, { transform: at(102 * sign) }],
      { duration: total, delay: d, fill: "both" });
  });
  later(() => front.replaceChildren(), total + step * n + 40);
  return words ? 620 : phone ? 380 : 430;
};
/* если первые переходы идут рывками, дальше обходимся без шлейфа из фото */
const watch = () => {
  const f = []; let p = 0;
  const t = n => { if (p) f.push(n - p); p = n; if (f.length < 40) requestAnimationFrame(t); else if (f.sort((a, b) => a - b)[30] > 34) lite = true; };
  requestAnimationFrame(t);
};

/* ---------- фото прилетает: за ним шлейф цветных карточек ---------- */
const place = (el, s) => { let x = 0, y = -s.scrollTop, e = el; while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
const PHOTO = [[".rest .pic", 1], [".who .duo img", -1], [".sale .deal img", 1], [".trace:not(.rest) .pic", -1]];
const fly = (s, wait) => {
  const p = PHOTO.find(q => s.matches(q[0].split(" ")[0]) && $(q[0], s)), img = p && $(p[0], s); if (!img || lite) return;
  const r = place(img, s); if (r.w < 40 || r.y > innerHeight || !img.complete || !img.naturalWidth) return;
  const cs = getComputedStyle(img), n = phone ? 5 : 7, dur = 850, gap = phone ? 55 : 60, tint = [C.orange, C.blue, C.lime].filter(c => c !== C[s.dataset.bg]);
  const x0 = -p[1] * innerWidth * (phone ? .9 : .75), y0 = innerHeight * .45;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, d = add(back, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", borderRadius: cs.borderRadius, background: tint[i % tint.length] }, "card");
    if (i % 2 === 0 || last) { const m = new Image(); m.src = img.currentSrc || img.src; m.alt = ""; m.style.objectFit = cs.objectFit; m.style.objectPosition = cs.objectPosition; d.append(m); }
    d.animate([{ transform: `translate3d(${x0}px,${y0}px,0) rotate(${p[1] * -26}deg) scale(.35)`, opacity: 1 }, { transform: `translate3d(${x0 * .32}px,${-r.h * .1}px,0) rotate(${p[1] * 8}deg) scale(.8)`, opacity: 1, offset: .42 }, { transform: "none", opacity: 1 }],
      { duration: dur, delay: wait + i * gap, easing: "cubic-bezier(.3,.1,.15,1)", fill: "both" });
  }
  const end = wait + (n - 1) * gap + dur, host = img.closest(".rise") || img;
  host.animate([{ opacity: 0 }, { opacity: 0 }], { duration: end + 30 });
  later(() => back.replaceChildren(), end + 60);
};

/* ---------- удар «−50%» ---------- */
const burst = (x, y) => {
  const n = lite ? 10 : phone ? 18 : 30, col = [C.navy, C.blue, C.orange, C.white];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + Math.random() * .3, r = (.3 + Math.random() * .45) * Math.max(innerWidth, innerHeight) * (phone ? .7 : .6), w = 8 + Math.random() * 8, dx = Math.cos(a) * r, dy = Math.sin(a) * r * .7, z = Math.random() * 720 - 360;
    const d = add(back, { left: x + "px", top: y + "px", width: w + "px", height: w * 3.6 + "px", background: col[i % 4], borderRadius: "3px" }, "card");
    d.animate([{ transform: "translate3d(0,0,0) scale(.3)", opacity: 1 }, { transform: `translate3d(${dx}px,${dy}px,0) rotate(${z}deg)`, opacity: 1, offset: .5, easing: "cubic-bezier(.4,0,.8,.6)" }, { transform: `translate3d(${dx * 1.15}px,${dy + innerHeight * .4}px,0) rotate(${z * 1.8}deg)`, opacity: 0 }],
      { duration: 1300 + Math.random() * 400, easing: "cubic-bezier(.1,.8,.3,1)", fill: "both" });
  }
};
const slam = (s, wait) => {
  const p = $(".pct", s); if (!p) return;
  const t = $(".w>span", p) || p, end = "−50%", id = run, T = 620;
  p.animate([{ opacity: 0 }, { opacity: 0 }], { duration: wait });
  later(() => {
    const t0 = performance.now();
    const roll = now => { if (id !== run) { t.textContent = end; return; } const k = Math.min(1, (now - t0) / T); t.textContent = "−" + Math.round(50 * (1 - Math.pow(1 - k, 2))) + "%"; if (k < 1) requestAnimationFrame(roll); else t.textContent = end; };
    requestAnimationFrame(roll);
    p.animate([{ transform: "scale(.55)", easing: OUT }, { transform: "scale(1.16)", offset: .62, easing: IN }, { transform: "scale(.97)", offset: .8, easing: "ease-out" }, { transform: "none" }], { duration: T + 230, fill: "backwards" });
    later(() => {
      const q = place(p, s); burst(q.x + Math.min(q.w, innerWidth * .8) / 2, q.y + q.h / 2);
      s.animate([{ transform: "none" }, { transform: "translate3d(0,9px,0)" }, { transform: "translate3d(0,-5px,0)" }, { transform: "translate3d(0,2px,0)" }, { transform: "none" }], { duration: 340 });
      later(() => back.replaceChildren(), 1800);
    }, T + 70);
  }, wait);
};

/* ---------- плитки ---------- */
const flip = (s, wait) => $$(".tiles li, .steps li", s).forEach((x, i) => x.animate(
  [{ transform: "perspective(700px) rotateX(-95deg) translateY(30px)", opacity: 0 }, { transform: "perspective(700px) rotateX(16deg)", opacity: 1, offset: .6 }, { transform: "perspective(700px) rotateX(-5deg)", offset: .82 }, { transform: "none", opacity: 1 }],
  { duration: 820, delay: wait + 260 + i * 95, easing: "ease-out", fill: "backwards" }));

/* ---------- первый экран: буквы подпрыгивают, компания вместе с ними ---------- */
const hero = $(".hero"), crew = $(".hero .crew picture");
const land = wait => $$(".hero .giant .ch").forEach((x, i) => x.animate([{ translate: "0 70%", rotate: `${i % 2 ? 14 : -14}deg`, opacity: 0 }, { translate: "0 -14%", rotate: `${i % 2 ? -4 : 4}deg`, opacity: 1, offset: .55 }, { translate: "0 4%", rotate: "0deg", offset: .8 }, { translate: "0 0", rotate: "0deg", opacity: 1 }], { duration: 900, delay: wait + i * 65, easing: "ease-out", fill: "backwards" }));
setInterval(() => {
  if (here !== hero || document.hidden || $(".sheet,.vbox")) return;
  $$(".hero .giant .ch").forEach((x, i) => x.animate([{ translate: "0 0", easing: "cubic-bezier(.2,.6,.4,1)" }, { translate: "0 -13%", offset: .45, easing: "cubic-bezier(.6,0,.8,.4)" }, { translate: "0 0", offset: .8 }, { translate: "0 0" }], { duration: 620, delay: i * 60 }));
  if (crew) { crew.style.transformOrigin = "50% 100%"; crew.animate([{ scale: "1 1", easing: "ease-out" }, { scale: "1 1.045", easing: "ease-in" }, { scale: "1 .99" }, { scale: "1 1" }], { duration: 640, delay: 200 }); }
}, 5200);

/* ---------- боли зачёркиваются, когда появляется ответ ---------- */
const wrap = () => $$(".pick button").forEach(b => { if (!$(".x", b)) { const s = document.createElement("span"); s.className = "x"; s.append(...b.childNodes); b.append(s); } });
wrap(); addEventListener("mm-text", wrap);

/* ---------- фото резидента меняется полосами ---------- */
addEventListener("mm-photo", e => {
  const { box, old } = e.detail, im = old && $("img", old); if (!im || !box.closest(".scene.on") || !im.complete || !im.naturalWidth) return;
  $$(".strip", box).forEach(x => x.remove());
  const n = phone ? 4 : 5, w = box.clientWidth, cs = getComputedStyle(im), src = im.currentSrc || im.src, all = [];
  box.classList.add("slice");
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div"), m = new Image(); s.className = "strip"; s.style.left = i * 100 / n + "%"; s.style.width = 100 / n + .3 + "%";
    m.src = src; m.alt = ""; m.style.width = w + "px"; m.style.left = -i * w / n + "px"; m.style.objectPosition = cs.objectPosition; s.append(m); box.insertBefore(s, $(".flip", box));
    s.animate([{ transform: "none" }, { transform: `translate3d(0,${i % 2 ? 101 : -101}%,0)` }], { duration: 640, delay: i * 55, easing: BOTH, fill: "both" }); all.push(s);
  }
  const now = $("picture.on img", box); if (now) now.animate([{ scale: "1.18" }, { scale: "1" }], { duration: 1100, easing: OUT });
  setTimeout(() => { all.forEach(x => x.remove()); if (!$(".strip", box)) box.classList.remove("slice"); }, 640 + n * 55 + 30);
});

/* ---------- кнопки тянутся за курсором ---------- */
if (hover) $$(".btn").forEach(b => {
  b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 10}px`; });
  b.addEventListener("pointerleave", () => { b.style.translate = ""; });
});

/* ---------- включение ---------- */
let wait = 0, seen = 0;
addEventListener("scene-go", e => {
  const { from, to, dir } = e.detail; run++;
  timers.forEach(clearTimeout); timers = []; front.replaceChildren(); back.replaceChildren(); root.classList.remove("fx-on", "fx-w");
  const k = dir ? kind(from, to, dir) : "";
  wait = 60; if (k) { root.classList.add("fx-on"); if (k === "words") root.classList.add("fx-w"); wait = bands(k, to, dir); if (seen++ < 2) watch(); }
});
addEventListener("scene", e => {
  const s = here = e.detail.el, next = s.nextElementSibling;
  if (next) $$("img[loading=lazy]", next).forEach(i => { i.loading = "eager"; });
  fly(s, wait); flip(s, wait); if (s.id === "sale") slam(s, wait); if (s === hero) land(wait);
});
if (here === hero) land(0);
const first = here && here.nextElementSibling; if (first) $$("img[loading=lazy]", first).forEach(i => { i.loading = "eager"; });
})();
