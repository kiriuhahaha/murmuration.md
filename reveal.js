/* Участники: текст идёт блоками, и ведёт его только прокрутка. Одно движение колёсика или пальца = один блок целиком.
   «Знакомо?», «Выдохни», «Каждый оставляет свой след», вопросы: прочитанный блок уходит, на его место в центре приходит следующий.
   «Кто такой резидент» и «−50%»: блоки добавляются и остаются. Назад они так же по одному убираются.
   Сам по себе текст не появляется. Если файл не загрузился, сайт работает как обычный. */
(() => {
"use strict";
const root = document.documentElement;
if (!root.classList.contains("deck")) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* движутся только целые куски: заголовок, абзац. Раньше каждое слово и каждая буква ехали отдельно,
   это десятки слоёв на один шаг, и телефон терял кадры */
const parts = (el, k) => { const c = el.matches("li, details") ? [...el.children] : [el]; c.forEach(x => { x.classList.add("k1"); x.style.setProperty("--k", k++); }); return k; };
const box = (before, list) => { const d = document.createElement("div"); d.className = "stage"; before.before(d); d.append(...list); return d; };

/* какие блоки у слайда. Функция вызывается и после смены языка */
const PLAN = [ /* у −50% пустой блок: на этом шаге «100%» разрезается (motion.js) */
  [".scene:has(.pick)", true, s => { const p = $(".pick", s), l = $(".lead", s); if (!$(".stage", s)) box(l, [l, p]); $$("button", p).forEach(b => { b.tabIndex = -1; }); return [[l], ...[...p.children].map(x => [x])]; }],
  [".rest", true, s => { const t = $$(".say", s); if (!$(".stage", s)) box(t[0], t); return t.map(x => [x]); }],
  [".trace:not(.rest)", true, s => {
    const p = $(".say", s); p.classList.add("stage");
    if (!$(".sent", p)) { const t = p.textContent.replace(/[ \n\t]+/g, " ").trim().match(/[^.!?]+[.!?]+/g) || [p.textContent]; p.textContent = ""; t.forEach(x => { const e = document.createElement("span"); e.className = "sent"; e.textContent = x.trim(); p.append(e); }); }
    return $$(".sent", p).map(x => [x]);
  }],
  [".faq", true, s => { const q = $(".q", s); q.classList.add("stage"); return $$("details", q).map(d => { d.removeAttribute("name"); d.open = true; const m = $("summary", d); m.tabIndex = -1; m.onclick = e => e.preventDefault(); return [d]; }); }],
  [".who", false, s => { const t = $$(".tiles li", s); return [[$(".say", s)], [$(".gets", s), t[0]], ...t.slice(1).map(x => [x]), [$(".term", s), $(".btn", s)]]; }],
  [".sale", false, s => [[$(".first", s)], [], ...$$(".steps li", s).map(x => [x]), [$(".buyrow", s)]]]
];

const timing = () => root.classList.contains("fx-on") ? parseFloat(root.style.getPropertyValue("--sw")) || .3 : .3;
const quiet = s => s.classList.toggle("nol", root.classList.contains("fx-s") || root.classList.contains("fx-j"));

PLAN.forEach(([sel, swap, make]) => {
  const s = $(sel); if (!s) return;
  let list = [], at = 0;
  const prepare = () => {
    list = make(s);
    list.forEach((g, n) => { let k = 0; g.forEach(x => { x.classList.add("b"); x.classList.remove("rise"); if (swap || !x.matches("li, .btn, .buyrow")) k = parts(x, k); x.style.setProperty("--r", n % 2 ? "4deg" : "-4deg"); }); });
    $$(".rise", s).filter(r => $(".b", r)).forEach(r => r.classList.remove("rise"));
  };
  prepare(); s.blocks = true; s.classList.add("rv", swap ? "one" : "sum"); s.stepMs = swap ? 360 : 300;
  const paint = k => { at = k; if (s.id === "sale") s.classList.toggle("full", k < 1); list.forEach((g, n) => g.forEach(x => { const on = swap ? n === k : n <= k; x.classList.toggle("was", !on && x.classList.contains("on")); x.classList.toggle("on", on); })); };
  /* шаг внутри слайда: вперёд и назад одинаково */
  s.turnStep = d => {
    const k = at + d; if (k < 0 || k >= list.length) return false;
    s.style.setProperty("--bd", d); s.style.setProperty("--t1", swap ? ".1s" : "0s"); paint(k); if (s.id === "sale") { const cut = d > 0 ? k === 1 : k === 0; s.stepMs = cut ? (d > 0 ? 1150 : 700) : 300; if (cut) dispatchEvent(new CustomEvent(d > 0 ? "mm-cut" : "mm-join", { detail: s })); } return true;
  };
  addEventListener("scene", e => {
    if (e.detail.el !== s) return;
    const { dir, far } = e.detail, back = dir < 0 && !far, sw = dir ? timing() : .15;
    s.classList.add("rv0"); list.forEach(g => g.forEach(x => x.classList.remove("on", "was"))); s.getBoundingClientRect(); s.classList.remove("rv0");
    s.style.setProperty("--bd", back ? -1 : 1); s.style.setProperty("--t0", sw + "s"); s.style.setProperty("--t1", sw + .22 + "s"); quiet(s);
    paint(back ? list.length - 1 : 0);
  });
  addEventListener("mm-text", prepare);
  if (s.classList.contains("on")) paint(0);
});

/* у остальных слайдов: заголовок, у «Что есть у резидента» ещё и открытый пункт */
$$("main .scene").filter(s => !s.blocks && !s.matches(".hero, .join")).forEach(s => {
  const prepare = () => $$(".tales li", s).forEach(li => parts(li, 0));
  prepare(); s.classList.add("rv"); addEventListener("mm-text", prepare);
  let t = 0;
  addEventListener("scene", e => {
    clearTimeout(t); if (e.detail.el !== s) return; const sw = timing();
    s.style.setProperty("--bd", e.detail.dir < 0 && !e.detail.far ? -1 : 1); s.style.setProperty("--t0", sw + "s"); s.style.setProperty("--t1", sw + .2 + "s"); quiet(s);
    t = setTimeout(() => s.style.setProperty("--t1", ".05s"), sw * 1000 + 1500);
  });
});
})();
