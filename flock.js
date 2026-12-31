/* Слово рассыпается на стаю птиц, стая летит вместе и садится в следующее слово.
   Все птицы считаются на видеокарте (WebGL): процессор телефона только запускает переход.
   Нет WebGL или телефон слабый: motion.js показывает обычные ленты. */
(() => {
"use strict";
if (!document.documentElement.classList.contains("deck") || !document.body.animate) return;
const phone = matchMedia("(max-width:759px)").matches, weak = (navigator.hardwareConcurrency || 8) <= 3 || (navigator.deviceMemory || 8) <= 2;
const N = weak ? 1500 : phone ? 3000 : 5600, FR = 8, CELL = 64;
const RGB = { navy: [.075, .086, .173], blue: [.024, .208, 1], lime: [.851, 1, .043], white: [.969, .973, 1], orange: [.988, .4, .157] };
/* цвета стаи в полёте: те, что видны на этом фоне */
const FLY = { navy: ["lime", "orange", "blue"], blue: ["lime", "orange", "white"], lime: ["blue", "orange", "blue"], white: ["blue", "orange", "blue"], orange: ["lime", "blue", "navy"] };

const VS = `precision highp float;
attribute vec2 a,b; attribute vec4 s;
uniform vec2 R; uniform float t,px,dir,cut; uniform vec3 ra; uniform vec4 T; uniform vec3 ca,cb,f0,f1,f2;
varying vec4 col; varying float an,fr;
vec2 at(float t,float la,float lb,out float u,out float w){
  u=clamp((t-la)/(lb-la),0.,1.); float e=u*u*u*(u*(6.*u-15.)+10.); w=pow(sin(3.14159*u),2.)*.88;
  float q=s.x-.5,k=t-cut,h=q*4.4+k*3.6*dir;
  vec2 c=vec2(R.x*.5+dir*q*R.x*.8+R.x*.13*sin(h*1.1),R.y*.47+R.y*.17*sin(h)+R.y*.05*sin(2.3*h+1.));
  float th=R.y*(.026+.06*(.5+.5*sin(h*1.9+k*2.6)));
  c+=vec2(s.y*.85,s.z)*th;
  vec2 p=mix(mix(a,b,e),c,w);
  return p+vec2(sin(t*7.+s.w*6.28),cos(t*6.+s.w*11.))*R.y*.006*w;
}
void main(){
  /* волна: слово рассыпается с одного края, садится тоже по очереди */
  float xa=dir>0.?a.x/R.x:1.-a.x/R.x,xb=dir>0.?b.x/R.x:1.-b.x/R.x;
  float la=T.x+(T.y-T.x)*(.7*xa+.3*s.w),lb=T.z+(T.w-T.z)*(.7*xb+.3*fract(s.w*7.3)),u,w,u2,w2;
  vec2 p=at(t,la,lb,u,w),v=at(t+.014,la,lb,u2,w2)-p;
  float rest=mix(ra.x,ra.y,u),z=.75+1.5*fract(s.w*3.7),size=mix(rest,ra.z*z,min(1.,w*1.5));
  float show=clamp((t-T.x+.10)/.14,0.,1.)*(1.-clamp((t-T.w-.16)/.22,0.,1.));
  an=length(v)>.02?atan(-v.y,v.x):s.w*6.28;
  fr=floor((.5+.5*sin(t*(13.+5.*s.w)+s.w*40.))*7.99);
  float pick=fract(s.w*5.1); vec3 f=pick<.45?f0:pick<.78?f1:f2;
  col=vec4(mix(mix(ca,cb,smoothstep(.3,.7,u)),f,smoothstep(.05,.45,w)),show);
  gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.); gl_PointSize=show>0.?size*px:0.;
}`;
const FS = `precision mediump float; uniform sampler2D m; varying vec4 col; varying float an,fr;
void main(){ vec2 q=gl_PointCoord-.5; q.y=-q.y; float c=cos(an),n=sin(an); q=vec2(q.x*c+q.y*n,-q.x*n+q.y*c); if(abs(q.x)>.48||abs(q.y)>.48) discard;
  float k=texture2D(m,vec2((q.x+.5+fr)/8.,q.y+.5)).a*col.a; gl_FragColor=vec4(col.rgb*k,k); }`;

let cv, gl, U, buf, dead = false, raf = 0;
const swift = (c, w) => { /* тот же стриж, что на фоне (birds.js) */
  const y = .34 + .66 * w, t = -.3 - .5 * (1 - w);
  c.beginPath(); c.moveTo(.5, 0); c.quadraticCurveTo(.4, .1, .22, .11);
  c.bezierCurveTo(.2, .42 * y, .02, .8 * y, t, y); c.bezierCurveTo(-.12 + t * .2, .66 * y, -.06, .34 * y, -.12, .12);
  c.quadraticCurveTo(-.34, .09, -.74, .22); c.lineTo(-.5, 0); c.lineTo(-.74, -.22); c.quadraticCurveTo(-.34, -.09, -.12, -.12);
  c.bezierCurveTo(-.06, -.34 * y, -.12 + t * .2, -.66 * y, t, -y); c.bezierCurveTo(.02, -.8 * y, .2, -.42 * y, .22, -.11);
  c.quadraticCurveTo(.4, -.1, .5, 0); c.closePath(); c.fill();
};
const init = () => {
  if (gl || dead) return !!gl;
  cv = document.createElement("canvas"); cv.className = "swarm"; cv.setAttribute("aria-hidden", "true");
  gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) { dead = true; return false; }
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  ["a", "b", "s"].forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { dead = true; gl = null; return false; }
  gl.useProgram(pr); U = {}; ["R", "t", "px", "dir", "cut", "ra", "T", "ca", "cb", "f0", "f1", "f2"].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
  const s = new Float32Array(N * 4), g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.5;
  for (let i = 0; i < N; i++) { s[i * 4] = i / N; s[i * 4 + 1] = g(); s[i * 4 + 2] = g(); s[i * 4 + 3] = Math.random(); }
  buf = { s: gl.createBuffer(), p: [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()] };
  gl.bindBuffer(gl.ARRAY_BUFFER, buf.s); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
  const at = document.createElement("canvas"), c = at.getContext("2d"); at.width = CELL * FR; at.height = CELL; c.fillStyle = "#fff";
  for (let i = 0; i < FR; i++) { c.save(); c.translate(CELL * (i + .5), CELL / 2); c.scale(CELL * .42, CELL * .42); swift(c, i / (FR - 1)); c.restore(); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  cv.addEventListener("webglcontextlost", () => { dead = true; gl = null; });
  return true;
};

/* ---------- где стоят буквы ---------- */
const place = (el, s) => { let x = 0, y = -s.scrollTop, e = el; while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
/* список надписей: { t, x, base, size, w } */
const textOf = (el, s) => {
  const out = [];
  const walk = e => {
    if (e.children.length) return [...e.children].forEach(walk);
    if (!e.textContent.trim()) return;
    const c = getComputedStyle(e), r = place(e, s); let t = e.textContent; if (c.textTransform === "uppercase") t = t.toUpperCase();
    out.push({ t, x: r.x, y: r.y, w: r.w, h: r.h, size: parseFloat(c.fontSize) });
  };
  walk(el); return out;
};
const font = px => `700 ${px}px "Benzin"`;
const lines = words => {
  const W = innerWidth, H = innerHeight, pad = phone ? 20 : W * .07, c = document.createElement("canvas").getContext("2d"); c.font = font(100);
  const up = words.map(w => w.toUpperCase()), wide = Math.max(...up.map(w => c.measureText(w).width)) / 100, size = Math.min((W - pad * 2) / wide, H * .62 / up.length / 1.06, 190), top = (H - size * 1.06 * up.length) / 2;
  return up.map((t, i) => { const w = c.measureText(t).width / 100 * size; return { t, x: (W - w) / 2, y: top + i * size * 1.06, w, h: size * 1.06, size }; });
};
const paint = (c, list, k) => list.forEach(q => {
  c.font = font(q.size * k); const m = c.measureText(q.t), a = m.fontBoundingBoxAscent || q.size * k * .9, d = m.fontBoundingBoxDescent || q.size * k * .2;
  c.save(); c.translate(q.x * k, (q.y + q.h / 2) * k + (a - d) / 2); c.scale(q.w * k / (m.width || 1), 1); c.fillText(q.t, 0, 0); c.restore();
});
/* точки посадки внутри букв, по порядку слева направо, чтобы соседи летели вместе */
const points = list => {
  const W = innerWidth, H = innerHeight, k = Math.min(1, 620 / Math.max(W, H)), m = document.createElement("canvas"); m.width = Math.ceil(W * k); m.height = Math.ceil(H * k);
  const c = m.getContext("2d", { willReadFrequently: true }); paint(c, list, k);
  const d = c.getImageData(0, 0, m.width, m.height).data, on = []; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 120) on.push(n);
  if (on.length < 60) return null;
  const step = on.length / N, o = []; for (let i = 0; i < N; i++) { const n = on[Math.min(on.length - 1, (i + Math.random()) * step | 0)]; o.push([(n % m.width + Math.random()) / k, ((n / m.width | 0) + Math.random()) / k]); }
  o.sort((p, q) => p[0] - q[0]); for (let i = 0; i < N; i++) { const j = Math.min(N - 1, Math.max(0, i + (Math.random() - .5) * N * .08 | 0)), z = o[i]; o[i] = o[j]; o[j] = z; }
  const f = new Float32Array(N * 2); o.forEach((p, i) => { f[i * 2] = p[0]; f[i * 2 + 1] = p[1]; });
  return { f, size: Math.sqrt(on.length / k / k / N) * 2.9 };
};

const stop = () => { cancelAnimationFrame(raf); raf = 0; if (cv) cv.remove(); };
const hex = { navy: "#13162c", blue: "#0635FF", lime: "#D9FF0B", white: "#F7F8FF", orange: "#FC6728" };
/* o: from, to (экраны), a, c (заголовки или null), words (строки или null), dir, tone (фон слов), box (куда вставить). Возвращает, через сколько мс открыт новый экран */
const go = o => {
  if (!init()) return 0;
  const near = (el, s) => { const l = el ? textOf(el, s) : []; return l.length ? points(l) : null; };
  const phrase = o.words ? lines(o.words) : null, A = near(o.a, o.from), B = phrase ? points(phrase) : null, C = near(o.c, o.to);
  if (!A || !C || (phrase && !B)) return 0;
  const seq = B ? [A, B, C] : [A, C], bg = B ? o.tone : o.to.dataset.bg, W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5);
  const ink = el => { const m = getComputedStyle([...el.querySelectorAll("*")].reverse().find(x => !x.children.length && x.textContent.trim()) || el).color.match(/[\d.]+/g).map(Number); return m.slice(0, 3).map(x => x / 255); };
  const word = bg === "lime" || bg === "white" ? "blue" : "lime";
  /* времена в секундах: [вылет с, вылет до, посадка с, посадка до] */
  const legs = B ? [{ T: [.04, .36, .66, 1.02], c: [ink(o.a), RGB[word]] }, { T: [1.72, 1.98, 2.24, 2.56], c: [RGB[word], ink(o.c)] }] : [{ T: [.04, .4, 1, 1.42], c: [ink(o.a), ink(o.c)] }];
  const open = B ? 2.1 : .92, land = B ? 2.5 : 1.34, end = legs[legs.length - 1].T[3] + .4;
  stop(); cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
  seq.forEach((p, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf.p[i]); gl.bufferData(gl.ARRAY_BUFFER, p.f, gl.DYNAMIC_DRAW); });
  const mk = (cls, css) => { const d = document.createElement(cls === "sharp" ? "canvas" : "div"); d.className = cls; Object.assign(d.style, css || {}); o.box.append(d); return d; };
  const wall = mk("wall", { background: hex[bg] });
  wall.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 60, fill: "both", easing: "ease-out" });
  wall.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, delay: open * 1000 - 80, fill: "forwards", easing: "ease-in-out" });
  o.c.animate([{ opacity: 0 }, { opacity: 0 }], { duration: land * 1000 }).onfinish = () => o.c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  if (B) { /* когда стая села, слово становится чётким, чтобы его легко было прочитать */
    const s = mk("sharp"), q = Math.min(devicePixelRatio || 1, 2), x = s.getContext("2d"); s.width = W * q; s.height = H * q; x.fillStyle = hex[word]; paint(x, phrase, q);
    s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 930, fill: "both" }); s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 1700, fill: "forwards" });
  }
  o.box.append(cv);
  gl.uniform2f(U.R, W, H); gl.uniform1f(U.px, dpr); gl.uniform1f(U.dir, o.dir); FLY[bg].forEach((c, i) => gl.uniform3fv(U["f" + i], RGB[c]));
  let now = -1; const leg = i => {
    now = i; const L = legs[i]; [buf.p[i], buf.p[i + 1]].forEach((b, k) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 2, gl.FLOAT, false, 0, 0); });
    gl.uniform4fv(U.T, L.T); gl.uniform1f(U.cut, (L.T[1] + L.T[2]) / 2); gl.uniform3f(U.ra, seq[i].size, seq[i + 1].size, phone ? 13 : 19); gl.uniform3fv(U.ca, L.c[0]); gl.uniform3fv(U.cb, L.c[1]);
  };
  const t0 = performance.now(), frame = n => {
    const t = (n - t0) / 1000; if (!gl || t > end) return stop();
    raf = requestAnimationFrame(frame); const i = legs.length > 1 && t > 1.56 ? 1 : 0; if (i !== now) leg(i);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.t, Math.max(0, t)); gl.drawArrays(gl.POINTS, 0, N);
  };
  raf = requestAnimationFrame(frame);
  return { open: open * 1000, end: end * 1000 };
};
window.MMFlock = { go, stop };
/* подготовить заранее, пока человек читает первый экран */
const idle = window.requestIdleCallback || (f => setTimeout(f, 1200)); addEventListener("load", () => setTimeout(() => idle(init), 900));
})();
