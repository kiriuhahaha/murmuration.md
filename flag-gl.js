/* Флаг из лент участников: ленты падают сверху, поворачиваются лицом и складываются в один флаг со знаком,
   потом флаг стягивается в руку на фото. Настоящая ткань: складки, свет, две стороны.
   Обычно рисуется в отдельном потоке (worker), если его нет, motion.js подключает этот же файл на странице. */
(() => {
"use strict";
const SEG = 56, ACR = 4;
const VS = `precision highp float;
attribute vec3 a; attribute vec4 s;   /* a: номер ленты, поперёк, вдоль. s: случайные числа ленты */
uniform vec2 R; uniform vec3 G; uniform vec3 M; uniform float t,n,back,T;
varying vec3 N; varying vec2 uv; varying float k,e,own;
float S(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
float E(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(6.*x-15.)+10.); }
/* 0: лента лицом (флаг), 1: своей стороной. Волна идёт от руки к краям */
float turn(float i,float v){ float w=R.x*1.1/n,x0=(i+.5)*w-R.x*.05; return S((t-T-.02-.34*abs(x0-G.x)/R.x-.16*abs(v-.45)-.06*s.z)/.56)*(1.-back); }
vec3 at(float i,float u,float v){
  float w=R.x*1.1/n,x0=(i+.5)*w-R.x*.05,q=clamp((t-s.x*.2)/.52,0.,1.),f=1.-pow(1.-q,2.6),loose=1.-S((t-s.x*.16-.28)/.42);
  float y=mix(-.16,1.16,v)*R.y-(1.-f)*1.5*R.y;
  float face=S((t-.38-.2*v-.14*x0/R.x)/.42),th=3.14159*(1.-face)*(s.y>.5?1.:-1.)+loose*sin(v*7.+s.z*6.3+t*6.)*1.25;
  float cx=x0+loose*sin(v*4.2+t*5.+s.z*6.3)*w*.5,out_=max(0.,t-T);
  /* после T: назад ленты снова расходятся и падают дальше вниз */
  float b=clamp((out_-s.x*.2)/.86,0.,1.)*back; th+=b*sin(v*5.+s.z*6.3)*2.6; cx+=b*sin(v*4.+s.z*6.3+t*4.)*w*.45; y+=b*b*b*(1.9-.9*b)*1.5*R.y;
  float g=E(out_/1.3)*(1.-back),m=min(R.x,R.y),tu=turn(i,v); th+=3.14159*tu*(s.y>.5?1.:-1.); cx+=sin(v*4.4+t*3.2+s.z*6.3)*w*.35*tu*(1.-g);
  /* складки: одна и та же волна для всех лент, поэтому флаг цельный */
  float X=(cx+u*w)/m,Y=y/m,A=S((t-.2)/.5)*(1.+1.4*g);
  float w1=sin(X*6.4+Y*2.6-t*5.4+.6*sin(Y*3.1-t*2.)),w2=sin(X*13.-Y*3.8-t*7.6+1.1*sin(Y*2.3+t)+1.);
  float z=m*A*(.030*(w1+.35*w1*abs(w1))+.0125*w2+.006*sin(X*23.+Y*6.-t*9.));
  vec3 p=vec3(cx+cos(th)*u*w*1.05,y,sin(th)*u*w+z+(s.y-.5)*w*2.6*(loose+b));
  if(g>0.){
    /* в руку: ткань сжимается к руке, у самой руки быстрее, и снова видны отдельные ленты */
    vec2 d=p.xy-G.xy; float near=exp(-d.y*d.y/(R.y*R.y*.11)),kx=pow(1.-g,1.15+2.1*near),ky=pow(1.-g,1.35+.5*s.z);
    float fold=sin(d.x/m*26.+d.y/m*5.+t*3.)*m*.05*g*(1.-g)*4.;
    vec3 c=vec3(G.xy+vec2(d.x*kx+sin(d.y/m*4.-t*5.)*m*.05*g*(1.-g)*4.,d.y*ky),p.z*(1.-g)+fold);
    float h=G.z,a1=s.z*6.3+v*7.,ww=h*.075;
    vec3 o=vec3(G.x+(s.x-.5)*h*.34*(.35+v)+sin(a1+t*4.)*h*.05+cos(a1)*u*ww,G.y+v*h*(.5+.55*s.w),sin(a1)*u*ww+s.y*h*.2);
    p=mix(c,o,S((g-.5)/.5));
  }
  return p;
}
void main(){
  float i=a.x,u=a.y,v=a.z; vec3 p=at(i,u,v),du=at(i,u+.06,v)-at(i,u-.06,v),dv=at(i,u,v+.008)-at(i,u,v-.008); N=normalize(cross(du,dv)+vec3(0.,0.,1e-5));
  uv=(vec2((i+.5+u)*R.x*1.1/n-R.x*.05,mix(-.16,1.16,v)*R.y)-M.xy)/M.z+.5; k=mod(i,3.); e=abs(u)*2.; own=step(.5,turn(i,v));
  float D=max(R.x,R.y)*1.7,c=D/(D-p.z); vec2 q=(p.xy-R*.5)*c; gl_Position=vec4(q.x/R.x*2.,-q.y/R.y*2.,-p.z/max(R.x,R.y)*.5,1.);
}`;
const FS = `precision mediump float; uniform sampler2D m; uniform vec3 c0,c1,c2,ink; uniform float fade; varying vec3 N; varying vec2 uv; varying float k,e,own;
void main(){
  vec3 b=k<.5?c0:k<1.5?c1:c2,n=normalize(N); if(n.z>0.){ float s=texture2D(m,clamp(uv,0.,1.)).a; b=mix(mix(c2,ink,s),b,own); } else n=-n;
  float d=dot(n,vec3(-.42,-.36,.833))-.833,l=clamp(1.+d*1.15,.0,1.1),h=max(0.,d);
  /* тень не чернит цвет, а делает его гуще; на изломах шёлковый блик */
  vec3 dark=b*mix(.60,1.,l)*mix(vec3(1.),b+.25,(1.-l)*.5),c=dark*(1.-.14*smoothstep(.88,1.,e))+(b*.5+.15)*smoothstep(.015,.17,h);
  gl_FragColor=vec4(min(c,1.)*fade,fade);
}`;
/* o: { n: сколько лент, d: контур знака, vb: [ширина, высота] } */
self.FlagGL = (cv, o) => {
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, "a"); gl.bindAttribLocation(pr, 1, "s"); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const U = {}; ["R", "G", "M", "t", "n", "back", "T", "c0", "c1", "c2", "ink", "fade"].forEach(x => { U[x] = gl.getUniformLocation(pr, x); });
  const V = [], I = []; for (let i = 0; i < o.n; i++) { const r = [(i * 7 % o.n) / (o.n - 1), (i * 5 % o.n) / o.n, (i * .618) % 1, (i * .382 + .2) % 1], z = V.length / 7;
    for (let v = 0; v <= SEG; v++) for (let u = 0; u <= ACR; u++) V.push(i, u / ACR - .5, v / SEG, ...r);
    for (let v = 0; v < SEG; v++) for (let u = 0; u < ACR; u++) { const p = z + v * (ACR + 1) + u, q = p + ACR + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  const Z = 512, x = typeof document === "undefined" ? new OffscreenCanvas(Z, Z) : document.createElement("canvas"); x.width = x.height = Z; const c = x.getContext("2d"), q = Z * .94 / Math.max(...o.vb); c.translate((Z - o.vb[0] * q) / 2, (Z - o.vb[1] * q) / 2); c.scale(q, q); c.fill(new Path2D(o.d), "evenodd");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.uniform1f(U.n, o.n);
  gl.uniform3f(U.c0, .988, .4, .157); gl.uniform3f(U.c1, .851, 1, .043); gl.uniform3f(U.c2, .024, .208, 1); gl.uniform3f(U.ink, .851, 1, .043);
  let raf = 0; const clear = () => gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), stop = () => { cancelAnimationFrame(raf); raf = 0; clear(); };
  const size = m => { const W = Math.round(m.w * m.px), H = Math.round(m.h * m.px); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform2f(U.R, m.w, m.h); gl.uniform3f(U.M, m.w / 2, m.h * .5, Math.min(m.w * .86, m.h * .74)); };
  const draw = (t, m) => { clear(); gl.uniform1f(U.t, t); const end = m.back ? 1 : 1 - Math.max(0, Math.min(1, (t - m.T - 1.14) / .3)); gl.uniform1f(U.fade, end); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); };
  return {
    stop, warm: m => { size(m); draw(.3, { back: 1 }); clear(); },
    /* m: { w, h, px, hand: [x, y, длина связки], back, T, end, t0 } */
    run: m => {
      cancelAnimationFrame(raf); size(m); clear(); gl.uniform3fv(U.G, m.hand); gl.uniform1f(U.back, m.back); gl.uniform1f(U.T, m.T);
      const frame = () => { const t = (performance.timeOrigin + performance.now() - m.t0) / 1000; if (t > m.end) { raf = 0; clear(); return; } raf = requestAnimationFrame(frame); draw(Math.max(0, t), m); };
      raf = requestAnimationFrame(frame);
    }
  };
};
if (typeof document === "undefined") {
  let F = null;
  onmessage = e => {
    const m = e.data;
    if (m.ask) { let ok = false; try { ok = !!self.requestAnimationFrame && !!self.Path2D && !!new OffscreenCanvas(1, 1).getContext("webgl"); } catch (x) {} postMessage({ can: ok }); }
    else if (m.cv) { try { F = FlagGL(m.cv, m.o); if (F) F.warm(m.m); } catch (x) { F = null; } postMessage({ ready: !!F }); }
    else if (F) m.stop ? F.stop() : m.warm ? F.warm(m) : F.run(m);
  };
}
})();
