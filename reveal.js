/* Участники: текст идёт блоками, и ведёт его только прокрутка. Одно движение колёсика или пальца = один блок целиком.
   «Знакомо?», «Выдохни», «Каждый оставляет свой след», вопросы: прочитанный блок уходит, на его место в центре приходит следующий.
   «Кто такой резидент» и «−50%»: блоки добавляются и остаются. Назад они так же по одному убираются.
   Сам по себе текст не появляется. Если файл не загрузился, сайт работает как обычный. */
(() => {
"use strict";
const root = document.documentElement;
if (!root.classList.contains("deck")) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Движение. Блок едет целиком, одним слоем: его начало и конец заданы готовыми числами, поэтому Safari отдаёт всё видеокарте
   и не пересчитывает страницу на каждом кадре. Вперёд и назад одинаково. Прерванное движение продолжается с того места, где было */
const ease = "cubic-bezier(.22,.8,.3,1)";
const still = x => { if (x.film) { x.film.cancel(); x.film = null; } };
const run = (x, frames, o) => { still(x); if (!x.animate) return; const a = x.film = x.animate(frames, o); a.onfinish = () => { if (x.film === a) x.film = null; }; };
const now = x => { if (!x.film) return null; const c = getComputedStyle(x); return { opacity: c.opacity, transform: c.transform }; };
const away = (d, pop) => pop ? "translate3d(0,26px,0) scale(.95)" : `translate3d(0,${Math.round(Math.min(44, innerHeight * .04) * d)}px,0)`;
const enter = (x, d, pop, delay) => run(x, [now(x) || { opacity: 0, transform: away(d, pop) }, { opacity: 1, transform: "translate3d(0,0,0)" }], { duration: 460, delay, easing: ease, fill: "backwards" });
const leave = (x, d, pop) => run(x, [now(x) || { opacity: 1, transform: "translate3d(0,0,0)" }, { opacity: 0, transform: away(-d, pop) }], { duration: pop ? 280 : 200, easing: pop ? "cubic-bezier(.4,0,.6,1)" : "ease-in" });
const box = (before, list) => { const d = document.createElement("div"); d.className = "stage"; before.before(d); d.append(...list); return d; };

/* какие блоки у слайда. Функция вызывается и после смены языка */
const PLAN = [ /* у −50% пустой блок: на этом шаге «100%» разрезается (motion.js) */
  [".pick", true, s => { const p = $(".pick", s), l = $(".lead", s); if (!$(".stage", s)) box(l, [l, p]); $$("button", p).forEach(b => { b.tabIndex = -1; }); return [[l], ...[...p.children].map(x => [x])]; }],
  [".rest", true, s => { const t = $$(".say", s); if (!$(".stage", s)) box(t[0], t); return t.map(x => [x]); }],
  [".trace:not(.rest)", true, s => {
    const p = $(".say", s); p.classList.add("stage");
    if (!$(".sent", p)) { const t = p.textContent.replace(/[ \n\t]+/g, " ").trim().match(/[^.!?]+[.!?]+/g) || [p.textContent]; p.textContent = ""; t.forEach(x => { const e = document.createElement("span"); e.className = "sent"; e.textContent = x.trim(); p.append(e); }); }
    return $$(".sent", p).map(x => [x]);
  }],
  [".aim", true, s => { const g = $(".goals", s); g.classList.add("stage"); return [...g.children].map(x => [x]); }],
  [".faq", true, s => { const q = $(".q", s); q.classList.add("stage"); return $$("details", q).map(d => { d.removeAttribute("name"); d.open = true; const m = $("summary", d); m.tabIndex = -1; m.onclick = e => e.preventDefault(); return [d]; }); }],
  [".who", false, s => { const t = $$(".tiles li", s); return [[$(".say", s)], [$(".gets", s), t[0]], ...t.slice(1).map(x => [x]), [$(".term", s), $(".btn", s)]]; }],
  [".sale", false, s => [[$(".first", s)], [], ...$$(".steps li", s).map(x => [x]), [$(".buyrow", s)]]]
];

const timing = () => root.classList.contains("fx-on") ? parseFloat(root.style.getPropertyValue("--sw")) || .3 : .3;
const quiet = s => s.classList.toggle("nol", root.classList.contains("fx-s") || root.classList.contains("fx-j"));

PLAN.forEach(([sel, swap, make]) => {
  let s = $(sel); if (s && !s.matches(".scene")) s = s.closest(".scene"); if (!s) return;
  let list = [], at = 0;
  const prepare = () => {
    list = make(s);
    list.forEach(g => g.forEach(x => { x.classList.add("b"); x.classList.remove("rise"); }));
    $$(".rise", s).filter(r => $(".b", r)).forEach(r => r.classList.remove("rise"));
  };
  prepare(); s.blocks = true; s.classList.add("rv", swap ? "one" : "sum"); s.stepMs = swap ? 360 : 300;
  const pops = x => !swap && x.matches("li, .btn, .buyrow");
  /* d: куда листают (0: просто показать). delay: сколько ждать, пока уйдут ленты или прошлый блок */
  const paint = (k, d, delay) => {
    at = k; if (s.id === "sale") s.classList.toggle("full", k < 1);
    list.forEach((g, n) => g.forEach(x => {
      const on = swap ? n === k : n <= k, was = x.classList.contains("on"); if (on === was) return;
      x.classList.toggle("on", on); if (x.matches(".btn, .buyrow")) x.inert = !on;
      if (!d) return; if (on) enter(x, d, pops(x), delay); else leave(x, d, pops(x));
    }));
  };
  list.forEach(g => g.forEach(x => { if (x.matches(".btn, .buyrow")) x.inert = true; }));
  /* шаг внутри слайда: вперёд и назад одинаково */
  s.turnStep = d => {
    const k = at + d; if (k < 0 || k >= list.length) return false;
    paint(k, d, swap ? 110 : 0); if (s.id === "sale") { const cut = d > 0 ? k === 1 : k === 0; s.stepMs = cut ? (d > 0 ? 1150 : 700) : 300; if (cut) dispatchEvent(new CustomEvent(d > 0 ? "mm-cut" : "mm-join", { detail: s })); } return true;
  };
  addEventListener("scene", e => {
    if (e.detail.el !== s) return;
    const { dir, far } = e.detail, back = dir < 0 && !far, sw = dir ? timing() : .15;
    s.classList.add("rv0"); list.forEach(g => g.forEach(x => { still(x); x.classList.remove("on"); })); s.getBoundingClientRect(); s.classList.remove("rv0");
    s.style.setProperty("--bd", back ? -1 : 1); s.style.setProperty("--t0", sw + "s"); quiet(s);
    paint(back ? list.length - 1 : 0, back ? -1 : 1, (sw + .22) * 1000);
  });
  addEventListener("mm-text", prepare);
  if (s.classList.contains("on")) paint(0, 0, 0);
});

/* у остальных слайдов: заголовок, у «Что есть у резидента» ещё и открытый пункт */
$$("main .scene").filter(s => !s.blocks && !s.matches(".hero, .join")).forEach(s => {
  s.classList.add("rv");
  addEventListener("scene", e => {
    if (e.detail.el !== s) return;
    s.style.setProperty("--bd", e.detail.dir < 0 && !e.detail.far ? -1 : 1); s.style.setProperty("--t0", timing() + "s"); quiet(s);
  });
});
addEventListener("mm-tale", e => {
  const { on, off, dir, fresh } = e.detail;
  if (off && off !== on) { if (fresh) still(off); else leave(off, dir, false); }
  if (fresh || off !== on) { if (fresh) still(on); enter(on, dir, false, fresh ? (timing() + .2) * 1000 : 110); }
});
})();
