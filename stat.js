/* Аналитика визитов (PostHog, серверы в ЕС). Ничего не загружается, пока человек не нажал «Принять».
   KEY: публичный ключ проекта, начинается с phc_. Работает только на murmuration.md: копии и проверки визитами не считаются. */
(() => {
const KEY = location.hostname === "murmuration.md" ? "phc_Cjjp3zr77nsJRaAeZnHZHmwP6TvYmeWzxNbjEphtL3Zi" : "", HOST = "https://eu.i.posthog.com", FILES = "https://eu-assets.i.posthog.com/static/1/array.js", MEM = "mm-stat";
const root = document.documentElement, biz = document.body.classList.contains("p2"), $ = s => document.querySelector(s);
const read = () => { try { return localStorage.getItem(MEM); } catch (e) { return null; } }, write = v => { try { v ? localStorage.setItem(MEM, v) : localStorage.removeItem(MEM); } catch (e) {} };
const idle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 600);
/* личная ссылка ?kto=maria: метку запоминаем и сразу убираем из адреса, чтобы она не ушла дальше, если ссылку перешлют */
const q = new URLSearchParams(location.search), who = (q.get("kto") || "").slice(0, 40);
/* откуда пришёл: короткий адрес канала (murmuration.md/generation, собирает pages.py) или метка ?from=generation на любом адресе,
   потом utm_source, потом сайт или приложение, из которого открыли. До согласия живёт только в памяти страницы */
const FROM = { instagram: "Instagram: профиль", stories: "Instagram: сторис", direct: "Instagram: директ", telegram: "Telegram Murmuration", generation: "Telegram Generation", tiktok: "TikTok: профиль", facebook: "Facebook: профиль", youtube: "YouTube", whatsapp: "WhatsApp", email: "Почта", poster: "Плакат с QR" };
const named = v => { v = (v || "").trim().slice(0, 40); return Object.prototype.hasOwnProperty.call(FROM, v.toLowerCase()) ? FROM[v.toLowerCase()] : v.replace(/[^\p{L}\p{N} .,_:-]/gu, ""); };
const guess = () => {
  let h = ""; try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^(www|m|l|lm|out)\./, "") : ""; } catch (e) {}
  if (h && h === location.hostname.replace(/^www\./, "")) return "";
  const a = navigator.userAgent, is = (r, u) => r.test(h) || (u && u.test(a));
  if (is(/(^|\.)instagram\.com$|instagram\.android/, /Instagram/)) return "Instagram, без метки";
  if (is(/(^|\.)tiktok\.com$|musically|trill/, /musical_ly|BytedanceWebview|TikTok/i) || q.has("ttclid")) return "TikTok, без метки";
  if (is(/(^|\.)(facebook\.com|fb\.com|messenger\.com)$|facebook\.(katana|orca)/, /FBAN|FBAV/)) return "Facebook, без метки";
  if (is(/(^|\.)(t\.me|telegram\.(org|me))$|telegram\.messenger/, /Telegram/)) return "Telegram, без метки";
  if (is(/(^|\.)(youtube\.com|youtu\.be)$/)) return "YouTube";
  if (is(/(^|\.)(whatsapp\.com|wa\.me)$|com\.whatsapp/)) return "WhatsApp";
  if (is(/(^|\.)(google|bing|yandex|duckduckgo)\.[a-z.]+$|googlequicksearchbox/)) return "Поиск: " + (h.match(/google|bing|yandex|duckduckgo/) || [""])[0];
  return h ? "Сайт: " + h : "";
};
const from = named(root.dataset.channel || q.get("from")) || named(q.get("utm_source")) || guess();
/* пока согласия нет, метка идёт дальше только в самой ссылке между нашими страницами */
if (from) document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (!a || on || !/^(index|partners|legal)\.html/.test(a.getAttribute("href"))) return; const u = new URL(a.href); u.searchParams.set("from", from); a.href = u; }, true);
if (who || q.has("from")) { q.delete("kto"); q.delete("from"); try { history.replaceState(null, "", location.pathname + (q + "" ? "?" + q : "") + location.hash); } catch (e) {} }

let ph = null, on = false; const wait = [];
const send = (n, p) => { if (ph) ph.capture(n, p); else if (on && wait.length < 60) wait.push([n, p, new Date()]); };
const start = () => {
  if (on) return; on = true; window.mmFrom = from;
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
          const src = from || "Прямой заход"; if (from) p.register({ "источник": from }); else p.register_once({ "источник": src });
          p.setPersonProperties(from ? { "последний источник": from } : {}, { "первый источник": src });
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

/* полоса согласия: выезжает вместе с лентой партнёров на первом экране и стоит на её месте, поэтому не закрывает текст и кнопки */
const T = {
  ru: ["С cookie сайт станет лучше: статистика и запись просмотра.", "Принять", "Отклонить", "Подробнее"],
  ro: ["Cookie-urile ajută site-ul: statistici și înregistrarea vizitei.", "Accept", "Refuz", "Detalii"],
  en: ["Cookies help us make the site better: statistics and visit recording.", "Accept", "Decline", "Details"]
};
let box = null;
const words = () => { if (!box) return; const t = T[root.lang] || T.ru; box.setAttribute("aria-label", "Cookie"); const p = box.querySelector("p"); p.textContent = t[0] + " "; p.append(Object.assign(document.createElement("a"), { href: "legal.html#privacy", textContent: t[3] })); const b = box.querySelectorAll("button"); b[0].textContent = t[1]; b[1].textContent = t[2]; };
const ask = delay => {
  if (box) return;
  box = document.createElement("div"); box.className = "ck"; box.setAttribute("role", "region");
  box.insertAdjacentHTML("beforeend", '<p></p><div><button class="btn" type="button"></button><button class="no" type="button"></button></div>'); words();
  const b = box.querySelectorAll("button"), off = v => { write(v); box.classList.remove("in"); box.style.transitionDelay = ""; root.classList.remove("cked"); const x = box; box = null; setTimeout(() => x.remove(), 750); if (v === "yes") { start(); if (last) send("слайд", { "слайд": last, "увидел слайдов": far.size }); } };
  b[0].onclick = () => off("yes"); b[1].onclick = () => off("no");
  document.body.append(box); root.classList.add("cked"); box.offsetWidth; if (delay) box.style.transitionDelay = delay + "ms"; box.classList.add("in");
};
addEventListener("mm-text", words);

/* в политике: передумать можно в любой момент. Стираем cookie и память PostHog */
document.querySelectorAll("[data-stat-reset]").forEach(b => {
  if (!KEY) b.hidden = true;
  b.addEventListener("click", () => {
    write(null); try { Object.keys(localStorage).filter(k => /^(ph_|__ph)/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); } catch (e) {}
    document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(n => /^ph_/.test(n)).forEach(n => ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(d => { document.cookie = n + "=; max-age=0; path=/" + d; }));
    ask(0);
  });
});
if (!KEY || $(".legal")) return;
const v = read(); if (v === "no") return;
/* на телефоне полоса выше ленты: место под неё готово с самого начала, а обратно лента сжимается, когда первый экран уже не виден, поэтому ничего не прыгает */
if (!v) { root.classList.add("cktall"); addEventListener("scene", e => { if (!box && !e.detail.el.classList.contains("hero")) root.classList.remove("cktall"); }); }
if (v === "yes") { /* запись начинаем после вступления: первый экран ничем не занят */
  if (root.classList.contains("intro")) { let done = 0; const once = d => () => { if (!done) { done = 1; setTimeout(start, d); } }; addEventListener("mm-open", once(1800), { once: true }); setTimeout(once(0), 9000); } else setTimeout(start, 2200);
} else if (root.classList.contains("intro")) { addEventListener("mm-first", e => ask(e.detail), { once: true }); addEventListener("mm-open", () => ask(0), { once: true }); setTimeout(ask, 6000, 0); } else ask(350);
})();
