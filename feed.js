/* «Как это было»: лайк, комментарии, «отправить» и «сохранить», как в Instagram.
   Всё хранится только в браузере посетителя. Комментарии ниже пишет сам Murmuration, поэтому они и подписаны murmuration.md.
   Настоящий отзыв участника (с его разрешения) добавляется так: ["Имя", "текст по-русски", "text în română"]. */
(() => {
"use strict";
const TEAM = "murmuration.md", SITE = "https://murmuration.md/", OWNER = "https://t.me/kiriuhahaha";
const TALK = [
  [[TEAM, "Спасибо каждому, кто бежал с нами.", "Mulțumim fiecăruia care a alergat cu noi."], [TEAM, "Кого позовёшь на следующую пробежку?", "Pe cine chemi la următoarea alergare?"]],
  [[TEAM, "Спасибо, что были с нами в этот день.", "Mulțumim că ați fost cu noi în acea zi."], [TEAM, "Пилатес и новые знакомства в одно утро. Пришёл бы?", "Pilates și cunoștințe noi într-o dimineață. Ai veni?"]],
  [[TEAM, "Спасибо всем, кто вышел на площадку.", "Mulțumim tuturor celor care au intrat pe teren."], [TEAM, "С кем в команде хочешь сыграть?", "Cu cine vrei să joci în echipă?"]],
  [[TEAM, "Спасибо, что тренировались вместе с нами.", "Mulțumim că v-ați antrenat cu noi."], [TEAM, "Сколько подтянешься в хорошей компании?", "Câte tracțiuni faci într-o companie bună?"]]
];
const PALS = [
  ["С кем хочешь пойти", "Cu cine vrei să mergi", "Пойдём вместе? Спорт проще, когда ты не один.", "Mergem împreună? Sportul e mai ușor când nu ești singur."],
  ["Начинает с понедельника", "Începe de luni", "Понедельник уже скоро. Начнём вместе?", "Lunea e aproape. Începem împreună?"],
  ["Давно не виделись", "Nu v-ați văzut demult", "Давно не виделись. Давай встретимся на тренировке?", "Nu ne-am văzut demult. Ne vedem la antrenament?"],
  ["Бросает через неделю", "Renunță după o săptămână", "Вдвоём не бросим. Проверим?", "În doi nu renunțăm. Verificăm?"]
];
const ro = () => document.documentElement.lang === "ro", T = (a, b) => ro() ? b : a;
const all = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let mem = { like: {}, save: {}, talk: {} };
try { mem = Object.assign(mem, JSON.parse(localStorage.getItem("mm-feed") || "{}")); } catch (e) {}
const keep = () => { try { localStorage.setItem("mm-feed", JSON.stringify(mem)); } catch (e) {} };

/* кнопки на карточках показывают то, что человек уже нажимал */
const paint = () => {
  for (const k of ["like", "save"]) all(`[data-do=${k}]`).forEach(b => b.setAttribute("aria-pressed", !!mem[k][b.dataset.n]));
  all("[data-do=talk] em").forEach(e => { const n = e.parentNode.dataset.n; e.textContent = (TALK[n] || []).length + (mem.talk[n] || []).length; });
};
let tip = 0;
const toast = text => {
  let t = document.querySelector(".toast"); if (!t) { t = el("div", "toast"); t.setAttribute("role", "status"); document.body.append(t); t.offsetWidth; }
  t.textContent = text; t.classList.add("in"); clearTimeout(tip); tip = setTimeout(() => t.classList.remove("in"), 2200);
};

/* ---------- шторка снизу ---------- */
let sheet = null, back = null;
const close = () => {
  if (!sheet) return; const s = sheet; sheet = null; s.classList.remove("in"); setTimeout(() => s.remove(), 300);
  all("main,.top,.vbox").forEach(x => { x.inert = false; }); if (back && back.isConnected) back.focus({ preventScroll: true });
};
const fitKeys = () => { const v = window.visualViewport; if (sheet && v) sheet.style.setProperty("--kb", Math.max(0, innerHeight - v.height - v.offsetTop) + "px"); };
if (window.visualViewport) { visualViewport.addEventListener("resize", fitKeys); visualViewport.addEventListener("scroll", fitKeys); }
const open = (title, from) => {
  close(); back = from;
  sheet = el("div", "sheet"); const b = el("div", "sh"), h = el("p", "sh-h", title), x = el("button", "sh-x");
  b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", title);
  x.type = "button"; x.setAttribute("aria-label", T("Закрыть", "Închide")); x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>'; x.onclick = close;
  h.append(x); b.append(h); sheet.append(b); const s = sheet;
  s.addEventListener("click", e => { e.stopPropagation(); if (e.target === s) close(); });
  ["wheel", "touchstart", "touchmove", "touchend"].forEach(t => s.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.append(s); s.offsetWidth; s.classList.add("in"); all("main,.top,.vbox").forEach(o => { o.inert = true; });
  x.focus({ preventScroll: true }); return b;
};
addEventListener("keydown", e => { if (!sheet) return; if (e.key === "Escape") { e.preventDefault(); close(); } e.stopImmediatePropagation(); }, true);

/* ---------- комментарии ---------- */
const talk = (n, from) => {
  const b = open(T("Комментарии", "Comentarii"), from), ul = el("ul", "sh-l"), f = el("form", "sh-f"), i = el("input"), go = el("button", "", T("Добавить", "Adaugă")), note = el("p", "sh-n");
  const row = (who, text, mine, k) => {
    const li = el("li", mine ? "me" : ""), p = el("p"), pic = el("i");
    if (who === TEAM) { const m = el("img"); m.src = "img/ava.webp"; m.alt = ""; pic.append(m); } else pic.textContent = who[0].toUpperCase();
    p.append(el("b", "", who), " " + text); li.append(pic, p);
    if (mine) { const d = el("button", "", T("Удалить", "Șterge")); d.type = "button"; d.onclick = () => { mem.talk[n].splice(k, 1); keep(); paint(); list(); }; p.append(el("br"), d); }
    ul.append(li);
  };
  const list = () => {
    const my = mem.talk[n] || []; ul.textContent = "";
    (TALK[n] || []).forEach(c => row(c[0], ro() ? c[2] : c[1]));
    my.forEach((t, k) => row(T("Ты", "Tu"), t, true, k));
    /* честно: сайт не рассылает комментарии, их видит только автор, пока не отправит нам */
    note.textContent = my.length ? T("Твой комментарий видишь только ты. ", "Comentariul tău îl vezi doar tu. ") : T("Напиши, как тебе. ", "Scrie cum ți se pare. ");
    if (my.length) { const a = el("a", "", T("Отправить его нам в Telegram", "Trimite-ni-l pe Telegram")); a.target = "_blank"; a.rel = "noopener"; a.href = OWNER + "?text=" + encodeURIComponent(T("Комментарий с сайта: ", "Comentariu de pe site: ") + my[my.length - 1]); note.append(a); }
    ul.scrollTop = ul.scrollHeight;
  };
  Object.assign(i, { type: "text", maxLength: 200, required: true, autocomplete: "off", placeholder: T("Твой комментарий", "Comentariul tău") }); i.setAttribute("aria-label", i.placeholder);
  f.append(i, go); f.onsubmit = e => {
    e.preventDefault(); const t = i.value.trim(); if (!t) return;
    (mem.talk[n] = mem.talk[n] || []).push(t); keep(); i.value = ""; paint(); list();
  };
  b.append(ul, note, f); list();
};

/* ---------- отправить другу ---------- */
const send = from => {
  const b = open(T("Кому отправить?", "Cui trimiți?"), from), box = el("div", "sh-p"), say = el("p", "sh-q"), acts = el("div", "sh-a");
  let text = "";
  const links = [];
  const pick = k => { [...box.children].forEach((x, m) => x.setAttribute("aria-pressed", m === k)); text = ro() ? PALS[k][3] : PALS[k][2]; say.textContent = text; links.forEach(f => f()); };
  PALS.forEach((p, k) => { const c = el("button", "", ro() ? p[1] : p[0]); c.type = "button"; c.onclick = () => pick(k); box.append(c); });
  const link = (name, href) => { const a = el("a", "", name); a.target = "_blank"; a.rel = "noopener"; links.push(() => { a.href = href(); }); acts.append(a); };
  if (navigator.share && matchMedia("(pointer:coarse)").matches) {
    const s = el("button", "main", T("Отправить другу", "Trimite unui prieten")); s.type = "button";
    s.onclick = () => navigator.share({ title: "Murmuration Moldova", text, url: SITE }).then(close, () => {}); acts.append(s);
  }
  link("Telegram", () => "https://t.me/share/url?url=" + encodeURIComponent(SITE) + "&text=" + encodeURIComponent(text));
  link("WhatsApp", () => "https://wa.me/?text=" + encodeURIComponent(text + " " + SITE));
  const c = el("button", "", T("Скопировать", "Copiază")); c.type = "button";
  c.onclick = () => { const bad = () => toast(SITE); try { navigator.clipboard.writeText(text + " " + SITE).then(() => toast(T("Скопировано. Осталось вставить другу", "Copiat. Mai rămâne să-l trimiți")), bad); } catch (e) { bad(); } };
  acts.append(c); b.append(box, say, acts); pick(0);
};

/* пасхалка: нажал на сердечко, и ты 777-й; второе нажатие снимает лайк */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-do]"); if (!b) return;
  e.stopPropagation(); e.preventDefault(); const k = b.dataset.do, n = b.dataset.n;
  if (k === "talk") return talk(n, b);
  if (k === "send") return send(b);
  mem[k][n] = !mem[k][n]; keep(); paint();
  if (k === "save") toast(mem.save[n] ? T("Сохранено", "Salvat") : T("Убрано из сохранённого", "Eliminat din salvate"));
}, true);
addEventListener("DOMContentLoaded", paint); addEventListener("mm-feed", paint);
})();
