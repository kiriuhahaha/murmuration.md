/* «Если сомневаешься»: оранжевый телефон летает, крутится и на каждом обороте показывает новую сторис с наших мероприятий.
   Настоящая 3D-модель на видеокарте, без библиотек. Рисуется в отдельном потоке (worker), поэтому страница ей не мешает, и только пока слайд открыт.
   Нет видеокарты: остаётся плоский телефон с фото (site.css, .phone). */
(() => {
"use strict";
/* ---------- модель: размеры в сантиметрах / 10 ---------- */
const W = .719, H = 1.5, D = .0875, Z = D / 2;
const model = () => {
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
{ const g = bevel(-Z, Z, .021); body(rect(0, 0, W, H, .125), g, 0, [[2, 0, -1], [1, g.length - 1, 1]]); }
{ const g = bevel(-Z - .024, -Z + .01, .016); body(rect(0, H / 2 - .2, W - .05, .335, .118), g, 0, [[5, 0, -1]]); }   /* площадка камер во всю ширину */
[[.235, .628], [.235, .462], [.082, .545]].forEach(([x, y]) => { const g = bevel(-Z - .042, -Z - .015, .007); body(rect(x, y, .15, .15, .0749, 9), g, 3, [[4, 0, -1]]); });
body(rect(-.235, .625, .05, .05, .0249, 6), [[0, -Z - .0255, 0], [0, -Z - .02, 0]], 6, [[6, 0, -1]]); body(rect(-.235, .465, .05, .05, .0249, 6), [[0, -Z - .0255, 0], [0, -Z - .02, 0]], 4, [[7, 0, -1]]);
/* кнопки по бокам */
const key = (side, y, h) => { const at = V.length, g = bevel(-.5, .5, .1, 2), o = rect(0, 0, .03, h, .0149, 5); body(o, g.map(([d, z, n]) => [d * .05, z * .012, n]), 0, [[0, 0, -1], [0, g.length - 1, 1]]); for (let i = at; i < V.length; i += 7) { const [x, , z, a, , c] = V.slice(i, i + 6); V[i] = side * (W / 2 + z); V[i + 1] += y; V[i + 2] = x; V[i + 3] = side * c; V[i + 5] = a; } };
key(1, .2, .2); key(-1, .33, .075); key(-1, .2, .125); key(-1, .05, .125); key(1, -.2, .17);
return [V, I];
};

const VS = `attribute vec3 p,n; attribute float m; uniform mat3 M; uniform vec2 S,O; varying vec3 N,P,E,Q; varying float k;
void main(){ vec3 q=M*p; float w=9.-q.z; N=M*n; Q=n; P=p; E=q; k=m; gl_Position=vec4(q.xy*9.*S+O*w,6.*w-52.5,w); }`;
const FS = `precision highp float; uniform sampler2D scr,logo; uniform mat3 M; uniform vec2 pg; varying vec3 N,P,E,Q; varying float k;
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float rnd(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
/* фотостудия: большой мягкий свет слева сверху, узкая полоса справа, свет сзади сверху, тёмный пол, снизу отсвет сцены */
float lamp(vec3 r,vec3 d,vec3 u,vec2 s,float b){ float z=dot(r,d); vec3 v=cross(d,u); vec2 q=vec2(dot(r,v),dot(r,u))/max(z,.001); return z>0.?smoothstep(b,-b,box(q,s,min(s.x,s.y)*.35)):0.; }
vec3 env(vec3 r,float b){
  vec3 c=mix(vec3(.030,.034,.055),vec3(.20,.21,.25),smoothstep(-.5,1.,r.y));
  c+=vec3(1.,.98,.95)*lamp(r,normalize(vec3(-.72,.42,.55)),normalize(vec3(.3,.9,-.3)),vec2(.42,.95),.05+b)*1.25;
  c+=vec3(.92,.96,1.)*lamp(r,normalize(vec3(.86,.1,.5)),vec3(0.,1.,0.),vec2(.10,1.5),.04+b)*1.1;
  c+=vec3(1.)*lamp(r,normalize(vec3(.1,.95,-.25)),normalize(vec3(0.,.25,.95)),vec2(.9,.3),.08+b)*.9;
  return c+vec3(.05,.13,.55)*smoothstep(.25,1.,-r.y)*.7;
}
vec3 metal(vec3 o,vec3 n,vec3 r,float f,float rough){ float d=.5+.5*dot(n,normalize(vec3(-.5,.62,.6))); return o*(.30+.56*d)+mix(o,vec3(1.),.30)*env(r,rough)*(.66+.3*f); }
void main(){
  vec3 n=normalize(N),v=normalize(vec3(0.,0.,9.)-E); float g=rnd(floor(P.xy*900.)+floor(P.z*900.)),f;
  if(k<.5||(k>1.5&&k<2.5)||(k>4.5&&k<5.5)) n=normalize(n+(g-.5)*.035);   /* матовый анодированный металл */
  vec3 r=reflect(-v,n); f=pow(1.-max(dot(n,v),0.),4.);
  vec3 o=vec3(1.,.385,.10),c=metal(o,n,r,f,.28);
  if(k<.5){
    /* пластиковые вставки антенн, разъём, динамик и микрофон на торцах */
    float side=step(.7,abs(Q.x)),end=step(.7,abs(Q.y)),band=max(side*smoothstep(.0052,.0036,abs(abs(P.y)-.612)),end*smoothstep(.0052,.0036,abs(abs(P.x)-.225))); c=mix(c,o*(.34+.3*max(n.y,0.))+env(r,.3)*.12,band*.85);
    if(Q.y<-.7){ vec2 q=P.xz; float s=box(q,vec2(.052,.0165),.0165),h=9.; for(int i=0;i<5;i++) h=min(h,length(vec2(abs(q.x)-.118-float(i)*.0215,q.y))-.0062); h=min(h,length(vec2(abs(q.x)-.0785,q.y))-.0068); c*=1.-.35*smoothstep(.006,.0,abs(s)); c=mix(c,vec3(.018),smoothstep(.0015,-.0015,min(s,h))); if(s<-.006&&abs(q.y)<.004) c=vec3(.09); }
  }
  else if(k<1.5){
    /* экран: стекло, тонкая чёрная рамка, фото светится само */
    vec2 b=vec2(.3345,.725); float s=box(P.xy,b,.106),q=box(P.xy,vec2(.3475,.738),.119); vec3 t=texture2D(scr,vec2(P.x/(b.x*2.)+.5,.5-P.y/(b.y*2.))).rgb;
    /* полоски сторис сверху: идут сами. pg: номер сторис и сколько её уже показано */
    vec2 w2=vec2(P.x/(b.x*2.)+.5,.5-P.y/(b.y*2.))*vec2(560.,1220.); float sg=(w2.x-22.)/172.,si=floor(sg),in_=step(0.,sg)*step(sg,3.)*step(box(vec2(fract(sg)*172.-86.,w2.y-100.),vec2(82.,2.6),2.6),0.); t=mix(t,vec3(1.),in_*(si<pg.x||(si==pg.x&&fract(sg)<pg.y)?.96:.38));
    vec3 gl=mix(vec3(.010,.011,.014),t,smoothstep(.0014,-.0014,s))+env(r,.02)*(.045+.75*f); c=mix(c,gl,smoothstep(.0016,-.0016,q)); c*=1.-.45*smoothstep(.004,.0,abs(q));
  }
  else if(k<2.5){ vec2 q=vec2(-P.x,P.y+.2); float s=box(q,vec2(.302,.472),.092); vec3 w=mix(o,vec3(1.,.55,.30),.16),p=w*(.44+.56*(.5+.5*dot(n,normalize(vec3(-.5,.62,.6)))))+env(r,.16)*.26+f*.25; c=mix(c,p,smoothstep(.0015,-.0015,s)); c*=1.-.38*smoothstep(.0045,.0,abs(s)); vec2 u=q/.27+.5; float l=texture2D(logo,vec2(u.x,1.-u.y)).a*step(0.,min(u.x,u.y))*step(max(u.x,u.y),1.); c=mix(c,vec3(.02,.19,1.)*(.66+.4*dot(n,vec3(0.,.4,.9)))+env(r,.05)*.35,l); }
  else if(k<3.5) c=metal(vec3(.80,.27,.07),n,r,f,.10)*1.05;
  else if(k<4.5){
    vec2 z=abs(P.x-.082)<.08?vec2(.082,.545):P.y>.545?vec2(.235,.628):vec2(.235,.462),q=(P.xy-z)/.075,w=(v*M).xy; float l=length(q);   /* w: наклон взгляда, стёкла внутри сдвигаются */
    c=vec3(.016,.017,.024); c+=vec3(.06,.065,.08)*smoothstep(.05,.0,abs(l-.80))+vec3(.035)*step(.5,fract(l*16.))*step(.62,l)*step(l,.78);
    vec2 a=q+w*.18,a2=q+w*.34; float i1=length(a),i2=length(a2); c=mix(c,vec3(.010,.013,.028),smoothstep(.60,.57,i1)); c+=vec3(.05,.07,.13)*smoothstep(.03,.0,abs(i1-.56))+vec3(.16,.05,.28)*smoothstep(.34,.0,length(a2-vec2(.13,.16)))*.8+vec3(.02,.22,.24)*smoothstep(.26,.0,length(a2+vec2(.17,.13)))*.8; c=mix(c,vec3(.002),smoothstep(.20,.17,i2));
    c+=env(r,.02)*(.10+.6*f); c+=vec3(.85,.92,1.)*smoothstep(.10,.03,length(a-vec2(.25,.28)))*.75+vec3(.5,.6,.9)*smoothstep(.05,.0,length(a2+vec2(.22,.2)))*.4;
  }
  else if(k<5.5){ c=metal(o,n,r,f,.24); float d=9.; d=min(d,length(P.xy-vec2(.235,.628))); d=min(d,length(P.xy-vec2(.235,.462))); d=min(d,length(P.xy-vec2(.082,.545))); c*=1.-.42*smoothstep(.112,.074,d); d=min(length(P.xy-vec2(-.235,.625)),length(P.xy-vec2(-.235,.465))); c*=1.-.3*smoothstep(.04,.024,d); c=mix(c,vec3(.02),smoothstep(.0062,.0045,length(P.xy-vec2(-.235,.545)))); }
  else if(k<6.5){ vec2 q=(P.xy-vec2(-.235,.625))/.025; c=vec3(.93,.90,.80)*(.62+.3*n.z*-1.*-1.)+env(r,.1)*.3; c*=.82+.18*step(.5,fract(length(q)*5.)); }
  else c=vec3(.022)+env(r,.02)*.16;
  gl_FragColor=vec4(pow(min(c,1.),vec3(.94)),1.);
}`;
const STORY = 5, FRONT = -.34;   /* секунд на одну сторис; как телефон стоит сам: экраном к нам, чуть вполоборота */
const clock = () => performance.timeOrigin + performance.now();
/* o: { logo, shots: [картинки экрана], small, calm } */
/* видеокарта собирает программу в фоне: пока она не готова, не спрашиваем, иначе браузер замирает на треть секунды */
const built = async (gl, list) => { const x = gl.getExtension("KHR_parallel_shader_compile"); if (!x) return; const t0 = Date.now(); while (Date.now() - t0 < 9000 && !gl.isContextLost() && !list.every(p => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 24)); };
const Phone = async (cv, o) => {
  const gl = cv.getContext("webgl", { alpha: true, antialias: true, depth: true, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram(), U = {}, small = o.small, calm = o.calm, [V, I] = model(), count = I.length;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); ["p", "n", "m"].forEach((x, i) => gl.bindAttribLocation(pr, i, x)); gl.linkProgram(pr); await built(gl, [pr]); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  ["M", "S", "O", "scr", "logo", "pg"].forEach(x => { U[x] = gl.getUniformLocation(pr, x); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  [[3, 0], [3, 12], [1, 24]].forEach(([s, p], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 28, p); });
  const fine = gl.getExtension("EXT_texture_filter_anisotropic");
  const pics = [o.logo, ...o.shots]; for (let u = 0; u < pics.length; u++) { const src = pics[u]; await new Promise(r => setTimeout(r, 40)); /* по одной, чтобы страница не замирала */ gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  gl.uniform1i(U.logo, 0); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  let shown = "", drawn = 0, raf = 0, t0 = 0, box = [1, 1, 1], low = 1, was = 0, slow = 0, seen = 0, yaw = FRONT, tilt = .07, vel = 0, due = [0, 0], held = false, home = null, story = 0, age = 0, run = 0; /* yaw, tilt: поворот и наклон, их меняет только рука. story, age: какая сторис и сколько она уже показана */
  const size = () => { const w = Math.max(1, Math.round(box[0] * box[2] * low)), h = Math.max(1, Math.round(box[1] * box[2] * low)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; shown = ""; } gl.viewport(0, 0, w, h); };
  /* держат: идёт точно за рукой. Отпустили: коротко докручивается по инерции и остаётся так, как его повернули */
  const move = dt => {
    const q = 1 - Math.exp(-dt * 38); yaw += due[0] * q; tilt = Math.max(-.6, Math.min(.75, tilt + due[1] * q)); due[0] -= due[0] * q; due[1] -= due[1] * q;
    if (!held && vel) { yaw += vel * dt; vel *= Math.exp(-dt * 2.6); if (Math.abs(vel) < .02) vel = 0; }
    if (home !== null) { yaw += (home - yaw) * (1 - Math.exp(-dt * 7)); tilt += (.07 - tilt) * (1 - Math.exp(-dt * 7)); if (Math.abs(home - yaw) < .002) home = null; }
    /* сторис идут сами, пока их не держат, как в Instagram */
    if (!held && !calm) { age += dt / STORY; if (age >= 1) { age = 0; story = (story + 1) % o.shots.length; } }
  };
  const pose = t => {
    /* влетает снизу и останавливается экраном к нам. Сам не крутится */
    const i = calm ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.8), 4);
    return { yaw: yaw - (1 - i) * 1.5, pitch: tilt - (1 - i) * .35, roll: -.1, y: -(1 - i) * 1.5, x: 0, k: .85 + .15 * i };
  };
  const draw = () => {
    raf = requestAnimationFrame(draw); const now = performance.now(); if (clock() < t0) return;
    /* не успеваем: рисуем мельче, зато ровно */
    if (was) { seen++; if (now - was > 37) slow++; if (seen >= 20) { if (slow >= 7 && low > .55) { low *= .8; size(); } seen = slow = 0; } } const dt = Math.min(.05, was ? (now - was) / 1000 : 0); was = now; move(dt); run += Math.min(dt, .024); const t = run; /* время полёта идёт по кадрам: если браузер задумался, телефон продолжает с того же места, а не перескакивает */
    const p = pose(t), key = [p.yaw, p.pitch, p.roll, p.k, p.x, p.y].map(x => x.toFixed(4)).join() + story;
    /* телефон стоит и меняется только полоска сторис: рисуем реже, видеокарта свободна для текста */
    if (key === shown && now - drawn < 60) return; shown = key; drawn = now;
    const [a, b, c] = [p.yaw, p.pitch, p.roll], [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
    /* поворот: вокруг своей оси, наклон к зрителю, крен */
    gl.uniformMatrix3fv(U.M, false, [cc * ca - sc * sb * sa, sc * ca + cc * sb * sa, -cb * sa, -sc * cb, cc * cb, sb, cc * sa + sc * sb * ca, sc * sa - cc * sb * ca, cb * ca]);
    gl.uniform1i(U.scr, 1 + story); gl.uniform2f(U.pg, story, age);
    const fit = small ? .86 : .74, w = box[0], h = box[1], s = Math.min(2 * fit / H, 2 * fit / H * (w / h) * 1.75) * p.k; gl.uniform2f(U.S, s * h / w, s); gl.uniform2f(U.O, p.x * 2, p.y * 2);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  };
  const halt = () => { cancelAnimationFrame(raf); raf = was = seen = slow = 0; };
  return m => {
    if (m.shots) m.shots.forEach((src, u) => { gl.activeTexture(gl.TEXTURE1 + u); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); });
    if (m.box) { box = m.box; size(); }
    /* репетиция: рисуем телефон в полный размер со всеми фото и сразу стираем, по одному за раз. Тогда к выходу видеокарте нечего готовить */
    if (m.warm) o.shots.forEach((_, n) => setTimeout(() => { if (raf) return; gl.uniform1i(U.scr, 1 + n); gl.uniform2f(U.pg, n, 0); gl.uniformMatrix3fv(U.M, false, [Math.cos(FRONT), 0, -Math.sin(FRONT), 0, 1, 0, Math.sin(FRONT), 0, Math.cos(FRONT)]); const s = 1.5 / H; gl.uniform2f(U.S, s * box[1] / box[0], s); gl.uniform2f(U.O, 0, 0); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }, 80 * n));
    if (m.play) { halt(); t0 = m.play; yaw = FRONT; tilt = .07; vel = story = age = run = 0; due = [0, 0]; held = false; home = null; gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); raf = requestAnimationFrame(draw); }
    if (m.halt) halt(); if (m.stop) { halt(); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    if (m.hold) { held = true; vel = 0; home = null; }   /* зажали: сторис на паузе */
    if (m.turn) { due[0] += m.turn[0]; due[1] += m.turn[1]; } if (m.free !== undefined) { held = false; vel = m.free; }
    /* нажали: экран к нам, листаем сторис. Если телефон повёрнут спиной, он поворачивается экраном */
    if (m.tap) { if (Math.cos(yaw) < .15) { vel = 0; due = [0, 0]; home = Math.round((yaw - FRONT) / (Math.PI * 2)) * Math.PI * 2 + FRONT; } else { const n = o.shots.length; if (m.tap < 0 && age > .3) age = 0; else { story = (story + m.tap + n) % n; age = 0; } } }
  };
};
/* ---------- отдельный поток ---------- */
if (typeof document === "undefined") {
  let F = null;
  onmessage = async e => {
    const m = e.data;
    if (m.ask) { let ok = false; try { ok = !!self.requestAnimationFrame && !!new OffscreenCanvas(1, 1).getContext("webgl"); } catch (x) {} postMessage({ can: ok }); }
    else if (m.cv) { try { F = await Phone(m.cv, m.o); } catch (x) { F = null; } postMessage({ ready: !!F }); } else if (F) F(m);
  };
  return;
}

/* ---------- страница ---------- */
const box = document.querySelector(".phone"); if (!box) return;
const scene = box.closest(".scene"), cv = box.querySelector("canvas"), root = document.documentElement, calm = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:759px)").matches;
const SAY = [["Приходи, мы тебе рады", "Vino, ne bucurăm să te vedem", "Come, we'll be glad to see you"], ["Можно прийти одному", "Poți veni și singur", "You can come alone"], ["Здесь быстро знакомятся", "Aici te împrietenești repede", "It's easy to meet people here"]];
const seen = () => getComputedStyle(box).display !== "none", size = () => [cv.clientWidth, cv.clientHeight, Math.min(devicePixelRatio || 1, 2)], calmly = f => new Promise(r => (window.requestIdleCallback || setTimeout)(() => r(f())));
let late = 0, send = null, redo = null, making = null, playing = 0, want = 0;
const bitmap = c => window.createImageBitmap ? createImageBitmap(c) : c;
/* экран как в Instagram: сторис с фото, сверху аватар и имя, снизу ответ. Полоски рисует шейдер */
const ava = new Image(); ava.src = "img/ava.webp";
const screen = async (i, mark) => {
  const pic = new Image(); pic.src = `img/tel${i + 1}.webp`; await Promise.all([pic.decode(), ava.decode()]);
  return calmly(() => {
    const c = document.createElement("canvas"), w = 560, h = 1220, x = c.getContext("2d"), y0 = 84, ph = 996, tongue = ({ ro: 1, en: 2 })[root.lang] || 0, pill = (X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
    const ui = (size, bold) => { x.font = `${bold ? 600 : 400} ${size}px -apple-system,"SF Pro Text","Helvetica Neue",Roboto,Arial,sans-serif`; }, draw = (d, X, Y, k, lw) => { x.save(); x.translate(X, Y); x.scale(k, k); x.lineWidth = lw / k; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#fff"; x.stroke(new Path2D(d)); x.restore(); };
    c.width = small ? 512 : 1024; c.height = 2048 / (small ? 2 : 1); x.scale(c.width / w, c.height / h); x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.textBaseline = "middle";
    /* строка состояния */
    x.fillStyle = "#fff"; ui(25, 1); x.textAlign = "center"; x.fillText("9:41", 92, 50); [7, 11, 15, 19].forEach((q, n) => { pill(428 + n * 8, 59 - q, 5.5, q, 1.5); x.fill(); }); x.lineWidth = 2; x.strokeStyle = "rgba(255,255,255,.5)"; pill(472, 40, 37, 19, 6); x.stroke(); pill(475, 43, 29, 13, 3.5); x.fill(); pill(w / 2 - 78, 26, 156, 46, 23); x.fillStyle = "#000"; x.fill();
    /* фото */
    x.save(); pill(0, y0, w, ph, 22); x.clip(); x.drawImage(pic, 0, y0, w, ph); let g = x.createLinearGradient(0, y0, 0, y0 + 190); g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, y0, w, 190); x.restore();
    /* аватар, имя, время */
    x.save(); x.beginPath(); x.arc(50, 146, 26, 0, 7); x.clip(); x.drawImage(ava, 24, 120, 52, 52); x.restore();
    x.textAlign = "left"; x.fillStyle = "#fff"; ui(25, 1); x.fillText("murmuration.md", 88, 146); const nw = x.measureText("murmuration.md").width; ui(25); x.fillStyle = "rgba(255,255,255,.72)"; x.fillText(["2 ч", "2 h", "2h"][tongue], 88 + nw + 14, 146);
    x.fillStyle = "#fff"; [0, 1, 2].forEach(n => { x.beginPath(); x.arc(448 + n * 11, 146, 3.2, 0, 7); x.fill(); }); draw("M0 0 22 22M22 0 0 22", 506, 135, 1, 3.2);
    /* надпись, как её ставят в сторис: плашка под каждой строкой */
    const words = SAY[i][tongue].split(" "), rows = [""]; x.font = '600 46px "Kodchasan MM","Kodchasan",sans-serif'; words.forEach(q => { const t = (rows[rows.length - 1] + " " + q).trim(); if (x.measureText(t).width > 400) rows.push(q); else rows[rows.length - 1] = t; });
    x.textAlign = "center"; const top = y0 + ph - 96 - rows.length * 70; rows.forEach((q, n) => { const W = x.measureText(q).width + 48; x.fillStyle = "#D9FF0B"; pill(w / 2 - W / 2, top + n * 70, W, 74, 18); x.fill(); }); x.fillStyle = "#13162c"; rows.forEach((q, n) => x.fillText(q, w / 2, top + n * 70 + 38));
    /* ответ, сердце, самолётик */
    x.lineWidth = 2.4; x.strokeStyle = "rgba(255,255,255,.5)"; pill(22, 1098, 386, 66, 33); x.stroke(); x.textAlign = "left"; x.fillStyle = "#fff"; ui(23); x.fillText(["Отправить сообщение", "Trimite un mesaj", "Send message"][tongue], 48, 1132);
    draw("M12 21C5 15.5 2 12 2 8.2 2 5.3 4.2 3 7 3c2 0 3.8 1.1 5 3 1.2-1.9 3-3 5-3 2.8 0 5 2.3 5 5.2 0 3.8-3 7.3-10 12.8Z", 430, 1114, 1.55, 3); draw("M22 3 9.2 10.1M22 3 15 21l-5.8-10.9L2 3Z", 494, 1114, 1.5, 3);
    x.fillStyle = "#fff"; pill(w / 2 - 92, h - 22, 184, 7, 3.5); x.fill(); return bitmap(c);
  });
};
const make = () => making || (making = (async () => {
  const svg = document.querySelector(".brand svg"), vb = svg.getAttribute("viewBox").split(" ").map(Number), d = new Path2D(svg.querySelector("path").getAttribute("d"));
  const mark = (color, k) => { const s = document.createElement("canvas"), c = s.getContext("2d"), q = 256 * k / vb[2]; s.width = s.height = 256; c.translate((256 - vb[2] * q) / 2, (256 - vb[3] * q) / 2); c.scale(q, q); c.fillStyle = color; c.fill(d, "evenodd"); return s; };
  if (document.fonts) await Promise.all(['700 21px "Benzin"', '600 46px "Kodchasan MM"'].map(f => document.fonts.load(f, "Приходи").catch(() => {})));
  const all = async () => { const a = []; for (let i = 0; i < SAY.length; i++) { a.push(await screen(i, mark)); await new Promise(r => setTimeout(r, 90)); } return a; }, shots = await all();
  redo = () => all().then(a => send && send({ shots: a }));
  const o = { logo: await bitmap(mark("#000", .94)), shots, small, calm };
  const here = async () => { try { send = await Phone(cv, o); } catch (e) { send = null; } };
  let w = null; try { if (cv.transferControlToOffscreen && window.Worker && window.createImageBitmap) w = new Worker("phone3d.js"); } catch (e) {}
  if (!w) await here();
  else await new Promise(done => {
    let given = false; const bad = () => { if (!given) { given = true; w.terminate(); here().then(done); } else done(); }, t = setTimeout(bad, 2500); w.onerror = bad;
    w.onmessage = e => { const m = e.data; if (m.ready !== undefined) { if (m.ready) send = x => w.postMessage(x); return done(); } if (given) return; clearTimeout(t); if (!m.can) return bad(); given = true; const c = cv.transferControlToOffscreen(); w.postMessage({ cv: c, o }, [c]); };
    w.postMessage({ ask: 1 });
  });
  if (!send) { box.classList.add("flat"); return; } box.classList.add("live"); send({ box: size(), warm: 1 }); if (want) play(0);
})().catch(() => { if (!send) box.classList.add("flat"); }));
const play = wait => { if (!seen()) return; want = clock() + wait; if (!send) { clearTimeout(late); late = setTimeout(make, wait + 450); return; } /* не успели заранее: сначала спокойно доигрывает переход, потом готовим, и телефон влетает */ playing = 1; send({ box: size(), play: Math.max(want, clock()) }); };
const stop = now => { want = 0; clearTimeout(late); if (!playing) return; playing = 0; send(now ? { stop: 1 } : { halt: 1 }); };
/* первые слайды готовить рано, с «Кто такой резидент» уже пора: до айфона ещё много прокруток */
let asked = false; const early = s => { const all = [...document.querySelectorAll(".scene")]; if (asked || making || !s || s === scene || all.indexOf(s) < all.indexOf(scene) - 5) return; asked = true; mmLater(() => { if (seen()) return make(); asked = false; }); };
/* готовим задолго до показа, в паузах, чтобы к переходу всё было готово */
addEventListener("scene", e => {
  const s = e.detail.el;
  if (s === scene) { const sw = parseFloat(getComputedStyle(root).getPropertyValue("--sw")); play(root.classList.contains("fx-on") && sw ? sw * 1000 - 150 : 200); return; }
  if (playing) { stop(); setTimeout(() => { if (!scene.classList.contains("on")) send({ stop: 1 }); }, 1300); }   /* на время перехода замирает и не мешает */
  want = 0; clearTimeout(late); early(s);
});
early(document.querySelector(".scene.on"));
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(1); else if (scene.classList.contains("on")) play(0); });
addEventListener("resize", () => { if (playing) send({ box: size() }); });
/* сменили язык: подписи на экране другие */
let lang = root.lang; new MutationObserver(() => { if (root.lang !== lang) { lang = root.lang; if (send) redo(); } }).observe(root, { attributes: true, attributeFilter: ["lang"] });
/* всё только рукой. Зажал и потянул: телефон поворачивается за пальцем или мышкой, отпустил: остаётся так, как его повернули.
   Нажал справа: следующая сторис, слева: прошлая. Зажал и держишь: сторис на паузе. Просто навёл мышку: ничего не происходит.
   Пальцем вверх и вниз листается слайд */
let hold = null;
const frame = () => { const r = cv.getBoundingClientRect(), h = r.height * (small ? .86 : .74) * Math.min(1, r.width / r.height * 1.75); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: h * .29, h: h * .54 }; };   /* где сам телефон: половина ширины и высоты */
const on = (x, y) => { const f = frame(); return Math.abs(x - f.x) < f.w && Math.abs(y - f.y) < f.h; };
const grab = (x, y, t) => { if (!playing || !on(x, y)) return false; hold = { x, y, lx: x, ly: y, side: false, t, log: [[t, x]], k: 2.5 / Math.max(90, Math.min(cv.clientHeight * .42, cv.clientWidth * .7)) }; send({ hold: 1 }); return true; };
const pull = (x, y, t, mouse) => {
  const h = hold; if (!h) return false;
  if (!h.side) { const dx = Math.abs(x - h.x), dy = Math.abs(y - h.y); if (mouse ? dx + dy < 5 : dx < 6 || dx <= dy) { if (dy > 12) h.far = true; return false; } h.side = true; h.lx = x; h.ly = y; box.classList.add("held"); }
  h.log.push([t, x]); while (h.log.length > 2 && t - h.log[0][0] > 90) h.log.shift();
  send({ turn: [(x - h.lx) * h.k, (y - h.ly) * h.k * .6] }); h.lx = x; h.ly = y; return true;
};
const drop = (t, tap) => {
  const h = hold; hold = null; if (!h) return; box.classList.remove("held");
  if (!h.side) { send({ free: 0 }); if (tap && !h.far && t - h.t < 400) send({ tap: h.x < frame().x ? -1 : 1 }); return; }
  const p = h.log[0], q = h.log[h.log.length - 1], dt = q[0] - p[0], v = dt > 4 && t - q[0] < 70 ? (q[1] - p[1]) / dt * 1000 * h.k : 0; send({ free: Math.max(-12, Math.min(12, v)) });
};
box.addEventListener("touchstart", e => { if (e.touches.length > 1) return drop(e.timeStamp); grab(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp); }, { passive: true });
box.addEventListener("touchmove", e => { if (e.touches.length === 1 && pull(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp)) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } }, { passive: false });
box.addEventListener("touchend", e => drop(e.timeStamp, true), { passive: true }); box.addEventListener("touchcancel", e => drop(e.timeStamp), { passive: true });
box.addEventListener("dragstart", e => e.preventDefault());
box.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0 && grab(e.clientX, e.clientY, e.timeStamp)) { e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (x) {} } });
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  if (!hold) { if (box.contains(e.target)) box.classList.toggle("over", on(e.clientX, e.clientY)); return; }
  if (e.buttons & 1) pull(e.clientX, e.clientY, e.timeStamp, true); else drop(e.timeStamp);   /* кнопку отпустили за пределами окна: телефон не должен ехать за мышкой */
}, { passive: true });
addEventListener("pointerup", e => { if (e.pointerType === "mouse") drop(e.timeStamp, true); }); addEventListener("pointercancel", e => { if (e.pointerType === "mouse") drop(e.timeStamp); }); addEventListener("blur", () => drop(0));
if (!root.classList.contains("deck")) new IntersectionObserver(x => x[0].isIntersecting ? play(0) : stop(1)).observe(box); else if (scene.classList.contains("on")) play(300);
})();
