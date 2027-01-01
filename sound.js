/* Звуки к движению. Это нарезки настоящих записей (папка snd/, источники в snd/README.md): ткань, бумага, дерево, мяч, крылья.
   Включаются только по кнопке с динамиком, выбор запоминается. Записи (snd/samples.js) скачиваются, только когда звук включили. */
(() => {
"use strict";
const root = document.documentElement, AC = window.AudioContext || window.webkitAudioContext; if (!root.classList.contains("deck") || !AC) return;
const $ = s => document.querySelector(s);
/* на одно движение несколько записей по очереди, чтобы звук не повторялся */
const SET = { lenta: ["lenta1", "lenta2", "lenta3"], list: ["list1", "list2", "list3"], plitka: ["plitka1", "plitka2", "plitka3"], krylya: ["krylya"], foto: ["foto"], razrez: ["razrez"], myach: ["myach"] };
let on = false, A = null, out = null, load = null, live = [], step = 0, job = 0; const buf = {}, turn = {};
try { on = localStorage.getItem("mm-snd") === "1"; } catch (e) {}
const build = () => { A = new AC(); out = A.createGain(); out.gain.value = .9; out.connect(A.destination); };
const fetchAll = () => load || (load = new Promise((ok, no) => { const x = document.createElement("script"); x.src = "snd/samples.js"; x.onload = ok; x.onerror = no; document.head.append(x); })
  .then(() => Promise.all(Object.entries(window.MMSamples).map(([n, b64]) => new Promise((ok, no) => A.decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, ok, no)).then(b => { buf[n] = b; }))))
  .catch(() => { load = null; }));
const play = (name, at = 0, loud = 1, rate = 1) => {
  const k = turn[name] = ((turn[name] ?? -1) + 1) % SET[name].length, b = buf[SET[name][k]]; if (!b) return;
  const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.value = loud;
  s.connect(g); g.connect(out); s.start(A.currentTime + Math.max(0, at)); const x = { s, g }; live.push(x); s.onended = () => { live = live.filter(y => y !== x); };
};
/* листнули дальше: то, что ещё не отзвучало, быстро и мягко гаснет */
const hush = () => { const t = A.currentTime; live.forEach(({ s, g }) => { g.gain.setTargetAtTime(0, t, .035); try { s.stop(t + .2); } catch (e) {} }); };
const ready = () => on && A && A.state === "running" && !document.hidden && !$(".vbox");
const sec = k => parseFloat(root.style.getPropertyValue(k)) || 0;
addEventListener("scene", e => {
  step = 0; if (!ready() || !e.detail.dir) return; hush();
  const { dir, far, el } = e.detail, has = c => root.classList.contains(c), r = dir < 0 ? .93 : 1, sw = has("fx-on") ? sec("--sw") || .6 : .3;
  if (has("fx-s")) { play("krylya", .05, .9, r); play("krylya", .75, .6, r * .88); }
  else if (!has("fx-m")) play("lenta", 0, .7, r);
  else {
    const sc = sec("--sc") || sw * .7;
    play("lenta", sc - .5, .9, r); play("lenta", sw - .12, .6, r * .9);
    if (far) { play("list", .62, .5, r); play("list", .86, .6, r * 1.05); play("plitka", 1.78, .7); }
  }
  /* «100%» разрезают, как лист бумаги, и на место встаёт «−50%» */
  if (el.id === "sale") { play("razrez", sw + .66, 1); play("myach", sw + 1.36, .8); }
});
addEventListener("mm-beat", e => {
  if (!ready()) return; const n = e.detail.name;
  if (n === "swap") play("list", .03, 1, e.detail.dir < 0 ? .92 : 1); else if (n === "card") play("list", 0, .6, .9); else play("plitka", .1, .9, 1 + Math.min(step++, 4) * .045);
});
addEventListener("mm-photo", () => { if (ready()) play("foto", 0, .9); });

/* кнопка: на компьютере в шапке, на телефоне в меню */
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.600L12.500 19V5L7.600 9.500Z"/><path class="wv" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="no" d="m16 9.500 5 5m0-5-5 5"/></svg>';
const TXT = { ru: ["Включить звук", "Выключить звук"], ro: ["Pornește sunetul", "Oprește sunetul"], en: ["Turn sound on", "Turn sound off"] };
const mk = cls => { const b = document.createElement("button"); b.type = "button"; b.className = "snd " + cls; b.innerHTML = ICON + "<span></span>"; b.addEventListener("click", () => set(!on)); return b; };
const all = [mk("right"), mk("in")], show = () => all.forEach(b => { const t = (TXT[root.lang] || TXT.ru)[on ? 1 : 0]; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", t); b.lastChild.textContent = t; });
const wake = () => { if (!on) return; if (!A) build(); fetchAll(); if (A.state !== "running") A.resume(); };
const set = v => { on = v; try { localStorage.setItem("mm-snd", v ? "1" : "0"); } catch (e) {} show(); clearTimeout(job); if (v) { wake(); Promise.all([A.resume(), fetchAll()]).then(() => { if (ready()) { play("list", 0, 1); play("plitka", .16, .9); } }); } else if (A) { hush(); job = setTimeout(() => { if (!on) A.suspend(); }, 260); } };
$(".burger").before(all[0]); const m = $(".menu .mlnk"); if (m) m.before(all[1]);
show(); addEventListener("mm-text", show);
/* браузер разрешает звук только после первого нажатия */
["pointerdown", "keydown", "touchend"].forEach(k => addEventListener(k, wake, { passive: true }));
})();
