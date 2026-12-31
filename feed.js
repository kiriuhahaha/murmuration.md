/* «Как это было»: лайк, комментарии, «отправить» и «сохранить», как в Instagram.
   Всё хранится только в браузере посетителя. Комментарии ниже пишет сам Murmuration, поэтому они и подписаны murmuration.md.
   GUEST: настоящие ответы из анонимных опросов после мероприятий (забег 04.10, пилатес 06.12, волейбол 26.12), без имён.
   В забеге поправлены только опечатки. Выдуманные отзывы сюда не добавлять.
   Настоящий отзыв участника (с его разрешения) добавляется так: ["Имя", "текст по-русски", "text în română"]. */
(() => {
"use strict";
const TEAM = "murmuration.md", GUEST = "Участник / Participant", SITE = "https://murmuration.md/";
/* этот же ролик или пост в Instagram, по порядку карточек */
const INSTA = ["reel/DebhA8juL96", "reel/Dg70TLDApI0", "p/DhNvHOggkRq", "p/DdjMKVzOFIM"];
const TALK = [
  [[TEAM, "Спасибо каждому, кто бежал с нами.", "Mulțumim fiecăruia care a alergat cu noi."],
    [GUEST, "Сама пробежка получилась очень атмосферной! Больше всего запомнилась классная энергетика вокруг и момент, когда преодолеваешь дистанцию вместе с командой. Это совсем другие ощущения, чем когда бегаешь одна.", "Alergarea a fost foarte atmosferică! Cel mai mult am ținut minte energia din jur și momentul când parcurgi distanța împreună cu echipa. E cu totul altceva decât când alergi singură."],
    [GUEST, "Было очень приятно, что некоторые ребята из команды организаторов сами подходили знакомиться. Интересно пообщались!", "A fost foarte plăcut că unii din echipa de organizare veneau singuri să facă cunoștință. Am vorbit interesant!"],
    [GUEST, "Внимание от команды, сопровождение по всей трассе, а также организация на высоком уровне! И очень красивый дизайн-код у всех ваших материалов.", "Atenție din partea echipei, însoțire pe tot traseul și organizare la nivel înalt! Și un design foarte frumos la toate materialele voastre."],
    [GUEST, "Мне запомнился момент, что я смог пробежать всё на одном дыхании и познакомиться с кем-то.", "Am ținut minte că am reușit să alerg totul dintr-o suflare și să cunosc pe cineva."],
    [GUEST, "Больше всего понравилась энергия, которую передавали участники и организаторы.", "Cel mai tare mi-a plăcut energia pe care o transmiteau participanții și organizatorii."],
    [TEAM, "Кого позовёшь на следующую пробежку?", "Pe cine chemi la următoarea alergare?"]],
  [[TEAM, "Спасибо, что были с нами в этот день.", "Mulțumim că ați fost cu noi în acea zi."],
    [GUEST, "10 из 10. Больше всего понравились пилатес с Машей, задания в парах, знакомства и общение, цепочка из лент и флаг, музыка, комбуча и сладости, атмосфера и люди.", "10 din 10. Cel mai mult mi-au plăcut pilatesul cu Mașa, exercițiile în perechi, cunoștințele noi, lanțul de panglici și steagul, muzica, kombucha și dulciurile, atmosfera și oamenii."],
    [GUEST, "10 из 10. Больше всего понравились пилатес с Машей, цепочка из лент и флаг, комбуча и сладости, атмосфера и люди. Хочу ещё пилатес, бег, турнир и танцы.", "10 din 10. Cel mai mult mi-au plăcut pilatesul cu Mașa, lanțul de panglici și steagul, kombucha și dulciurile, atmosfera și oamenii. Mai vreau pilates, alergare, turneu și dans."],
    [TEAM, "Пилатес и новые знакомства в одно утро. Пришёл бы?", "Pilates și cunoștințe noi într-o dimineață. Ai veni?"]],
  [[TEAM, "Спасибо всем, кто вышел на площадку.", "Mulțumim tuturor celor care au intrat pe teren."],
    [GUEST, "10 из 10. Больше всего понравились игра, знакомства, своя команда, ритуал с лентами, люди и атмосфера. Всё понравилось.", "10 din 10. Cel mai mult mi-au plăcut jocul, cunoștințele noi, echipa mea, ritualul cu panglici, oamenii și atmosfera. Mi-a plăcut totul."],
    [GUEST, "10 из 10. Больше всего понравились игра, разминка и обучение, DJ-сет, люди и атмосфера. Всё отлично.", "10 din 10. Cel mai mult mi-au plăcut jocul, încălzirea și antrenamentul, DJ-setul, oamenii și atmosfera. Totul excelent."],
    [GUEST, "10 из 10. Больше всего понравились люди и атмосфера. Всё супер.", "10 din 10. Cel mai mult mi-au plăcut oamenii și atmosfera. Totul super."],
    [TEAM, "С кем в команде хочешь сыграть?", "Cu cine vrei să joci în echipă?"]],
  [[TEAM, "Спасибо, что тренировались вместе с нами.", "Mulțumim că v-ați antrenat cu noi."], [TEAM, "Сколько подтянешься в хорошей компании?", "Câte tracțiuni faci într-o companie bună?"]]
];
/* аватарки: наш знак без подписи в разных фирменных цветах */
const LOOK = [["#0635FF", "#D9FF0B"], ["#FC6728", "#13162c"], ["#13162c", "#FC6728"], ["#D9FF0B", "#0635FF"], ["#13162c", "#D9FF0B"], ["#FC6728", "#F7F8FF"], ["#0635FF", "#F7F8FF"]];
const ro = () => document.documentElement.lang === "ro", T = (a, b) => ro() ? b : a;
const all = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let mem = { like: {}, save: {}, talk: {} };
try { mem = Object.assign(mem, JSON.parse(localStorage.getItem("mm-feed") || "{}")); } catch (e) {}
const keep = () => { try { localStorage.setItem("mm-feed", JSON.stringify(mem)); } catch (e) {} };

/* кнопки на карточках показывают то, что человек уже нажимал */
const paint = () => {
  for (const k of ["like", "save"]) all(`[data-do=${k}]`).forEach(b => b.setAttribute("aria-pressed", !!mem[k][b.dataset.n]));
  all("[data-do=talk] em").forEach(e => { const n = e.parentNode.dataset.n; e.textContent = (TALK[n] || []).length + (mem.talk[n] || []).length; });
};
let tip = 0;
const toast = text => {
  let t = document.querySelector(".toast"); if (!t) { t = el("div", "toast"); t.setAttribute("role", "status"); document.body.append(t); t.offsetWidth; }
  t.textContent = text; t.classList.add("in"); clearTimeout(tip); tip = setTimeout(() => t.classList.remove("in"), 2200);
};

/* ---------- шторка снизу ---------- */
let sheet = null, back = null;
const close = () => {
  if (!sheet) return; const s = sheet; sheet = null; s.classList.remove("in"); setTimeout(() => s.remove(), 300);
  all("main,.top,.vbox").forEach(x => { x.inert = false; }); if (back && back.isConnected) back.focus({ preventScroll: true });
};
const fitKeys = () => { const v = window.visualViewport; if (sheet && v) sheet.style.setProperty("--kb", Math.max(0, innerHeight - v.height - v.offsetTop) + "px"); };
if (window.visualViewport) { visualViewport.addEventListener("resize", fitKeys); visualViewport.addEventListener("scroll", fitKeys); }
const open = (title, from) => {
  close(); back = from;
  sheet = el("div", "sheet"); const b = el("div", "sh"), h = el("p", "sh-h", title), x = el("button", "sh-x");
  b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", title);
  x.type = "button"; x.setAttribute("aria-label", T("Закрыть", "Închide")); x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>'; x.onclick = close;
  h.append(x); b.append(h); sheet.append(b); const s = sheet;
  s.addEventListener("click", e => { e.stopPropagation(); if (e.target === s) close(); });
  ["wheel", "touchstart", "touchmove", "touchend"].forEach(t => s.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.append(s); s.offsetWidth; s.classList.add("in"); all("main,.top,.vbox").forEach(o => { o.inert = true; });
  x.focus({ preventScroll: true }); return b;
};
addEventListener("keydown", e => { if (!sheet) return; if (e.key === "Escape") { e.preventDefault(); close(); } e.stopImmediatePropagation(); }, true);

/* ---------- комментарии ---------- */
const talk = (n, from) => {
  const b = open(T("Комментарии", "Comentarii"), from), ul = el("ul", "sh-l"), f = el("form", "sh-f"), i = el("input"), go = el("button", "", T("Добавить", "Adaugă")), note = el("p", "sh-n"), insta = el("a", "sh-g", T("Оставить в Instagram", "Lasă pe Instagram"));
  insta.target = "_blank"; insta.rel = "noopener"; insta.href = "https://www.instagram.com/" + INSTA[n] + "/";
  insta.addEventListener("click", () => { const my = mem.talk[n]; try { navigator.clipboard.writeText(my[my.length - 1]).then(() => toast(T("Комментарий скопирован", "Comentariul e copiat")), () => {}); } catch (e) {} });
  let look = 0;
  const row = (who, text, mine, k) => {
    const li = el("li", mine ? "me" : ""), p = el("p"), pic = el("i");
    if (who === TEAM) { const m = el("img"); m.src = "img/ava.webp"; m.alt = ""; pic.append(m); } else { const l = document.querySelector(".brand svg").cloneNode(true), q = LOOK[look++ % LOOK.length]; pic.style.background = q[0]; pic.style.color = q[1]; pic.append(l); }
    p.append(el("b", "", who === GUEST ? T("Участник", "Participant") : who), " " + text); if (who === GUEST) p.append(el("small", "", T("Из анонимного опроса после мероприятия", "Din sondajul anonim de după eveniment"))); li.append(pic, p);
    if (mine) { const d = el("button", "", T("Удалить", "Șterge")); d.type = "button"; d.onclick = () => { mem.talk[n].splice(k, 1); keep(); paint(); list(); }; p.append(el("br"), d); }
    ul.append(li);
  };
  const list = () => {
    const my = mem.talk[n] || []; ul.textContent = ""; look = +n;
    (TALK[n] || []).forEach(c => row(c[0], ro() ? c[2] : c[1]));
    my.forEach((t, k) => row(T("Ты", "Tu"), t, true, k));
    /* сайт не рассылает комментарии: их видит только автор, пока не оставит такой же в Instagram */
    note.textContent = my.length ? T("Здесь комментарий видишь только ты. Чтобы увидели все, оставь его под этим постом в Instagram: текст скопируется сам, останется вставить.", "Aici comentariul îl vezi doar tu. Ca să-l vadă toți, lasă-l la această postare pe Instagram: textul se copiază singur, rămâne doar să-l lipești.") : "";
    note.hidden = insta.hidden = !my.length;
    ul.scrollTop = ul.scrollHeight;
  };
  Object.assign(i, { type: "text", maxLength: 200, required: true, autocomplete: "off", placeholder: T("Твой комментарий", "Comentariul tău") }); i.setAttribute("aria-label", i.placeholder);
  f.append(i, go); f.onsubmit = e => {
    e.preventDefault(); const t = i.value.trim(); if (!t) return;
    (mem.talk[n] = mem.talk[n] || []).push(t); keep(); i.value = ""; paint(); list();
  };
  b.append(ul, note, insta, f); list(); ul.scrollTop = 0;
};

/* ---------- отправить другу ---------- */
const send = from => {
  const b = open(T("Позвать друга", "Cheamă un prieten"), from), hint = el("label", "sh-i", T("Друг получит это сообщение и ссылку на сайт. Текст можно поменять.", "Prietenul primește acest mesaj și linkul site-ului. Textul îl poți schimba.")), t = el("textarea", "sh-m"), acts = el("div", "sh-a"), a = el("a", "main", T("Отправить в Telegram", "Trimite pe Telegram")), c = el("button", "", T("Скопировать", "Copiază"));
  t.id = "sh-m"; hint.htmlFor = t.id; t.rows = 3; t.maxLength = 300;
  t.value = T("Привет! Нашёл спортивное сообщество в Кишинёве, старт в январе. Пойдём вместе?", "Salut! Am găsit o comunitate sportivă în Chișinău, start în ianuarie. Mergem împreună?");
  const link = () => { a.href = "https://t.me/share/url?url=" + encodeURIComponent(SITE) + "&text=" + encodeURIComponent(t.value.trim()); };
  t.oninput = link; link(); a.target = "_blank"; a.rel = "noopener"; c.type = "button";
  c.onclick = () => { const bad = () => toast(SITE); try { navigator.clipboard.writeText((t.value.trim() + " " + SITE).trim()).then(() => toast(T("Скопировано", "Copiat")), bad); } catch (e) { bad(); } };
  acts.append(a, c); b.append(hint, t, acts);
};

/* пасхалка: нажал на сердечко, и ты 777-й; второе нажатие снимает лайк */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-do]"); if (!b) return;
  e.stopPropagation(); e.preventDefault(); const k = b.dataset.do, n = b.dataset.n;
  if (k === "talk") return talk(n, b);
  if (k === "send") return send(b);
  mem[k][n] = !mem[k][n]; keep(); paint();
  if (k === "save") toast(mem.save[n] ? T("Сохранено", "Salvat") : T("Убрано из сохранённого", "Eliminat din salvate"));
}, true);
addEventListener("DOMContentLoaded", paint); addEventListener("mm-feed", paint);
})();
