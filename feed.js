/* «Как это было»: лайк, комментарии, «отправить» и «сохранить», как в Instagram.
   Всё хранится только в браузере посетителя. Комментарии ниже пишет сам Murmuration, поэтому они и подписаны murmuration.md.
   GUEST: настоящие ответы из анонимных опросов после мероприятий (забег 04.10, пилатес 06.12, волейбол 26.12), без имён.
   В забеге поправлены только опечатки. Выдуманные отзывы сюда не добавлять.
   Настоящий отзыв участника (с его разрешения) добавляется так: ["Имя", "текст по-русски", "text în română", "text in English"]. */
(() => {
"use strict";
const TEAM = "murmuration.md", GUEST = "Участник / Participant", SITE = "https://murmuration.md/";
/* этот же ролик или пост в Instagram, по порядку карточек */
const INSTA = ["reel/DebhA8juL96", "reel/Dg70TLDApI0", "p/DhNvHOggkRq", "p/DdjMKVzOFIM"];
const TALK = [
  [[TEAM, "Спасибо каждому, кто бежал с нами.", "Mulțumim fiecăruia care a alergat cu noi.", "Thank you to everyone who ran with us."],
    [GUEST, "Сама пробежка получилась очень атмосферной! Больше всего запомнилась классная энергетика вокруг и момент, когда преодолеваешь дистанцию вместе с командой. Это совсем другие ощущения, чем когда бегаешь одна.", "Alergarea a fost foarte atmosferică! Cel mai mult am ținut minte energia din jur și momentul când parcurgi distanța împreună cu echipa. E cu totul altceva decât când alergi singură.", "The run itself had such a great atmosphere! What I remember most is the amazing energy around and the moment you cover the distance together with the team. It feels completely different from running alone."],
    [GUEST, "Было очень приятно, что некоторые ребята из команды организаторов сами подходили знакомиться. Интересно пообщались!", "A fost foarte plăcut că unii din echipa de organizare veneau singuri să facă cunoștință. Am vorbit interesant!", "It was really nice that some of the organising team came up to get to know us. We had a great chat!"],
    [GUEST, "Внимание от команды, сопровождение по всей трассе, а также организация на высоком уровне! И очень красивый дизайн-код у всех ваших материалов.", "Atenție din partea echipei, însoțire pe tot traseul și organizare la nivel înalt! Și un design foarte frumos la toate materialele voastre.", "Attention from the team, support along the whole route and top-level organisation! And a very beautiful design code across all your materials."],
    [GUEST, "Мне запомнился момент, что я смог пробежать всё на одном дыхании и познакомиться с кем-то.", "Am ținut minte că am reușit să alerg totul dintr-o suflare și să cunosc pe cineva.", "I'll remember that I managed to run it all in one go and meet someone new."],
    [GUEST, "Больше всего понравилась энергия, которую передавали участники и организаторы.", "Cel mai tare mi-a plăcut energia pe care o transmiteau participanții și organizatorii.", "Most of all I liked the energy the participants and organisers gave off."],
    [TEAM, "Кого позовёшь на следующую пробежку?", "Pe cine chemi la următoarea alergare?", "Who will you invite to the next run?"]],
  [[TEAM, "Спасибо, что были с нами в этот день.", "Mulțumim că ați fost cu noi în acea zi.", "Thank you for being with us that day."],
    [GUEST, "Впервые с вами. Понравились знакомства, музыка и сладости.", "Prima dată cu voi. Mi-au plăcut cunoștințele noi, muzica și dulciurile.", "My first time with you. I liked meeting people, the music and the sweets."],
    [GUEST, "Задания в парах. Хочу пилатес ещё раз.", "Exercițiile în perechi. Vreau pilates încă o dată.", "The exercises in pairs. I want pilates again."],
    [GUEST, "Пилатес с Машей и комбуча. В следующий раз хочу танцы.", "Pilatesul cu Mașa și kombucha. Data viitoare vreau dans.", "Pilates with Masha and the kombucha. Next time I'd like dancing."],
    [TEAM, "Пилатес и новые знакомства в одно утро. Пришёл бы?", "Pilates și cunoștințe noi într-o dimineață. Ai veni?", "Pilates and new friends in one morning. Would you come?"]],
  [[TEAM, "Спасибо всем, кто вышел на площадку.", "Mulțumim tuturor celor care au intrat pe teren.", "Thank you to everyone who came out on the court."],
    [TEAM, "17 участников ответили на наш опрос. Средняя оценка дня 9,6 из 10, чаще всего хвалили игру, людей и атмосферу.", "17 participanți au răspuns la sondajul nostru. Nota medie a zilei: 9,6 din 10. Cel mai des au lăudat jocul, oamenii și atmosfera.", "17 participants answered our survey. The average score for the day was 9.6 out of 10, and people most often praised the game, the people and the atmosphere."],
    [GUEST, "Своя команда и ритуал с лентами. Всё понравилось.", "Echipa mea și ritualul cu panglici. Mi-a plăcut totul.", "Having my own team and the ribbon ritual. I liked everything."],
    [GUEST, "Всё отлично: разминка, игра и DJ-сет.", "Totul excelent: încălzirea, jocul și DJ-setul.", "Everything was great: the warm-up, the game and the DJ set."],
    [GUEST, "Люди и атмосфера. Всё супер.", "Oamenii și atmosfera. Totul super.", "The people and the atmosphere. Everything was super."],
    [TEAM, "С кем в команде хочешь сыграть?", "Cu cine vrei să joci în echipă?", "Who do you want to play with on a team?"]],
  [[TEAM, "Спасибо, что тренировались вместе с нами.", "Mulțumim că v-ați antrenat cu noi.", "Thank you for training with us."], [TEAM, "Сколько подтянешься в хорошей компании?", "Câte tracțiuni faci într-o companie bună?", "How many pull-ups can you do in good company?"]]
];
/* аватарки: наш знак без подписи в разных фирменных цветах */
const LOOK = [["#0635FF", "#D9FF0B"], ["#FC6728", "#13162c"], ["#13162c", "#FC6728"], ["#D9FF0B", "#0635FF"], ["#13162c", "#D9FF0B"], ["#D9FF0B", "#13162c"], ["#0635FF", "#FC6728"]];
const tongue = () => ({ ro: 1, en: 2 })[document.documentElement.lang] || 0, T = (...a) => a[tongue()];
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
  x.type = "button"; x.setAttribute("aria-label", T("Закрыть", "Închide", "Close")); x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>'; x.onclick = close;
  h.append(x); b.append(h); sheet.append(b); const s = sheet;
  s.addEventListener("click", e => { e.stopPropagation(); if (e.target === s) close(); });
  ["wheel", "touchstart", "touchmove", "touchend"].forEach(t => s.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.append(s); s.offsetWidth; s.classList.add("in"); all("main,.top,.vbox").forEach(o => { o.inert = true; });
  x.focus({ preventScroll: true }); return b;
};
addEventListener("keydown", e => { if (!sheet) return; if (e.key === "Escape") { e.preventDefault(); close(); } e.stopImmediatePropagation(); }, true);

/* ---------- комментарии ---------- */
const talk = (n, from) => {
  const b = open(T("Комментарии", "Comentarii", "Comments"), from), ul = el("ul", "sh-l"), f = el("form", "sh-f"), i = el("input"), go = el("button", "", T("Добавить", "Adaugă", "Add")), note = el("p", "sh-n"), insta = el("a", "sh-g", T("Оставить в Instagram", "Lasă pe Instagram", "Leave it on Instagram"));
  insta.target = "_blank"; insta.rel = "noopener"; insta.href = "https://www.instagram.com/" + INSTA[n] + "/";
  insta.addEventListener("click", () => { const my = mem.talk[n]; try { navigator.clipboard.writeText(my[my.length - 1]).then(() => toast(T("Комментарий скопирован", "Comentariul e copiat", "Comment copied")), () => {}); } catch (e) {} });
  let look = 0;
  const row = (who, text, mine, k) => {
    const li = el("li", mine ? "me" : ""), p = el("p"), pic = el("i");
    if (who === TEAM) { const m = el("img"); m.src = "img/ava.webp"; m.alt = ""; pic.append(m); } else { const l = document.querySelector(".brand svg").cloneNode(true), q = LOOK[look++ % LOOK.length]; pic.style.background = q[0]; pic.style.color = q[1]; pic.append(l); }
    p.append(el("b", "", who === GUEST ? T("Участник", "Participant", "Participant") : who), " " + text); if (who === GUEST) p.append(el("small", "", T("Из анонимного опроса после мероприятия", "Din sondajul anonim de după eveniment", "From the anonymous survey after the event"))); li.append(pic, p);
    if (mine) { const d = el("button", "", T("Удалить", "Șterge", "Delete")); d.type = "button"; d.onclick = () => { mem.talk[n].splice(k, 1); keep(); paint(); list(); }; p.append(el("br"), d); }
    ul.append(li);
  };
  const list = () => {
    const my = mem.talk[n] || []; ul.textContent = ""; look = +n;
    (TALK[n] || []).forEach(c => row(c[0], c[1 + tongue()]));
    my.forEach((t, k) => row(T("Ты", "Tu", "You"), t, true, k));
    /* сайт не рассылает комментарии: их видит только автор, пока не оставит такой же в Instagram */
    note.textContent = my.length ? T("Здесь комментарий видишь только ты. Чтобы увидели все, оставь его под этим постом в Instagram: текст скопируется сам, останется вставить.", "Aici comentariul îl vezi doar tu. Ca să-l vadă toți, lasă-l la această postare pe Instagram: textul se copiază singur, rămâne doar să-l lipești.", "Only you can see your comment here. To let everyone see it, leave it under this post on Instagram: the text copies itself, you just paste it.") : "";
    note.hidden = insta.hidden = !my.length;
    ul.scrollTop = ul.scrollHeight;
  };
  Object.assign(i, { type: "text", maxLength: 200, required: true, autocomplete: "off", placeholder: T("Твой комментарий", "Comentariul tău", "Your comment") }); i.setAttribute("aria-label", i.placeholder);
  f.append(i, go); f.onsubmit = e => {
    e.preventDefault(); const t = i.value.trim(); if (!t) return;
    (mem.talk[n] = mem.talk[n] || []).push(t); keep(); i.value = ""; paint(); list();
  };
  b.append(ul, note, insta, f); list(); ul.scrollTop = 0;
};

/* ---------- отправить другу ---------- */
const send = from => {
  const b = open(T("Позвать друга", "Cheamă un prieten", "Invite a friend"), from), hint = el("label", "sh-i", T("Друг получит это сообщение и ссылку на сайт. Текст можно поменять.", "Prietenul primește acest mesaj și linkul site-ului. Textul îl poți schimba.", "Your friend will get this message and a link to the site. You can change the text.")), t = el("textarea", "sh-m"), acts = el("div", "sh-a"), a = el("a", "main", T("Отправить в Telegram", "Trimite pe Telegram", "Send on Telegram")), c = el("button", "", T("Скопировать", "Copiază", "Copy"));
  t.id = "sh-m"; hint.htmlFor = t.id; t.rows = 3; t.maxLength = 300;
  t.value = T("Привет! Нашёл спортивное сообщество в Кишинёве, старт в январе. Пойдём вместе?", "Salut! Am găsit o comunitate sportivă în Chișinău, start în ianuarie. Mergem împreună?", "Hey! I found a sports community in Chișinău, starting in January. Shall we go together?");
  const link = () => { a.href = "https://t.me/share/url?url=" + encodeURIComponent(SITE) + "&text=" + encodeURIComponent(t.value.trim()); };
  t.oninput = link; link(); a.target = "_blank"; a.rel = "noopener"; c.type = "button";
  c.onclick = () => { const bad = () => toast(SITE); try { navigator.clipboard.writeText((t.value.trim() + " " + SITE).trim()).then(() => toast(T("Скопировано", "Copiat", "Copied")), bad); } catch (e) { bad(); } };
  acts.append(a, c); b.append(hint, t, acts);
};

/* пасхалка: нажал на сердечко, и ты 777-й; второе нажатие снимает лайк */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-do]"); if (!b) return;
  e.stopPropagation(); e.preventDefault(); const k = b.dataset.do, n = b.dataset.n;
  if (k === "talk") return talk(n, b);
  if (k === "send") return send(b);
  mem[k][n] = !mem[k][n]; keep(); paint();
  if (k === "save") toast(mem.save[n] ? T("Сохранено", "Salvat", "Saved") : T("Убрано из сохранённого", "Eliminat din salvate", "Removed from saved"));
}, true);
addEventListener("DOMContentLoaded", paint); addEventListener("mm-feed", paint);
})();
