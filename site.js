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
  ["Traktor Business Community", null, "T"],
  ["Woman Up", null, "W"],
  ["VaraVara", "https://www.instagram.com/varavara.md", "varavara.webp"],
  ["Noi.md", "https://noi.md/ru/", "noi-md.webp"],
  ["Total Gravura", "https://www.instagram.com/totalgravura/", "total-gravura.webp"],
  ["Mi-e dor", "https://www.instagram.com/mi.e.dor/", "mie-dor.webp"],
  ["Q-Group", "https://www.instagram.com/qgroup.tech_md/", "q-group.webp"],
  ["Lovers Club Music", "https://www.instagram.com/lovers_club_music/", "lovers-club.webp"],
  ["XSpace Events", "https://www.instagram.com/xspace_events/", "xspace.webp"]
];
const SPEED = 45; /* скорость ленты, пикселей в секунду */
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
/* сроки: фраза с data-until="2027-01-16" в этот день сама исчезает */
const expire = () => $$("[data-until]").forEach(n => { n.hidden = new Date() >= new Date(n.dataset.until + "T00:00:00"); });
expire();
const setLang = l => {
  document.documentElement.lang = l; document.title = titles[l];
  nodes.forEach(n => { n.innerHTML = n.dataset[l]; });
  expire();
  links.forEach(n => { n.href = l === "ro" ? n.dataset.hrefRo : n.dataset.hrefRu; });
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
};
$$(".lang button").forEach(b => b.addEventListener("click", () => { setLang(b.dataset.l); try { localStorage.setItem("mm-lang", b.dataset.l); } catch (e) {} }));
let saved; try { saved = localStorage.getItem("mm-lang"); } catch (e) {}
if (saved === "ro") setLang("ro");

/* кнопка снизу на телефоне: видна между первым экраном и финалом */
const stick = $(".stick");
if (stick) {
  let top = true, end = false;
  const upd = () => stick.classList.toggle("show", !top && !end);
  watch($(".hero"), on => { top = on; upd(); }); watch($("#join"), on => { end = on; upd(); });
}

/* старые ссылки на документы */
if (/^#(privacy|terms)$/.test(location.hash) && !$(".legal")) location.replace("legal.html" + location.hash);
})();
