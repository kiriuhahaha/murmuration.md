/* Текст не стоит на экране весь сразу: он появляется вместе с прокруткой.
   Сначала буквами проявляется заголовок и первая фраза, дальше колёсико или палец ведут текст слово за словом, плитки и кнопки раскрываются по очереди.
   Если человек не листает, через несколько секунд текст спокойно дописывается сам. Если файл не загрузился, сайт работает как раньше. */
(() => {
"use strict";
const root = document.documentElement;
if (!root.classList.contains("deck")) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const scenes = $$("main .scene").filter(s => !s.matches(".hero, .join, .contact"));
const BLOCK = ".tiles li,.steps li,.nums li,.ticks li,.forms li,.choice li,.pick li,.btn,.now,details,.bars,.left", SOFT = ".ticks li,.pick li,.now,details,.bars,.left";
const SKIP = ".pick p,details p,.tales,.nav,.fan,svg,button,img,picture,canvas,.left";
const phone = matchMedia("(max-width:759px)").matches;
const say = (name, d) => dispatchEvent(new CustomEvent("mm-beat", { detail: { name, n: d } }));

/* слова. Кусок, прижатый к соседнему тегу без пробела (знак препинания), остаётся обычной строкой, чтобы не уехать на новую */
const words = (el, cls, out) => {
  const all = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) all.push(w.currentNode);
  all.forEach(t => {
    if (!t.data.trim() || t.parentNode.closest(".q,.k1," + (cls === "q" ? SKIP : "svg,.ppl"))) return;
    /* подпись кнопки не делится: внутри кнопки пробелы между кусками пропадают */
    const f = document.createDocumentFragment(), parts = t.parentNode.closest(".btn") ? [t.data.trim()] : t.data.split(/([ \n\t]+)/).filter(x => x !== "");
    parts.forEach((x, i) => {
      if (!x.trim()) return f.append(" ");
      const s = document.createElement("span"); s.className = cls; s.textContent = x;
      const glued = (i === 0 && t.previousSibling && t.previousSibling.nodeName !== "BR") || (i === parts.length - 1 && t.nextSibling && t.nextSibling.nodeName !== "BR") || (i === 0 && !t.previousSibling && t.parentNode !== el && /\S$/.test((t.parentNode.previousSibling || {}).textContent || "")) || (i === parts.length - 1 && !t.nextSibling && t.parentNode !== el && /^\S/.test((t.parentNode.nextSibling || {}).textContent || ""));
      if (glued) s.classList.add("fl"); f.append(s); if (out) out.push(s);
    });
    t.replaceWith(f);
  });
};
const prepare = s => {
  const h = $("h2", s); s.classList.add("rv");
  if (h && !$("[data-fit]", h) && !$(".lc", h)) { let l = 0; $$(".w>span", h).forEach(x => { const t = x.textContent; x.textContent = ""; [...t].forEach(c => { if (c === " " || c === "\u00a0") return x.append(c); const e = document.createElement("span"); e.className = "lc"; e.textContent = c; e.style.setProperty("--l", l++); x.append(e); }); }); }
  if (h && h.matches(".rise")) h.classList.add("rc");
  $$(".pick p,.tales li,details p", s).forEach(p => { const o = []; words(p, "k1", o); $$(".ppl>*", p).forEach(x => { x.classList.add("k0"); o.push(x); }); if (o.length) o.forEach((x, i) => x.style.setProperty("--k", i)); });
  const list = []; let first = 0;
  $$(".rise", s).filter(r => !r.matches("img,picture,svg,h2,.nav,.foot,.tales")).forEach(r => {
    r.classList.add("rc"); words(r, "q");
    const own = [...(r.matches(BLOCK) ? [r] : []), ...$$(BLOCK + ",.q", r)].filter(x => x.matches(".q") || x === r || !x.parentNode.closest("button"));
    own.forEach((x, i) => { if (!x.matches(".q")) { x.classList.add("u"); if (x.matches(SOFT)) x.classList.add("soft"); x.style.setProperty("--r", (list.length + i) % 2 ? "5deg" : "-5deg"); } });
    if (!first) { const li = own.filter(x => x.matches("li,details")); first = li.length > 1 ? own.indexOf(li[1]) : own.length; }
    /* длинная первая фраза сама показывает только первое предложение */
    if (!list.length && first > 12) { const e = own.findIndex((x, i) => i < first - 1 && i > 2 && /[.!?]$/.test(x.textContent)); if (e > 0) first = e + 1; }
    list.push(...own);
  });
  /* там, где прокрутка уже листает пункты, остальное появляется само */
  return { list, first: s.turnStep ? list.length : first };
};

scenes.forEach(s => {
  let { list, first } = prepare(s), goal = 0, cur = 0, raf = 0, last = 0, t1 = 0, t2 = 0, lit = 0;
  const on = () => s.classList.contains("on");
  const light = n => { n = Math.min(list.length, Math.floor(n + 1e-6)); for (; lit < n; lit++) { const x = list[lit]; x.classList.add("i"); if (x.matches(".u")) say("block", lit); else if (!(lit % 4)) say("word", lit); } };
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    cur = Math.min(goal, cur + Math.max(26, (goal - cur) * 5) * dt); light(cur);
    raf = cur < goal && on() ? requestAnimationFrame(tick) : 0;
  };
  const aim = n => { goal = Math.max(goal, Math.min(list.length, n)); if (!raf && cur < goal) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  /* долго не листает: остаток дописывается сам, спокойно */
  const idle = ms => { clearTimeout(t2); t2 = setTimeout(function f() { if (!on() || goal >= list.length) return; aim(goal + 1); t2 = setTimeout(f, 85); }, ms); };
  const reset = () => { clearTimeout(t1); clearTimeout(t2); cancelAnimationFrame(raf); raf = 0; goal = cur = lit = 0; s.classList.add("rv0"); list.forEach(x => x.classList.remove("i")); };
  const all = () => { cancelAnimationFrame(raf); raf = 0; clearTimeout(t1); clearTimeout(t2); goal = cur = lit = list.length; s.classList.add("rv0"); list.forEach(x => x.classList.add("i")); };
  const room = () => phone ? innerHeight * .32 : 270;   /* сколько прокрутки нужно на весь текст слайда */
  const push = px => { if (px <= 0) return; clearTimeout(t1); aim(Math.max(goal, Math.min(first, list.length)) + px / room() * Math.max(1, list.length - first)); idle(3200); };
  s.flow = { full: () => goal >= list.length - .01, push, step: () => push(room() * .5) };
  const enter = (dir, far) => {
    const fx = root.classList, sw = fx.contains("fx-on") ? parseFloat(root.style.getPropertyValue("--sw")) || .3 : dir ? .3 : .15;
    s.style.setProperty("--t0", sw + "s"); s.style.setProperty("--t1", sw + .15 + "s"); s.classList.toggle("nol", fx.contains("fx-s") || fx.contains("fx-j"));
    if (dir < 0 && !far) return all();   /* назад: слайд уже прочитан, он стоит целиком */
    reset(); s.getBoundingClientRect(); s.classList.remove("rv0");
    t1 = setTimeout(() => { s.style.removeProperty("--t1"); aim(first); idle(3600); }, sw * 1000 + (s.classList.contains("nol") ? 120 : 380));
  };
  addEventListener("scene", e => { if (e.detail.el === s) enter(e.detail.dir, e.detail.far); else { clearTimeout(t1); clearTimeout(t2); } });
  /* клавиатура дошла до скрытой кнопки: показываем всё */
  s.addEventListener("focusin", e => { if (e.target.closest(".u:not(.i)")) { clearTimeout(t1); aim(list.length); } });
  addEventListener("mm-text", () => { const was = on(); ({ list, first } = prepare(s)); if (was) all(); else reset(); });
  if (on()) enter(0, false); else reset();
});
})();
