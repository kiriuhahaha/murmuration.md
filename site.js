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

/* ---------- вырезанные участники: кадры лежат в одной картинке, рисуются по одному ---------- */
const cuts = $$(".cut[data-sprite]").map(box => {
  const n = +box.dataset.n, cols = +box.dataset.cols, still = $("img", box), sheet = new Image(), o = { box, on: false, ready: false };
  sheet.decoding = "async";
  sheet.onload = () => {
    const w = sheet.naturalWidth / cols, h = sheet.naturalHeight / Math.ceil(n / cols), c = document.createElement("canvas"), x = c.getContext("2d");
    let i = 0, step = 1;
    c.width = w; c.height = h;
    o.draw = () => { x.clearRect(0, 0, w, h); x.drawImage(sheet, i % cols * w, (i / cols | 0) * h, w, h, 0, 0, w, h); if (i + step < 0 || i + step >= n) step = -step; i += step; };
    o.draw(); box.append(c); still.hidden = true; o.ready = true;
  };
  o.load = () => { if (!sheet.src) sheet.src = box.dataset.sprite; };
  return o;
});
if (cuts.length && !calm) {
  const go = () => cuts.forEach(c => c.load());
  if (document.readyState === "complete") go(); else addEventListener("load", go);
  let last = 0;
  const tick = t => { requestAnimationFrame(tick); if (t - last < 84 || document.hidden) return; last = t; cuts.forEach(c => { if (c.ready && (c.on || !deck)) c.draw(); }); };
  requestAnimationFrame(tick);
}

/* ---------- видео ---------- */
const saver = navigator.connection && navigator.connection.saveData;
const films = calm || saver ? [] : $$(".film video");
const film = (v, on) => {
  if (!v.src) { if (!on) return; v.muted = true; v.src = `video/${v.dataset.v}-${innerWidth < 760 ? 540 : 720}.mp4`; }
  if (on) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
};
/* ролики с мероприятий грузятся только по нажатию */
$$("[data-video]").forEach(b => b.addEventListener("click", e => {
  e.stopPropagation();
  const v = document.createElement("video");
  Object.assign(v, { src: b.dataset.video, controls: true, playsInline: true, autoplay: true });
  $$("video[controls]").forEach(x => x.pause());
  b.parentNode.append(v); b.hidden = true; v.focus();
}));

/* ---------- RU / RO ---------- */
const nodes = $$("[data-ro]"), titles = { ru: document.title, ro: document.documentElement.dataset.titleRo };
nodes.forEach(n => { n.dataset.ru = n.innerHTML; });
/* сроки: блок с data-until="2027-01-11" в этот день сам исчезает */
const expire = () => $$("[data-until]").forEach(n => { n.hidden = new Date() >= new Date(n.dataset.until + "T00:00:00"); });
expire();
$$(".scene[hidden]").forEach(s => s.remove());
/* сколько дней осталось до конца скидки */
const left = $("[data-left]"), saleEnd = new Date("2027-01-11T00:00:00");
const countdown = l => {
  if (!left) return;
  const n = Math.floor((saleEnd - new Date()) / 864e5), ru = { one: ["Остался", "день"], few: ["Осталось", "дня"] }[new Intl.PluralRules("ru").select(n)] || ["Осталось", "дней"];
  left.textContent = n < 1 ? (l === "ro" ? "Ultima zi" : "Последний день") : l === "ro" ? `Au rămas ${n} zile` : `${ru[0]} ${n} ${ru[1]}`;
};
countdown("ru");

/* ---------- экраны: одно пролистывание = один блок ---------- */
const root = document.documentElement, scenes = $$(".scene");
const deck = scenes.length > 1 && !calm;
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
/* огромные надписи растягиваются точно по ширине экрана */
const fit = () => $$("[data-fit]").forEach(el => {
  const box = el.closest(".scene"), cs = getComputedStyle(box.matches(".hero") ? el.closest("h1") : box), k = +el.dataset.fit || 1;
  const room = (box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * (innerWidth < 760 ? 1 : k);
  el.style.fontSize = "100px"; el.style.display = "inline-block";
  const w = Math.max(...[...el.querySelectorAll(".l"), el].map(x => x.getBoundingClientRect().width));
  el.style.display = "";
  el.style.fontSize = Math.min(100 * room / w * .985, innerHeight * (el.matches(".till") ? .17 : innerWidth < 760 ? .3 : .42)).toFixed(1) + "px";
});

let go = () => {};
if (deck) {
  root.classList.add("deck", "still");
  const bg = document.createElement("div"), stick = $(".stick"), dots = document.createElement("nav");
  bg.className = "bg"; bg.innerHTML = "<i></i><i></i>"; document.body.prepend(bg);
  dots.className = "dots"; dots.setAttribute("aria-label", "Экраны");
  scenes.forEach((s, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", String(i + 1)); b.onclick = () => go(i); dots.append(b);
    $$(".rise", s).forEach((r, k) => r.style.setProperty("--n", k));
  });
  document.body.append(dots);
  const COLORS = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
  let layer = 0, busy = 0;
  const show = (i, dir) => {
    const s = scenes[i], old = scenes[at], [a, b] = bg.children;
    root.style.setProperty("--dir", dir);
    if (dir && old !== s) { scenes.forEach(x => x.classList.remove("gone")); s.getBoundingClientRect(); old.classList.add("gone"); setTimeout(() => old.classList.remove("gone"), 900); }
    scenes.forEach((x, k) => { x.classList.toggle("on", k === i); x.inert = k !== i; if (k !== i) x.setAttribute("aria-hidden", "true"); else x.removeAttribute("aria-hidden"); });
    s.scrollTop = dir < 0 ? s.scrollHeight : 0;
    /* новый цвет проявляется поверх старого, поэтому границы между блоками не видно */
    const up = layer ? a : b, down = layer ? b : a; layer ^= 1;
    up.style.background = COLORS[s.dataset.bg]; up.style.zIndex = 1; down.style.zIndex = 0; up.classList.add("on");
    setTimeout(() => { if (up.style.zIndex === "1") down.classList.remove("on"); }, 700);
    setTimeout(() => { root.dataset.tone = s.dataset.tone; }, dir ? 260 : 0);
    [...dots.children].forEach((d, k) => k === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
    if (stick) stick.classList.toggle("show", s.classList.contains("has-stick"));
    films.forEach(v => { const on = s.contains(v); if (on) film(v, true); else setTimeout(() => { if (!scenes[at].contains(v)) film(v, false); }, 700); });
    if (scenes[i + 1]) films.forEach(v => { if (scenes[i + 1].contains(v) && !v.src) { v.preload = "auto"; v.src = `video/${v.dataset.v}-${innerWidth < 760 ? 540 : 720}.mp4`; } });
    $$("video[controls]").forEach(v => v.pause());
    cuts.forEach(c => { c.on = s.contains(c.box); });
    if (ribbon) ribbon.classList.toggle("off", i !== 0);
    at = i; root.dataset.at = i;
    dispatchEvent(new CustomEvent("scene", { detail: { dir, tone: s.dataset.tone, el: s } }));
  };
  go = i => {
    const t = performance.now();
    if (i === at || i < 0 || i >= scenes.length || t < busy) return false;
    busy = t + 820; show(i, i > at ? 1 : -1); return true;
  };
  const edge = dir => { const s = scenes[at]; return dir > 0 ? s.scrollTop + s.clientHeight >= s.scrollHeight - 2 : s.scrollTop <= 1; };
  /* колесо и тачпад: инерция не перелистывает лишние экраны */
  let lastT = 0, lastD = 0;
  addEventListener("wheel", e => {
    if (e.ctrlKey) return;
    const d = e.deltaY, dir = d > 0 ? 1 : -1, t = performance.now(), fresh = t - lastT > 140 || Math.abs(d) > lastD * 1.6;
    lastT = t; lastD = Math.abs(d);
    if (!edge(dir)) { busy = Math.max(busy, t + 260); return; }
    e.preventDefault();
    if (Math.abs(d) > 3 && fresh) go(at + dir);
  }, { passive: false });
  /* палец */
  let sy = null, sx = 0, used = false;
  addEventListener("touchstart", e => { used = false; if (e.touches.length > 1) { sy = null; return; } sy = e.touches[0].clientY; sx = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchmove", e => {
    if (sy === null || used || e.touches.length > 1) return;
    const dy = sy - e.touches[0].clientY, dx = sx - e.touches[0].clientX, dir = dy > 0 ? 1 : -1;
    if (Math.abs(dx) > Math.abs(dy) || !edge(dir)) return;
    if (e.cancelable) e.preventDefault();
    if (Math.abs(dy) > 34) { used = true; go(at + dir); }
  }, { passive: false });
  addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|VIDEO/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    const btn = /BUTTON|A|SUMMARY/.test(e.target.tagName), k = e.key;
    const to = k === "ArrowDown" || k === "PageDown" || (k === " " && !btn) ? at + 1 : k === "ArrowUp" || k === "PageUp" ? at - 1 : k === "Home" ? 0 : k === "End" ? scenes.length - 1 : null;
    if (to !== null) { e.preventDefault(); go(to); }
  });
  /* на маленьком экране содержимое уезжает под шапку: на это время шапка прячется */
  scenes.forEach(s => s.addEventListener("scroll", () => root.classList.toggle("under", scenes[at].scrollTop > 24), { passive: true }));
  addEventListener("scene", () => root.classList.toggle("under", scenes[at].scrollTop > 24));
  const byHash = h => scenes.findIndex(s => "#" + s.id === h);
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const i = byHash(a.getAttribute("href")); if (i > -1) { e.preventDefault(); go(i); } });
  addEventListener("hashchange", () => { const i = byHash(location.hash); if (i > -1) go(i); });
  const first = byHash(location.hash);
  show(first > 0 ? first : 0, 0);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("still")));
} else films.forEach(v => watch(v, on => film(v, on)));

/* боли и истории переключаются сами, пока экран открыт; нажатие выбирает вручную */
const cycle = (box, items, ms, paint) => {
  let i = 0, timer = 0, auto = true;
  const set = k => { i = (k + items.length) % items.length; paint(i); clearTimeout(timer); if (auto && box.closest(".scene.on")) timer = setTimeout(() => set(i + 1), ms); };
  addEventListener("scene", e => { clearTimeout(timer); if (e.detail.el.contains(box)) { auto = true; set(0); } });
  if (box.closest(".scene.on")) set(0); else paint(0);
  return { pick: k => { auto = false; set(k); }, next: () => set(i + 1) };
};
if (deck) {
  const pick = $(".pick");
  if (pick) {
    const li = [...pick.children], c = cycle(pick, li, +pick.dataset.auto, k => li.forEach((x, n) => { x.classList.toggle("on", n === k); $("button", x).setAttribute("aria-expanded", n === k); }));
    li.forEach((x, n) => $("button", x).addEventListener("click", () => c.pick(n)));
  }
  const tales = $(".tales");
  if (tales) {
    const li = [...tales.children], bars = $(".bars");
    bars.innerHTML = li.map((x, n) => `<button type="button" aria-label="${n + 1}"><i></i></button>`).join("");
    const b = [...bars.children], c = cycle(tales, li, 3600, k => { li.forEach((x, n) => x.classList.toggle("on", n === k)); b.forEach((x, n) => { x.className = n < k ? "done" : ""; if (n === k) { x.offsetWidth; x.className = "now"; } }); });
    b.forEach((x, n) => x.addEventListener("click", () => { c.pick(n); b[n].className = "done"; }));
    tales.addEventListener("click", c.next);
  }
}

/* фотографии стоят кольцом в глубине экрана и поворачиваются */
const fan = $(".fan");
if (fan && deck) {
  const own = [...fan.children], cap = $(".nav .cap"), stage = fan.closest(".scene");
  own.forEach(x => { const y = x.cloneNode(true); y.setAttribute("aria-hidden", "true"); fan.append(y); });
  const li = [...fan.children];
  let a = 0, timer = 0, auto = true, x0 = null, moved = 0;
  li.forEach((x, n) => x.style.setProperty("--i", n));
  const front = () => (a % li.length + li.length) % li.length;
  const label = () => { cap.innerHTML = $(".cap", own[front() % own.length]).innerHTML; };
  const paint = () => {
    const f = front();
    fan.style.setProperty("--a", a);
    li.forEach((x, n) => { x.classList.toggle("front", n === f); const p = $(".play", x); if (p) p.tabIndex = n === f ? 0 : -1; });
    label();
  };
  const turn = d => {
    $$("video[controls]", fan).forEach(v => { $(".play", v.parentNode).hidden = false; v.remove(); });
    a += d; paint();
  };
  const run = () => { clearTimeout(timer); if (auto) timer = setTimeout(() => { if (scenes[at] === stage && auto) { turn(1); run(); } }, 2800); };
  const hand = d => { auto = false; turn(d); };
  paint();
  addEventListener("scene", e => {
    clearTimeout(timer); if (e.detail.el !== stage) return;
    label(); auto = true; fan.style.setProperty("--spin", "1.7s"); setTimeout(() => fan.style.setProperty("--spin", ".9s"), 1700); run();
  });
  $(".next").onclick = () => hand(1); $(".prev").onclick = () => hand(-1);
  fan.addEventListener("click", e => { if (e.target.closest("video")) return; auto = false; if (!e.target.closest("button")) turn(1); });
  /* кольцо крутится прямо за пальцем */
  stage.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; moved = 0; }, { passive: true });
  stage.addEventListener("touchmove", e => {
    if (x0 === null) return; moved = x0 - e.touches[0].clientX;
    if (Math.abs(moved) > 12) { auto = false; fan.classList.add("drag"); fan.style.setProperty("--a", (a + moved / (innerWidth * .42)).toFixed(3)); }
  }, { passive: true });
  stage.addEventListener("touchend", () => { fan.classList.remove("drag"); if (x0 !== null && Math.abs(moved) > 12) { const d = Math.round(moved / (innerWidth * .42)); hand(d || (Math.abs(moved) > 40 ? Math.sign(moved) : 0)); } x0 = null; }, { passive: true });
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
    box = $$(".on .giant .ch").map(el => { el.style.transform = ""; const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, v: 0, s: 0 }; });
  };
  const step = () => {
    let move = 0;
    x += (tx - x) * .09; y += (ty - y) * .09;
    const c = $(".on .cut canvas") || $(".on .cut img");
    if (c) c.style.transform = `translate3d(${(-x * 26).toFixed(1)}px,${(-y * 12 + 6).toFixed(1)}px,0)`;
    /* пружина: буква рядом с пальцем вытягивается вверх и возвращается */
    box.forEach(b => {
      const d = Math.hypot(b.x - px, (b.y - py) * .7), want = Math.max(0, 1 - d / (b.h * 1.5));
      b.v = (b.v + (want - b.s) * .16) * .78; b.s += b.v; move += Math.abs(b.v) + Math.abs(want - b.s);
      b.el.style.transform = `translate3d(0,${(-b.s * 4).toFixed(1)}%,0) scale(${(1 - b.s * .06).toFixed(3)},${(1 + b.s * .15).toFixed(3)}) skewX(${((b.x - px) / b.h * b.s * -9).toFixed(1)}deg)`;
    });
    if (move + Math.abs(tx - x) + Math.abs(ty - y) > .01 && !document.hidden) { requestAnimationFrame(step); } else live = false;
  };
  const wake = () => { if (!live) { live = true; requestAnimationFrame(step); } };
  const point = e => { px = e.clientX; py = e.clientY; if (e.pointerType === "mouse") { tx = px / innerWidth - .5; ty = py / innerHeight - .5; } wake(); };
  const away = () => { px = py = -1e4; wake(); };
  addEventListener("pointermove", point, { passive: true });
  addEventListener("pointerdown", point, { passive: true });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") setTimeout(away, 160); }, { passive: true });
  addEventListener("pointercancel", () => setTimeout(away, 160), { passive: true });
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

/* звук: выключен, пока его не включат. Крылья при смене экрана, удар мяча при нажатии */
const snd = $(".snd"), AC = window.AudioContext || window.webkitAudioContext;
if (snd && deck && AC) {
  let ac = null, on = false, noise = null;
  const wings = dir => {
    for (let k = 0; k < 4; k++) {
      const t = ac.currentTime + k * .085, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; f.type = "bandpass"; f.Q.value = .8;
      f.frequency.setValueAtTime(dir > 0 ? 500 : 1300, t); f.frequency.exponentialRampToValueAtTime(dir > 0 ? 1500 : 420, t + .16);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16 - k * .03, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + .17);
      s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t, k * .1, .2);
    }
  };
  const ball = () => {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(70, t + .13);
    g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .18);
  };
  snd.addEventListener("click", () => {
    on = !on; snd.setAttribute("aria-pressed", on);
    if (!ac) {
      ac = new AC(); noise = ac.createBuffer(1, ac.sampleRate * .6 | 0, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (on) { ac.resume(); ball(); }
  });
  addEventListener("scene", e => { if (on && e.detail.dir) wings(e.detail.dir); });
  document.addEventListener("click", e => { if (on && !e.target.closest(".snd") && e.target.closest("button,.btn,.chips label,summary")) ball(); });
} else if (snd) snd.hidden = true;

const setLang = l => {
  root.lang = l; document.title = titles[l];
  nodes.forEach(n => { n.innerHTML = n.dataset[l]; });
  expire(); countdown(l); split(); letters(); fit(); dispatchEvent(new Event("mm-text"));
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
};
$$(".lang button").forEach(b => b.addEventListener("click", () => { setLang(b.dataset.l); try { localStorage.setItem("mm-lang", b.dataset.l); } catch (e) {} }));
let saved; try { saved = localStorage.getItem("mm-lang"); } catch (e) {}
if (saved === "ro") setLang("ro"); else { split(); letters(); fit(); }
if (document.fonts) document.fonts.ready.then(fit);
let fw = innerWidth, fh = innerHeight;
addEventListener("resize", () => { if (innerWidth !== fw || Math.abs(innerHeight - fh) > 160 && !/INPUT/.test(document.activeElement.tagName)) { fw = innerWidth; fh = innerHeight; fit(); } });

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

/* старые ссылки на документы */
if (/^#(privacy|terms)$/.test(location.hash) && !$(".legal")) location.replace("legal.html" + location.hash);
})();
