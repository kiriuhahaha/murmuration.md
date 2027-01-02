/* Аналитика визитов (PostHog, серверы в ЕС). Ничего не загружается, пока человек не нажал «Можно».
   KEY: публичный ключ проекта, начинается с phc_. Работает только на murmuration.md: копии и проверки визитами не считаются. */
(() => {
const KEY = location.hostname === "murmuration.md" ? "phc_Cjjp3zr77nsJRaAeZnHZHmwP6TvYmeWzxNbjEphtL3Zi" : "", HOST = "https://eu.i.posthog.com", FILES = "https://eu-assets.i.posthog.com/static/1/array.js", MEM = "mm-stat";
const root = document.documentElement, biz = document.body.classList.contains("p2"), $ = s => document.querySelector(s);
const read = () => { try { return localStorage.getItem(MEM); } catch (e) { return null; } }, write = v => { try { v ? localStorage.setItem(MEM, v) : localStorage.removeItem(MEM); } catch (e) {} };
const idle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 600);
/* личная ссылка ?kto=maria: метку запоминаем и сразу убираем из адреса, чтобы она не ушла дальше, если ссылку перешлют */
const q = new URLSearchParams(location.search), who = (q.get("kto") || "").slice(0, 40);
if (who) { q.delete("kto"); try { history.replaceState(null, "", location.pathname + (q + "" ? "?" + q : "") + location.hash); } catch (e) {} }

let ph = null, on = false; const wait = [];
const send = (n, p) => { if (ph) ph.capture(n, p); else if (on && wait.length < 60) wait.push([n, p, new Date()]); };
const start = () => {
  if (on) return; on = true;
  idle(() => {
    const s = document.createElement("script"); s.async = true; s.src = FILES; s.crossOrigin = "anonymous";
    s.onload = () => idle(() => {
      if (!window.posthog || !window.posthog.init) return;
      window.posthog.init(KEY, {
        api_host: HOST, ui_host: "https://eu.posthog.com", person_profiles: "always", defaults: "2026-01-30",
        capture_pageview: true, capture_pageleave: true, capture_performance: false, capture_exceptions: false, capture_dead_clicks: false, capture_heatmaps: true, rageclick: true,
        disable_surveys: true, disable_product_tours: true, disable_conversations: true, mask_personal_data_properties: true,
        /* в записи нет того, что человек печатает. Птица у курсора и холсты не записываются: так запись не нагружает сайт */
        session_recording: { maskAllInputs: true, blockSelector: "canvas,.me,.sky", recordCrossOriginIframes: false, captureCanvas: { recordCanvas: false } },
        loaded: p => {
          ph = p; p.register({ "язык": root.lang, "страница": biz ? "партнёры" : "участники" });
          if (who) p.setPersonProperties({ name: who, "личная ссылка": who });
          wait.splice(0).forEach(([n, d, t]) => p.capture(n, d, { timestamp: t }));
        }
      });
    });
    document.head.append(s);
  });
};

/* что отмечаем: до какого слайда дошёл, какой формат выбрал, начал ли анкету, отправил ли */
const NAMES = { familiar: "Знакомо?", relax: "Выдохни", who: "Кто такой резидент", residency: "Что есть у резидента", events: "Как это было", sale: "Скидка 50%", flag: "Флаг", mission: "Миссия", faq: "Вопросы", join: "Цены и анкета", results: "Партнёры: цифры", impression: "Партнёры: впечатление", package: "Партнёры: что получают", formats: "Партнёры: форматы", trend: "Партнёры: спорт становится трендом", contact: "Партнёры: контакты" };
const far = new Set(); let last = "";
addEventListener("scene", e => { const el = e.detail.el, id = NAMES[el.id] || el.id || (el.classList.contains("hero") ? "Первый экран" : "Слайд " + el.classList[1]); if (id === last) return; last = id; far.add(id); send("слайд", { "слайд": id, "номер": [...document.querySelectorAll(".scene")].indexOf(el) + 1, "увидел слайдов": far.size }); });
document.addEventListener("change", e => { if (e.target.name === "plan") send("выбрал формат", { "месяцев": +e.target.value }); });
let began = false; document.addEventListener("focusin", e => { if (!began && e.target.closest && e.target.closest(".apply")) { began = true; send("начал анкету"); } });
addEventListener("mm-apply", e => { const d = e.detail; send(d.ok ? "отправил заявку" : "заявка не отправилась", { "формат": d.plan, "не хватает": d.why }); if (ph && d.ok) ph.setPersonProperties({ name: d.name, "формат": d.plan || "не выбран", "заявка": "да" }); });
addEventListener("mm-text", () => { if (ph) ph.register({ "язык": root.lang }); });

/* окно согласия */
const T = biz ? {
  ru: ["Можно записать ваш визит?", "Увидим, что на сайте вам интересно, и сделаем его понятнее. То, что вы печатаете, не записываем. Используем cookie.", "Можно", "Не нужно", "Подробнее"],
  ro: ["Putem înregistra vizita dvs.?", "Vedem ce vă interesează pe site și îl facem mai clar. Nu înregistrăm ce scrieți. Folosim cookie-uri.", "Da, puteți", "Nu, mersi", "Detalii"],
  en: ["May we record your visit?", "We'll see what interests you and make the site clearer. What you type is not recorded. We use cookies.", "Yes", "No, thanks", "Details"]
} : {
  ru: ["Можно записать твой визит?", "Увидим, что тебе интересно, и сделаем сайт лучше. То, что ты печатаешь, не записываем. Оставишь заявку, подпишем визит твоим именем. Используем cookie.", "Можно", "Не надо", "Подробнее"],
  ro: ["Putem înregistra vizita ta?", "Vedem ce te interesează și facem site-ul mai bun. Nu înregistrăm ce scrii. Dacă lași o cerere, vizita va avea numele tău. Folosim cookie-uri.", "Da, sigur", "Nu, mersi", "Detalii"],
  en: ["Can we record your visit?", "We'll see what you like and make the site better. We don't record what you type. If you apply, the visit gets your name. We use cookies.", "Yes, sure", "No, thanks", "Details"]
};
let box = null;
const words = () => { if (!box) return; const t = T[root.lang] || T.ru; box.setAttribute("aria-label", t[0]); box.querySelector("b").textContent = t[0]; const p = box.querySelector("p"); p.textContent = t[1] + " "; p.append(Object.assign(document.createElement("a"), { href: "legal.html#privacy", textContent: t[4] })); const b = box.querySelectorAll("button"); b[0].textContent = t[2]; b[1].textContent = t[3]; };
const ask = () => {
  if (box) return;
  box = document.createElement("div"); box.className = "ck"; box.setAttribute("role", "region");
  const logo = $(".brand svg"); if (logo) box.append(logo.cloneNode(true));
  box.insertAdjacentHTML("beforeend", '<b></b><p></p><div><button class="btn" type="button"></button><button class="btn" type="button"></button></div>'); words();
  const b = box.querySelectorAll("button"), off = v => { write(v); box.classList.remove("in"); const x = box; box = null; setTimeout(() => x.remove(), 400); if (v === "yes") { start(); if (last) send("слайд", { "слайд": last, "увидел слайдов": far.size }); } };
  b[0].onclick = () => off("yes"); b[1].onclick = () => off("no");
  document.body.append(box); box.offsetWidth; box.classList.add("in");
};
addEventListener("mm-text", words);

/* в политике: передумать можно в любой момент. Стираем cookie и память PostHog */
document.querySelectorAll("[data-stat-reset]").forEach(b => {
  if (!KEY) b.hidden = true;
  b.addEventListener("click", () => {
    write(null); try { Object.keys(localStorage).filter(k => /^(ph_|__ph)/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); } catch (e) {}
    document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(n => /^ph_/.test(n)).forEach(n => ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(d => { document.cookie = n + "=; max-age=0; path=/" + d; }));
    ask();
  });
});
if (!KEY || $(".legal")) return;
const go = () => { const v = read(); if (v === "yes") start(); else if (v !== "no") ask(); };
/* только после вступления и первых движений: первый экран ничем не занят */
if (root.classList.contains("intro")) { let done = 0; const once = d => () => { if (!done) { done = 1; setTimeout(go, d); } }; addEventListener("mm-open", once(1800), { once: true }); setTimeout(once(0), 9000); } else setTimeout(go, 2200);
})();
