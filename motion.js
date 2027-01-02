/* Движение страницы участников: цветные ленты и бегущие слова между экранами, фото прилетают шлейфом,
   «100%» режется до «−50%», плитки переворачиваются. Двигаются только transform и opacity, поэтому на телефоне это делает видеокарта.
   Если телефон не успевает, эффекты сами упрощаются. При системной настройке «меньше движения» файл ничего не делает. */
(() => {
"use strict";
const root = document.documentElement;
if (!root.classList.contains("deck") || !document.body.animate) return;
const P2 = document.body.classList.contains("p2"); /* партнёры: только переходы, сами слайды спокойные */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
const phone = matchMedia("(max-width:759px)").matches, hover = matchMedia("(hover:hover)").matches;
const OUT = "cubic-bezier(.16,1,.3,1)", IN = "cubic-bezier(.5,0,.9,.5)", BOTH = "cubic-bezier(.7,0,.2,1)";
const tongue = () => ({ ro: 1, en: 2 })[root.lang] || 0;
const add = (box, css, cls = "") => { const d = document.createElement("div"); d.className = cls; Object.assign(d.style, css); box.append(d); return d; };
const back = add(document.body, {}, "fx back"), front = add(document.body, {}, "fx front-l");
[back, front].forEach(x => x.setAttribute("aria-hidden", "true"));
let lite = false, timers = [], here = $(".scene.on");
const later = (f, ms) => timers.push(setTimeout(f, ms));

/* ---------- между экранами ---------- */
/* слова идут одной фразой сверху вниз, каждое один раз: новый человек успевает прочитать и понимает, о чём речь */
const WORDS = {
  events: [["Уже провели:", "Пробежку", "Пилатес", "Волейбол", "Воркаут"], ["Am făcut deja:", "Alergare", "Pilates", "Volei", "Workout"], ["Already done:", "Running", "Pilates", "Volleyball", "Workout"]],
  trend: [["Спорт", "вместо", "сигарет", "и алкоголя"], ["Sport", "în loc de", "țigări", "și alcool"], ["Sport", "instead of", "cigarettes", "and alcohol"]],
  contact: [["Сделаем", "это", "вместе"], ["Hai să facem", "asta", "împreună"], ["Let's do", "this", "together"]],
  join: [["Спорт проще,", "когда ты", "не один"], ["Sportul e mai ușor", "când nu ești", "singur"], ["Sport is easier", "when you're", "not alone"]]
};
const key = s => WORDS[s.id] ? s.id : s.matches(".trend") ? "trend" : "";
/* здесь слово рассыпается в стаю птиц и собирается в следующее (flock.js) */
const birds = s => s.matches(".hero + .scene:not(.p2 *)") || s.id === "join" || s.id === "contact";
const swarm = (from, to, dir) => {
  const s = dir > 0 ? to : from; if (lite || !window.MMFlock || !birds(s)) return 0;
  const w = key(s), r = MMFlock.go({ from, to, words: w ? WORDS[w][tongue()] : null, dir, tone: s.dataset.bg });
  if (r) root.style.setProperty("--sw", r.open / 1000 + "s");
  return r ? r.open : 0;
};
const kind = (from, to, dir) => {
  const s = dir > 0 ? to : from; if (P2) return key(s) ? "words" : "cols";   /* назад играет тот же самый переход */
  if (hover && (dir > 0 ? from : to).matches(".hero")) return "";   /* на компьютере здесь пролёт сквозь букву «О» */
  return WORDS[s.id] ? "words" : s.matches(".rest") && silk.can() ? "silk" : s.matches(".rest, .sale, .story, .faq, .hero + .scene") ? "cols" : lite ? "cols" : s.matches(".who") && film.can() ? "sign" : s.matches(".trace") && flag.can() ? "flag" : "cols";
};
/* ленты только трёх главных цветов. Вертикальные (кроме «Уже провели») и всегда падают сверху вниз, вперёд и назад одинаково:
   закрыли старый кадр, ушли вниз, и за ними сверху вниз открылся новый */
const MAIN = ["lime", "orange", "blue"], pen = document.createElement("canvas").getContext("2d");
let turn = 0;
const fall = (i, n, color, o) => {
  const b = add(front, { left: i * 100 / n + "%", width: 100 / n + .4 + "%", top: "-8%", height: "116%", borderRadius: "50% / 6.5%", background: color }, "band");
  b.animate([{ transform: "translateY(-102%)", easing: "cubic-bezier(.45,0,.2,1)" }, { transform: "translateY(0)", offset: o.cover, easing: "linear" }, { transform: "translateY(0)", offset: o.leave, easing: "cubic-bezier(.6,0,.3,1)" }, { transform: "translateY(102%)" }], { duration: o.total, delay: o.delay, fill: "both" });
};
/* «Уже провели»: здесь полосы горизонтальные, на каждой своё мероприятие, въезжают навстречу друг другу */
const rows = text => {
  const n = text.length, total = 2300, step = 60, H = innerHeight / n, pad = phone ? 20 : innerWidth * .05; turn++; front.style.zIndex = 10; pen.font = '700 100px "Benzin"';
  text.forEach((w, i) => {
    const c = MAIN[(i + turn) % 3], sign = i % 2 ? -1 : 1, at = v => `translateX(${v * sign}%)`, time = { duration: total, delay: i * step, fill: "both" };
    const b = add(front, { top: i * 100 / n + "%", height: 100 / n + .4 + "%", left: 0, width: "100%", background: C[c] }, "band"), px = Math.min(H * .7, (innerWidth - pad * 2) / (pen.measureText(w.toUpperCase()).width / 100) * .97);
    const t = add(b, { color: c === "blue" ? C.lime : C.navy, fontSize: px + "px", left: pad + "px" }, "say-l"); t.textContent = w;
    t.animate([{ transform: `translate3d(${-sign * 30}vw,0,0)`, easing: OUT }, { transform: "none", offset: .42 }, { transform: "none" }], time);
    b.animate([{ transform: at(-102), easing: "cubic-bezier(.45,0,.2,1)" }, { transform: at(0), offset: .27, easing: "linear" }, { transform: at(0), offset: .76, easing: "cubic-bezier(.6,0,.3,1)" }, { transform: at(102) }], time);
  });
  later(() => { front.replaceChildren(); front.style.zIndex = ""; }, total + step * n + 40);
  return open(880, 1960);
};
/* полосы закрывают и шапку: логотип под ними сразу меняет цвет (site.js), а когда полоса ушла, опускается на место уже новый */
const header = at => later(() => [$(".top .brand"), ...$$(".top .right")].forEach((x, i) => {
  if (!x) return; x.animate([{ translate: "0 -64px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 760, delay: 190 + i * 70, easing: OUT, fill: "backwards" });
  if (!i) $("svg", x).animate([{ rotate: "-28deg", scale: ".7" }, { rotate: "0deg", scale: "1" }], { duration: 900, delay: 230, easing: "cubic-bezier(.2,1.15,.35,1)", fill: "backwards" });
}), at - 60);
/* --sc: старый слайд закрыт, можно менять. --sw: новый слайд открывается */
const open = (sc, sw) => { root.style.setProperty("--sc", sc / 1000 + "s"); root.style.setProperty("--sw", sw / 1000 + "s"); return sw; };
const bands = (type, s, from) => {
  if (s.id === "events") return rows(WORDS.events[tongue()]);
  /* ленты цвета самого слайда на нём не видно, такие не берём */
  const words = type === "words", n = 5, set = MAIN.filter(c => c !== from.dataset.bg), total = words ? 2300 : phone ? 1180 : 1260, step = words ? 50 : 45; turn++;
  front.style.zIndex = 10;
  for (let i = 0; i < n; i++) fall(i, n, C[set[(i + turn) % set.length]], { total: words ? total + 130 : total, delay: i * step, cover: words ? .23 : .42, leave: words ? .79 : .58 });
  if (words) {
    /* за цветными лентами падают синие: на ровном фоне слова легко прочитать */
    for (let i = 0; i < n; i++) fall(i, n, C.blue, { total: total - 110, delay: 110 + i * step, cover: .24, leave: .79 });
    const text = WORDS[key(s)][tongue()], m = text.length, pad = phone ? 20 : innerWidth * .07, room = innerHeight * (phone ? .5 : .74) / m; pen.font = '700 100px "Benzin"';
    const wide = Math.max(...text.map(t => pen.measureText(t.toUpperCase()).width)) / 100, px = Math.min(room * .84, (innerWidth - pad * 2) / wide * .97), top = (innerHeight - room * m) / 2;
    text.forEach((w, i) => {
      const t = add(front, { top: top + i * room + "px", height: room + "px", left: pad + "px", color: w.endsWith(":") ? C.white : C.lime, fontSize: px + "px" }, "say-l"); t.textContent = w;
      t.animate([{ transform: `translate3d(0,${-room * 1.1}px,0)`, opacity: 0, easing: OUT }, { transform: "none", opacity: 1 }], { duration: 620, delay: 520 + i * 80, fill: "both" });
      t.animate([{ transform: "none", opacity: 1 }, { transform: `translate3d(0,${room * .9}px,0)`, opacity: 0 }], { duration: 420, delay: 1560 + i * 24, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" });
    });
  }
  later(() => { front.replaceChildren(); front.style.zIndex = ""; }, total + step * n + 160);
  return open(words ? 860 : phone ? 680 : 710, words ? 1960 : phone ? 880 : 940);
};
/* ---------- прыжок через несколько слайдов: по точкам, из меню, по кнопкам ----------
   ленты закрывают экран, сверху вниз пролетают названия пропущенных слайдов, последним приходит нужное,
   и, пока ленты уходят, оно само садится на место заголовка нового слайда */
const PAD = () => phone ? 20 : innerWidth * .05;
let held = null;
const leap = (from, to, dir, menu) => {
  const all = $$("main .scene"), a = all.indexOf(from), b = all.indexOf(to), name = i => { const x = $(`.menu [data-go="${i}"]`); return x ? x.textContent.trim() : ""; };
  const total = 1720, step = 28, cover = .3, leave = .7, n = 5, set = MAIN.filter(c => c !== from.dataset.bg); turn++;
  front.style.zIndex = menu ? 60 : 10;
  for (let i = 0; i < n; i++) fall(i, n, C[set[(i + turn) % set.length]], { total, delay: i * step, cover, leave: leave + .02 });
  for (let i = 0; i < n; i++) fall(i, n, C.blue, { total: total - 110, delay: 110 + i * step, cover: .28, leave: leave - .03 });
  /* не больше пяти названий, иначе глаз не успевает */
  let skip = []; for (let i = b - dir; i !== a && i >= 0 && i < all.length; i -= dir) skip.push(name(i)); skip = skip.filter(Boolean); if (lite) skip = []; while (skip.length > 5) skip.splice(skip.length >> 1, 1);
  const H = innerHeight, room = innerWidth - PAD() * 2, row = H * (phone ? .17 : .24), T0 = 400, T1 = 1130, T2 = 1190, T3 = 1830, ride = "cubic-bezier(.3,.1,.12,1)", way0 = (skip.length + 1) * row + H * .2; let way = way0, low = 0;
  const h = $("h2", to), real = h && !$("[data-fit]", h) && h.offsetWidth > 0;
  if (real) {
    const cs = getComputedStyle(h), r = place(h, to); r.y += to.scrollTop; const size = parseFloat(cs.fontSize), box = add(front, { left: 0, top: 0, width: r.w + "px", transformOrigin: "0 0" }, "goal");
    const put = color => { const c = add(box, { color, fontSize: size + "px", lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, textTransform: cs.textTransform, whiteSpace: cs.whiteSpace, textAlign: cs.textAlign }); c.innerHTML = h.innerHTML; return c; };
    const one = put(C.lime), two = put(cs.color), q = one.getBoundingClientRect(), tw = Math.max(1, ...$$(".w", one).map(w => w.getBoundingClientRect().right - q.left)), th = q.height;
    /* буквы рисуем сразу крупными, а на место они уменьшаются: так они всегда чёткие */
    const z = Math.max(1, Math.min(1.7, room / tw, H * .6 / th)); box.style.width = r.w * z + "px"; [one, two].forEach(c => { c.style.fontSize = size * z + "px"; if (cs.lineHeight !== "normal") c.style.lineHeight = parseFloat(cs.lineHeight) * z + "px"; if (cs.letterSpacing !== "normal") c.style.letterSpacing = parseFloat(cs.letterSpacing) * z + "px"; });
    low = Math.max(0, th * z / 2 - row * .45); way = way0 + low;
    const x0 = PAD(), y0 = (H - th * z) / 2, D = T3 - T0, at = (x, y, s) => `translate3d(${x}px,${y}px,0) scale(${s})`;
    box.animate([{ transform: at(x0, y0 - way, 1), easing: ride }, { transform: at(x0, y0, 1), offset: (T1 - T0) / D, easing: "linear" }, { transform: at(x0, y0, 1), offset: (T2 - T0) / D, easing: "cubic-bezier(.55,0,.15,1)" }, { transform: at(r.x, r.y, 1 / z) }], { duration: D, delay: T0, fill: "both" });
    one.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: T2 + 200, fill: "both" }); two.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: T2 + 200, fill: "both" });
    /* настоящий заголовок ждёт, пока его копия сядет ровно на него */
    held = h.animate([{ opacity: 0 }, { opacity: 0 }], { duration: T3 + 20 }); root.classList.add("fx-j");
  } else {
    const t = name(b), w = add(front, { left: PAD() + "px", color: C.lime }, "say-l"); pen.font = '700 100px "Benzin"';
    const px = Math.min(H * .2, room / (pen.measureText(t.toUpperCase()).width / 100) * .97); Object.assign(w.style, { fontSize: px + "px", top: H / 2 - px / 2 + "px", height: px + "px" }); w.textContent = t;
    w.animate([{ transform: `translate3d(0,${-way}px,0)` }, { transform: "none" }], { duration: T1 - T0, delay: T0, easing: ride, fill: "both" });
    w.animate([{ transform: "none", opacity: 1 }, { transform: `translate3d(0,${H * .3}px,0)`, opacity: 0 }], { duration: 320, delay: T2, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" });
  }
  later(() => { front.replaceChildren(); front.style.zIndex = ""; }, 2010);
  /* пропущенные: белые и полупрозрачные, проносятся мимо и гаснут, когда нужное встало */
  skip.forEach((t, k) => {
    pen.font = '700 100px "Benzin"'; const px = Math.min(phone ? 34 : innerWidth * .05, room / (pen.measureText(t).width / 100) * .97), y = H / 2 + low + (k + 1) * row - px / 2;
    const x = add(front, { top: y + "px", height: px + "px", left: PAD() + "px", color: C.white, fontSize: px + "px", textTransform: "none" }, "say-l"); x.textContent = t;
    x.animate([{ transform: `translate3d(0,${-way}px,0)` }, { transform: "none" }], { duration: T1 - T0, delay: T0, easing: ride, fill: "both" });
    x.animate([{ opacity: 0 }, { opacity: .5, offset: .18 }, { opacity: .5, offset: .45 }, { opacity: 0 }], { duration: T1 - T0, delay: T0, fill: "both" });
  });
  return open(660, 1480);
};

/* ---------- «Кто такой резидент»: знак растёт на весь экран (film.js, отдельный поток) ---------- */
const film = (() => {
  let cv = null, send = null, state = "", hide = 0; const end = 2000;
  const box = () => ({ w: innerWidth, h: innerHeight, px: Math.min(devicePixelRatio || 1, phone ? 1.5 : 1) });
  const prep = () => {
    if (state || P2) return; state = "wait"; const d = $(".brand svg path").getAttribute("d"), layer = add(document.body, {}, "fx flk"); layer.setAttribute("aria-hidden", "true"); cv = document.createElement("canvas"); cv.className = "swarm"; cv.style.visibility = "hidden"; layer.append(cv);
    const set = ok => { state = ok ? "ok" : "no"; }, here = () => { const x = document.createElement("script"); x.src = "film.js"; x.onerror = () => set(false); x.onload = () => { const F = MMFilm(cv, d); send = F; F({ warm: 1, ...box() }); set(true); }; document.head.append(x); };
    let w = null, given = false; try { if (cv.transferControlToOffscreen && window.Worker) w = new Worker("film.js"); } catch (e) {} if (!w) return here();
    const bad = () => { if (given) return; given = true; w.terminate(); here(); }, t = setTimeout(bad, 2500); w.onerror = bad;
    w.onmessage = e => { if (given) return; clearTimeout(t); if (!e.data.can) return bad(); given = true; const c = cv.transferControlToOffscreen(); send = x => w.postMessage(x); w.postMessage({ cv: c, d }, [c]); send({ warm: 1, ...box() }); set(true); };
    w.postMessage({ ask: 1 });
  };
  const stop = () => { if (state !== "ok") return; clearTimeout(hide); send({ stop: 1 }); cv.style.visibility = "hidden"; };
  const go = () => { cv.style.visibility = "visible"; send({ run: performance.timeOrigin + performance.now() + 20, ...box() }); clearTimeout(hide); hide = setTimeout(stop, end + 120); return open(1030, 1230); };
  return { prep, stop, go, can: () => state === "ok" };
})();

/* ---------- «Каждый оставляет свой след»: ленты участников складываются во флаг, а потом изгибаются и становятся теми самыми лентами на фото (flag-gl.js) ---------- */
const flag = (() => {
  let cv = null, send = null, state = "";
  const px = () => Math.min(devicePixelRatio || 1, phone ? 1.5 : 1), box = () => ({ w: innerWidth, h: innerHeight, px: px() });
  /* готовим заранее, за слайд до перехода */
  const prep = () => {
    if (state || lite || P2) return; state = "wait"; const pic = new Image(); pic.src = "img/lenty-gl.webp"; pic.decode().then(() => window.createImageBitmap ? createImageBitmap(pic) : pic).then(make, () => { state = "no"; });
  };
  const make = pic => {
    const svg = $(".brand svg"), o = { n: phone ? 12 : 18, d: $("path", svg).getAttribute("d"), vb: svg.getAttribute("viewBox").split(" ").map(Number).slice(2), pic };
    const layer = add(document.body, {}, "fx flk"); layer.setAttribute("aria-hidden", "true"); cv = document.createElement("canvas"); cv.className = "swarm"; layer.append(cv);
    const set = ok => { state = ok ? "ok" : "no"; };
    const here = () => { const s = document.createElement("script"); s.src = "flag-gl.js"; s.onerror = () => set(false); s.onload = async () => { let F = null; try { F = await FlagGL(cv, o); if (F) await F.warm(box()); } catch (e) { F = null; } if (F) send = m => m.stop ? F.stop() : m.warm ? F.warm(m) : F.run(m); set(!!F); }; document.head.append(s); };
    let w = null, given = false; try { if (cv.transferControlToOffscreen && window.Worker) w = new Worker("flag-gl.js"); } catch (e) {} if (!w) return here();
    const bad = () => { if (given) return set(false); given = true; w.terminate(); here(); }, t = setTimeout(() => { if (!given) bad(); }, 2500);
    w.onerror = bad;
    w.onmessage = e => { const m = e.data; if (m.ready !== undefined) return set(m.ready); if (given) return; clearTimeout(t); if (!m.can) return bad(); given = true; const c = cv.transferControlToOffscreen(); send = x => w.postMessage(x); w.postMessage({ cv: c, o, m: box() }, [c]); };
    w.postMessage({ ask: 1 });
  };
  let hide = 0; const stop = () => { if (state !== "ok") return; clearTimeout(hide); send({ stop: 1 }); cv.style.visibility = "hidden"; };
  /* где на фото рука с лентами и какой длины связка */
  const hand = s => {
    const i = $(".pic", s), r = place(i, s), nw = +i.getAttribute("width"), nh = +i.getAttribute("height"), k = Math.max(r.w / nw, r.h / nh), [ox, oy] = getComputedStyle(i).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    const x = r.x + (r.w - nw * k) * ox, y = r.y + (r.h - nh * k) * oy; return { hand: [x + nw * k * .8, y + nh * k * .31, nh * k * .36], spot: [x + 812 * k, y + 380 * k, k] };
  };
  const go = (to, dir) => {
    const back = dir < 0 ? 1 : 0, T = 1.3, end = back ? 2.42 : 3.2, at = back ? 1880 : 1980;
    cv.style.visibility = "visible"; send(Object.assign(box(), back ? { hand: [0, 0, 1] } : hand(to), { back, T, end, t0: performance.timeOrigin + performance.now() + 20 })); clearTimeout(hide); hide = setTimeout(stop, end * 1000 + 120);
    return open(1180, at);
  };
  addEventListener("resize", () => { if (state === "ok") setTimeout(() => send(Object.assign(box(), { warm: 1 })), 400); });
  return { prep, stop, go, can: () => state === "ok" && !lite };
})();
/* ---------- «Выдохни»: шёлк из лент закрывает экран и собирается в карточку с видео (silk.js) ---------- */
const silk = (() => {
  let cv = null, send = null, state = "", hide = 0;
  const box = () => ({ w: innerWidth, h: innerHeight, px: Math.min(devicePixelRatio || 1, phone ? 1.5 : 1), n: phone ? 5 : 7 });
  /* где кадр стоит на слайде */
  const plan = (s, back) => { const i = $(".pic", s), r = place(i, s); return Object.assign(box(), { back, slot: [r.x, r.y, r.w, r.h], rad: parseFloat(getComputedStyle(i).borderTopLeftRadius) || 0, land: 1.16, end: back ? 2 : 2.66 }); };
  const prep = () => {
    if (state || lite || P2) return; const s = $(".scene.rest"), i = s && $(".pic", s); if (!i) return; state = "wait";
    try {
      const layer = add(document.body, {}, "fx flk"), set = ok => { state = ok ? "ok" : "no"; }, warm = Object.assign(plan(s, 0), { warm: 1 }); layer.setAttribute("aria-hidden", "true"); cv = document.createElement("canvas"); cv.className = "swarm"; layer.append(cv);
      const here = () => { const x = document.createElement("script"); x.src = "silk.js"; x.onerror = () => set(false); x.onload = async () => { try { send = await MMSilk(cv); if (send) send(warm); } catch (e) { send = null; } set(!!send); }; document.head.append(x); };
      let w = null, given = false; try { if (cv.transferControlToOffscreen && window.Worker) w = new Worker("silk.js"); } catch (e) {} if (!w) return here();
      const bad = () => { if (given) return set(false); given = true; w.terminate(); here(); }, t = setTimeout(() => { if (!given) bad(); }, 2500); w.onerror = bad;
      w.onmessage = e => { const q = e.data; if (q.ready !== undefined) return set(q.ready); if (given) return; clearTimeout(t); if (!q.can) return bad(); given = true; const c = cv.transferControlToOffscreen(); send = x => w.postMessage(x); w.postMessage({ cv: c, m: warm }, [c]); };
      w.postMessage({ ask: 1 });
    } catch (e) { state = "no"; }
  };
  const stop = () => { if (state !== "ok") return; clearTimeout(hide); send({ stop: 1 }); cv.style.visibility = "hidden"; };
  const go = (s, dir) => { const m = plan(s, dir < 0 ? 1 : 0); m.t0 = performance.timeOrigin + performance.now() + 20; cv.style.visibility = "visible"; send(m); clearTimeout(hide); hide = setTimeout(stop, m.end * 1000 + 160); return dir < 0 ? open(1180, 1420) : open(1130, 1640); };
  return { prep, stop, go, can: () => state === "ok" && !lite };
})();
/* если первые переходы идут рывками, дальше обходимся без шлейфа из фото */
const watch = () => {
  const f = []; let p = 0;
  const t = n => { if (p) f.push(n - p); p = n; if (f.length < 40) requestAnimationFrame(t); else if (f.sort((a, b) => a - b)[30] > 46) lite = true; };
  requestAnimationFrame(t);
};

/* ---------- фото прилетает: за ним шлейф цветных карточек ---------- */
const place = (el, s) => { let x = 0, y = -s.scrollTop, e = el; while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
const PHOTO = [[".rest .pic", 1], [".who .duo img", -1], [".sale .deal img", -1], [".trace:not(.rest) .pic", -1]];
const fly = (s, wait) => {
  const p = PHOTO.find(q => s.matches(q[0].split(" ")[0]) && $(q[0], s)), img = p && $(p[0], s); if (!img || lite) return;
  const r = place(img, s); if (r.w < 40 || r.y > innerHeight || !img.complete || !img.naturalWidth) return;
  const cs = getComputedStyle(img), n = phone ? 5 : 7, dur = 850, gap = phone ? 55 : 60, tint = [C.orange, C.blue, C.lime].filter(c => c !== C[s.dataset.bg]);
  /* до вылета карточки целиком за краем экрана и не видны */
  const x0 = p[1] > 0 ? -(r.x + r.w * .95) : innerWidth - r.x + r.w * .1, y0 = innerHeight * .45;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, d = add(back, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", borderRadius: cs.borderRadius, background: tint[i % tint.length] }, "card");
    if (last) { const m = new Image(); m.decoding = "sync"; m.src = img.currentSrc || img.src; m.alt = ""; m.style.objectFit = cs.objectFit; m.style.objectPosition = cs.objectPosition; d.append(m); }
    d.animate([{ transform: `translate3d(${x0}px,${y0}px,0) rotate(${p[1] * -26}deg) scale(.35)`, opacity: 0 }, { opacity: 1, offset: .04 }, { transform: `translate3d(${x0 * .32}px,${-r.h * .1}px,0) rotate(${p[1] * 8}deg) scale(.8)`, opacity: 1, offset: .42 }, { transform: "none", opacity: 1 }],
      { duration: dur, delay: wait + i * gap, easing: "cubic-bezier(.3,.1,.15,1)", fill: "both" });
  }
  const end = wait + (n - 1) * gap + dur, host = img.closest(".rise") || img; dispatchEvent(new CustomEvent("mm-pic", { detail: { img, at: end + 40 } }));
  /* карточки убираем только когда настоящее фото уже видно, иначе оно моргнёт */
  const cards = [...back.children];
  host.animate([{ opacity: 0 }, { opacity: 0 }], { duration: end + 30 }).onfinish = () => requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach(x => x.replaceWith())));
};

/* ---------- скидка: «100%» разрезается пополам, половины разъезжаются, из разреза выходит «−50%» ----------
   full: «100%» стоит целиком и ждёт. slam: человек листнул (событие mm-cut из reveal.js), режем */
const full = (s, wait) => {
  const p = $(".pct", s); if (!p) return null; $$(".halves", p).forEach(x => x.replaceWith());
  const box = add(p, {}, "halves"), parts = [0, 1].map(i => { const d = add(box, {}, "half h" + i); d.textContent = "100%"; return d; }), line = add(box, {}, "knife");
  box.setAttribute("aria-hidden", "true");
  parts.forEach(d => d.animate([{ transform: "translate3d(0,24%,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: wait, easing: OUT, fill: "backwards" }));
  line.style.transform = "scaleX(0)"; line.style.visibility = "hidden"; return box;
};
const slam = s => {
  const p = $(".pct", s), t = p && $(".w>span", p); if (!t) return;
  const box = $(".halves", p) || full(s, 0), parts = $$(".half", box), line = $(".knife", box), cutAt = 240, far = innerWidth * 1.1;
  parts.forEach(x => x.getAnimations().forEach(q => q.finish()));
  parts.forEach((d, i) => {
    const z = i ? 1 : -1;
    d.animate([{ transform: "none", easing: OUT }, { transform: `translate3d(${z * 5}%,${z * 5}%,0)`, offset: .3, easing: IN }, { transform: `translate3d(${z * far}px,${z * 5}%,0)` }], { duration: 760, delay: cutAt, fill: "forwards" });
  });
  line.style.visibility = ""; box.classList.add("apart");
  line.animate([{ transform: "scaleX(0)", transformOrigin: "0 50%", easing: BOTH }, { transform: "scaleX(1)", transformOrigin: "0 50%", offset: .5 }, { transform: "scaleX(1)", transformOrigin: "100% 50%", offset: .51, easing: BOTH }, { transform: "scaleX(0)", transformOrigin: "100% 50%" }], { duration: 520, delay: cutAt - 220, fill: "both" });
  t.animate([{ transform: "scale(.82)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 720, delay: cutAt + 430, easing: OUT, fill: "backwards" });
  /* «до 10 января» проявляется следом буква за буквой: целиком, без линии, из-за которой они бы выезжали */
  const d = $(".till .w>span", s);
  if (d) {
    if (!d.firstElementChild) d.replaceChildren(...[...d.textContent].map(c => { const x = document.createElement("span"); x.className = "lt"; x.textContent = c; return x; }));
    $$(".lt", d).forEach((x, i) => x.animate([{ transform: "translate3d(0,42%,0) rotate(5deg)", opacity: 0 }, { transform: "translate3d(0,-5%,0) rotate(-1deg)", opacity: 1, offset: .62 }, { transform: "none", opacity: 1 }], { duration: 760, delay: cutAt + 640 + i * 38, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" }));
  }
  later(() => box.replaceWith(), cutAt + 1200);
};

/* ---------- плитки ---------- */
const flip = (s, wait) => s.blocks ? 0 : $$(".tiles li, .steps li", s).forEach((x, i) => x.animate(
  [{ transform: "perspective(700px) rotateX(-95deg) translateY(30px)", opacity: 0 }, { transform: "perspective(700px) rotateX(16deg)", opacity: 1, offset: .6 }, { transform: "perspective(700px) rotateX(-5deg)", offset: .82 }, { transform: "none", opacity: 1 }],
  { duration: 820, delay: wait + 260 + i * 95, easing: "ease-out", fill: "backwards" }));

/* ---------- первый экран: буквы подпрыгивают, компания вместе с ними ---------- */
const hero = $(".hero"), crew = $(".hero .crew picture");
const land = wait => $$(".hero .giant .ch").forEach((x, i) => x.animate([{ translate: "0 70%", rotate: `${i % 2 ? 14 : -14}deg`, opacity: 0 }, { translate: "0 -14%", rotate: `${i % 2 ? -4 : 4}deg`, opacity: 1, offset: .55 }, { translate: "0 4%", rotate: "0deg", offset: .8 }, { translate: "0 0", rotate: "0deg", opacity: 1 }], { duration: 900, delay: wait + i * 65, easing: "ease-out", fill: "backwards" }));
setInterval(() => {
  if (P2 || here !== hero || document.hidden || $(".sheet,.vbox")) return;
  $$(".hero .giant .ch").forEach((x, i) => x.animate([{ translate: "0 0", easing: "cubic-bezier(.2,.6,.4,1)" }, { translate: "0 -13%", offset: .45, easing: "cubic-bezier(.6,0,.8,.4)" }, { translate: "0 0", offset: .8 }, { translate: "0 0" }], { duration: 620, delay: i * 60 }));
  if (crew) { crew.style.transformOrigin = "50% 100%"; crew.animate([{ scale: "1 1", easing: "ease-out" }, { scale: "1 1.045", easing: "ease-in" }, { scale: "1 .99" }, { scale: "1 1" }], { duration: 640, delay: 200 }); }
}, 5200);

/* ---------- фото резидента меняется полосами ---------- */
addEventListener("mm-photo", e => {
  const { box, old } = e.detail, src = old && $("canvas", old); if (!src || !box.closest(".scene.on")) return;
  if (phone) { /* телефон: прошлое фото уезжает целиком, новое уже стоит под ним. Двигаются только два слоя, новых холстов нет */
    const cur = $("picture.on", box), d = e.detail.dir || 1; $$("picture", box).forEach(x => { x.getAnimations().forEach(a => a.cancel()); x.classList.remove("out"); }); if (!cur || cur === old) return;
    box.classList.add("slice"); old.classList.add("out");
    cur.animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 620, easing: OUT });
    const a = old.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(0,${-101 * d}%,0)` }], { duration: 520, easing: BOTH, fill: "forwards" });
    a.onfinish = () => { old.classList.remove("out"); a.cancel(); if (!$("picture.out", box)) box.classList.remove("slice"); };
    return;
  }
  $$(".strip", box).forEach(x => x.remove());
  const n = phone ? 4 : 5, all = [], W = src.width;
  box.classList.add("slice");
  for (let i = 0; i < n; i++) {
    const s = document.createElement("canvas"), x = Math.floor(i * W / n), w = Math.min(W - x, Math.ceil(W / n) + 1); s.className = "strip"; s.width = w; s.height = src.height; s.style.left = x / W * 100 + "%"; s.style.width = w / W * 100 + "%";
    s.getContext("2d").drawImage(src, -x, 0); box.append(s);
    s.animate([{ transform: "none" }, { transform: `translate3d(0,${i % 2 ? 101 : -101}%,0)` }], { duration: 640, delay: i * 55, easing: BOTH, fill: "both" }); all.push(s);
  }
  const now = $("picture.on canvas", box); if (now) now.animate([{ scale: "1.18" }, { scale: "1" }], { duration: 1100, easing: OUT });
  setTimeout(() => { all.forEach(x => x.remove()); if (!$(".strip", box)) box.classList.remove("slice"); }, 640 + n * 55 + 30);
});

/* ---------- кнопки тянутся за курсором ---------- */
if (hover && !P2) $$(".btn").forEach(b => {
  b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 10}px`; });
  b.addEventListener("pointerleave", () => { b.style.translate = ""; });
});

/* ---------- включение ---------- */
let wait = 0, seen = 0, flown = false, soon = 0;
/* пока человек читает, готовим соседние экраны: фото раскодированы, буквы для птиц посчитаны */
const order = $$("main .scene");
const ahead = s => {
  mmLater(null, "near");
  if (!P2) { const i = order.indexOf(s); mmLater(film.prep); if (i < 4) mmLater(silk.prep); mmLater(flag.prep); }
  [s.nextElementSibling, s.previousElementSibling].forEach(x => {
    if (!x || !x.matches(".scene")) return;
    $$("img", x).forEach(i => mmLater(() => { if (i.offsetParent === null) return; i.loading = "eager"; return i.decode ? Promise.race([i.decode(), new Promise(r => setTimeout(r, 1500))]) : null; }, "near"));
    const deep = x === s.nextElementSibling ? x : s; if (window.MMFlock && birds(deep)) { mmLater(() => MMFlock.prep(s), "near"); mmLater(() => MMFlock.prep(x, key(deep) ? WORDS[key(deep)][tongue()] : null, deep.dataset.bg), "near"); }
  });
};
/* открыл меню или навёл на точки: фото всех слайдов начинают загружаться заранее */
const fetchAll = () => $$("main img[loading=lazy]").forEach(i => { i.loading = "eager"; });
[$(".burger"), $(".dots")].forEach(x => x && ["pointerenter", "click", "focusin"].forEach(k => x.addEventListener(k, fetchAll, { once: true })));
addEventListener("scene-go", e => {
  const { from, to, dir, far, menu } = e.detail;
  timers.forEach(clearTimeout); timers = []; if (window.MMFlock) MMFlock.stop(); front.replaceChildren(); front.style.zIndex = ""; back.replaceChildren(); flag.stop(); film.stop(); silk.stop(); $$(".halves").forEach(x => { if (!from.contains(x)) x.replaceWith(); }); root.classList.remove("fx-on", "fx-w", "fx-s", "fx-m", "fx-f", "fx-r", "fx-j"); if (held) { held.cancel(); held = null; }
  if (far && dir) { flown = false; root.classList.add("fx-on", "fx-m"); wait = leap(from, to, dir, menu); header(wait); if (seen++ < 2) watch(); return; }
  const fl = dir ? swarm(from, to, dir) : 0; flown = !!fl; if (fl) { root.classList.add("fx-on", "fx-s"); wait = fl; if (seen++ < 2) watch(); return; }
  const k = dir ? kind(from, to, dir) : "";
  wait = 60; if (k) { root.classList.add("fx-on"); root.classList.add("fx-m"); if (k === "words") root.classList.add("fx-w"); if (k === "sign") wait = film.go(); else if (k === "silk") { root.classList.add("fx-r"); wait = silk.go(dir > 0 ? to : from, dir); } else if (k === "flag") { root.classList.add("fx-f"); wait = flag.go(to, dir); } else wait = bands(k, dir > 0 ? to : from, from); header(k === "flag" ? 1240 : k === "silk" ? 1230 : wait); if (seen++ < 2) watch(); }
});
addEventListener("scene", e => {
  const s = here = e.detail.el, next = s.nextElementSibling;
  dispatchEvent(new CustomEvent("mm-calm", { detail: wait + 700 }));
  clearTimeout(soon); soon = setTimeout(() => ahead(s), wait + 500);
  if (P2) return;
  if (!(root.classList.contains("fx-f") && s.matches(".trace")) && !(root.classList.contains("fx-r") && s.matches(".rest"))) fly(s, wait); flip(s, wait); if (s.id === "sale" && (e.detail.dir >= 0 || e.detail.far)) full(s, wait); if (s === hero && !flown) { if (hover && e.detail.dir < 0 && !e.detail.far) $("h1", hero).animate([{ transform: "scale(7)", opacity: 0 }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1 }], { duration: 800, delay: 120, easing: "cubic-bezier(.1,.6,.3,1)", fill: "backwards" }); else land(wait); }
});

addEventListener("mm-cut", e => slam(e.detail));
/* листнули назад: половины возвращаются с краёв и снова складываются в «100%» */
addEventListener("mm-join", e => { const box = full(e.detail, 0); if (box) { box.classList.add("apart"); setTimeout(() => box.classList.remove("apart"), 640); } if (box) $$(".half", box).forEach((d, i) => { d.getAnimations().forEach(q => q.cancel()); d.animate([{ transform: `translate3d(${(i ? 1 : -1) * innerWidth * 1.1}px,${i ? 5 : -5}%,0)` }, { transform: "none" }], { duration: 620, easing: OUT, fill: "backwards" }); }); }); if (here && here.id === "sale") full(here, 0);

/* ---------- первое открытие ---------- */
/* одна птица ведёт за собой «Спорт проще, когда ты», к ней со всех сторон слетается стая и собирается в «не один», потом появляется остальное */
const SWIFT = "M50 0C46 8 34 11 22 11 20 42 2 80-30 100-18 66-6 34-12 12-34 9-60 14-74 22L-50 0-74-22C-60-14-34-9-12-12-6-34-18-66-30-100 2-80 20-42 22-11 34-11 46-8 50 0Z";
const intro = async () => {
  const line = $(".k", hero), word = $(".giant", hero), man = $(".cut", hero), info = $(".foot-t", hero), rib = $(".ribbon", hero), top = $(".top"), dots = $(".dots"), all = [];
  const done = () => { root.classList.remove("intro-go"); dispatchEvent(new Event("mm-open")); };
  let over = false; const keys = ["wheel", "touchstart", "pointerdown", "keydown"];
  const skip = () => { if (over) return; over = true; keys.forEach(k => removeEventListener(k, skip)); root.classList.remove("intro"); all.forEach(a => { try { a.finish(); } catch (e) {} }); if (window.MMFlock) MMFlock.stop(); done(); };
  keys.forEach(k => addEventListener(k, skip, { passive: true })); addEventListener("scene-go", skip, { once: true });
  const pic = $("img", man), nap = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, window.MMFlock ? MMFlock.ready : 0, pic.decode ? pic.decode().catch(() => {}) : 0]), nap(2200)]);
  if (over) return;
  /* всё тяжёлое делаем до начала, пока экран ещё пустой: буквы, точки стаи, холст. Сам первый экран уже нарисован почти прозрачным (.intro в site.css), поэтому вступление только двигает готовое */
  if (!line.firstElementChild) line.innerHTML = line.textContent.split(/( )/).map(t => t === " " ? " " : `<span class="wd">${t}</span>`).join("");
  root.classList.add("intro-go"); if (window.MMFlock) { MMFlock.prep(hero); MMFlock.wake(); } await nap(260);
  /* ждём, пока браузер закончит загрузку и кадры пойдут ровно, но не дольше секунды */
  await new Promise(r => { const t0 = performance.now(); let p = t0, ok = 0; const f = () => { const n = performance.now(); ok = n - p < 26 ? ok + 1 : 0; p = n; ok > 7 || n - t0 > 1000 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); }); if (over) return;
  const play = (el, k, o) => { if (el) all.push(el.animate(k, Object.assign({ easing: OUT, fill: "backwards" }, o))); };
  const ready = window.MMFlock ? MMFlock.gather(hero, .5) : 0, T = (ready || .95) * 1000, r = line.getBoundingClientRect(), wd = $$(".wd", line);
  wd.forEach((x, i) => play(x, [{ transform: "translate3d(-.5em,.9em,0) rotate(6deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: 170 + i * 620 / wd.length }));
  const far = Math.min(innerWidth * .9, $$(".wd", line).pop().getBoundingClientRect().right), s = phone ? 46 : 78, b = add(front, { left: 0, top: r.top + r.height / 2 - s / 2 + "px", width: s + "px", height: s + "px" }, "lone");
  b.innerHTML = `<svg viewBox="-104 -104 208 208"><path d="${SWIFT}"/></svg>`;
  const g = word.getBoundingClientRect(), dy = g.top + g.height * .5 - r.top;
  play(b, [{ transform: `translate3d(${-s * 1.5}px,${-s * .5}px,0) rotate(8deg)`, easing: "cubic-bezier(.3,.1,.6,1)" }, { transform: `translate3d(${far + s * .2}px,${-s * .1}px,0) rotate(-6deg)`, offset: .62, easing: "cubic-bezier(.4,0,.8,.6)" }, { transform: `translate3d(${Math.min(innerWidth - s, far + s)}px,${dy * .45}px,0) rotate(80deg) scale(.8)`, offset: .8, easing: "linear" }, { transform: `translate3d(${g.left + g.width * .6}px,${dy}px,0) rotate(170deg) scale(.2)` }], { duration: 1350, delay: 60, easing: "linear", fill: "both" });
  play(b.firstChild, [{ transform: "scaleY(1)" }, { transform: "scaleY(.42)" }, { transform: "scaleY(1)" }], { duration: 210, iterations: 7, easing: "ease-in-out" });
  all[all.length - 2].onfinish = () => b.remove();
  if (ready) play(word, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: T - 60, easing: "linear" }); else land(500);
  play(man, [{ transform: "translate3d(0,34%,0)", opacity: 0 }, { opacity: 1, offset: .45 }, { transform: "none", opacity: 1 }], { duration: 900, delay: T + 60 });
  play(info, [{ transform: "translate3d(0,30px,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 650, delay: T + 240 });
  play(rib, [{ transform: "translate3d(0,100%,0)" }, { transform: "none" }], { duration: 700, delay: T + 330 });
  [top, dots, $(".stick"), ...$$(".sky")].forEach(x => play(x, [{ opacity: 0, offset: 0 }], x.matches(".sky") ? { duration: 1900, delay: T + 380, easing: "ease-in-out" } : { duration: 450, delay: T + 380 }));
  root.classList.remove("intro");
  dispatchEvent(new CustomEvent("mm-calm", { detail: T + 900 }));
  setTimeout(() => { if (over) return; keys.forEach(k => removeEventListener(k, skip)); over = true; done(); }, T + 1200);
};
if (here === hero && !P2 && root.classList.contains("intro")) intro(); else { root.classList.remove("intro"); if (here === hero && !P2) land(0); }
if (here) setTimeout(() => ahead(here), 3200);
})();
