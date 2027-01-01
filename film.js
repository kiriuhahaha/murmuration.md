/* «Кто такой резидент»: наш знак взмывает в центре, заполняет экран цветом, и новый слайд открывается сквозь него.
   Обычно рисуется в отдельном потоке (worker), если его нет, motion.js подключает этот же файл на странице. */
(() => {
"use strict";
const W0 = 633, H0 = 520, X0 = 206, Y0 = 262, R0 = 90;   /* размер знака, его самое широкое место и радиус там: вокруг этой точки знак растёт */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (t, a, b) => clamp((t - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);
const ORANGE = "#FC6728", LIME = "#D9FF0B", END = 2000;
self.MMFilm = (cv, d) => {
  const c = cv.getContext("2d", { willReadFrequently: /AppleWebKit/.test(navigator.userAgent) && !/Chrom/.test(navigator.userAgent) }), p = new Path2D(d); let raf = 0, W = 1, H = 1, k = 1;
  const size = m => { W = m.w; H = m.h; k = m.px; const w = Math.round(W * k), h = Math.round(H * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.setTransform(k, 0, 0, k, 0, 0); };
  const put = (q, color, turn, z = 1) => {
    const s0 = Math.min(W * .62, H * .6, 460) / W0, full = Math.hypot(W, H) / 2 / R0 * 1.06, s = s0 * Math.pow(full / s0, q) * z; if (s <= .001) return; const e = smooth(clamp(q * 1.6));
    c.save(); c.translate(W / 2, H / 2); c.rotate(turn); c.scale(s, s); c.translate(-(W0 / 2 + (X0 - W0 / 2) * e), -(H0 / 2 + (Y0 - H0 / 2) * e)); c.fillStyle = color; c.fill(p, "evenodd"); c.restore();
  };
  /* q: 0 = знак целиком по центру, 1 = закрыл экран. Растёт как наезд камеры */
  const zoom = (t, a, b) => { const x = part(t, a, b); return x * x * (1.6 - .6 * x); };
  const draw = t => {
    c.clearRect(0, 0, W, H);
    if (t < 1000) { const a = -.35 * (1 - smooth(part(t, 0, 620))); put(zoom(t, 380, 960), ORANGE, a, smooth(part(t, 40, 480)) * 1.1); put(zoom(t, 420, 1000), LIME, a, smooth(part(t, 0, 440))); return; }
    c.fillStyle = LIME; c.fillRect(0, 0, W, H);
    const o = zoom(t, 1000, 1880), h = zoom(t, 1120, 2000); if (o > 0) put(o, ORANGE, 0, smooth(part(t, 1000, 1340)));
    if (h > 0) { c.globalCompositeOperation = "destination-out"; put(h, "#000", 0, smooth(part(t, 1120, 1460))); c.globalCompositeOperation = "source-over"; }
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; c.clearRect(0, 0, W, H); };
  return m => {
    if (m.stop) return stop(); stop(); size(m); if (m.warm) { draw(300); c.clearRect(0, 0, W, H); return; }
    const frame = () => { const t = performance.timeOrigin + performance.now() - m.run; if (t >= END) return stop(); raf = requestAnimationFrame(frame); draw(Math.max(0, t)); }; raf = requestAnimationFrame(frame);
  };
};
if (typeof document === "undefined") {
  let F = null;
  onmessage = e => { const m = e.data; if (m.ask) { let ok = false; try { ok = !!self.requestAnimationFrame && !!self.Path2D && !!new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: /AppleWebKit/.test(navigator.userAgent) && !/Chrom/.test(navigator.userAgent) }); } catch (x) {} postMessage({ can: ok }); } else if (m.cv) F = MMFilm(m.cv, m.d); else if (F) F(m); };
}
})();
