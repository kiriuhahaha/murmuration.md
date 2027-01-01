/* «Если сомневаешься»: оранжевый телефон летает, крутится и показывает наши видео. Настоящая 3D-модель на видеокарте, без библиотек.
   Рисуется, только пока слайд открыт. Нет видеокарты: остаётся плоский телефон с картинкой (site.css, .phone). */
(() => {
"use strict";
const box = document.querySelector(".phone"); if (!box) return;
const scene = box.closest(".scene"), cv = box.querySelector("canvas"), vid = box.querySelector("video"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const small = matchMedia("(max-width:759px)").matches;

/* ---------- модель: размеры в сантиметрах / 10 ---------- */
const V = [], I = [];
/* контур скруглённого прямоугольника: [x, y, нормаль x, нормаль y] */
const rect = (cx, cy, w, h, r, k = 12) => { const o = []; for (let c = 0; c < 4; c++) for (let i = 0; i <= k; i++) { const a = (c + i / k) * Math.PI / 2, x = Math.cos(a), y = Math.sin(a); o.push([cx + (c === 0 || c === 3 ? 1 : -1) * (w / 2 - r) + x * r, cy + (c < 2 ? 1 : -1) * (h / 2 - r) + y * r, x, y]); } return o; };
/* тело: контур, кольца [отступ внутрь, z, наклон нормали к z], материал стенок; cap = [материал, кольцо] */
const body = (o, rings, mat, caps) => {
  const n = o.length, at = V.length / 7;
  rings.forEach(([d, z, nz]) => o.forEach(([x, y, a, b]) => { const s = Math.sqrt(1 - nz * nz); V.push(x - a * d, y - b * d, z, a * s, b * s, nz, mat); }));
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = at + r * n, q = p + n; I.push(p + i, p + j, q + i, p + j, q + j, q + i); }
  caps.forEach(([m, r, s]) => { const c = V.length / 7, [d, z] = rings[r]; let mx = 0, my = 0; o.forEach(([x, y]) => { mx += x / n; my += y / n; }); V.push(mx, my, z, 0, 0, s, m); o.forEach(([x, y, a, b]) => V.push(x - a * d, y - b * d, z, 0, 0, s, m)); for (let i = 0; i < n; i++) I.push(c, c + 1 + i, c + 1 + (i + 1) % n); });
};
const bevel = (z0, z1, r, k = 5) => { const a = []; for (let i = 0; i <= k; i++) { const t = (1 - i / k) * Math.PI / 2; a.push([r - r * Math.cos(t), z0 + r - r * Math.sin(t), -Math.sin(t)]); } for (let i = 0; i <= k; i++) { const t = i / k * Math.PI / 2; a.push([r - r * Math.cos(t), z1 - r + r * Math.sin(t), Math.sin(t)]); } return a; };
const W = .719, H = 1.5, D = .0875, Z = D / 2;
{ const g = bevel(-Z, Z, .021); body(rect(0, 0, W, H, .125), g, 0, [[2, 0, -1], [1, g.length - 1, 1]]); }
{ const g = bevel(-Z - .024, -Z + .01, .016); body(rect(0, H / 2 - .2, W - .05, .335, .118), g, 0, [[5, 0, -1]]); }   /* площадка камер во всю ширину */
[[.235, .628], [.235, .462], [.082, .545]].forEach(([x, y]) => { const g = bevel(-Z - .042, -Z - .015, .007); body(rect(x, y, .15, .15, .0749, 9), g, 3, [[4, 0, -1]]); });
body(rect(-.235, .625, .05, .05, .0249, 6), [[0, -Z - .0255, 0], [0, -Z - .02, 0]], 6, [[6, 0, -1]]); body(rect(-.235, .465, .05, .05, .0249, 6), [[0, -Z - .0255, 0], [0, -Z - .02, 0]], 4, [[7, 0, -1]]);
/* кнопки по бокам */
const key = (side, y, h) => { const at = V.length, g = bevel(-.5, .5, .1, 2), o = rect(0, 0, .03, h, .0149, 5); body(o, g.map(([d, z, n]) => [d * .05, z * .012, n]), 0, [[0, 0, -1], [0, g.length - 1, 1]]); for (let i = at; i < V.length; i += 7) { const [x, , z, a, , c] = V.slice(i, i + 6); V[i] = side * (W / 2 + z); V[i + 1] += y; V[i + 2] = x; V[i + 3] = side * c; V[i + 5] = a; } };
key(1, .2, .2); key(-1, .33, .075); key(-1, .2, .125); key(-1, .05, .125); key(1, -.2, .17);

const VS = `attribute vec3 p,n; attribute float m; uniform mat3 M; uniform vec2 S,O; varying vec3 N,P,E; varying float k;
void main(){ vec3 q=M*p; float c=4.6/(4.6-q.z); N=M*n; P=p; E=q; k=m; gl_Position=vec4(q.xy*c*S+O,-q.z*.4,1.); }`;
const FS = `precision highp float; uniform sampler2D scr,logo; varying vec3 N,P,E; varying float k;
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
/* студийный свет: большая лампа слева сверху, узкая справа, холодный отсвет снизу */
vec3 env(vec3 r){ float a=smoothstep(.5,.96,dot(r,normalize(vec3(-.62,.5,.6)))),b=smoothstep(.16,.0,abs(r.x-.66))*smoothstep(-.9,.1,r.z+.2),c=smoothstep(.2,1.,-r.y); return vec3(.13+.2*(.5+.5*r.y))+vec3(1.,.97,.92)*a*.95+vec3(.9,.95,1.)*b*.6+vec3(.1,.18,.5)*c*.5; }
void main(){
  vec3 n=normalize(N),v=normalize(vec3(0.,0.,4.6)-E),r=reflect(-v,n),e=env(r); float f=pow(1.-max(dot(n,v),0.),4.),d=.5+.5*dot(n,normalize(vec3(-.45,.6,.66)));
  vec3 o=vec3(.985,.40,.115),c=o*(.42+.56*d)+mix(o,vec3(1.,.86,.72),.45)*e*.42; c+=f*.16;
  if(k>.5&&k<1.5){ vec2 b=vec2(.3315,.722); float s=box(P.xy,b,.104),w=.0016; vec3 t=texture2D(scr,vec2(P.x/(b.x*2.)+.5,.5-P.y/(b.y*2.))).rgb; c=mix(vec3(.012),t,smoothstep(w,-w,s))+e*(.035+.5*f); }
  else if(k>1.5&&k<2.5){ vec2 q=vec2(-P.x,P.y+.2); float s=box(q,vec2(.3,.47),.09); vec3 g=o*(.58+.42*d)+vec3(1.,.9,.8)*e*.16+f*.2; c=mix(c,g,smoothstep(.0015,-.0015,s)); c*=1.-.3*smoothstep(.004,.0,abs(s)); vec2 u=q/.27+.5; float l=texture2D(logo,vec2(u.x,1.-u.y)).a*step(0.,min(u.x,u.y))*step(max(u.x,u.y),1.); c=mix(c,vec3(.024,.208,1.)*(.62+.45*d)+e*.16,l); }
  else if(k>2.5&&k<3.5) c=o*(.25+.45*d)+e*.5;
  else if(k>3.5&&k<4.5){ vec2 z=abs(P.x-.082)<.08?vec2(.082,.545):P.y>.545?vec2(.235,.628):vec2(.235,.462); vec2 q=P.xy-z; float l=length(q)/.075; c=vec3(.02,.022,.035)+e*.22; c=mix(c,vec3(.07,.075,.1),smoothstep(.04,.0,abs(l-.74))); c=mix(c,vec3(.005,.008,.02)+vec3(.05,.1,.42)*smoothstep(.62,.1,length(q/.075-vec2(.14,.16)))+e*.3,smoothstep(.64,.58,l)); c+=vec3(.7,.8,1.)*smoothstep(.11,.06,length(q/.075-vec2(.24,.26)))*.7; }
  else if(k>5.5&&k<6.5) c=vec3(.95,.93,.86)*(.6+.4*d)+e*.2;
  else if(k>6.5) c=vec3(.03)+e*.2;
  gl_FragColor=vec4(min(c,1.),1.);
}`;
let gl = null, U = {}, count = 0, tex = null, raf = 0, t0 = 0, fresh = false, last = 0, spin0 = 0, aim = [0, 0], lean = [0, 0];
const start = () => {
  if (gl) return true;
  gl = cv.getContext("webgl", { alpha: true, antialias: true, depth: true, failIfMajorPerformanceCaveat: true }); if (!gl) return false;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); ["p", "n", "m"].forEach((x, i) => gl.bindAttribLocation(pr, i, x)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(pr);
  ["M", "S", "O", "scr", "logo"].forEach(x => { U[x] = gl.getUniformLocation(pr, x); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); count = I.length;
  [[3, 0], [3, 12], [1, 24]].forEach(([s, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 28, o); });
  const make = (u, src) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const svg = document.querySelector(".brand svg"), vb = svg.getAttribute("viewBox").split(" ").map(Number), s = document.createElement("canvas"), c = s.getContext("2d"), q = 240 / vb[2]; s.width = s.height = 256; c.translate(8, (256 - vb[3] * q) / 2); c.scale(q, q); c.fill(new Path2D(svg.querySelector("path").getAttribute("d")), "evenodd"); make(1, s); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const dark = document.createElement("canvas"); dark.width = dark.height = 2; dark.getContext("2d").fillRect(0, 0, 2, 2); tex = make(0, dark); gl.uniform1i(U.scr, 0); gl.uniform1i(U.logo, 1);
  const pic = new Image(); pic.src = vid.poster; pic.decode().then(() => { if (!last) { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); } }).catch(() => {});
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); cv.addEventListener("webglcontextlost", () => { stop(); gl = null; box.classList.remove("live"); });
  box.classList.add("live"); return true;
};
/* новый кадр видео загружаем, только когда он появился */
const next = () => { fresh = true; if (raf && vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(next); };
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); };
const pose = t => {
  /* влетает снизу, делая полный оборот, потом парит и раз в девять секунд прокручивается */
  const i = calm ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.9), 3), T = calm ? 0 : Math.max(0, t - 1.2), n = Math.floor(T / 9), w = soft((T % 9 - 6.2) / 2.8);
  let yaw = -.42 + Math.sin(T * .7) * .3 - (1 - i) * 7 + (n + w) * Math.PI * 2; if (spin0) yaw += soft((performance.now() - spin0) / 1500) * Math.PI * 2;
  return { yaw: yaw + lean[0] * .35, pitch: .1 + Math.sin(T * .9) * .07 + lean[1] * .22 - (1 - i) * .5, roll: -.13 + Math.sin(T * .6 + 1) * .045, y: Math.sin(T * 1.15) * .035 - (1 - i) * 1.5, x: Math.sin(T * .5) * .02, k: .8 + .2 * i };
};
const draw = now => {
  raf = requestAnimationFrame(draw); const t = (now - t0) / 1000; if (t < 0) return;
  const q = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * q), h = Math.round(cv.clientHeight * q); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if (spin0 && performance.now() - spin0 > 1500) spin0 = 0;
  lean[0] += (aim[0] - lean[0]) * .06; lean[1] += (aim[1] - lean[1]) * .06;
  if ((fresh || (!vid.requestVideoFrameCallback && vid.currentTime !== last)) && vid.readyState > 1) { fresh = false; last = vid.currentTime || .01; gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid); }
  const p = pose(t), [a, b, c] = [p.yaw, p.pitch, p.roll], [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  /* поворот: вокруг своей оси, наклон к зрителю, крен */
  gl.uniformMatrix3fv(U.M, false, [cc * ca - sc * sb * sa, sc * ca + cc * sb * sa, -cb * sa, -sc * cb, cc * cb, sb, cc * sa + sc * sb * ca, sc * sa - cc * sb * ca, cb * ca]);
  const fit = small ? .86 : .72, s = Math.min(2 * fit / H, 2 * fit / H * (w / h) * 1.75) * p.k; gl.uniform2f(U.S, s * h / w, s); gl.uniform2f(U.O, p.x * 2, p.y * 2);
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
};
const stop = () => { cancelAnimationFrame(raf); raf = 0; vid.pause(); if (gl) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
const play = wait => {
  if (raf || getComputedStyle(box).display === "none") return; if (!start()) { vid.play().catch(() => {}); return; }
  t0 = performance.now() + wait; spin0 = 0; raf = requestAnimationFrame(draw); fresh = false; if (vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(next); vid.play().catch(() => {});
};
/* готовим за слайд до показа, чтобы переход не ждал */
addEventListener("scene", e => {
  const s = e.detail.el; if (s === scene) { const sw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sw")); play(document.documentElement.classList.contains("fx-on") && sw ? sw * 1000 - 250 : 200); return; }
  if (raf) setTimeout(() => { if (!scene.classList.contains("on")) stop(); }, 1300);
  if (s === scene.previousElementSibling || s === scene.nextElementSibling) setTimeout(() => { if (getComputedStyle(box).display !== "none") { vid.preload = "auto"; start(); } }, 2600);
});
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (raf) stop(); } else if (scene.classList.contains("on")) play(0); });
box.addEventListener("click", () => { if (raf && !spin0) spin0 = performance.now(); });
if (!small) scene.addEventListener("pointermove", e => { aim = [e.clientX / innerWidth * 2 - 1.4, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
if (!document.documentElement.classList.contains("deck")) new IntersectionObserver(x => x[0].isIntersecting ? play(0) : stop()).observe(box); else if (scene.classList.contains("on")) play(300);
})();
