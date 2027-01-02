/* Флаг из лент участников: ленты падают сверху, поворачиваются лицом и складываются в один флаг со знаком,
   потом каждая лента изгибается и ложится точно в форму настоящей ленты на фото (PATHS) и становится ею.
   Обычно рисуется в отдельном потоке (worker), если его нет, motion.js подключает этот же файл на странице. */
(() => {
"use strict";
const SEG = 56, ACR = 4, CW = 280, CH = 620;   /* CW, CH: кусок фото с лентами; img/lenty-gl.webp = фото, фото без лент, маска лент */
/* настоящие ленты на фото: [полширины, x, y, x, y, ...] по очереди оранжевая, салатовая, синяя */
const PATHS = [[9.7,184.7,150.0,183.0,168.3,181.3,186.7,179.8,205.1,178.5,223.4,177.5,241.8,176.3,260.2,174.5,278.5,172.6,296.9,171.8,315.3,174.8,333.4,181.6,350.4,186.0,368.3,187.3,386.6,191.0,404.7,196.8,422.1,203.3,439.4,209.7,456.7],[14.0,94.7,76.7,100.9,90.7,106.3,105.0,99.8,117.6,87.0,126.0,83.4,140.5,84.5,155.8,92.3,166.0,103.2,155.2,113.6,143.9,124.5,145.2,126.9,160.3,127.7,175.6,128.1,191.0,126.9,206.2,123.5,221.2,118.4,235.6,113.0,250.0],[6.0,188.0,76.7,177.7,84.7,167.5,92.9,155.9,95.3,151.5,83.2,150.9,70.2,153.8,57.5,159.5,45.7,168.4,36.5,181.3,35.3,193.4,39.9,202.2,49.3,207.1,61.4,211.8,73.6,219.0,84.3,230.1,91.1,242.4,95.5,254.7,100.0],[11.0,138.0,346.7,141.1,363.3,144.2,380.0,140.7,395.7,124.0,397.7,107.8,400.3,104.8,416.7,112.6,430.2,128.4,424.3,143.5,416.5,156.6,417.6,152.0,433.9,153.3,450.5,160.1,466.0,170.9,478.8,187.1,483.6,202.7,489.7,214.7,501.7],[14.0,128.0,350.0,127.9,362.1,127.8,374.2,127.8,386.3,128.3,398.3,129.5,410.4,130.8,422.4,131.3,434.5,131.0,446.5,129.7,458.6,126.7,470.2,120.1,480.3,116.5,491.5,121.3,502.6,129.3,511.4,136.1,503.2,139.5,491.6,143.0,480.0],[10.3,48.0,206.7,55.3,218.4,62.8,230.1,71.6,240.8,80.8,251.2,91.8,259.5,102.9,253.4,109.0,241.0,111.7,227.5,109.8,213.8,107.5,200.1,112.1,212.3,116.0,225.6,120.7,238.7,128.2,250.1,141.6,251.6,154.8,247.3,168.0,243.3],[8.0,143.0,230.0,149.3,243.1,155.5,256.3,158.1,270.5,156.2,284.8,149.9,297.8,138.4,306.4,124.7,311.4,110.3,313.3,96.4,309.7,85.1,300.7,81.4,286.8,83.4,272.5,93.0,261.8,106.2,256.2,118.6,262.5,126.7,274.5,134.7,286.7],[8.7,114.7,573.3,126.3,565.7,138.0,558.2,149.5,550.4,160.9,542.4,172.7,535.0,184.0,526.9,191.6,515.5,188.5,502.2,181.5,490.2,175.1,477.9,171.4,464.5,170.2,450.7,177.7,439.5,190.4,434.0,204.2,433.8,217.8,436.8,231.3,440.0],[14.0,161.3,336.7,159.7,347.9,157.9,359.1,157.6,370.4,160.6,381.4,165.8,391.5,173.2,399.8,178.5,391.2,180.6,380.0,183.5,369.1,189.8,359.6,198.1,352.0,207.6,353.0,211.4,363.7,217.3,373.1,228.1,371.0,238.0,365.4,248.0,360.0],[11.7,128.0,500.0,116.9,516.4,104.5,531.7,85.5,532.0,71.2,519.4,78.7,501.3,87.8,483.8,76.4,469.7,57.7,470.3,49.4,488.1,44.6,507.3,40.7,526.7,37.5,546.3,36.5,566.0,47.3,580.6,66.9,579.5,85.2,572.1,103.0,563.3],[9.7,218.0,60.0,206.2,70.1,194.4,80.2,181.4,88.6,171.3,99.9,172.5,115.3,176.5,130.3,177.9,145.6,175.8,161.0,163.7,164.9,150.2,157.3,137.0,161.2,129.7,174.8,126.8,190.0,133.0,203.7,145.3,213.2,158.4,221.4,171.3,230.0],[12.7,104.7,460.0,104.9,468.9,105.1,477.8,105.0,486.7,103.5,495.4,100.4,503.8,97.7,512.3,98.4,520.9,104.5,527.4,112.0,532.2,119.7,536.6,126.9,541.8,133.7,547.5,138.9,554.8,143.1,562.6,147.0,570.6,150.8,578.7,154.7,586.7],[7.0,258.0,230.0,246.5,227.9,235.1,225.6,223.6,223.7,211.9,223.4,200.3,224.4,190.2,229.6,186.8,240.5,187.3,252.1,188.8,263.7,190.4,275.3,191.6,286.9,192.1,298.5,192.9,310.1,195.1,321.6,199.3,332.4,204.5,342.9,209.7,353.3],[9.3,241.3,540.0,234.4,535.8,227.4,531.7,220.5,527.4,213.9,522.7,207.4,517.9,201.0,512.9,194.9,507.6,189.3,501.7,184.7,495.0,180.8,487.9,177.5,480.5,174.3,473.0,170.8,465.7,167.2,458.4,163.6,451.2,160.0,443.9,156.3,436.7],[12.7,61.3,276.7,70.7,278.5,80.2,279.9,89.3,282.7,96.3,289.0,99.2,298.1,100.6,307.6,101.9,317.1,104.4,326.2,110.1,333.9,117.8,339.5,126.5,338.3,130.6,329.7,133.1,320.5,134.6,311.1,133.8,301.6,131.0,292.4,128.0,283.3],[9.7,49.7,371.7,61.8,370.2,74.0,369.3,86.1,367.3,96.7,361.4,102.3,350.6,105.7,338.8,108.9,327.1,110.1,337.8,109.4,350.0,108.9,362.3,109.9,374.5,113.9,386.0,119.3,397.0,124.3,408.2,118.5,415.5,106.6,412.8,94.7,410.0],[9.3,69.7,203.3,76.3,202.8,82.9,202.5,89.6,202.0,96.1,201.1,102.6,199.6,108.6,196.8,114.2,193.2,119.9,189.9,126.1,187.5,132.7,186.6,139.3,187.1,145.9,188.3,152.3,189.9,158.7,191.6,165.1,193.4,171.5,195.1,178.0,196.7],[10.0,141.3,180.0,145.4,184.9,149.7,189.5,154.1,194.2,158.1,199.1,161.1,204.6,159.4,210.4,154.4,214.2,148.7,217.0,142.6,219.0,136.4,220.1,130.4,218.1,125.0,214.8,119.0,213.1,114.0,216.7,110.7,222.1,107.8,227.8,104.7,233.3]];
const VS = `precision highp float;
attribute vec3 a; attribute vec4 s,ln;   /* a: номер ленты, поперёк, вдоль. s: случайные числа ленты. ln: место на фото и полширины поперёк */
uniform vec2 R; uniform vec3 G,M,P; uniform float t,n,back,T;
varying vec3 N; varying vec2 uv,sp; varying float k,e,own,lie,wt;
float S(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
float E(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(6.*x-15.)+10.); }
/* 0: лента лицом (флаг), 1: своей стороной. Волна идёт от руки к краям */
/* как далеко лента легла в свою форму на фото */
float laid(float v){ return E((t-T-.26-.2*s.x-.24*v)/.92)*(1.-back); }
float turn(float i,float v){ float w=R.x*1.1/n,x0=(i+.5)*w-R.x*.05; return S((t-T-.02-.34*abs(x0-G.x)/R.x-.16*abs(v-.45)-.06*s.z)/.56)*(1.-back); }
vec3 at(float i,float u,float v,float dv){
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
    vec2 d=p.xy-G.xy; float near=exp(-d.y*d.y/(R.y*R.y*.11)),kx=mix(G.z*.72/R.x,1.,pow(1.-g,1.15+2.1*near)),ky=mix(G.z*.8/R.y,1.,pow(1.-g,1.35+.5*s.z));
    float fold=sin(d.x/m*26.+d.y/m*5.+t*3.)*m*.05*g*(1.-g)*4.;
    vec3 c=vec3(G.xy+vec2(d.x*kx+sin(d.y/m*4.-t*5.)*m*.05*g*(1.-g)*4.,d.y*ky+G.z*.42*g),p.z*(1.-g)+fold);
    /* и сразу изгибается по настоящей ленте с фото: петляет, закручивается и затихает ровно на её месте */
    float mm=laid(v),l=1.-mm,h=G.z,hw=length(ln.zw); vec2 nn=ln.zw/hw,tt=vec2(nn.y,-nn.x);
    float ph=l*(4.6+3.*s.z)*(s.y>.5?1.:-1.)+l*sin(v*8.+t*5.+s.w*6.3)*1.3;
    vec2 o=P.xy+(ln.xy+tt*dv*260.)*P.z+nn*sin(v*9.-t*6.5+s.z*6.3)*l*h*.17+vec2(sin(v*5.+t*4.+s.x*6.3),cos(v*6.-t*3.))*l*h*.07;
    p=mix(c,vec3(o+nn*u*2.*hw*P.z*mix(1.5,1.,mm)*cos(ph),sin(ph)*u*2.*hw*P.z*1.5+(s.y-.5)*h*.12),mm);
  }
  return p;
}
void main(){
  float i=a.x,u=a.y,v=a.z; vec3 p=at(i,u,v,0.),du=at(i,u+.06,v,0.)-at(i,u-.06,v,0.),dv=at(i,u,v+.008,.008)-at(i,u,v-.008,-.008); N=normalize(cross(du,dv)+vec3(0.,0.,1e-5));
  uv=(vec2((i+.5+u)*R.x*1.1/n-R.x*.05,mix(-.16,1.16,v)*R.y)-M.xy)/M.z+.5; k=mod(i,3.); e=abs(u)*2.; own=step(.5,turn(i,v));
  float D=max(R.x,R.y)*1.7,c=D/(D-p.z); vec2 z=(p.xy-R*.5)*c; lie=laid(v); wt=S((t-T-1.02-.14*s.x-.2*v)/.42)*(1.-back); sp=(z+R*.5-P.xy)/(P.z*vec2(280.,620.)); gl_Position=vec4(z.x/R.x*2.,-z.y/R.y*2.,-p.z/max(R.x,R.y)*.5,1.);
}`;
const FS = `precision highp float; uniform sampler2D m,ph; uniform vec3 c0,c1,c2,ink; uniform float fade; varying vec3 N; varying vec2 uv,sp; varying float k,e,own,lie,wt;
void main(){
  vec3 b=k<.5?c0:k<1.5?c1:c2,n=normalize(N); if(n.z>0.){ float s=texture2D(m,clamp(uv,0.,1.)).a; b=mix(mix(c2,ink,s),b,own); } else n=-n;
  b=mix(b,k<.5?vec3(1.,.33,.06):k<1.5?vec3(.80,.93,.16):vec3(.085,.11,.25),lie*own);
  float d=dot(n,vec3(-.42,-.36,.833))-.833,l=clamp(1.+d*1.15,.0,1.1),h=max(0.,d);
  /* тень не чернит цвет, а делает его гуще; на изломах шёлковый блик */
  vec3 dark=b*mix(.60,1.,l)*mix(vec3(1.),b+.25,(1.-l)*.5),c=dark*(1.-.14*smoothstep(.88,1.,e))+(b*.5+.15)*smoothstep(.015,.17,h);
  /* последнее: цвет и края берём с самого фото, лента стала той самой */
  vec2 f=clamp(sp,.002,.998); f.x/=3.; float al=mix(1.,texture2D(ph,f+vec2(2./3.,0.)).r,wt)*fade; if(al<.01) discard;
  gl_FragColor=vec4(mix(min(c,1.),texture2D(ph,f).rgb,wt)*al,al);
}`;
/* под лентами: то же место фото, но без лент, пока настоящие ещё не легли */
const VP = `attribute vec2 a; uniform vec2 R; uniform vec3 P; varying vec2 v; void main(){ v=a; vec2 p=(P.xy+a*vec2(280.,620.)*P.z)/R; gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.); }`, FP = `precision mediump float; uniform sampler2D ph; uniform float o; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(ph,vec2((1.+clamp(v.x,.003,.997))/3.,v.y)).rgb*o,o); }`;
/* o: { n: сколько лент, d: контур знака, vb: [ширина, высота], pic: img/lenty-gl.webp } */
/* видеокарта собирает программу в фоне: пока она не готова, не спрашиваем, иначе браузер замирает на треть секунды */
const built = async (gl, list) => { const x = gl.getExtension("KHR_parallel_shader_compile"); if (!x) return; const t0 = Date.now(); while (Date.now() - t0 < 9000 && !gl.isContextLost() && !list.every(p => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 24)); };
const nap = () => new Promise(r => setTimeout(r, 70)); /* тяжёлое делаем по кусочку, с паузой между ними */
self.FlagGL = async (cv, o) => {
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((x, i) => gl.bindAttribLocation(p, i, x)); gl.linkProgram(p); return p; };
  const names = (p, un) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const u = {}; un.forEach(x => { u[x] = gl.getUniformLocation(p, x); }); return { p, u }; };
  const PA = prog(VS, FS, ["a", "s", "ln"]), PB = prog(VP, FP, ["a"]); await built(gl, [PA, PB]);
  const A = names(PA, ["R", "G", "M", "P", "t", "n", "back", "T", "c0", "c1", "c2", "ink", "fade", "ph"]), B = names(PB, ["R", "P", "o", "ph"]); if (!A || !B) return null;
  const pr = A.p, U = A.u; gl.useProgram(B.p); gl.uniform1i(B.u.ph, 1); gl.useProgram(pr); gl.uniform1i(U.ph, 1);
  /* точка и нормаль на ломаной, гладко */
  const on = (p, v) => { const n = (p.length - 1) / 2, x = v * (n - 1), i = Math.min(n - 2, Math.floor(x)), f = x - i, g = (j, c) => p[1 + Math.max(0, Math.min(n - 1, j)) * 2 + c], c = d => .5 * (2 * g(i, d) + (g(i + 1, d) - g(i - 1, d)) * f + (2 * g(i - 1, d) - 5 * g(i, d) + 4 * g(i + 1, d) - g(i + 2, d)) * f * f + (3 * g(i, d) - g(i - 1, d) - 3 * g(i + 1, d) + g(i + 2, d)) * f * f * f); return [c(0), c(1)]; };
  const spot = (p, v) => { const [x, y] = on(p, v), a = on(p, Math.max(0, v - .03)), b = on(p, Math.min(1, v + .03)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, y, -(b[1] - a[1]) / l * p[0], (b[0] - a[0]) / l * p[0]]; };
  const V = [], I = []; for (let i = 0; i < o.n; i++) { const r = [(i * 7 % o.n) / (o.n - 1), (i * 5 % o.n) / o.n, (i * .618) % 1, (i * .382 + .2) % 1], z = V.length / 11, path = PATHS[i % PATHS.length];
    for (let v = 0; v <= SEG; v++) { const q = spot(path, v / SEG); for (let u = 0; u <= ACR; u++) V.push(i, u / ACR - .5, v / SEG, ...r, ...q); }
    for (let v = 0; v < SEG; v++) for (let u = 0; u < ACR; u++) { const p = z + v * (ACR + 1) + u, q = p + ACR + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } }
  const main = gl.createBuffer(), quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, main); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  const link = () => { gl.bindBuffer(gl.ARRAY_BUFFER, main); [[3, 0], [4, 12], [4, 28]].forEach(([n, p], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, p); }); }; link();
  const Z = 512, x = typeof document === "undefined" ? new OffscreenCanvas(Z, Z) : document.createElement("canvas"); x.width = x.height = Z; const c = x.getContext("2d", { willReadFrequently: /AppleWebKit/.test(navigator.userAgent) && !/Chrom/.test(navigator.userAgent) }), q = Z * .94 / Math.max(...o.vb); c.translate((Z - o.vb[0] * q) / 2, (Z - o.vb[1] * q) / 2); c.scale(q, q); c.fill(new Path2D(o.d), "evenodd");
  await nap(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  await nap(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.pic); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, ...x)); gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0); gl.uniform1f(U.n, o.n);
  gl.uniform3f(U.c0, .988, .4, .157); gl.uniform3f(U.c1, .851, 1, .043); gl.uniform3f(U.c2, .024, .208, 1); gl.uniform3f(U.ink, .851, 1, .043);
  let raf = 0, low = 1; const clear = () => gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), stop = () => { cancelAnimationFrame(raf); raf = 0; clear(); };
  const size = m => { const W = Math.round(m.w * m.px * low), H = Math.round(m.h * m.px * low), p = m.spot || [0, 0, 1]; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.useProgram(B.p); gl.uniform2f(B.u.R, m.w, m.h); gl.uniform3fv(B.u.P, p); gl.useProgram(pr); gl.uniform3fv(U.P, p); gl.uniform2f(U.R, m.w, m.h); gl.uniform3f(U.M, m.w / 2, m.h * .5, Math.min(m.w * .86, m.h * .74)); };
  const part = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const draw = (t, m) => {
    clear(); const end = m.back ? 1 : 1 - part(m.end - .16, m.end - .03, t), bare = m.back || t < m.T ? 0 : (1 - part(m.T + 1.3, m.T + 1.72, t)) * end;
    if (bare > 0) { gl.useProgram(B.p); gl.uniform1f(B.u.o, bare); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); gl.useProgram(pr); link(); }
    gl.uniform1f(U.t, t); gl.uniform1f(U.fade, end); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
  };
  return {
    stop, warm: async m => { await nap(); size(m); clear(); await nap(); draw(.3, { back: 1 }); await nap(); draw(2, { T: 1.3, end: 3 }); clear(); },
    /* m: { w, h, px, hand: [x, y, длина связки], spot: [x, y, масштаб куска фото], back, T, end, t0 } */
    run: m => {
      cancelAnimationFrame(raf); size(m); clear(); gl.uniform3fv(U.G, m.hand); gl.uniform1f(U.back, m.back); gl.uniform1f(U.T, m.T);
      let was = 0, slow = 0, seen = 0;
      const frame = () => {
        const now = performance.now(), t = (performance.timeOrigin + now - m.t0) / 1000; if (t > m.end) { raf = 0; clear(); return; } raf = requestAnimationFrame(frame);
        /* видеокарта не успевает: рисуем мельче, зато ровно. Ровные 30 кадров (экономия заряда) медленными не считаем */
        if (was) { seen++; if (now - was > 37) slow++; if (seen >= 10) { if (slow >= 4 && low > .5) { low *= .72; size(m); } seen = slow = 0; } } was = now;
        draw(Math.max(0, t), m);
      };
      raf = requestAnimationFrame(frame);
    }
  };
};
if (typeof document === "undefined") {
  let F = null;
  onmessage = async e => {
    const m = e.data;
    if (m.ask) { let ok = false; try { ok = !!self.requestAnimationFrame && !!self.Path2D && !!new OffscreenCanvas(1, 1).getContext("webgl"); } catch (x) {} postMessage({ can: ok }); }
    else if (m.cv) { try { F = await FlagGL(m.cv, m.o); if (F) await F.warm(m.m); } catch (x) { F = null; } postMessage({ ready: !!F }); }
    else if (F) m.stop ? F.stop() : m.warm ? F.warm(m) : F.run(m);
  };
}
})();
