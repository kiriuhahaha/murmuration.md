/* Рисует стаю на видеокарте. Обычно работает в отдельном потоке (worker), поэтому занятая страница полёт не тормозит.
   Если отдельный поток не поддерживается, flock.js подключает этот же файл на странице. */
(() => {
"use strict";
const FR = 8, CELL = 48;
const VS = `precision highp float;
attribute vec2 a,b; attribute vec4 s,ka,kb;
uniform vec2 R; uniform float t,px,dir,cut,hub; uniform vec3 ra; uniform vec4 T; uniform vec3 f0,f1,f2;
varying vec4 col; varying vec3 q;
vec2 at(float t,float la,float lb,out float u,out float w){
  u=clamp((t-la)/(lb-la),0.,1.); float e=u*u*u*(u*(6.*u-15.)+10.),n=sin(3.14159*u); w=n*n*hub;
  float g=s.x-.5,k=t-cut,h=g*4.4+k*3.6*dir;
  vec2 c=vec2(R.x*(.5+dir*g*.8+.13*sin(h*1.1)),R.y*(.47+.17*sin(h)+.05*sin(2.3*h+1.)));
  c+=vec2(s.y*.85,s.z)*R.y*(.026+.06*(.5+.5*sin(h*1.9+k*2.6)));
  return mix(mix(a,b,e),c,w)+vec2(sin(t*7.+s.w*6.28),cos(t*6.+s.w*11.))*R.y*.006*w;
}
void main(){
  float xa=dir>0.?a.x/R.x:1.-a.x/R.x,xb=dir>0.?b.x/R.x:1.-b.x/R.x;
  float la=T.x+(T.y-T.x)*(.7*clamp(xa,0.,1.)+.3*s.w),lb=T.z+(T.w-T.z)*(.7*xb+.3*fract(s.w*7.3)),u,w,u2,w2;
  vec2 p=at(t,la,lb,u,w),v=at(t+.014,la,lb,u2,w2)-p;
  float rest=mix(ra.x,ra.y,u),size=mix(rest,ra.z*(.75+1.5*fract(s.w*3.7)),min(1.,w*1.5));
  float show=clamp((t-T.x+.10)/.14,0.,1.)*(1.-clamp((t-T.w-.16)/.22,0.,1.)),an=length(v)>.02?atan(-v.y,v.x):s.w*6.28;
  q=vec3(cos(an),sin(an),floor((.5+.5*sin(t*(13.+5.*s.w)+s.w*40.))*7.99));
  float pick=fract(s.w*5.1); vec3 f=pick<.45?f0:pick<.78?f1:f2;
  col=vec4(mix(mix(ka.rgb,kb.rgb,smoothstep(.3,.7,u)),f,smoothstep(.05,.45,w)),show);
  gl_Position=show>0.?vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.):vec4(2.,2.,0.,1.); gl_PointSize=size*px;
}`;
const FS = `precision mediump float; uniform sampler2D m; varying vec4 col; varying vec3 q;
void main(){ vec2 p=gl_PointCoord-.5; p.y=-p.y; p=vec2(p.x*q.x+p.y*q.y,p.y*q.x-p.x*q.y); if(abs(p.x)>.48||abs(p.y)>.48) discard;
  float k=texture2D(m,vec2((p.x+.5+q.z)/8.,p.y+.5)).a*col.a; gl_FragColor=vec4(col.rgb*k,k); }`;
const swift = (c, w) => { /* тот же стриж, что на фоне (birds.js) */
  const y = .34 + .66 * w, t = -.3 - .5 * (1 - w);
  c.beginPath(); c.moveTo(.5, 0); c.quadraticCurveTo(.4, .1, .22, .11);
  c.bezierCurveTo(.2, .42 * y, .02, .8 * y, t, y); c.bezierCurveTo(-.12 + t * .2, .66 * y, -.06, .34 * y, -.12, .12);
  c.quadraticCurveTo(-.34, .09, -.74, .22); c.lineTo(-.5, 0); c.lineTo(-.74, -.22); c.quadraticCurveTo(-.34, -.09, -.12, -.12);
  c.bezierCurveTo(-.06, -.34 * y, -.12 + t * .2, -.66 * y, t, -y); c.bezierCurveTo(.02, -.8 * y, .2, -.42 * y, .22, -.11);
  c.quadraticCurveTo(.4, -.1, .5, 0); c.closePath(); c.fill();
};
/* cv: холст, N: сколько птиц, done(мс на кадр): вызывается в конце перехода. Возвращает null, если видеокарта не подошла */
/* видеокарта собирает программу в фоне: пока она не готова, не спрашиваем, иначе браузер замирает на треть секунды */
const built = async (gl, list) => { const x = gl.getExtension("KHR_parallel_shader_compile"); if (!x) return; const t0 = Date.now(); while (Date.now() - t0 < 9000 && !gl.isContextLost() && !list.every(p => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 24)); };
self.FlockGL = async (cv, N, done) => {
  const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true }, gl = cv.getContext("webgl", o); if (!gl) return null;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram(), NAMES = ["a", "b", "s", "ka", "kb"]; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  NAMES.forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr); await built(gl, [pr]); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); const U = {}; ["R", "t", "px", "dir", "cut", "hub", "ra", "T", "f0", "f1", "f2"].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
  const s = new Float32Array(N * 4), g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.5;
  for (let i = 0; i < N; i++) { s[i * 4] = i / N; s[i * 4 + 1] = g(); s[i * 4 + 2] = g(); s[i * 4 + 3] = Math.random(); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW); for (let i = 0; i < 5; i++) gl.enableVertexAttribArray(i); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
  const buf = [0, 1, 2].map(() => { const p = gl.createBuffer(), c = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, p); gl.bufferData(gl.ARRAY_BUFFER, N * 8, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, c); gl.bufferData(gl.ARRAY_BUFFER, N * 4, gl.DYNAMIC_DRAW); return { p, c }; });
  const at = typeof document === "undefined" ? new OffscreenCanvas(CELL * FR, CELL) : document.createElement("canvas"); at.width = CELL * FR; at.height = CELL; const c = at.getContext("2d", { willReadFrequently: /AppleWebKit/.test(navigator.userAgent) && !/Chrom/.test(navigator.userAgent) }); c.fillStyle = "#fff";
  for (let i = 0; i < FR; i++) { c.save(); c.translate(CELL * (i + .5), CELL / 2); c.scale(CELL * .42, CELL * .42); swift(c, i / (FR - 1)); c.restore(); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  let raf = 0, n = N;
  const link = (i, j) => { [[0, i, "p"], [1, j, "p"], [3, i, "c"], [4, j, "c"]].forEach(([loc, k, w]) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf[k][w]); if (w === "p") gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); else gl.vertexAttribPointer(loc, 4, gl.UNSIGNED_BYTE, true, 0, 0); }); };
  const size = (w, h, px) => { const W = Math.round(w * px), H = Math.round(h * px); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform2f(U.R, w, h); gl.uniform1f(U.px, px); };
  const clear = () => { gl.clear(gl.COLOR_BUFFER_BIT); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; clear(); };
  return {
    stop,
    /* пустой кадр заранее: видеокарта готовит всё нужное до первого перехода */
    warm: (w, h, px) => { size(w, h, px); link(0, 1); gl.uniform4f(U.T, 0, .1, .2, .3); gl.uniform1f(U.t, .15); gl.uniform1f(U.dir, 1); gl.uniform3f(U.ra, 2, 2, 2); gl.drawArrays(gl.POINTS, 0, n); clear(); },
    /* m: { w, h, px, dir, fly, pts: [{f, c, size}], legs: [{T, hub}], mid, end, big, t0 } */
    run: m => {
      cancelAnimationFrame(raf); size(m.w, m.h, m.px); clear();
      m.pts.forEach((p, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf[i].p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.f); gl.bindBuffer(gl.ARRAY_BUFFER, buf[i].c); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.c); });
      gl.uniform1f(U.dir, m.dir); m.fly.forEach((c, i) => gl.uniform3fv(U["f" + i], c));
      let now = -1, last = 0, sum = 0, k = 0;
      const frame = () => {
        const p = performance.timeOrigin + performance.now(), t = (p - m.t0) / 1000;
        if (t > m.end) { raf = 0; clear(); done(k > 8 ? sum / k : 0); return; }
        raf = requestAnimationFrame(frame); if (last) { sum += p - last; k++; } last = p;
        const i = m.legs.length > 1 && t > m.mid ? 1 : 0; if (i !== now) { now = i; const L = m.legs[i]; link(i, i + 1); gl.uniform4fv(U.T, L.T); gl.uniform1f(U.hub, L.hub || .88); gl.uniform1f(U.cut, (L.T[1] + L.T[2]) / 2); gl.uniform3f(U.ra, m.pts[i].size, m.pts[i + 1].size, m.big); }
        clear(); gl.uniform1f(U.t, Math.max(0, t)); gl.drawArrays(gl.POINTS, 0, n);
      };
      raf = requestAnimationFrame(frame);
    }
  };
};
if (typeof document === "undefined") {
  let F = null;
  onmessage = async e => {
    const m = e.data;
    if (m.ask) { let ok = false; try { ok = !!self.requestAnimationFrame && !!new OffscreenCanvas(1, 1).getContext("webgl"); } catch (x) {} postMessage({ can: ok }); }
    else if (m.cv) { try { F = await FlockGL(m.cv, m.N, ms => postMessage({ ms })); if (F) F.warm(m.w, m.h, m.px); } catch (x) { F = null; } postMessage({ ready: !!F }); }
    else if (F) m.stop ? F.stop() : m.warm ? F.warm(m.w, m.h, m.px) : F.run(m);
  };
}
})();
