(() => {
"use strict";
/* ПАРТНЁРЫ. Чтобы добавить: положи логотип в папку logos/ и допиши строку [имя, ссылка, логотип].
   Нет ссылки: null. Нет логотипа: вместо файла напиши 1–2 буквы. Лента общая для обеих страниц. */
const PARTNERS = [
  ["Generation Moldova", "https://www.instagram.com/generation_moldova/", "generation.webp"],
  ["Morshynska", "https://www.instagram.com/morshynska.ua/", "morshynska.webp"],
  ["Ritma", null, "ritma.webp"],
  ["Vladalina", "https://www.instagram.com/vladalina.md/", "vladalina.webp"],
  ["Close Party", null, "close-party.webp"],
  ["Masha Pilates Studio", null, "masha.webp"],
  ["FitSweet", null, "fitsweet.webp"],
  ["Munch Moldova", "https://www.instagram.com/munchmoldova", "munch.webp"],
  ["Soulmate Center", "https://www.instagram.com/soulmate.center/", "soulmate.webp"],
  ["Traktor Business Community", "https://www.instagram.com/traktor.business.community/", "traktor.webp"],
  ["Woman Up", "https://www.instagram.com/woman.up.community/", "woman-up.webp"],
  ["VaraVara", "https://www.instagram.com/varavara.md", "varavara.webp"],
  ["Noi.md", "https://noi.md/ru/", "noi-md.webp"],
  ["Total Gravura", "https://www.instagram.com/totalgravura/", "total-gravura.webp"],
  ["Mi-e dor", "https://www.instagram.com/mi.e.dor/", "mie-dor.webp"],
  ["Q-Group", "https://www.instagram.com/qgroup.tech_md/", "q-group.webp"],
  ["Lovers Club Music", "https://www.instagram.com/lovers_club_music/", "lovers-club.webp"],
  ["XSpace Events", "https://www.instagram.com/xspace_events/", "xspace.webp"]
];
const SPEED = 65; /* скорость ленты, пикселей в секунду */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const watch = (el, fn) => { if (el && "IntersectionObserver" in window) new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting)).observe(el); };

/* лента: список повторён дважды и сдвигается ровно на половину, поэтому шва не видно */
const ribbon = $(".ribbon");
if (ribbon) {
  const item = ([name, url, logo], copy) => {
    const pic = logo.includes(".") ? `<img src="logos/${logo}" alt="" width="64" height="64" decoding="async">` : `<i>${logo}</i>`;
    const tag = url ? `a href="${url}" target="_blank" rel="noopener"${copy ? ' tabindex="-1"' : ""}` : "span";
    return `<li${copy ? ' aria-hidden="true"' : ""}><${tag}>${pic}${name}</${tag.split(" ")[0]}></li>`;
  };
  const ul = $("ul", ribbon);
  ul.innerHTML = PARTNERS.map(p => item(p, false)).join("") + (calm ? "" : PARTNERS.map(p => item(p, true)).join(""));
  const pace = () => ul.style.setProperty("--dur", Math.round(ul.scrollWidth / 2 / SPEED) + "s");
  pace(); if (document.fonts) document.fonts.ready.then(pace);
  watch(ribbon, on => ribbon.classList.toggle("off", !on));
}

/* видео на первом экране: лёгкий файл для телефона, пауза вне экрана */
const hero = $(".hero-v video");
if (hero) {
  const saver = navigator.connection && navigator.connection.saveData;
  if (!calm && !saver) {
    hero.muted = true;
    hero.src = `video/${hero.dataset.v}-${innerWidth < 760 ? 540 : 720}.mp4`;
    const go = () => { const p = hero.play(); if (p) p.catch(() => {}); };
    go(); watch(hero, on => on ? go() : hero.pause());
    addEventListener("touchstart", () => { if (hero.paused && scrollY < innerHeight) go(); }, { once: true, passive: true });
  }
}

/* ролики с мероприятий грузятся только по нажатию */
$$("[data-video]").forEach(b => b.addEventListener("click", () => {
  const v = document.createElement("video");
  Object.assign(v, { src: b.dataset.video, controls: true, playsInline: true, autoplay: true });
  $$("video[controls]").forEach(x => x.pause());
  b.parentNode.append(v); b.remove(); v.focus();
}));

/* RU / RO */
const nodes = $$("[data-ro]"), links = $$("[data-href-ro]"), titles = { ru: document.title, ro: document.documentElement.dataset.titleRo };
nodes.forEach(n => { n.dataset.ru = n.innerHTML; });
links.forEach(n => { n.dataset.hrefRu = n.getAttribute("href"); });
/* сроки: фраза с data-until="2027-01-11" в этот день сама исчезает */
const expire = () => $$("[data-until]").forEach(n => { n.hidden = new Date() >= new Date(n.dataset.until + "T00:00:00"); });
expire();
/* сколько дней осталось до конца скидки */
const left = $("[data-left]"), saleEnd = new Date("2027-01-11T00:00:00");
const countdown = l => {
  if (!left) return;
  const n = Math.floor((saleEnd - new Date()) / 864e5), ru = { one: ["Остался", "день"], few: ["Осталось", "дня"] }[new Intl.PluralRules("ru").select(n)] || ["Осталось", "дней"];
  left.textContent = n < 1 ? (l === "ro" ? "Ultima zi" : "Последний день") : l === "ro" ? `Au rămas ${n} zile` : `${ru[0]} ${n} ${ru[1]}`;
};
countdown("ru");
const setLang = l => {
  document.documentElement.lang = l; document.title = titles[l];
  nodes.forEach(n => { n.innerHTML = n.dataset[l]; });
  expire(); countdown(l);
  links.forEach(n => { n.href = l === "ro" ? n.dataset.hrefRo : n.dataset.hrefRu; });
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
};
$$(".lang button").forEach(b => b.addEventListener("click", () => { setLang(b.dataset.l); try { localStorage.setItem("mm-lang", b.dataset.l); } catch (e) {} }));
let saved; try { saved = localStorage.getItem("mm-lang"); } catch (e) {}
if (saved === "ro") setLang("ro");

/* заявка. Пока FORM = null, открывается Telegram с готовым сообщением.
   Чтобы заявки падали в таблицу: FORM = { url: ".../formResponse", name: "entry.1", contact: "entry.2", why: "entry.3" } */
const FORM = null, OWNER = "https://t.me/kiriuhahaha";
const form = $(".apply");
if (form) form.addEventListener("submit", async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form)), ro = document.documentElement.lang === "ro", done = $(".done"), btn = $("button", form);
  const text = `${ro ? "Salut. Vreau să devin rezident Murmuration" : "Привет. Хочу стать резидентом Murmuration"}\n${ro ? "Nume" : "Имя"}: ${d.name}\n${ro ? "Contact" : "Контакт"}: ${d.contact}${d.why ? `\n${ro ? "Ce mă oprește" : "Что мешает"}: ${$("input:checked+span", form).textContent}` : ""}`;
  const viaTelegram = () => {
    const url = OWNER + "?text=" + encodeURIComponent(text);
    done.innerHTML = ro ? "Mesajul e gata în Telegram. Mai rămâne să apeși «Trimite». " : "Сообщение готово в Telegram. Осталось нажать «Отправить». ";
    const a = Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener", textContent: ro ? "Deschide Telegram" : "Открыть Telegram" });
    done.append(a); window.open(url, "_blank", "noopener");
  };
  if (FORM) {
    btn.disabled = true;
    try {
      await fetch(FORM.url, { method: "POST", mode: "no-cors", body: new URLSearchParams({ [FORM.name]: d.name, [FORM.contact]: d.contact, [FORM.why]: d.why || "" }) });
      done.textContent = ro ? "Am primit. Îți scriem în curând." : "Заявка у нас. Скоро напишем.";
    } catch (err) { viaTelegram(); }
    btn.disabled = false;
  } else viaTelegram();
  form.hidden = true; done.hidden = false;
});

/* кнопка снизу на телефоне: видна между первым экраном и финалом */
const stick = $(".stick");
if (stick) {
  let top = true, end = false;
  const upd = () => stick.classList.toggle("show", !top && !end);
  watch($(".hero"), on => { top = on; upd(); }); watch($("#join"), on => { end = on; upd(); });
}

/* птицы в блоке про флаг двигаются, только пока их видно */
$$(".flock").forEach(f => watch(f, on => f.classList.toggle("fly", on)));

/* старые ссылки на документы */
if (/^#(privacy|terms)$/.test(location.hash) && !$(".legal")) location.replace("legal.html" + location.hash);
})();
