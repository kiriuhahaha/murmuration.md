/* «Знакомо?» → «Выдохни»: сверху падает шёлк из цветных лент и закрывает экран, потом собирается в карточку на месте видео,
   ленты в ней съезжают вниз, и под ними видно кадр. Кадр всегда своего размера, он не растягивается и остаётся чётким.
   Назад: ленты закрывают карточку, она вырастает на весь экран, и ленты уходят вниз.
   Обычно рисуется в отдельном потоке (worker), если его нет, motion.js подключает этот же файл на странице. */
(() => {
"use strict";
const VS = "attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }";
const FS = `precision highp float; uniform sampler2D ph; uniform vec2 R; uniform float S,t,n,amp,back,fl; uniform vec4 win,img; uniform float rad;
const vec3 L=vec3(.851,1.,.043),O=vec3(.988,.4,.157),B=vec3(.024,.208,1.);
float h1(float i){ return fract(sin(i*12.9898+4.1)*43758.5453); }
vec3 tint(float i){ i=mod(i,3.); return i<.5?O:i<1.5?L:B; }
float part(float a,float b,float x){ return clamp((x-a)/(b-a),0.,1.); }
float soft(float x){ return x*x*(3.-2.*x); }
/* путь ленты в высотах окна: закрыла, медленно тянется, пока окно меняет размер, ушла */
float way(float x){ return back>.5?1.2*soft(part(0.,.55,x))+.3*part(.3,1.2,x)+1.75*soft(part(.95,1.8,x)):1.25*(1.-pow(1.-part(0.,.88,x),2.1))+.25*part(.5,1.9,x)+1.75*soft(part(1.45,2.4,x)); }
/* одна лента: x = фото или лента, y = лента или старый слайд, z = вторая половина ленты, w = расстояние до края */
vec4 band(float i,float f,float qy,float px){
  float H=win.w,late=(back>.5?.12:.2)*h1(i+3.)+.03*i/n,len=H*(1.66+.14*h1(i+8.)),s=way(t-late)*H,w=win.z/n*.42,arc=(1.-sqrt(max(0.,1.-pow(clamp(f,0.,1.)*2.-1.,2.)*.96)))*w;
  float d=back>.5?s-w-H*.04-qy+arc:qy+arc+len+H*.04-s;
  return vec4(smoothstep(-px,px,d),1.-smoothstep(-px,px,d-len),smoothstep(-px,px,d-len*.52),d);
}
vec3 dye(float i,vec4 b,float f){ return mix(tint(i+1.),tint(i+2.),b.z)*(.84+.16*smoothstep(0.,.16,f)*smoothstep(1.,.84,f)); }
void main(){
  float H=R.y,px=R.x/fl; vec2 p=vec2(gl_FragCoord.x,S-gl_FragCoord.y)*px; float u=p.y/H;
  /* волна идёт по ткани сверху вниз, склон волны даёт свет и сдвигает рисунок */
  float a1=u*7.5-t*6.2+sin(p.x/R.x*3.1+t*1.1)*.9,a2=u*3.1-t*3.7+p.x/R.x*4.2;
  float sl=(cos(a1)*.62+cos(a2)*.38)*amp,sd=sin(a1*.8+p.x/R.x*5.)*amp;
  vec2 q=p+vec2(sd*H*.012,sl*H*.016);
  vec2 g2=q-win.xy; float c=clamp(g2.x/win.z*n,0.,n-.001),i=floor(c),f=c-i; vec4 b=band(i,f,g2.y,px);
  /* фото под лентами целое, лица на полосы не режутся */
  vec2 uv=(q-img.xy)/img.zw;
  vec3 pic=texture2D(ph,clamp(uv,0.,1.)).rgb*(1.-.22*smoothstep(-win.w*.09,0.,b.w)),col=mix(pic,dye(i,b,f),b.x); float cloth=b.y;
  /* ровный край между соседними лентами */
  float e=min(f,1.-f)*win.z/n; if(e<px){ float j=f<.5?i-1.:i+1.; if(j>-.5&&j<n-.5){ float g=f<.5?1.:0.; vec4 z=band(j,g,g2.y,px); float k=.5-.5*e/px; col=mix(col,mix(pic,dye(j,z,g),z.x),k); cloth=mix(cloth,z.y,k); } }
  col=col*(1.+sl*.17)+pow(max(0.,sl),3.)*.16;
  /* окно: весь экран → место фото на слайде */
  vec2 w=abs(p-win.xy-win.zw*.5)-win.zw*.5+rad; float box=min(max(w.x,w.y),0.)+length(max(w,0.))-rad,o=cloth*(1.-smoothstep(-px*.5,px*.5,box));
  gl_FragColor=vec4(clamp(col,0.,1.)*o,o);
}`;
self.MMSilk = (cv, pic) => {
  const set = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }, two = cv.getContext("webgl2", set), gl = two || cv.getContext("webgl", set); if (!gl) return null;
  const pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); });
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const U = {}; ["R", "S", "t", "n", "amp", "back", "fl", "win", "img", "rad"].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); if (two) gl.generateMipmap(gl.TEXTURE_2D);
  [[gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, ...x));
  gl.clearColor(0, 0, 0, 0); let raf = 0, low = 1; const clear = () => gl.clear(gl.COLOR_BUFFER_BIT), stop = () => { cancelAnimationFrame(raf); raf = 0; clear(); };
  const size = m => { const W = Math.round(m.w * m.px * low), H = Math.round(m.h * m.px * low); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform2f(U.R, m.w, m.h); gl.uniform1f(U.S, H); gl.uniform1f(U.fl, W); gl.uniform1f(U.n, m.n); gl.uniform1f(U.back, m.back); };
  const part = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a))), soft = x => x * x * x * (x * (x * 6 - 15) + 10), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const draw = (t, m) => {
    /* k: 0 = окно во весь экран, 1 = на месте кадра */
    const k = m.back ? 1 - soft(part(.5, 1.15, t)) : soft(part(m.land, 1.95, t)), calm = m.back ? part(.25, .9, t) : Math.pow(1 - part(.8, 2.2, t), 1.3);
    gl.uniform1f(U.t, t); gl.uniform1f(U.amp, calm);
    gl.uniform4fv(U.win, mix([-9, -9, m.w + 18, m.h + 18], m.slot, k)); gl.uniform4fv(U.img, m.pic); gl.uniform1f(U.rad, m.rad * Math.min(1, k * 4)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return m => {
    if (m.stop) return stop(); if (m.tex) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m.tex); if (two) gl.generateMipmap(gl.TEXTURE_2D); return; } stop(); size(m); if (m.warm) { draw(.5, m); clear(); return; }
    let was = 0, slow = 0, seen = 0;
    const frame = () => {
      const now = performance.now(), t = (performance.timeOrigin + now - m.t0) / 1000; if (t >= m.end + .07) return stop(); raf = requestAnimationFrame(frame);
      /* видеокарта не успевает: рисуем мельче, зато ровно */
      if (was) { seen++; if (now - was > 37) slow++; if (seen >= 8) { if (slow >= 3 && low > .5) { low *= .72; size(m); } seen = slow = 0; } } was = now;
      draw(Math.min(m.end, Math.max(0, t)), m);
    };
    raf = requestAnimationFrame(frame);
  };
};
if (typeof document === "undefined") {
  let F = null;
  onmessage = e => {
    const m = e.data;
    if (m.ask) { let ok = false; try { ok = !!self.requestAnimationFrame && !!new OffscreenCanvas(1, 1).getContext("webgl"); } catch (x) {} postMessage({ can: ok }); }
    else if (m.cv) { try { F = MMSilk(m.cv, m.pic); if (F) F(m.m); } catch (x) { F = null; } postMessage({ ready: !!F }); }
    else if (F) F(m);
  };
}
})();
