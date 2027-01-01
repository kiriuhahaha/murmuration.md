/* Мягкие звуки к движению: воздух при смене слайда, тихие ноты, когда раскрываются плитки и кнопки, лёгкое касание под слова.
   Включаются только по кнопке с динамиком, выбор запоминается. Звуки рождаются в браузере, скачивать нечего. */
(() => {
"use strict";
const root = document.documentElement; if (!root.classList.contains("deck") || !(window.AudioContext || window.webkitAudioContext)) return;
const $ = s => document.querySelector(s);
let on = false, A = null, out = null, air = null, lastWord = 0, step = 0;
try { on = localStorage.getItem("mm-snd") === "1"; } catch (e) {}
/* общий выход: мягкий верх и небольшой зал */
const build = (C = window.AudioContext || window.webkitAudioContext, ctx = null) => {
  A = ctx || new C(); const R = A.sampleRate;
  out = A.createGain(); out.gain.value = .8; const soft = A.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 5200; out.connect(soft);
  const hall = A.createConvolver(), ir = A.createBuffer(2, R * 1.1, R); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; p += ((Math.random() * 2 - 1) - p) * (.5 - .4 * t); d[i] = p * Math.pow(1 - t, 3.2); } } hall.buffer = ir;
  const wet = A.createGain(); wet.gain.value = .32; soft.connect(A.destination); soft.connect(hall); hall.connect(wet); wet.connect(A.destination);
  /* розовый шум: как воздух, без шипения */
  air = A.createBuffer(1, R * 3, R); const d = air.getChannelData(0); let a = 0, b = 0, c = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = .997 * a + .03 * w; b = .963 * b + .08 * w; c = .57 * c + .3 * w; d[i] = (a + b + c) * .5; }
};
const whoosh = (len, at, loud, hi) => {
  const t = A.currentTime + at, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner ? A.createStereoPanner() : A.createGain();
  s.buffer = air; s.loop = true; f.type = "bandpass"; f.Q.value = .9; f.frequency.setValueAtTime(190, t); f.frequency.exponentialRampToValueAtTime(hi, t + len * .45); f.frequency.exponentialRampToValueAtTime(240, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + len * .42); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  if (p.pan) { p.pan.setValueAtTime(-.35, t); p.pan.linearRampToValueAtTime(.35, t + len); }
  s.connect(f); f.connect(g); g.connect(p); p.connect(out); s.start(t, Math.random()); s.stop(t + len + .05);
};
const note = (hz, at, loud, len) => {
  const t = A.currentTime + at; [[1, 1], [2, .22], [3.01, .06]].forEach(([k, v]) => { const o = A.createOscillator(), g = A.createGain(); o.type = "sine"; o.frequency.value = hz * k; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(loud * v, t + .007); g.gain.exponentialRampToValueAtTime(.0001, t + len / k); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .05); });
};
const thump = at => { const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(52, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .26); o.connect(g); g.connect(out); o.start(t); o.stop(t + .3); };
const SCALE = [293.66, 369.99, 440, 493.88, 587.33, 739.99, 880];
const ready = () => on && A && A.state === "running" && !document.hidden && !document.querySelector(".vbox");
addEventListener("scene", e => {
  step = 0; if (!ready() || !e.detail.dir) return;
  const sw = root.classList.contains("fx-on") ? parseFloat(root.style.getPropertyValue("--sw")) || .5 : .35;
  whoosh(Math.max(.7, sw + .25), 0, .75, e.detail.far ? 1700 : 1250); thump(Math.max(.1, sw - .12)); note(SCALE[0], sw, .07, .9); note(SCALE[2], sw + .07, .05, .9);
});
addEventListener("mm-beat", e => {
  if (!ready()) return;
  if (e.detail.name === "block") note(SCALE[step++ % SCALE.length], 0, .085, .55);
  else { const t = performance.now(); if (t - lastWord < 70) return; lastWord = t; note(SCALE[4 + (e.detail.n >> 2) % 3], 0, .012, .12); }
});
addEventListener("mm-photo", () => { if (ready()) { whoosh(.55, 0, .32, 900); note(SCALE[step++ % SCALE.length], .2, .06, .6); } });

/* кнопка: на компьютере в шапке, на телефоне в меню */
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.600L12.500 19V5L7.600 9.500Z"/><path class="wv" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="no" d="m16 9.500 5 5m0-5-5 5"/></svg>';
const TXT = { ru: ["Включить звук", "Выключить звук"], ro: ["Pornește sunetul", "Oprește sunetul"], en: ["Turn sound on", "Turn sound off"] };
const mk = cls => { const b = document.createElement("button"); b.type = "button"; b.className = "snd " + cls; b.innerHTML = ICON + "<span></span>"; b.addEventListener("click", () => set(!on)); return b; };
const all = [mk("right"), mk("in")], show = () => all.forEach(b => { const t = (TXT[root.lang] || TXT.ru)[on ? 1 : 0]; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", t); b.lastChild.textContent = t; });
const wake = () => { if (!on) return; if (!A) build(); if (A.state !== "running") A.resume(); };
const set = v => { on = v; try { localStorage.setItem("mm-snd", v ? "1" : "0"); } catch (e) {} show(); if (v) { wake(); const hi = () => { note(SCALE[0], .03, .09, .8); note(SCALE[2], .13, .08, .8); note(SCALE[4], .23, .08, 1); }; A.state === "running" ? hi() : A.resume().then(hi); } else if (A) A.suspend(); };
$(".burger").before(all[0]); const m = $(".menu .mlnk"); if (m) m.before(all[1]);
show(); addEventListener("mm-text", show);
/* браузер разрешает звук только после первого нажатия */
["pointerdown", "keydown", "touchend"].forEach(k => addEventListener(k, wake, { passive: true }));
window.MMSound = { test: (ctx, f) => { const a = [A, out, air]; build(null, ctx); f({ whoosh, note, thump, SCALE }); [A, out, air] = a; } };
})();
