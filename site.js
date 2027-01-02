(() => {
"use strict";
/* ПАРТНЁРЫ. Чтобы добавить: положи логотип в папку logos/ и допиши строку [имя, ссылка, логотип].
   Нет ссылки: null. Нет логотипа: вместо файла напиши 1–2 буквы. Лента общая для обеих страниц. */
/* лента едет вправо: первые двое видны сразу, следующие въезжают слева с конца списка */
const PARTNERS = [
  ["VaraVara", "https://www.instagram.com/varavara.md", "varavara.webp"],
  ["Morshynska", "https://www.instagram.com/morshynska.ua/", "morshynska.webp"],
  ["XSpace Events", "https://www.instagram.com/xspace_events/", "xspace.webp"],
  ["Lovers Club Music", "https://www.instagram.com/lovers_club_music/", "lovers-club.webp"],
  ["Q-Group", "https://www.instagram.com/qgroup.tech_md/", "q-group.webp"],
  ["Mi-e dor", "https://www.instagram.com/mi.e.dor/", "mie-dor.webp"],
  ["Total Gravura", "https://www.instagram.com/totalgravura/", "total-gravura.webp"],
  ["Noi.md", "https://noi.md/ru/", "noi-md.webp"],
  ["Soulmate Center", "https://www.instagram.com/soulmate.center/", "soulmate.webp"],
  ["Munch Moldova", "https://www.instagram.com/munchmoldova", "munch.webp"],
  ["FitSweet", null, "fitsweet.webp"],
  ["Masha Pilates Studio", null, "masha.webp"],
  ["Close Party", null, "close-party.webp"],
  ["Vladalina", "https://www.instagram.com/vladalina.md/", "vladalina.webp"],
  ["Ritma", null, "ritma.webp"],
  ["Woman Up", "https://www.instagram.com/woman.up.community/", "woman-up.webp"],
  ["Traktor Business Community", "https://www.instagram.com/traktor.business.community/", "traktor.webp"],
  ["Generation Moldova", "https://www.instagram.com/generation_moldova/", "generation.webp"]
];
const SPEED = 90; /* скорость ленты, пикселей в секунду */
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

/* ---------- видео ---------- */
/* полный экран: ролики и публикации листаются влево и вправо по одному. Ролик грузится, только когда до него дошли */
let view = null;
const shut = () => { if (!view) return; const q = view; view = null; q.end(); };
const openAll = (b) => {
  const first = b.closest(".shot"), N = (q, c) => { const x = document.createElement(q); x.className = c; return x; }, seen = new Set();
  const shots = $$(".fan li").filter(x => x.dataset.id && !seen.has(x.dataset.id) && seen.add(x.dataset.id)).map(x => $(".shot", x)), id = b.closest("li") && b.closest("li").dataset.id;
  let at = shots.findIndex(x => x.closest("li").dataset.id === id); if (at < 0) { shots.splice(0, shots.length, first); at = 0; }
  const n = shots.length, o = N("div", "vbox"); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  const arrow = (c, name, d) => { const a = N("button", "vn " + c); a.type = "button"; a.setAttribute("aria-label", name); a.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`; return a; };
  const prev = arrow("vp", "Назад / Înapoi / Back", "M12 4 6 10l6 6"), next = arrow("vf", "Дальше / Înainte / Next", "m8 4 6 6-6 6");
  const all = shots.map(shot => {
    const play = $("[data-video]", shot), box = shot.cloneNode(true), slide = N("div", "vs"), v = play ? document.createElement("video") : null;
    $$(".play", box).forEach(z => z.remove()); box.classList.remove("shot"); box.classList.add("reel"); $$("img", box).forEach(z => { z.loading = "eager"; });
    const x = N("button", "vx"), dots = $(".po-h svg", box); x.type = "button"; x.setAttribute("aria-label", "Закрыть / Închide / Close"); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
    if (dots) dots.replaceWith(x); else box.append(x);
    if (v) {
      /* нажатие ставит на паузу, полоска внизу показывает, сколько прошло */
      const pic = [...box.children].find(z => z.tagName === "IMG"); Object.assign(v, { poster: pic ? pic.src : "", playsInline: true, preload: "none", loop: true }); if (pic) pic.remove(); box.prepend(v);
      if ($(".ig", box)) v.addEventListener("timeupdate", () => { if (v.duration) box.style.setProperty("--p", v.currentTime / v.duration); }); else v.controls = true;
      v.addEventListener("pause", () => box.classList.add("paused")); v.addEventListener("play", () => box.classList.remove("paused"));
    }
    box.append(N("i", "dim")); slide.append(box); o.append(slide); return { slide, box, v, src: play && play.dataset.video, off: 0 };
  });
  if (n > 1) o.append(prev, next); document.body.append(o);
  /* соседи стоят по бокам, края видно: понятно, что можно листать дальше. По кругу, как в карусели */
  const gap = () => all[0].box.offsetWidth + (innerWidth < 760 ? 12 : 96);
  const lay = (drag, soft) => all.forEach((q, k) => {
    const off = n < 3 ? k - at : ((k - at + Math.floor(n / 2)) % n + n) % n - Math.floor(n / 2), far = Math.abs(off - q.off) > 1.5; q.off = off;
    q.slide.style.transition = soft && !far ? "" : "none"; q.slide.style.transform = `translate3d(${off * gap() + drag}px,0,0)`; q.slide.classList.toggle("cur", !off); q.slide.style.visibility = Math.abs(off) > 1 && !(soft && !far) ? "hidden" : "";
  });
  const run = () => all.forEach((q, k) => {
    if (!q.v) return; if (k !== at) { q.v.pause(); return; }
    if (!q.v.src) q.v.src = q.src; q.v.preload = "auto"; q.v.currentTime = 0;
    /* если браузер не даёт запустить со звуком, начинаем без него; первое нажатие включит звук */
    const go = q.v.play(); if (go) go.catch(e => { if (e.name !== "NotAllowedError" || view !== me) return; q.v.muted = q.hush = true; q.v.play().catch(() => {}); });
  });
  const step = d => { if (n < 2) return; if (n < 3 && !all[at + d]) { lay(0, true); return; } at = (at + d + n) % n; slow(); lay(0, true); run(); };
  const me = view = { step, end: () => {
    all.forEach(q => q.v && q.v.pause()); removeEventListener("resize", fit); o.classList.remove("in"); setTimeout(() => { all.forEach(q => { if (q.v) { q.v.removeAttribute("src"); q.v.load(); } }); o.remove(); }, 260);
    const st = first.closest(".scene"); if (st && st.showCard && n > 1) st.showCard(at); if (b.isConnected) b.focus({ preventScroll: true });
  } };
  const fit = () => lay(0, false); addEventListener("resize", fit);
  /* зажал левый или правый край: ролик идёт вдвое быстрее, отпустил: обычная скорость */
  let hold = 0, fast = false, grab = null, moved = false;
  const slow = () => { clearTimeout(hold); all.forEach(q => { if (q.v) q.v.playbackRate = 1; }); };
  o.addEventListener("pointerdown", k => {
    fast = moved = false; if (k.button || !k.isPrimary) return; if (!k.target.closest(".vx,.vn")) grab = { id: k.pointerId, x: k.clientX, y: k.clientY, log: [[k.timeStamp, k.clientX]], side: false };
    const { v, box } = all[at]; if (!v || v.paused || !box.contains(k.target) || k.target.closest("button")) return;
    const r = box.getBoundingClientRect(), p = (k.clientX - r.left) / r.width; if (p > .36 && p < .64) return;
    clearTimeout(hold); hold = setTimeout(() => { fast = true; v.playbackRate = 2; }, 260);
  });
  o.addEventListener("pointermove", k => {
    const h = grab; if (!h || h.id !== k.pointerId || fast || n < 2) return; const dx = k.clientX - h.x;
    if (!h.side) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(k.clientY - h.y)) return; h.side = moved = true; h.x = k.clientX; slow(); try { o.setPointerCapture(h.id); } catch (e) {} return; }
    h.log.push([k.timeStamp, k.clientX]); while (h.log.length > 2 && k.timeStamp - h.log[0][0] > 90) h.log.shift(); lay(k.clientX - h.x, false);
  });
  const drop = k => {
    slow(); const h = grab; if (!h || h.id !== k.pointerId) return; grab = null; if (!h.side) return;
    const q = h.log[0], z = h.log[h.log.length - 1], dt = z[0] - q[0], v = dt > 4 && k.timeStamp - z[0] < 80 ? (z[1] - q[1]) / dt : 0, dx = k.clientX - h.x;
    all[0].box.offsetWidth; if (k.type !== "pointercancel" && (Math.abs(v) > .35 ? v * dx > 0 : Math.abs(dx) > gap() * .28)) step(dx < 0 ? 1 : -1); else lay(0, true); /* всегда только один шаг */
  };
  ["pointerup", "pointercancel"].forEach(t => o.addEventListener(t, drop));
  /* колёсико и тачпад: один жест = одна карточка */
  let lock = 0, top = 0;
  o.addEventListener("wheel", k => {
    k.preventDefault(); k.stopPropagation(); const t = performance.now(), d = Math.abs(k.deltaX) > Math.abs(k.deltaY) ? k.deltaX : k.deltaY;
    if (t < lock) { lock = Math.min(top, Math.max(lock, t + 130)); return; } if (Math.abs(d) < 4) return; lock = t + 420; top = t + 900; step(Math.sign(d));
  }, { passive: false });
  ["touchstart", "touchmove", "touchend"].forEach(t => o.addEventListener(t, k => k.stopPropagation(), { passive: true }));
  ["contextmenu", "dragstart"].forEach(t => o.addEventListener(t, k => k.preventDefault()));
  o.addEventListener("click", k => { if (moved) { moved = false; k.stopPropagation(); k.preventDefault(); } }, true);
  o.addEventListener("click", k => {
    k.stopPropagation(); if (fast) { fast = false; return; } if (k.target.closest(".vn")) return step(k.target.closest(".vp") ? -1 : 1);
    if (k.target.closest(".cur .vx")) return shut();
    const q = all[at], side = all.find(z => z.off && z.box.contains(k.target)); if (side) return step(side.off); if (!q.box.contains(k.target)) return shut();
    if (!q.v || q.v.controls) return; if (q.hush) { q.hush = q.v.muted = false; if (q.v.paused) q.v.play(); return; } if (q.v.paused) q.v.play(); else q.v.pause();
  });
  lay(0, false); o.offsetWidth; o.classList.add("in"); run(); $(".vx", all[at].box).focus({ preventScroll: true });
};
document.addEventListener("click", e => { const b = e.target.closest("[data-video]"); if (b && !view) openAll(b); });
addEventListener("keydown", e => {
  if (!view || $(".sheet")) return; if (e.key === "Escape") shut(); else if (/^Arrow(Left|Up|Right|Down)$/.test(e.key)) { e.preventDefault(); view.step(/Left|Up/.test(e.key) ? -1 : 1); }
  if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ") e.stopImmediatePropagation();
}, true);

/* ---------- подготовка в паузах ----------
   Всё тяжёлое (раскодировать фото, собрать переходы, айфон) делается заранее, по одному делу и только когда человек не листает:
   раньше это попадало ровно на появление текста, и на айфоне он дёргался. tag: прошлые дела с той же меткой больше не нужны */
window.mmLater = (() => {
  let list = [], last = 0, t = 0;
  const touch = ms => { last = Math.max(last, performance.now() + (ms || 0)); };
  ["touchstart", "touchmove", "touchend", "wheel", "keydown", "pointerdown"].forEach(k => addEventListener(k, () => touch(), { passive: true, capture: true }));
  addEventListener("mm-calm", e => touch(Math.max(0, (e.detail || 0) - 400)));
  const pump = () => {
    t = 0; if (!list.length) return;
    if (document.hidden || performance.now() - last < 1100) { t = setTimeout(pump, 160); return; }
    const job = list.shift(); let r = null; try { r = job.f(); } catch (e) {}
    Promise.resolve(r).catch(() => {}).then(() => { if (!t && list.length) t = setTimeout(pump, 110); });
  };
  return (f, tag) => { if (f) list.push({ f, tag }); else list = list.filter(x => x.tag !== tag); if (!t) t = setTimeout(pump, 110); };
})();

/* ---------- RU / RO / EN ---------- */
const say = (ru, ro, en) => ({ ro, en })[document.documentElement.lang] || ru;
const nodes = $$("[data-ro]"), titles = { ru: document.documentElement.dataset.titleRu || document.title, ro: document.documentElement.dataset.titleRo, en: document.documentElement.dataset.titleEn };
nodes.forEach(n => { if (n.dataset.ru === undefined) n.dataset.ru = n.innerHTML; });
/* сроки: блок с data-until="2027-01-11" в этот день сам исчезает */
const expire = () => { const past = d => new Date() >= new Date(d + "T00:00:00"); $$("[data-until]").forEach(n => { n.hidden = past(n.dataset.until); }); $$("[data-from]").forEach(n => { n.hidden = !past(n.dataset.from); }); };
expire();
$$(".scene[hidden]").forEach(s => s.remove());
/* сколько дней осталось до конца скидки */
const left = $("[data-left]"), saleEnd = new Date("2027-01-11T00:00:00");
const countdown = l => {
  if (!left) return;
  const n = Math.floor((saleEnd - new Date()) / 864e5), ru = { one: ["Остался", "день"], few: ["Осталось", "дня"] }[new Intl.PluralRules("ru").select(n)] || ["Осталось", "дней"];
  left.textContent = n < 1 ? { ro: "Ultima zi", en: "Last day" }[l] || "Последний день" : l === "ro" ? `Au rămas ${n} zile` : l === "en" ? `${n} ${n === 1 ? "day" : "days"} left` : `${ru[0]} ${n} ${ru[1]}`;
};
countdown("ru");

/* ---------- экраны: одно пролистывание = один блок ---------- */
const root = document.documentElement, scenes = $$(".scene");
const deck = scenes.length > 1 && !calm;
/* клавиатура телефона меняет высоту окна, пока человек заполняет анкету. Ширина та же, поэтому пересчитывать слайды не нужно */
{
  let w = innerWidth, typed = -1e4; const field = e => /INPUT|TEXTAREA/.test(e.target.tagName) && !/radio|checkbox/.test(e.target.type);
  addEventListener("focusin", e => { if (field(e)) typed = Infinity; }); addEventListener("focusout", e => { if (field(e)) typed = performance.now(); });
  addEventListener("resize", e => { if (innerWidth === w && innerWidth < 1000 && performance.now() - typed < 1200) e.stopImmediatePropagation(); w = innerWidth; }, true);
}
/* браузер не считает слайды, до которых ещё далеко: каждое перелистывание дешевле. Соседние всегда готовы */
let rest = () => {}, allNear = () => {};
if (deck && window.CSS && CSS.supports("content-visibility", "hidden")) {
  let t = 0, live = false; const mark = () => mmLater(() => { scenes.forEach((x, k) => x.classList.toggle("far", Math.abs(k - at) > 1)); });
  rest = ms => { clearTimeout(t); if (live) t = setTimeout(mark, ms); };
  allNear = () => { scenes.forEach(x => x.classList.remove("far")); rest(2500); };
  addEventListener("resize", allNear, true); addEventListener("mm-text", allNear, true);
  const begin = () => setTimeout(() => { live = true; rest(0); }, 4200); if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
}
let at = 0;
/* каждое слово заголовка получает свою полосу, которая его открывает */
const split = () => {
  if (!deck) return;
  $$(".scene h2").forEach(h => {
    let n = 0;
    const walk = el => [...el.childNodes].forEach(c => {
      if (c.nodeType === 1) { if (!c.classList.contains("w")) walk(c); return; }
      if (c.nodeType !== 3 || !c.data.trim()) return;
      const f = document.createDocumentFragment();
      (c.data.includes("\u00a0") ? [c.data] : c.data.split(/( +)/)).forEach(t => {
        if (!t.trim()) { if (t) f.append(" "); return; }
        const w = document.createElement("span"), s = document.createElement("span");
        w.className = "w"; s.textContent = t; w.style.setProperty("--n", n++); w.append(s); f.append(w);
      });
      c.replaceWith(f);
    });
    walk(h);
  });
};
/* «Спорт / становится / трендом» лесенкой: каждое слово длиннее прошлого ровно на одну ступень, последнее и строка под ним во всю ширину колонки.
   Меряем сами буквы, а не их поля, поэтому края стоят точно по линиям на любом экране и языке */
const STAIR = [.36, .68, 1, 1];
const stairs = () => {
  const h = $(".trend h2"), rows = h ? $$(".st, .ln", h) : []; if (rows.length !== 4) return;
  const c = document.createElement("canvas").getContext("2d"), wide = innerWidth > 759 && innerWidth > innerHeight; c.font = '700 200px "Benzin"';
  const m = rows.map(x => { const t = c.measureText(x.textContent.trim()); return { l: -t.actualBoundingBoxLeft / 200, w: (t.actualBoundingBoxLeft + t.actualBoundingBoxRight) / 200 }; }), tall = m.reduce((a, q, i) => a + STAIR[i] / q.w, 0);
  const W = Math.min(h.parentNode.clientWidth, innerHeight * (wide ? (innerHeight < 641 ? .36 : .42) : innerHeight < 720 ? .27 : .24) / tall), base = W / m[3].w;
  h.style.fontSize = base.toFixed(2) + "px";
  rows.forEach((x, i) => { const k = W * STAIR[i] / m[i].w / base; x.style.fontSize = k.toFixed(4) + "em"; x.style.marginLeft = (-m[i].l).toFixed(4) + "em"; });
};
/* огромные надписи растягиваются точно по ширине экрана */
const fit = () => { stairs(); $$("[data-fit]").forEach(el => {
  const box = el.closest(".scene"), cs = getComputedStyle(box.matches(".hero") ? el.closest("h1") : box), k = +el.dataset.fit || 1;
  const room = (box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * (innerWidth < 760 ? 1 : k);
  el.style.fontSize = "100px"; el.style.display = "inline-block";
  const w = Math.max(...[...el.querySelectorAll(".l"), el].map(x => x.getBoundingClientRect().width));
  el.style.display = "";
  el.style.fontSize = Math.min(100 * room / w * .985, innerHeight * (el.matches(".till") ? (innerWidth > innerHeight ? .12 : .17) : innerWidth < 760 ? .3 : innerWidth > innerHeight && el.closest(".hero, .sale") && !document.body.matches(".p2") ? (innerHeight < 641 ? .24 : .285) : .42)).toFixed(1) + "px";
  const crew = $(".hero .crew"), row = $(".hero .foot-t");
  if (crew && row && box.contains(crew) && innerWidth > 759) box.style.setProperty("--free", Math.max(120, box.clientHeight - $(".ribbon", box).offsetHeight - row.offsetTop - row.offsetHeight - 14) + "px");
}); };

let go = () => {}, jump = i => { if (scenes[i]) scenes[i].scrollIntoView(); return 0; };
const leaf = d => go(at + d);   /* соседний экран */
if (deck) {
  root.classList.add("deck", "still");
  const bg = document.createElement("div"), stick = $(".stick"), dots = document.createElement("nav");
  bg.className = "bg"; bg.innerHTML = "<i></i><i></i>"; document.body.prepend(bg);
  dots.className = "dots"; dots.setAttribute("aria-label", "Экраны");
  scenes.forEach((s, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", String(i + 1)); b.onclick = () => visit(i); dots.append(b);
    $$(".rise", s).forEach((r, k) => r.style.setProperty("--n", k));
  });
  document.body.append(dots);
  const COLORS = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
  const sheet = document.body.classList.contains("p2"); /* страница партнёров: новый экран целиком накрывает старый */
  let layer = 0, busy = 0, want = 0; const touch = matchMedia("(hover:none)").matches;
  /* главная кнопка меняется незаметно: пока экран открыт, она стоит на месте, а подмена идёт, когда ленты закрыли всё.
     Где экран не закрывается (стая на первом экране), старая кнопка гаснет вместе со своим экраном, новая проявляется вместе с новым */
  /* на экране всегда одна главная кнопка: если на слайде стоит своя, общая (в шапке или внизу) не показывается */
  const own = s => $$(".btn", s).some(b => b.getAttribute("href") === stick.getAttribute("href") && b.offsetParent);
  let undo = null;
  const pass = (to, dir) => {
    const high = innerWidth >= 1100, k = scenes.indexOf(to), has = (high ? k < scenes.length - 1 : to.classList.contains("has-stick")) && !own(to), was = stick.classList.contains("show"), set = () => { stick.classList.toggle("show", has); stick.classList.toggle("ring", /white|lime/.test(to.dataset.bg)); };
    if (undo) undo();
    if (!dir) return set();
    const under = root.classList.contains("fx-m"), sc = under ? parseFloat(root.style.getPropertyValue("--sc")) * 1000 : 0;
    let run = null, job = 0;
    undo = () => { undo = null; clearTimeout(job); if (run) run.cancel(); stick.classList.remove("now"); set(); };
    if (under) { stick.classList.add("now"); job = setTimeout(() => undo && undo(), sc); return; }
    if (was === has) { undo = null; return set(); }
    stick.classList.add("now", "show"); const late = root.classList.contains("fx-s") ? 900 : 260;
    run = stick.animate(has ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: has ? 450 : 260, delay: has ? late : 0, easing: "ease", fill: "both" });
    job = setTimeout(() => undo && undo(), has ? late + 460 : 270);
  };
  const mark = i => [...dots.children].forEach((d, k) => k === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
  const show = (i, dir, far = false, menu = false) => {
    const s = scenes[i], old = scenes[at], [a, b] = bg.children;
    s.classList.remove("far"); rest(1500);
    root.style.setProperty("--dir", dir);
    dispatchEvent(new CustomEvent("scene-go", { detail: { from: old, to: s, dir, far, menu } }));
    if (dir && old !== s) { scenes.forEach(x => x.classList.remove("gone")); s.getBoundingClientRect(); old.classList.add("gone"); setTimeout(() => old.classList.remove("gone"), 900); }
    scenes.forEach((x, k) => { x.classList.toggle("on", k === i); x.inert = k !== i; if (k !== i) x.setAttribute("aria-hidden", "true"); else x.removeAttribute("aria-hidden"); });
    s.scrollTop = dir < 0 && !far ? s.scrollHeight : 0;
    /* новый цвет проявляется поверх старого, поэтому границы между блоками не видно */
    const up = layer ? a : b, down = layer ? b : a; layer ^= 1;
    up.style.background = COLORS[s.dataset.bg]; up.style.zIndex = 1; down.style.zIndex = 0; up.classList.add("on");
    setTimeout(() => { if (up.style.zIndex === "1") down.classList.remove("on"); }, 700);
    /* когда экран закрыт полосами или стаей, цвет шапки меняется под ними */
    setTimeout(() => { root.dataset.tone = s.dataset.tone; root.classList.toggle("solo", i > 0); }, !dir ? 0 : root.classList.contains("fx-m") ? parseFloat(root.style.getPropertyValue("--sc")) * 1000 : root.classList.contains("fx-w") ? 520 : root.classList.contains("fx-on") ? 300 : !sheet ? 260 : dir > 0 ? 470 : 150);
    mark(i);
    if (stick) pass(s, dir);
    $$("video[controls]").forEach(v => v.pause());
    if (ribbon) ribbon.classList.toggle("off", i !== 0);
    at = i; root.dataset.at = i;
    dispatchEvent(new CustomEvent("scene", { detail: { dir, far, tone: s.dataset.tone, el: s } }));
  };
  go = i => {
    const t = performance.now();
    if (i === at || i < 0 || i >= scenes.length || t < busy) return false;
    clearTimeout(want); move(i, false, false); return true;
  };
  const move = (i, far, menu) => {
    const t = performance.now(), sw = () => parseFloat(root.style.getPropertyValue("--sw")) * 1000;
    busy = t + (sheet ? 680 : touch ? 560 : 820); show(i, i > at ? 1 : -1, far, menu);
    if (root.classList.contains("fx-on")) busy = t + (far ? sw() + 400 : root.matches(".fx-s,.fx-m") ? sw() + 300 : root.classList.contains("fx-w") ? 1500 : 860);
  };
  /* точки, меню и кнопки ведут на любой слайд. Если нажали посреди перехода, он спокойно доигрывает, и сразу едем на последний выбранный */
  const visit = (i, menu = false) => {
    if (!scenes[i]) return;
    clearTimeout(want); const left = busy - performance.now();
    if (left > 0) { mark(i); want = setTimeout(() => visit(i, menu), left + 10); return; }
    if (i === at) return mark(i);
    move(i, menu || Math.abs(i - at) > 1, menu);
  };
  /* из меню: ленты закрывают и само меню. Возвращает, через сколько его можно убрать незаметно */
  jump = i => {
    if (i === at || !scenes[i]) return 0;
    clearTimeout(want); show(i, i > at ? 1 : -1, true, true); const v = k => parseFloat(root.style.getPropertyValue(k)) * 1000;
    if (root.classList.contains("fx-m")) { busy = performance.now() + v("--sw") + 400; return v("--sc"); }
    busy = performance.now() + 700; return 0;
  };
  const edge = dir => { const s = scenes[at]; return dir > 0 ? s.scrollTop + s.clientHeight >= s.scrollHeight - 2 : s.scrollTop <= 1; };
  /* сначала листается то, что внутри экрана, и только потом сам экран: «Знакомо?», «Что есть у резидента», карусель (колесо, палец, клавиши). Вопросы открываются только нажатием */
  const inner = dir => {
    if (performance.now() < busy) return true;
    const f = scenes[at].turnStep;
    if (!f || !f(dir)) return false;
    busy = performance.now() + (scenes[at].stepMs || 420); return true;
  };
  /* листнули, пока прошлый шаг ещё доигрывает (осталось не больше slack): движение не теряется, а выполняется сразу после него */
  let soon = 0;
  const ask = (dir, slack) => { clearTimeout(soon); const left = busy - performance.now(); if (left > 0) { if (left <= slack) soon = setTimeout(ask, left + 4, dir, 0); return; } if (!inner(dir)) go(at + dir); };
  /* колесо и тачпад: инерция не перелистывает лишние экраны */
  let lastT = 0, lastD = 0;
  addEventListener("wheel", e => {
    if (e.ctrlKey) return;
    const d = e.deltaY, dir = d > 0 ? 1 : -1, t = performance.now(), gap = t - lastT, notch = Math.abs(d) >= 50 && Math.abs(d) === lastD, fresh = gap > 140 || notch || Math.abs(d) > lastD * 1.6; /* notch: обычное колесо мыши, щелчки одинаковые, инерции нет */
    lastT = t; lastD = Math.abs(d);
    if (!edge(dir)) { busy = Math.max(busy, t + 260); return; }
    e.preventDefault();
    if (scenes[at].wheelRing && t >= busy) { if (!scenes[at].wheelRing(d * (e.deltaMode === 1 ? 40 : 1), gap > 160)) go(at + dir); return; }
    if (Math.abs(d) <= 3 || !fresh) return;
    ask(dir, notch || gap > 140 ? 130 : 0);
  }, { passive: false });
  /* палец */
  let sy = null, sx = 0, used = false;
  addEventListener("touchstart", e => { used = false; if (e.touches.length > 1) { sy = null; return; } sy = e.touches[0].clientY; sx = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchmove", e => {
    if (sy === null || used || e.touches.length > 1) return;
    const dy = sy - e.touches[0].clientY, dx = sx - e.touches[0].clientX, dir = dy > 0 ? 1 : -1;
    if (Math.abs(dx) > Math.abs(dy) || !edge(dir)) return;
    if (e.cancelable) e.preventDefault();
    if (Math.abs(dy) > 34) { used = true; ask(dir, 700); }
  }, { passive: false });
  addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|VIDEO/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    const btn = /BUTTON|A|SUMMARY/.test(e.target.tagName), k = e.key;
    const to = k === "ArrowDown" || k === "PageDown" || (k === " " && !btn) ? at + 1 : k === "ArrowUp" || k === "PageUp" ? at - 1 : k === "Home" ? 0 : k === "End" ? scenes.length - 1 : null;
    if (to !== null) { e.preventDefault(); if (/Home|End/.test(k)) visit(to); else ask(to > at ? 1 : -1, 300); }
  });
  /* на маленьком экране содержимое уезжает под шапку: на это время шапка прячется */
  scenes.forEach(s => s.addEventListener("scroll", () => root.classList.toggle("under", scenes[at].scrollTop > 24), { passive: true }));
  addEventListener("scene", () => root.classList.toggle("under", scenes[at].scrollTop > 24));
  const byHash = h => scenes.findIndex(s => "#" + s.id === h);
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const i = byHash(a.getAttribute("href")); if (i > -1) { e.preventDefault(); visit(i); } });
  addEventListener("hashchange", () => { const i = byHash(location.hash); if (i > -1) visit(i); });
  /* у каждого слайда своя ссылка: адрес меняется, пока человек листает, его можно скопировать и отправить */
  /* на своём домене адрес понятный: murmuration.md/events, murmuration.md/partners/formats (файлы собирает pages.py). В копиях сайта: #events */
  const mine = /^(murmuration\.md|localhost)$/.test(location.hostname), biz = document.body.classList.contains("p2");
  /* /ro и /en: готовый перевод для поиска (seo.py). На первом экране адрес остаётся таким, дальше язык уходит в ?lang= */
  const address = s => { const l = root.lang; if (mine && root.dataset.home) { if (!s.dataset.url && root.dataset.home.startsWith("/" + l)) return root.dataset.home; return (biz ? "/partners" : "") + (s.dataset.url ? "/" + s.dataset.url : biz ? "" : "/") + "?lang=" + l; } const q = new URLSearchParams(location.search); q.delete("v"); const t = q + "" ? "?" + q : ""; return mine ? (biz ? "/partners" : "") + (s.dataset.url ? "/" + s.dataset.url : biz ? "" : "/") + t : location.pathname + location.search + (s.id ? "#" + s.id : ""); };
  let link = 0; addEventListener("scene", () => { clearTimeout(link); link = setTimeout(() => { const a = address(scenes[at]); try { if (location.pathname + location.search + location.hash !== a) history.replaceState(null, "", a); } catch (e) {} }, 900); });
  const named = root.dataset.slide, first = byHash(location.hash) > -1 ? byHash(location.hash) : named ? scenes.findIndex(s => s.dataset.url === named) : 0;
  show(first > 0 ? first : 0, 0);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("still")));
}

/* меню из трёх полосок: список всех слайдов */
{
  const nav = $(".menu"), b = $(".burger"), main = $("main");
  if (nav && b) {
    let t = 0;
    const set = on => {
      clearTimeout(t); root.classList.toggle("mo", on); if (on) root.classList.add("mo-v"); else t = setTimeout(() => root.classList.remove("mo-v"), 560);
      b.setAttribute("aria-expanded", on); nav.inert = !on; main.inert = on; const st = $(".stick"); if (st) st.inert = on;
      if (on) $$("[data-go]", nav).forEach(x => +x.dataset.go === (deck ? at : -1) ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current"));
    };
    b.addEventListener("click", () => set(!root.classList.contains("mo")));
    nav.addEventListener("click", e => { const x = e.target.closest("[data-go]"); if (!x) return; if (root.classList.contains("mo-x")) return;
      const ms = jump(+x.dataset.go); if (!ms) { set(false); return b.focus({ preventScroll: true }); }
      /* меню исчезает под лентами */
      root.classList.add("mo-x"); setTimeout(() => { set(false); clearTimeout(t); root.classList.remove("mo-v"); b.focus({ preventScroll: true }); b.getBoundingClientRect(); setTimeout(() => root.classList.remove("mo-x"), 60); }, ms);
    });
    /* на телефоне в шапке виден только текущий язык, нажатие открывает меню, где есть все три */
    $(".top .lang").addEventListener("click", e => { if (innerWidth < 760 && !root.classList.contains("mo")) { e.stopPropagation(); set(true); } }, true);
    /* пока меню открыто, слайды под ним не листаются */
    ["wheel", "touchstart", "touchmove"].forEach(k => [nav, $(".top")].forEach(x => x.addEventListener(k, e => { if (root.classList.contains("mo")) e.stopPropagation(); }, { passive: true })));
    document.addEventListener("keydown", e => { if (!root.classList.contains("mo")) return; e.stopPropagation(); if (e.key === "Escape") { set(false); b.focus(); } }, true);
  }
}

/* «Выдохни»: фото оживает, когда переход закончился. Ролик короткий, без звука; если телефон бережёт заряд или трафик, остаётся фото */
{
  const s = $(".scene.rest"), img = s && $(".pic", s), net = navigator.connection;
  if (deck && img && !(net && net.saveData)) {
    let v = null, t = 0;
    const put = () => { if (v) Object.assign(v.style, { left: img.offsetLeft + "px", top: img.offsetTop + "px", width: img.offsetWidth + "px", height: img.offsetHeight + "px", objectPosition: getComputedStyle(img).objectPosition }); };
    const make = () => { if (v) return; v = document.createElement("video"); v.className = "pv"; v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.tabIndex = -1; v.preload = "auto"; v.src = innerWidth < 760 ? "video/dance-m.mp4" : "video/dance.mp4"; img.after(v); put(); };
    /* ролик уже идёт, когда кадр показывается: под лентами, в прилетевшей карточке или сразу после меню */
    const start = ms => { clearTimeout(t); t = setTimeout(() => { put(); v.currentTime = 0; v.classList.add("in"); const p = v.play(); if (p) p.catch(() => { if (v.paused) v.classList.remove("in"); }); }, ms); };
    addEventListener("scene", e => {
      clearTimeout(t); const k = scenes.indexOf(s);
      if (e.detail.el !== s) { if (Math.abs(scenes.indexOf(e.detail.el) - k) === 1) t = setTimeout(() => mmLater(make), 1400); return; }
      make(); start(root.classList.contains("fx-m") ? parseFloat(root.style.getPropertyValue("--sc")) * 1000 : 0);
    });
    addEventListener("mm-pic", e => { if (e.detail.img === img && v) start(e.detail.at); });
    /* при уходе ролик идёт, пока его не закрыли */
    addEventListener("scene-go", e => { if (e.detail.from !== s || e.detail.to === s) return; clearTimeout(t); setTimeout(() => { if (v && scenes[at] !== s) { v.pause(); v.classList.remove("in"); } }, e.detail.dir ? 1250 : 560); });
    addEventListener("resize", () => setTimeout(put, 200)); addEventListener("mm-text", () => setTimeout(put, 60));
  }
}

/* истории переключаются сами, пока экран открыт; нажатие выбирает вручную. ms = 0: само не переключается, листает только человек */
const cycle = (box, items, ms, paint) => {
  let i = 0, timer = 0, auto = true, far = 0; /* far: до какого пункта человек уже дошёл */
  const set = (k, fresh) => { i = (k + items.length) % items.length; far = Math.max(far, i); paint(i, auto && !!ms, fresh); clearTimeout(timer); if (ms && auto && box.closest(".scene.on")) timer = setTimeout(() => set(i + 1), ms); };
  addEventListener("scene", e => { clearTimeout(timer); if (e.detail.el.contains(box)) { far = 0; auto = e.detail.dir >= 0; set(auto ? 0 : -1, true); } });
  if (box.closest(".scene.on")) set(0); else paint(0);
  return { pick: k => { auto = false; set(k); }, step: d => { auto = false; set(i + d); return i; }, next: d => { if (i + d < 0 || i + d >= items.length || (d > 0 && auto && ms && far === items.length - 1)) return false; auto = false; set(i + d); return true; },
    /* стрелка: за последним пунктом сразу следующий экран, перед первым предыдущий */
    turn: d => { const k = i + d; if (k < 0 || k >= items.length) return leaf(d); auto = false; set(k); return true; } };
};
if (deck) {
  const pick = $(".pick");
  if (pick) {
    const li = [...pick.children], c = cycle(pick, li, 0, k => li.forEach((x, n) => { x.classList.toggle("on", n === k); $("button", x).setAttribute("aria-expanded", n === k); }));
    pick.closest(".scene").turnStep = c.next;
    li.forEach((x, n) => $("button", x).addEventListener("click", () => c.pick(n)));
  }
  const tales = $(".tales");
  if (tales) {
    const li = [...tales.children], bars = $(".bars"), view = $$(".view picture");
    /* фото заранее нарисованы на холстах: при смене показываются сразу, браузеру не нужно заново их раскрывать */
    const draw = q => {
      const im = $("img", q), w = q.clientWidth, h = q.clientHeight; if (!w || !h || !im.complete || !im.naturalWidth) return;
      const k = Math.min(devicePixelRatio || 1, 2), cv = $("canvas", q) || document.createElement("canvas"), W = Math.round(w * k), H = Math.round(h * k), id = im.currentSrc + W + "x" + H;
      if (cv.dataset.id === id) return; cv.dataset.id = id; cv.width = W; cv.height = H;
      const z = Math.max(W / im.naturalWidth, H / im.naturalHeight), [px, py] = getComputedStyle(im).objectPosition.split(" ").map(v => parseFloat(v) / 100), c = cv.getContext("2d"); c.imageSmoothingQuality = "high";
      c.drawImage(im, (W - im.naturalWidth * z) * px, (H - im.naturalHeight * z) * py, im.naturalWidth * z, im.naturalHeight * z); if (!cv.parentNode) q.append(cv); q.classList.add("drawn");
    };
    let later = 0; const all = () => view.forEach((q, n) => { const im = $("img", q); (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => mmLater(() => draw(q))); });
    view.forEach(q => { $("img", q).addEventListener("load", () => mmLater(() => draw(q))); });
    addEventListener("resize", () => { clearTimeout(later); later = setTimeout(all, 300); }); if (document.readyState === "complete") setTimeout(all, 1200); else addEventListener("load", () => setTimeout(all, 1200));
    bars.innerHTML = li.map((x, n) => `<button type="button" aria-label="${n + 1}"><i></i></button>`).join("");
    /* полоски: сами идут ровно; если листает человек, полоска мягко доезжает с того места, где была, и следующая подхватывает движение */
    const b = [...bars.children], line = b.map(x => x.firstChild), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const run = (x, frames, o) => { const old = x.film; x.film = x.animate(frames.map(v => ({ transform: `scaleX(${v})` })), Object.assign({ fill: "both" }, o)); if (old) old.cancel(); };
    const fill = (k, auto, fresh) => {
      const cur = line.map(x => { const m = getComputedStyle(x).transform; return m === "none" ? 1 : +m.slice(7).split(",")[0]; });
      const todo = line.map((x, n) => n).filter(n => !(auto && n === k) && Math.abs(cur[n] - (n <= k ? 1 : 0)) > .002);
      if (cur[k] > .99 || todo[0] > k) todo.reverse(); /* назад убираются с последней */
      line.forEach((x, n) => { if (!x.animate || calm || fresh) { x.style.transform = `scaleX(${n < k || (n === k && !auto) ? 1 : 0})`; if (x.film) { x.film.cancel(); x.film = null; } } });
      if (!line[0].animate || calm) { if (auto) line[k].style.transform = "none"; return; }
      if (!fresh) todo.forEach((n, q) => { const to = n <= k ? 1 : 0; run(line[n], [cur[n], to], { duration: 420 + 420 * Math.abs(to - cur[n]), delay: q * 260, easing: "cubic-bezier(.45,.05,.2,1)" }); });
      if (auto) { const back = !fresh && cur[k] > .01 ? 500 : 0; if (back) { run(line[k], [cur[k], 0], { duration: back, easing: "cubic-bezier(.45,.05,.2,1)" }); const f = line[k].film; f.onfinish = () => { if (line[k].film === f) run(line[k], [0, 1], { duration: 5600 - back }); }; } else run(line[k], [0, 1], { duration: 5600 }); }
    };
    const c = cycle(tales, li, 0, (k, auto, fresh) => { fill(k, auto, fresh); /* первым: он читает размеры, пока на странице ещё ничего не поменялось */ const was = li.findIndex(x => x.classList.contains("on")), dir = k < was ? -1 : 1; li.forEach((x, n) => x.classList.toggle("on", n === k)); dispatchEvent(new CustomEvent("mm-tale", { detail: { on: li[k], off: li[was], dir, fresh: !!fresh } })); const old = $(".view picture.on"); view.forEach((x, n) => x.classList.toggle("on", n === k)); if (old !== view[k]) dispatchEvent(new CustomEvent("mm-photo", { detail: { box: $(".view"), old, dir } })); });
    /* пункты листает только человек: колёсико, палец, стрелки */
    tales.closest(".scene").turnStep = c.next;
    const step = c.turn, box = tales.closest(".scene");
    b.forEach((x, n) => x.addEventListener("click", () => c.pick(n)));
    /* на телефоне можно смахнуть и вбок; стрелок и нажатий на фото нет: листается как страница */
    let x0 = null, y0 = 0;
    box.addEventListener("touchstart", e => { x0 = e.touches.length > 1 ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1); }, { passive: true });
  }
}

/* фотографии стоят кольцом в глубине экрана и поворачиваются */
const fan = $(".fan");
if (fan && deck) {
  const own = [...fan.children], cap = $(".nav .cap"), stage = fan.closest(".scene");
  /* видео выглядит как Reels, фото как пост в ленте Instagram; на сердечке 776, нажал, и стало 777 (цифры рисует site.css) */
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, ava = '<i><img src="img/ava.webp" alt="" width="132" height="132"></i>';
  const B = (what, n, name, d, extra = "") => `<button class="act-i${what === "like" ? " like" : ""}" type="button" data-do="${what}" data-n="${n}"${/like|save/.test(what) ? ' aria-pressed="false"' : ""} aria-label="${name}">${I(d)}${extra}</button>`;
  /* data-id: номер карточки для комментариев и ссылок в feed.js, он не зависит от порядка в карусели */
  own.forEach(x => {
    const n = x.dataset.id, s = $(".shot", x), like = B("like", n, "Нравится / Îmi place / Like", '<path d="M12 20.500S3.500 15.400 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.100-8.500 11.200-8.500 11.200Z"/>', "<em></em>"),
      talk = B("talk", n, "Комментарии / Comentarii / Comments", '<path d="M20.500 12a8.500 8.500 0 1 0-3.400 6.800l3.400 1.200-1-3.500a8.500 8.500 0 0 0 1-4.500Z"/>', "<em></em>"), send = B("send", n, "Отправить другу / Trimite unui prieten", '<path d="M21 3.500 10.500 14M21 3.500l-6.500 17-4-6.500L4 10l17-6.500Z"/>'), save = B("save", n, "Сохранить / Salvează", '<path d="M5.500 3.500h13v17L12 15.500l-6.500 5v-17Z"/>');
    if ($(".play", s)) {
      s.insertAdjacentHTML("beforeend", `<div class="ig"><b class="ig-t">Reels</b><span class="ig-r">${like}${talk}${send}${save}</span><span class="ig-b">${ava}<b>murmuration.md</b></span><span class="ig-l"></span></div>`);
    } else {
      const c = $(".cap", x), name = $("b", c).innerHTML, date = c.lastChild.textContent;
      s.classList.add("post");
      s.insertAdjacentHTML("afterbegin", `<div class="po-h">${ava}<b>murmuration.md</b>${I('<path d="M5 12h.01M12 12h.01M19 12h.01"/>')}</div>`);
      s.insertAdjacentHTML("beforeend", `<div class="po-f"><div class="po-a">${like}${talk}${send}${save}</div><p><b>murmuration.md</b> ${name}</p><small>${date}</small></div>`);
    }
  });
  own.forEach(x => { const y = x.cloneNode(true); y.setAttribute("aria-hidden", "true"); fan.append(y); });
  dispatchEvent(new Event("mm-feed"));
  const li = [...fan.children];
  /* сама не крутится, крутит только человек: кольцо идёт за пальцем, докатывается по инерции и мягко встаёт на карточку */
  const count = li.length, mod = n => (n % count + count) % count;
  li.forEach((x, n) => x.style.setProperty("--i", n));
  let pos = 0, vel = 0, goal = 0, from = 0, w = 6, t0 = 0, rolling = false; /* pos в карточках, vel в карточках за секунду */
  let away = 1, a0 = 1, a1 = 1, at = 0, aDur = 0;                             /* 1 = кольцо спрятано внизу, 0 = на месте */
  const small = matchMedia("(hover:none)").matches;
  let raf = 0, shown = -1, lean = 0, deep = 0, was = 0, tPrev = 0; /* lean: кольцо кренится на скорости, deep: отъезжает назад, а на остановке приближается */
  /* позади кольца фирменная лента: с каждой карточкой её перекрывает лента другого цвета */
  const lane = document.createElement("div"), TINT = ["#0635FF", "#D9FF0B", "#FC6728", "#D9FF0B"]; lane.className = "lane"; lane.setAttribute("aria-hidden", "true"); stage.prepend(lane);
  const paint = d => {
    if (!lane.animate || shown < 0) return;
    const x = document.createElement("i"); x.style.background = TINT[shown % own.length]; lane.append(x);
    x.animate([{ transform: `translate3d(${d * 101}%,0,0)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }).onfinish = () => { while (lane.firstChild && lane.firstChild !== x && lane.contains(x)) lane.firstChild.remove(); };
  };
  const place = () => { lane.style.top = fan.offsetTop + fan.offsetHeight * .2 + "px"; lane.style.height = fan.offsetHeight * .58 + "px"; };
  const tabs = li.map(x => $$("button", x));
  let film = null; /* пока кольцо катится само, его ведёт видеокарта по готовой записи: занятый телефон картинку не тормозит */
  const cut = () => { if (film) { film.cancel(); film = null; } };
  const lag = (l, d, v, dt) => { const k = 1 - Math.exp(-dt / 110); l += (Math.max(-9, Math.min(9, v * 1.4)) - l) * k; d += (Math.min(260, Math.abs(v) * 42) - d) * k; return [Math.abs(l) < .02 ? 0 : l, d < .3 ? 0 : d]; };
  const shoot = () => {
    cut(); if (!fan.animate || away || aDur) return;
    const R = fan.offsetWidth * 1.3, K = []; let l = lean, d = deep, t = 0, m;
    do {
      m = spring(t / 1000); K.push({ transform: `perspective(1300px) translate3d(0,0,${(-R - d).toFixed(1)}px) rotateX(-9deg) rotateZ(${l.toFixed(3)}deg) rotateY(${(-45 * m[0]).toFixed(3)}deg)` });
      t += 16; [l, d] = lag(l, d, m[1], 16);
    } while (t < 2600 && (l || d || Math.abs(m[0] - goal) > .0015 || Math.abs(m[1]) > .02));
    film = fan.animate(K, { duration: t - 16, fill: "both" }); film.startTime = t0;
  };
  const draw = () => {
    if (!film) fan.style.transform = `perspective(1300px) translate3d(0,${(away * 40).toFixed(3)}vh,calc(var(--r)*${(away - 1).toFixed(4)} - ${(away * 1600 + deep).toFixed(1)}px)) rotateX(${(-9 - 15 * away).toFixed(3)}deg) rotateZ(${lean.toFixed(3)}deg) rotateY(${(-45 * pos + 230 * away).toFixed(3)}deg)`;
    const f = mod(Math.round(pos)); if (f === shown || (small && rolling && Math.abs(speed()) > 2.6)) return; /* на телефоне подпись и передняя карточка меняются, когда кольцо почти встало */
    if (li[shown]) li[shown].classList.remove("front");
    li[f].classList.add("front"); shown = f;
    tabs.forEach((x, n) => x.forEach(b => { b.tabIndex = n === f ? 0 : -1; }));
    cap.innerHTML = $(".cap", own[f % own.length]).innerHTML;
    const d = was > pos ? -1 : 1; paint(d);
    if (cap.animate && !away) cap.animate([{ transform: `translate3d(${d * 60}px,0,0)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" });
  };
  const tick = now => {
    raf = 0;
    if (rolling) { /* пружина без отскока, считается от времени: не дёргается, даже если телефон пропустил кадр */
      const t = Math.max(0, now - t0) / 1000, m = spring(t); pos = m[0];
      if (t > .25 && Math.abs(pos - goal) < .0015 && Math.abs(m[1]) < .02) { pos = goal; rolling = false; }
    }
    if (aDur) { const t = Math.min(1, Math.max(0, now - at) / aDur); away = a0 + (a1 - a0) * (1 - Math.pow(1 - t, 4)); if (t === 1) aDur = 0; }
    const dt = Math.min(50, Math.max(8, now - tPrev)), v = (pos - was) / dt * 1000; tPrev = now; was = pos;
    [lean, deep] = lag(lean, deep, v, dt);
    const more = rolling || aDur || lean || deep; if (!more && !hold) fan.classList.remove("spin"); if (film && !more) { const f = film; film = null; draw(); f.cancel(); } else draw(); if (more) go();
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  /* место и скорость кольца через t секунд: чуть проезжает карточку и мягко возвращается */
  const spring = t => { const a = w * .74, q = w * .673, d = from - goal, e = Math.exp(-a * t), c = Math.cos(q * t), n = Math.sin(q * t); return [goal + e * (d * c + (vel + a * d) / q * n), e * (vel * c - (a * vel + (a * a + q * q) * d) / q * n)]; };
  const speed = () => rolling ? spring((performance.now() - t0) / 1000)[1] : 0;
  const roll = (to, v, pull) => { if (rolling) pos = spring((performance.now() - t0) / 1000)[0]; from = pos; goal = to; vel = v; w = pull; t0 = performance.now(); rolling = true; fan.classList.add("spin"); shoot(); go(); if (small) dispatchEvent(new CustomEvent("mm-calm", { detail: 700 })); };
  const isVideo = n => !!$(".play", own[(Math.round(n) % own.length + own.length) % own.length]); /* на этом месте видео? */
  let seen = 0; /* сколько карточек уже пролистано с начала */
  const mark = d => { seen = Math.max(0, Math.min(own.length - 1, seen + d)); };
  /* колёсико: каждый щелчок сразу добавляет карточку, кольцо догоняет их одним движением без остановок.
     Следующий экран открывается только новым движением, когда последняя карточка уже встала */
  let acc = 0, armed = false, stand = 0; /* быстрое вращение останавливается на ближайшем видео: stand = до какого времени стоим на нём */
  stage.wheelRing = (d, fresh) => {
    const s = Math.sign(d), end = () => s > 0 ? seen >= own.length - 1 : seen <= 0;
    if (fresh) { if (end() && !(rolling && Math.abs(pos - goal) > .3)) return false; armed = true; stand = 0; acc = s * 45; }
    if (!armed || !s) return true;
    if (performance.now() < stand) { acc = 0; return true; }
    acc = (Math.sign(acc) === s ? acc : 0) + (Math.abs(d) >= 80 ? s * 90 * Math.max(1, Math.round(Math.abs(d) / 120)) : d);
    while (Math.abs(acc) >= 90) { acc -= s * 90; if (end()) { acc = 0; break; } hand(s); if (isVideo(goal)) { acc = 0; stand = performance.now() + (Math.abs(d) >= 80 ? 480 : 800); break; } }
    return true;
  };
  /* палец вверх или вниз и клавиши: по одной карточке */
  stage.turnStep = d => { if (d > 0 ? seen >= own.length - 1 : seen <= 0) return false; hold = null; const v = speed(); mark(d); roll(goal + d, v, 7.6); return true; };
  addEventListener("resize", () => setTimeout(place, 350)); addEventListener("mm-text", () => setTimeout(place, 350));
  /* после полного экрана кольцо стоит на той карточке, которую человек смотрел последней */
  stage.showCard = k => { rolling = false; hold = null; cut(); pos = goal = was = seen = k; lean = deep = 0; place(); go(); };
  const hand = d => { mark(Math.sign(d)); const v = speed(); roll((rolling ? goal : Math.round(pos)) + Math.sign(d), v, 7.6); };
  const show = (on, ms) => { cut(); a0 = away; a1 = on ? 0 : 1; at = performance.now() + (on && root.classList.contains("fx-w") ? 1450 : 0); aDur = ms; go(); };
  draw(); if (stage.classList.contains("on")) show(true, 1500);
  addEventListener("scene", e => { const on = e.detail.el === stage; if (on) { seen = e.detail.dir < 0 ? own.length - 1 : 0; rolling = armed = false; cut(); lean = deep = 0; pos = goal = was = seen; place(); li.forEach(x => $$("img", x).forEach(m => { m.loading = "eager"; if (m.decode) m.decode().catch(() => {}); })); lane.textContent = ""; setTimeout(() => { if (!lane.firstChild) paint(1); }, root.classList.contains("fx-w") ? 1700 : 500); } if (on || away < 1) show(on, on ? 1500 : 600); });
  /* на последней карточке стрелка ведёт на следующий экран, на первой назад, на предыдущий */
  const press = d => { const k = rolling ? goal : Math.round(pos), n = ((k % own.length) + own.length) % own.length; if (n + d < 0 || n + d >= own.length) leaf(d); else hand(d); };
  $(".next").onclick = () => press(1); $(".prev").onclick = () => press(-1);

  /* палец или мышь держит кольцо */
  let hold = null, eat = false;
  const grab = (x, y, t) => { hold = { x, y, base: Math.round(pos), pos, side: false, log: [[t, x]], caught: Math.abs(speed()) > .4 }; eat = hold.caught; if (rolling) pos = spring((performance.now() - t0) / 1000)[0]; hold.base = Math.round(pos); hold.pos = pos; if (hold.caught) { rolling = false; cut(); draw(); } };
  const pull = (x, y, t) => { /* t = когда палец двинулся на самом деле: на медленном телефоне события приходят пачкой */
    if (!hold) return; const h = hold;
    h.log.push([t, x]); while (h.log.length > 2 && t - h.log[0][0] > 90) h.log.shift();
    if (!h.side) {
      if (Math.abs(x - h.x) < 8 || Math.abs(x - h.x) <= Math.abs(y - h.y)) return;
      h.side = eat = true; rolling = false; fan.classList.add("spin"); cut(); h.x = x; h.pos = pos; if (small) dispatchEvent(new CustomEvent("mm-calm", { detail: 900 }));
    }
    pos = h.pos + (h.x - x) / (fan.offsetWidth * .92); go();
  };
  const drop = e => {
    const h = hold; hold = null; if (!h) return; setTimeout(() => { if (!hold) eat = false; }, 350);
    if (!h.side) { if (h.caught) roll(Math.round(pos), 0, 8); return; }
    const p = h.log[0], q = h.log[h.log.length - 1], dt = q[0] - p[0];
    let v = dt > 4 && e.timeStamp - q[0] < 70 ? (p[1] - q[1]) / (fan.offsetWidth * .92) / dt * 1000 : 0; v = Math.max(-16, Math.min(16, v));
    let to = Math.round(pos + v * .36); if (to === h.base && Math.abs(v) > .7) to += Math.sign(v);
    if (Math.abs(to - h.base) > 1 && !isVideo(to)) to -= Math.sign(to - h.base); /* сильный свайп приходит на видео */
    mark(to - h.base); const d = to - pos; roll(to, v, d * v > 0 ? Math.max(4.2, Math.min(12, v / d)) : 8);
  };
  stage.addEventListener("touchstart", e => { if (e.touches.length > 1) return drop(e); grab(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp); }, { passive: true });
  stage.addEventListener("touchmove", e => { if (e.touches.length === 1) pull(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp); }, { passive: true });
  ["touchend", "touchcancel"].forEach(t => stage.addEventListener(t, drop, { passive: true }));
  fan.addEventListener("dragstart", e => e.preventDefault());
  fan.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0) { grab(e.clientX, e.clientY, e.timeStamp); fan.classList.add("drag"); } });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; if (e.buttons & 1) pull(e.clientX, e.clientY, e.timeStamp); else if (hold) { drop(e); fan.classList.remove("drag"); } }, { passive: true });
  ["pointerup", "pointercancel"].forEach(t => addEventListener(t, e => { if (e.pointerType === "mouse") { drop(e); fan.classList.remove("drag"); } }));
  /* после прокрутки или остановки пальцем нажатие не должно ничего открыть */
  addEventListener("click", e => { if (eat && fan.contains(e.target)) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
  fan.addEventListener("click", e => { if (!e.target.closest("button")) hand(e.clientX < innerWidth / 2 ? -1 : 1); }); /* слева крутится против часовой, справа по часовой */
  /* тачпад: кольцо едет вместе с жестом, инерцию даёт сам тачпад */
  let rest = 0;
  stage.addEventListener("wheel", e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); rolling = false; cut(); pos += Math.max(-.6, Math.min(.6, e.deltaX / (fan.offsetWidth * .92))); go();
    clearTimeout(rest); rest = setTimeout(() => { if (!hold) roll(Math.round(pos), 0, 8); }, 110);
  }, { passive: false });
}

/* ---------- отклик на курсор, палец и наклон телефона ---------- */
const calmPage = document.body.classList.contains("p2"); /* страница партнёров спокойнее */
const letters = () => {
  if (!deck || calmPage) return;
  $$(".giant").forEach(g => {
    if (!g.hasAttribute("aria-label")) g.setAttribute("role", "text");
    const walk = el => [...el.childNodes].forEach(c => {
      if (c.nodeType === 1) { if (!c.classList.contains("ch")) walk(c); return; }
      if (c.nodeType !== 3 || !c.data.trim()) return;
      const f = document.createDocumentFragment();
      [...c.data].forEach(t => { if (!t.trim()) { f.append(t); return; } const s = document.createElement("span"); s.className = "ch"; s.textContent = t; f.append(s); });
      c.replaceWith(f);
    });
    walk(g);
  });
};
if (deck) {
  let px = -1e4, py = -1e4, tx = 0, ty = 0, x = 0, y = 0, live = false, box = [], quiet = 0;
  const measure = () => {
    box = $$(".on .giant .ch").map(el => { el.style.transform = ""; const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, s: 0 }; });
  };
  const step = () => {
    let move = 0;
    x += (tx - x) * .09; y += (ty - y) * .09;
    const c = $(".on .cut picture img") || $(".on .cut img");
    if (c) c.style.transform = `translate3d(${(-x * 26).toFixed(1)}px,${(-y * 12 + 6).toFixed(1)}px,0)`;
    /* буквы под курсором плавно приподнимаются, без рывков и искажений */
    box.forEach(b => {
      const d = Math.hypot(b.x - px, (b.y - py) * .7), k = Math.max(0, 1 - d / (b.h * 1.6)), want = k * k * (3 - 2 * k);
      b.s += (want - b.s) * .075; move += Math.abs(want - b.s);
      b.el.style.transform = `translate3d(0,${(-b.s * 7).toFixed(2)}%,0)`;
    });
    if (move + Math.abs(tx - x) + Math.abs(ty - y) > .01 && !document.hidden) { requestAnimationFrame(step); } else live = false;
  };
  const wake = () => { if (!live) { live = true; requestAnimationFrame(step); } };
  const point = e => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; tx = px / innerWidth - .5; ty = py / innerHeight - .5; } wake(); };
  const away = () => { px = py = -1e4; wake(); };
  addEventListener("pointermove", point, { passive: true });
  /* нажатие: от буквы под пальцем по слову расходится мягкая волна */
  let wave = 0;
  addEventListener("click", e => {
    const g = e.target.closest(".giant"), t = performance.now(); if (!g || t < wave) return;
    const l = $$(".ch", g), far = l.map(el => { const q = el.getBoundingClientRect(); return Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY); }), n = far.indexOf(Math.min(...far));
    wave = t + 700; l.forEach((el, k) => { if (el.animate) el.animate({ translate: ["0 0", "0 -11%", "0 0"] }, { duration: 760, delay: Math.abs(k - n) * 55, easing: "cubic-bezier(.37,0,.3,1)" }); });
  });
  document.documentElement.addEventListener("pointerleave", away);
  addEventListener("scene", () => { box.forEach(b => { b.el.style.transform = ""; }); box = []; setTimeout(measure, 1500); });
  addEventListener("resize", () => { clearTimeout(quiet); quiet = setTimeout(measure, 300); });
  addEventListener("mm-text", () => { clearTimeout(quiet); quiet = setTimeout(measure, 400); });
  /* наклон телефона двигает участников. На iPhone это требует отдельного разрешения, поэтому там не спрашиваем */
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia("(pointer:coarse)").matches)
    addEventListener("deviceorientation", e => { if (e.gamma === null) return; const nx = Math.max(-1, Math.min(1, e.gamma / 30)), ny = Math.max(-1, Math.min(1, (e.beta - 45) / 40)); if (Math.abs(nx - tx) + Math.abs(ny - ty) > .03) { tx = nx; ty = ny; wake(); } }, { passive: true });
  /* точка пролёта сквозь букву О */
  const aim = () => { const h = $(".hero h1"), o = $$(".hero .giant .ch").find(s => /^[ОOоo]$/.test(s.textContent)); if (!h || !o) return; const a = h.getBoundingClientRect(), b = o.getBoundingClientRect(); h.style.transformOrigin = `${b.left - a.left + b.width / 2}px ${b.top - a.top + b.height / 2}px`; };
  addEventListener("mm-text", () => setTimeout(aim, 300)); setTimeout(aim, 600);
  setTimeout(measure, 900);
}

const setLang = l => {
  root.lang = l; document.title = titles[l];
  nodes.forEach(n => { n.innerHTML = n.dataset[l]; });
  $$("[data-ph-ro]").forEach(n => { n.dataset.phRu = n.dataset.phRu || n.placeholder; n.placeholder = { ro: n.dataset.phRo, en: n.dataset.phEn }[l] || n.dataset.phRu; });
  expire(); countdown(l); split(); letters(); fit(); dispatchEvent(new Event("mm-text"));
  $$("a[data-hro]").forEach(x => { x.dataset.hru = x.dataset.hru || x.getAttribute("href"); x.href = x.dataset["h" + l]; });
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
};
$$(".lang button").forEach(b => b.addEventListener("click", () => { setLang(b.dataset.l); try { localStorage.setItem("mm-lang", b.dataset.l); } catch (e) {} }));
/* ссылка с ?lang=en или ?lang=ro сразу открывает сайт на этом языке */
let saved; try { saved = localStorage.getItem("mm-lang"); } catch (e) {}
const asked = new URLSearchParams(location.search).get("lang"); if (/^(ru|ro|en)$/.test(asked)) { saved = asked; try { localStorage.setItem("mm-lang", asked); } catch (e) {} }
if (root.dataset.home && !asked) saved = root.lang;
if (saved === "ro" || saved === "en") setLang(saved); else { split(); letters(); fit(); }
if (document.fonts) document.fonts.ready.then(fit);
/* общее фото у партнёров на телефоне: ноги людей выше заголовка, рука под шапкой. На снимке рука на .255 высоты, ноги на .692 */
(() => {
  const s = $(".crowd"), i = s && $(".film img", s), h = s && $("h2", s); if (!i) return;
  const put = () => {
    if (innerWidth > 759) return; const foot = h.offsetTop - 14, H = Math.round(Math.max((foot - 66) / .437, foot / .692, s.clientWidth * 2219 / 1500));
    i.style.setProperty("--ct", Math.round(foot - H * .692) + "px"); i.style.setProperty("--ch", H + "px");
  };
  put(); addEventListener("resize", () => setTimeout(put, 200)); addEventListener("mm-text", () => setTimeout(put, 60)); if (document.fonts) document.fonts.ready.then(put);
})();
let fw = innerWidth, fh = innerHeight;
addEventListener("resize", () => { if (innerWidth !== fw || Math.abs(innerHeight - fh) > 160 && !/INPUT/.test(document.activeElement.tagName)) { fw = innerWidth; fh = innerHeight; fit(); } });

/* номер звонит (tel:), Viber открывается своей схемой viber://. На компьютере без нужной программы оба молчат,
   поэтому номер сразу копируется, и появляется подсказка */
$$(".viber, a.phone").forEach(a => {
  const call = a.matches(".phone"), num = "+373 69 482 459";
  if (window.self !== window.top) { a.target = "_blank"; a.rel = "noopener"; }
  if (call && !matchMedia("(hover:hover)").matches) return;
  a.addEventListener("click", () => {
    const hint = $(".vhint");
    let ok = false; try { navigator.clipboard.writeText("+37369482459").then(() => { ok = true; }, () => {}); } catch (e) {}
    setTimeout(() => {
      if (document.hidden) return;
      hint.hidden = false;
      hint.textContent = call ? (ok ? say(`Звонок не начался? Номер ${num} скопирован, позвоните с телефона.`, `Apelul nu a pornit? Numărul ${num} e copiat, sunați de pe telefon.`, `The call didn't start? The number ${num} is copied, please call from your phone.`) : say("Звонок не начался? Позвоните с телефона.", "Apelul nu a pornit? Sunați de pe telefon.", "The call didn't start? Please call from your phone."))
        : ok ? say(`Viber не открылся? Номер ${num} скопирован, вставьте его в поиск Viber.`, `Viber nu s-a deschis? Numărul ${num} e copiat, lipiți-l în căutarea Viber.`, `Viber didn't open? The number ${num} is copied, paste it into Viber search.`) : say(`Viber не открылся? Найдите в Viber номер ${num}.`, `Viber nu s-a deschis? Căutați în Viber numărul ${num}.`, `Viber didn't open? Search for ${num} in Viber.`);
    }, 1400);
  });
});

/* почта: нажал, и письмо открыто. Если на компьютере нет почтовой программы, адрес уже скопирован, а рядом есть кнопка Gmail */
$$("a.post").forEach(a => {
  const mail = "team@murmuration.md"; if (window.self !== window.top) { a.target = "_blank"; a.rel = "noopener"; }
  const topic = () => say("Партнёрство с Murmuration", "Parteneriat cu Murmuration", "Partnership with Murmuration"), put = () => { a.href = `mailto:${mail}?subject=${encodeURIComponent(topic())}`; }; put(); addEventListener("mm-text", put);
  if (!matchMedia("(hover:hover)").matches) return;
  a.addEventListener("click", () => {
    const hint = $(".vhint"); let ok = false, left = false; const gone = () => { left = true; }; addEventListener("blur", gone, { once: true });
    try { navigator.clipboard.writeText(mail).then(() => { ok = true; }, () => {}); } catch (e) {}
    setTimeout(() => {
      removeEventListener("blur", gone); if (left || document.hidden) return;
      hint.hidden = false; hint.textContent = (ok ? say("Письмо не открылось? Адрес скопирован.", "E-mailul nu s-a deschis? Adresa e copiată.", "The email didn't open? The address is copied.") : say("Письмо не открылось?", "E-mailul nu s-a deschis?", "The email didn't open?")) + " ";
      hint.append(Object.assign(document.createElement("a"), { href: `https://mail.google.com/mail/?view=cm&fs=1&to=${mail}&su=${encodeURIComponent(topic())}`, target: "_blank", rel: "noopener", textContent: say("Написать через Gmail", "Scrieți prin Gmail", "Write in Gmail") }));
    }, 1200);
  });
});

/* заявка: сохраняется в таблицу и CRM (скрипт Google по адресу FORM), даже если человек потом не напишет.
   Пока FORM пустой или нет связи, открывается Telegram с готовым сообщением. */
const FORM = "https://script.google.com/macros/s/AKfycbwmt47YoFkJq3TnF4zulcxiItllSZSX4Y2xCOZAw_TbSCdxqURuDvpqLBistgWMSaEw/exec", OWNER = "https://t.me/kiriuhahaha";
const form = $(".apply");
/* формат на 1, 3 или 6 месяцев. На телефоне последний слайд в два шага: сначала цены, потом анкета (листается, как всё остальное) */
const planNow = lang => { const r = $('[name="plan"]:checked'); if (!r) return ""; const m = r.nextElementSibling, i = $("i", m); return (lang ? i.dataset[lang].replace(/&nbsp;/g, " ") : i.textContent) + ", " + $("b:not([hidden])", m).textContent; };
if (form) {
  const s = form.closest(".scene"), small = matchMedia("(max-width:759px)"), step = on => { s.classList.toggle("step2", on); s.scrollTop = 0; };
  const mine = () => { const t = planNow(); $(".mine b", form).textContent = t; $(".mine", form).hidden = !t; };
  $$('[name="plan"]').forEach(r => r.addEventListener("change", mine)); addEventListener("mm-text", mine); mine();
  s.turnStep = d => { if (!small.matches || s.classList.contains("step2") === d > 0) return false; step(d > 0); return true; };
  $(".to-form").addEventListener("click", () => step(true)); $(".mine button", form).addEventListener("click", () => step(false));
}
if (form) form.addEventListener("submit", async e => {
  e.preventDefault(); const btn = $("[type=submit]", form); if (btn.disabled) return;
  const d = Object.fromEntries(new FormData(form)), picked = $$("input:checked", form), why = picked.map(x => x.nextElementSibling.textContent).join(", "), done = $(".done");
  const text = `${say("Привет. Хочу стать резидентом Murmuration", "Salut. Vreau să devin rezident Murmuration", "Hi. I'd like to become a Murmuration resident")}\n${say("Имя", "Nume", "Name")}: ${d.name}\n${say("Контакт", "Contact", "Contact")}: ${d.contact}${planNow() ? `\n${say("Формат", "Format", "Format")}: ${planNow()}` : ""}${why ? `\n${say("Не хватает", "Mi-ar prinde bine", "What I'm missing")}: ${why}` : ""}`;
  const full = OWNER + "?text=" + encodeURIComponent(text);
  const link = (say, label) => { done.textContent = say + " "; done.append(Object.assign(document.createElement("a"), { href: full, target: "_blank", rel: "noopener", textContent: label })); form.hidden = true; done.hidden = false; };
  if (!FORM) { link(say("Сообщение готово в Telegram. Осталось нажать «Отправить».", "Mesajul e gata în Telegram. Mai rămâne să apeși «Trimite».", "Your message is ready in Telegram. Just press “Send”."), say("Открыть Telegram", "Deschide Telegram", "Open Telegram")); window.open(full, "_blank", "noopener"); return; }
  btn.disabled = true; const t0 = performance.now();
  /* экран меняется сразу, ответа таблицы ждём уже на нём. keepalive: заявка дойдёт, даже если страницу закрыли */
  if (document.activeElement) document.activeElement.blur();
  done.textContent = say("Отправляем заявку", "Trimitem cererea", "Sending your application"); done.classList.add("wait"); form.hidden = true; done.hidden = false;
  let ok = false; const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000);
  try { const r = await fetch(FORM, { method: "POST", keepalive: true, body: JSON.stringify({ name: d.name, contact: d.contact, why: (picked.map(x => x.value).join(", ") || (planNow() || window.mmFrom ? "не отметил(а)" : "")) + (planNow() ? ". Формат: " + planNow("ru") : "") + (window.mmFrom ? ". Откуда: " + window.mmFrom : ""), lang: document.documentElement.lang, site: d.site }), signal: stop.signal }); ok = (await r.json()).ok === true; } catch (err) {}
  clearTimeout(t); await new Promise(r => setTimeout(r, Math.max(0, 700 - performance.now() + t0))); btn.disabled = false; done.classList.remove("wait");
  dispatchEvent(new CustomEvent("mm-apply", { detail: { ok, name: d.name, plan: planNow("ru"), why: picked.map(x => x.value) } }));
  if (ok) link(say("Заявка у нас. Скоро напишем.", "Am primit cererea. Îți scriem în curând.", "We got your application. We'll write to you soon."), say("Написать первым в Telegram", "Scrie-ne primul în Telegram", "Write to us first on Telegram"));
  else link(say("Заявка не сохранилась. Отправь её в Telegram.", "Cererea nu s-a salvat. Trimite-o prin Telegram.", "Your application wasn't saved. Send it on Telegram."), say("Открыть Telegram", "Deschide Telegram", "Open Telegram"));
});

/* старые ссылки на документы */
if (/^#(privacy|terms)$/.test(location.hash) && !$(".legal")) location.replace("legal.html" + location.hash);
})();
