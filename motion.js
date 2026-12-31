/* Движение страницы участников: цветные ленты и бегущие слова между экранами, фото прилетают шлейфом,
   «100%» режется до «−50%», плитки переворачиваются. Двигаются только transform и opacity, поэтому на телефоне это делает видеокарта.
   Если телефон не успевает, эффекты сами упрощаются. При системной настройке «меньше движения» файл ничего не делает. */
(() => {
"use strict";
const root = document.documentElement;
if (!root.classList.contains("deck") || !document.body.animate) return;
const P2 = document.body.classList.contains("p2"); /* партнёры: только переходы, сами слайды спокойные */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
const phone = matchMedia("(max-width:759px)").matches, hover = matchMedia("(hover:hover)").matches;
const OUT = "cubic-bezier(.16,1,.3,1)", IN = "cubic-bezier(.5,0,.9,.5)", BOTH = "cubic-bezier(.7,0,.2,1)";
const ro = () => root.lang === "ro";
const add = (box, css, cls = "") => { const d = document.createElement("div"); d.className = cls; Object.assign(d.style, css); box.append(d); return d; };
const back = add(document.body, {}, "fx back"), front = add(document.body, {}, "fx front-l");
[back, front].forEach(x => x.setAttribute("aria-hidden", "true"));
let lite = false, timers = [], here = $(".scene.on");
const later = (f, ms) => timers.push(setTimeout(f, ms));

/* ---------- между экранами ---------- */
/* слова идут одной фразой сверху вниз, каждое один раз: новый человек успевает прочитать и понимает, о чём речь */
const WORDS = {
  events: [["Уже провели:", "Пробежку", "Пилатес", "Волейбол", "Воркаут"], ["Am făcut deja:", "Alergare", "Pilates", "Volei", "Workout"]],
  trend: [["Спорт", "вместо", "сигарет", "и алкоголя"], ["Sport", "în loc de", "țigări", "și alcool"]],
  contact: [["Сделаем", "это", "вместе"], ["Hai să facem", "asta", "împreună"]],
  join: [["Спорт проще,", "когда ты", "не один"], ["Sportul e mai ușor", "când nu ești", "singur"]]
};
const key = s => WORDS[s.id] ? s.id : s.matches(".trend") ? "trend" : "";
/* здесь слово рассыпается в стаю птиц и собирается в следующее (flock.js) */
const swarm = (from, to, dir) => {
  const s = dir > 0 ? to : from; if (lite || !window.MMFlock || !(s.matches(".hero + .scene:not(.p2 *)") || s.id === "join" || s.id === "contact")) return 0;
  const head = x => $(".giant", x) || $("h2", x), w = key(s), r = MMFlock.go({ from, to, a: head(from), c: head(to), words: w ? WORDS[w][ro() ? 1 : 0] : null, dir, tone: s.dataset.bg, box: front });
  if (r) { front.style.zIndex = 10; root.style.setProperty("--sw", r.open / 1000 + "s"); later(() => { front.replaceChildren(); front.style.zIndex = ""; }, r.end + 80); }
  return r ? r.open : 0;
};
const kind = (from, to, dir) => {
  if (P2) { const s = dir > 0 ? to : from; return key(s) ? "words" : s.matches(".crowd, .trend, [data-bg=orange]") ? "zip" : "rows"; }
  const s = dir > 0 ? to : from;                                     /* назад играет тот же самый переход, только в обратную сторону */
  if (hover && (dir > 0 ? from : to).matches(".hero")) return "";   /* на компьютере здесь пролёт сквозь букву «О» */
  if (WORDS[s.id]) return "words";
  return s.matches(".rest, .sale") || WORDS[s.id] ? "rows" : s.matches(".story, .faq, .hero + .scene") ? "cols" : "";
};
/* ленты только трёх главных цветов */
const MAIN = ["lime", "orange", "blue"], pen = document.createElement("canvas").getContext("2d");
let turn = 0;
const bands = (type, s, dir) => {
  const words = type === "words", text = words && WORDS[key(s)][ro() ? 1 : 0], n = words ? text.length : 5, zip = type === "zip", cols = zip || type === "cols";
  const total = words ? 2000 : phone ? 780 : 880, step = words ? 60 : 32, size = 100 / n, H = innerHeight / n, pad = phone ? 20 : innerWidth * .05; turn++;
  front.style.zIndex = words ? 10 : "";
  for (let i = 0; i < n; i++) {
    const c = MAIN[(i + turn) % 3], a = cols ? "Y" : "X", sign = (words || zip) && i % 2 ? -dir : dir;
    const b = add(front, cols ? { left: i * size + "%", width: size + .4 + "%", top: 0, height: "100%", background: C[c] }
      : { top: i * size + "%", height: size + .4 + "%", left: 0, width: "100%", background: C[c] }, "band");
    if (words) {
      pen.font = '700 100px "Benzin"'; const w = pen.measureText(text[i].toUpperCase()).width / 100, px = Math.min(H * .7, (innerWidth - pad * 2) / w * .97);
      const t = add(b, { color: c === "blue" ? C.lime : C.navy, fontSize: px + "px", left: pad + "px" }, "say-l"); t.textContent = text[i];
      t.animate([{ transform: `translate3d(${-sign * 40}vw,0,0)`, easing: OUT }, { transform: "none", offset: .3 }, { transform: "none" }], { duration: total, delay: i * step, fill: "both" });
    }
    const at = v => `translate${a}(${v}%)`, d = (words ? i : Math.abs(i - 2)) * step;
    b.animate([{ transform: at(-102 * sign), easing: OUT }, { transform: at(0), offset: words ? .2 : .42, easing: "linear" }, { transform: at(0), offset: words ? .78 : .6, easing: BOTH }, { transform: at(102 * sign) }],
      { duration: total, delay: d, fill: "both" });
  }
  later(() => { front.replaceChildren(); front.style.zIndex = ""; }, total + step * n + 40);
  return words ? 1560 : phone ? 380 : 430;
};
/* если первые переходы идут рывками, дальше обходимся без шлейфа из фото */
const watch = () => {
  const f = []; let p = 0;
  const t = n => { if (p) f.push(n - p); p = n; if (f.length < 40) requestAnimationFrame(t); else if (f.sort((a, b) => a - b)[30] > 34) lite = true; };
  requestAnimationFrame(t);
};

/* ---------- фото прилетает: за ним шлейф цветных карточек ---------- */
const place = (el, s) => { let x = 0, y = -s.scrollTop, e = el; while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
const PHOTO = [[".rest .pic", 1], [".who .duo img", -1], [".sale .deal img", -1], [".trace:not(.rest) .pic", -1]];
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
  /* карточки убираем только когда настоящее фото уже видно, иначе оно моргнёт */
  const cards = [...back.children];
  host.animate([{ opacity: 0 }, { opacity: 0 }], { duration: end + 30 }).onfinish = () => requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach(x => x.replaceWith())));
};

/* ---------- скидка: «100%» разрезается пополам, половины разъезжаются, из разреза выходит «−50%» ---------- */
const slam = (s, wait) => {
  const p = $(".pct", s), t = p && $(".w>span", p); if (!t) return;
  const box = add(p, {}, "halves"), parts = [0, 1].map(i => { const d = add(box, {}, "half h" + i); d.textContent = "100%"; return d; }), line = add(box, {}, "knife");
  box.setAttribute("aria-hidden", "true");
  const cutAt = wait + 780, far = innerWidth * 1.1;
  box.animate([{ opacity: 0 }, { opacity: 0 }], { duration: wait });
  parts.forEach((d, i) => {
    const z = i ? 1 : -1;
    d.animate([{ transform: "translate3d(0,24%,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, delay: wait, easing: OUT, fill: "backwards" });
    d.animate([{ transform: "none", easing: OUT }, { transform: `translate3d(${z * 5}%,${z * 5}%,0)`, offset: .3, easing: IN }, { transform: `translate3d(${z * far}px,${z * 5}%,0)` }], { duration: 760, delay: cutAt, fill: "forwards" });
  });
  line.animate([{ transform: "scaleX(0)", transformOrigin: "0 50%", easing: BOTH }, { transform: "scaleX(1)", transformOrigin: "0 50%", offset: .5 }, { transform: "scaleX(1)", transformOrigin: "100% 50%", offset: .51, easing: BOTH }, { transform: "scaleX(0)", transformOrigin: "100% 50%" }], { duration: 520, delay: cutAt - 220, fill: "both" });
  t.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(0)" }], { duration: cutAt + 470 });
  t.animate([{ transform: "scaleY(0)", easing: OUT }, { transform: "none" }], { duration: 700, delay: cutAt + 470 });
  /* «до 10 января» выпрыгивает следом буква за буквой из-под нижнего края строки */
  const d = $(".till .w>span", s);
  if (d) {
    if (!d.firstElementChild) d.replaceChildren(...[...d.textContent].map(c => { const x = document.createElement("span"); x.className = "lt"; x.textContent = c; return x; }));
    $$(".lt", d).forEach((x, i) => x.animate([{ transform: "translate3d(0,150%,0) rotate(9deg)" }, { transform: "translate3d(0,-7%,0) rotate(-1.5deg)", offset: .62 }, { transform: "none" }], { duration: 720, delay: cutAt + 640 + i * 38, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" }));
  }
  later(() => box.replaceWith(), cutAt + 1200);
};

/* ---------- плитки ---------- */
const flip = (s, wait) => $$(".tiles li, .steps li", s).forEach((x, i) => x.animate(
  [{ transform: "perspective(700px) rotateX(-95deg) translateY(30px)", opacity: 0 }, { transform: "perspective(700px) rotateX(16deg)", opacity: 1, offset: .6 }, { transform: "perspective(700px) rotateX(-5deg)", offset: .82 }, { transform: "none", opacity: 1 }],
  { duration: 820, delay: wait + 260 + i * 95, easing: "ease-out", fill: "backwards" }));

/* ---------- первый экран: буквы подпрыгивают, компания вместе с ними ---------- */
const hero = $(".hero"), crew = $(".hero .crew picture");
const land = wait => $$(".hero .giant .ch").forEach((x, i) => x.animate([{ translate: "0 70%", rotate: `${i % 2 ? 14 : -14}deg`, opacity: 0 }, { translate: "0 -14%", rotate: `${i % 2 ? -4 : 4}deg`, opacity: 1, offset: .55 }, { translate: "0 4%", rotate: "0deg", offset: .8 }, { translate: "0 0", rotate: "0deg", opacity: 1 }], { duration: 900, delay: wait + i * 65, easing: "ease-out", fill: "backwards" }));
setInterval(() => {
  if (P2 || here !== hero || document.hidden || $(".sheet,.vbox")) return;
  $$(".hero .giant .ch").forEach((x, i) => x.animate([{ translate: "0 0", easing: "cubic-bezier(.2,.6,.4,1)" }, { translate: "0 -13%", offset: .45, easing: "cubic-bezier(.6,0,.8,.4)" }, { translate: "0 0", offset: .8 }, { translate: "0 0" }], { duration: 620, delay: i * 60 }));
  if (crew) { crew.style.transformOrigin = "50% 100%"; crew.animate([{ scale: "1 1", easing: "ease-out" }, { scale: "1 1.045", easing: "ease-in" }, { scale: "1 .99" }, { scale: "1 1" }], { duration: 640, delay: 200 }); }
}, 5200);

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
if (hover && !P2) $$(".btn").forEach(b => {
  b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 10}px`; });
  b.addEventListener("pointerleave", () => { b.style.translate = ""; });
});

/* ---------- включение ---------- */
let wait = 0, seen = 0, flown = false;
addEventListener("scene-go", e => {
  const { from, to, dir } = e.detail;
  timers.forEach(clearTimeout); timers = []; if (window.MMFlock) MMFlock.stop(); front.replaceChildren(); front.style.zIndex = ""; back.replaceChildren(); $$(".halves").forEach(x => x.replaceWith()); root.classList.remove("fx-on", "fx-w", "fx-s");
  const fl = dir ? swarm(from, to, dir) : 0; flown = !!fl; if (fl) { root.classList.add("fx-on", "fx-s"); wait = fl; if (seen++ < 2) watch(); return; }
  const k = dir ? kind(from, to, dir) : "";
  wait = 60; if (k) { root.classList.add("fx-on"); if (k === "words") root.classList.add("fx-w"); wait = bands(k, dir > 0 ? to : from, dir); if (seen++ < 2) watch(); }
});
addEventListener("scene", e => {
  const s = here = e.detail.el, next = s.nextElementSibling;
  if (next) $$("img[loading=lazy]", next).forEach(i => { i.loading = "eager"; });
  if (P2) return;
  fly(s, wait); flip(s, wait); if (s.id === "sale") slam(s, wait); if (s === hero && !flown) { if (hover && e.detail.dir < 0) $("h1", hero).animate([{ transform: "scale(7)", opacity: 0 }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1 }], { duration: 800, delay: 120, easing: "cubic-bezier(.1,.6,.3,1)", fill: "backwards" }); else land(wait); }
});
if (here === hero && !P2) land(0);
const first = here && here.nextElementSibling; if (first) $$("img[loading=lazy]", first).forEach(i => { i.loading = "eager"; });
})();
