const categories = [
  "Tarım",
  "Eğitim",
  "Sağlık",
  "Enerji",
  "İş dünyası",
  "Turizm",
];
const projects = [
  [
    "AgroSense",
    "Toprak nemini izleyerek çiftçilere doğru sulama zamanını öneriyoruz.",
    "Prototip",
    "IoT geliştiricisi",
    "Python",
  ],
  [
    "DersMate",
    "Öğrencileri ortak hedeflere göre çalışma gruplarında buluşturuyoruz.",
    "MVP",
    "Kurucu ortak",
    "Pazarlama",
  ],
  [
    "Nabız",
    "Kalp sağlığı verilerini tek ekranda takip etmeyi kolaylaştırıyoruz.",
    "Fikir",
    "Ürün tasarımcısı",
    "Figma",
  ],
  [
    "WattLab",
    "Ofislerde enerji tüketimini ölçüyor ve tasarruf fırsatlarını gösteriyoruz.",
    "MVP",
    "Veri analisti",
    "Python",
  ],
  [
    "Alan",
    "Bağımsız çalışanlar için paylaşımlı ofisleri bir araya getiriyoruz.",
    "Prototip",
    "Kurucu ortak",
    "Satış",
  ],
  [
    "Patika",
    "Yerel rehberlerle doğa rotaları planlamayı kolaylaştırıyoruz.",
    "Fikir",
    "Web geliştiricisi",
    "React",
  ],
].map(([name, desc, stage, role, skill], i) => ({
  name,
  desc,
  stage,
  role,
  skill,
  cat: categories[i],
  img: i + ".jpg",
}));
const people = ["Mert Kaya", "Elif Aydın", "Can Eren", "Deniz Şen", "Ece Tunç"];
const defaults = {
  projects,
  profile: {
    name: "Deniz Yılmaz",
    bio: "Eğitim teknolojileri üzerine çalışıyorum.",
    skill: "React, Figma",
    area: "Eğitim",
    hours: "10 saat",
    exp: "İki hackathona katıldım.",
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
    img: "a4.jpg",
  },
  alerts: [
    "DersMate günlüğüne yeni bir not eklendi.",
    "Ece projene yorum yaptı.",
    "Mert sana mesaj gönderdi.",
    "Yeni ekip başvurusu aldın.",
    "Demo Day için son iki gün.",
    "Yeşil Fikirler Hackathonu · Örnek son başvuru 10 Mayıs.",
  ],
  topics: [
    {
      name: "İlk kullanıcılarınıza nasıl ulaştınız?",
      cat: "Büyüme",
      desc: "Pilot uygulama için ilk 20 kişiyi arıyoruz.",
      tags: "MVP, kullanıcı araştırması",
    },
    {
      name: "Prototip için hangi araçları önerirsiniz?",
      cat: "Tasarım",
      desc: "Etkileşimli bir akış hazırlamak istiyorum.",
      tags: "Figma",
    },
  ],
  tasks: ["Kullanıcı görüşmelerini planla", "Prototipi hazırla"],
  notes: [],
  files: [],
  dates: [],
};
// Üyelik açıkken demo hesabı ve örnek bildirimler gösterilmez.
if (db) {
  for (const key of profileKeys) defaults.profile[key] = "";
  defaults.alerts = [];
}
// Üyelik açıkken her hesabın tarayıcıdaki verisi ayrı durur; çıkışta ziyaretçininki açılır.
const accountKey = "infellas-account";
const keyFor = (user) => (db ? "infellas-shared-v1:" + (user || "guest") : "infounder-v1");
let storageKey = keyFor();
try {
  // Hesap ayrımından önceki veriyi son oturumun hesabına taşı.
  const old = db && localStorage.getItem("infellas-shared-v1");
  if (old) {
    const user = JSON.parse(old)?.user;
    localStorage.setItem(keyFor(user), old);
    if (user) localStorage.setItem(accountKey, user);
    localStorage.removeItem("infellas-shared-v1");
  }
  if (db) storageKey = keyFor(localStorage.getItem(accountKey));
} catch {}
const stages = ["Fikir", "Prototip", "MVP", "Yayında"];
// Depolama biçimi geçersizse mevcut kayıtları açılışta değiştirmeden örneklerle başla.
function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(storageKey));
    const strings = (a) =>
      Array.isArray(a) && a.every((x) => typeof x === "string");
    const has = (o, keys) => o && keys.every((k) => typeof o[k] === "string");
    if (
      !d ||
      !has(d.profile, Object.keys(defaults.profile)) ||
      !["tasks", "notes", "dates", "files", "alerts"].every((k) =>
        strings(d[k]),
      ) ||
      !Array.isArray(d.projects) ||
      !d.projects.length ||
      !d.projects.every(
        (q) =>
          has(q, ["name", "role", "skill", "cat", "desc", "stage", "img"]) &&
          categories.includes(q.cat) &&
          stages.includes(q.stage) &&
          ["logs", "comments", "chat"].every(
            (k) => q[k] === undefined || strings(q[k]),
          ) &&
          ["url", "status", "mode", "decision"].every(
            (k) => typeof (q[k] ?? "") === "string",
          ),
      ) ||
      !Array.isArray(d.topics) ||
      !d.topics.every(
        (q) =>
          has(q, ["name", "desc", "tags", "cat"]) &&
          (q.answers === undefined || strings(q.answers)) &&
          typeof (q.kind ?? "") === "string",
      ) ||
      !["github", "linkedin", "img"].every(
        (k) => typeof d.profile[k] === "string",
      ) ||
      !Object.values(d).every(
        (v) =>
          v === null ||
          typeof v !== "object" ||
          Array.isArray(v) ||
          v === d.profile,
      )
    )
      return structuredClone(defaults);
    if (d.answer && d.projects[2] && !d.projects[2].decision) {
      d.projects[2].decision = String(d.answer);
      delete d.answer;
    }
    return d;
  } catch {
    return structuredClone(defaults);
  }
}
const S = restore();
function switchAccount(user) {
  const key = keyFor(user);
  if (key === storageKey) return;
  storageKey = key;
  try {
    if (user) localStorage.setItem(accountKey, user);
    else localStorage.removeItem(accountKey);
  } catch {}
  const next = restore();
  for (const k of Object.keys(S)) if (k !== "profile") delete S[k];
  Object.assign(S, { ...next, profile: me });
}
function setMenu(open) {
  if (open) nav.classList.add("interactive");
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute(
    "aria-label",
    translate(open ? "Menüyü kapat" : "Menüyü aç"),
  );
  menuButton.innerHTML = icon(open ? "x" : "menu");
  lucide.createIcons();
  nav.inert = !open && matchMedia("(max-width:980px)").matches;
  if (open) nav.querySelector("a").focus();
}
window.matchMedia("(min-width:981px)").addEventListener("change", () => {
  nav.classList.remove("interactive");
  setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener(
  "click",
  (e) => {
    if (nav.classList.contains("open") && !menuButton.contains(e.target))
      setMenu(false);
  },
  true,
);

// Üyelik açıkken yalnızca üyelerin projeleri gösterilir ve bunlar tarayıcıya kaydedilmez.
const P = db ? [] : S.projects,
  me = S.profile,
  menu = {
    home: "Keşfet",
    projects: "Projeler",
    team: "Ekip bul",
    offers: "Fırsatlar",
    forum: "Topluluk",
  };
const keyOf = (q) => (q.id ? sharedOffset + q.id : P.indexOf(q));
const byKey = (n) =>
  db ? P.find((q) => q.id === n - sharedOffset) : P[n];
let pendingSearch,
  page,
  id,
  p,
  filter = "Tümü",
  timer;
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const icon = (n) => `<i aria-hidden="true" data-lucide="${n}"></i>`,
  link = (url, t, c = "btn") => `<a class="${c}" href="#${url}">${t}</a>`,
  btn = (t, fn, c = "") => `<button class="${c}" onclick="${fn}">${t}</button>`;
const avatar = (i) => `<img class="avatar" alt="" src="a${(i % 5) + 1}.jpg">`;
const portrait = (src) =>
  `<img class="avatar" src="${esc(src || (db ? "floopy-rest.svg" : "a4.jpg"))}" alt="">`;
const face = (q) =>
  q.id ? portrait(q.owner.img) : q.mine ? portrait(me.img) : avatar(P.indexOf(q));
const empty = (t) =>
  `<p class="empty">${t || "Bu filtreye uygun sonuç yok. Başka bir filtre deneyebilirsin."}</p>`;
const head = (title, action = "") =>
  `<div class="row heading"><h2>${title}</h2>${action}</div>`;
const grid = (arr) =>
  `<div class="grid">${arr.join("") || (page === "profile" ? empty(filter === "Projelerim" ? "Henüz proje oluşturmadın." : filter === "Takip ettiklerim" ? "Henüz bir projeyi takip etmiyorsun." : "Henüz proje kaydetmedin.") : empty())}</div>`;
const more = (url) => link(url, "Tümünü gör " + icon("arrow-right"), "link");
const section = (t, u, c) => `<section>${head(t, more(u))}${c}</section>`;
const tabs = (arr) =>
  `<div class="flex filters">${arr.map((x) => btn(x, `choose('${x}')`, filter === x ? "on" : "")).join("")}</div>`;
function choose(x) {
  filter = x;
  render();
}
function tell(t) {
  clearTimeout(timer);
  toast.dataset.reaction = ({
    "Projeyi beğendin": "heart", "Projeyi takip ediyorsun": "wave",
    "Proje kaydedildi": "joy", "Kaydedildi": "joy"
  })[t] || "";
  toast.classList.toggle("celebrate", !!toast.dataset.reaction);
  toast.textContent = t;
  localize(toast);
  toast.classList.add("visible");
  timer = setTimeout(() => {
    toast.classList.remove("visible");
    timer = setTimeout(
      () => (toast.textContent = ""),
      motion.matches ? 0 : 200,
    );
  }, 2900);
}
function keepSearch() {
  if (page === "projects" && main.querySelector(".searchBar")) {
    const state = [
      ...main.querySelectorAll(".searchBar input,.searchBar select"),
    ].map((e) => [e.value, e.checked]);
    pendingSearch = state;
  }
}
function save(t) {
  keepSearch();
  try {
    localStorage.setItem(storageKey, JSON.stringify(S));
    if (t) tell(t);
  } catch {
    tell("Tarayıcı depolama alanı dolu. Değişiklik kaydedilemedi.");
  }
  render();
}
function flip(k) {
  if (db && needsMember()) return;
  const source = document.activeElement?.getAttribute("onclick");
  S[k] = !S[k];
  if (k.startsWith("event") && S[k])
    S.alerts.unshift(
      "Takvim hatırlatması · " + records[id][0] + " · " + dates[id],
    );
  if (!db && k.startsWith("follow") && S[k])
    S.alerts.unshift(
      byKey(Number(k.slice(6))).name + " güncellemelerini takip ediyorsun.",
    );
  const messages = {
    star: ["Kaydedilenlerden çıkarıldı", "Proje kaydedildi"],
    rec: ["Kayıt kaldırıldı", "Kaydedildi"],
    like: ["Beğeni kaldırıldı", "Projeyi beğendin"],
    follow: ["Takipten çıktın", "Projeyi takip ediyorsun"],
  };
  save(messages[k.replace(/\d+$/, "")]?.[Number(S[k])]);
  if (db) syncMark(k);
  const control = [...main.querySelectorAll("button")].find(
    (b) => b.getAttribute("onclick") === source,
  );
  if (control && !motion.matches)
    (control.querySelector("svg") || control).animate(
      [{ scale: ".94" }, { scale: "1.09" }, { scale: "1" }],
      { duration: 200, easing: curve },
    );
}
const toggle = (key, name, label) =>
  `<button aria-pressed="${!!S[key]}" ${name === "heart" ? 'aria-label="Projeyi beğen, ' + label + ' beğeni"' : ""} onclick="flip('${key}')">${icon(name)} ${label}</button>`;
const ext = (u, t) =>
  /^https?:\/\//i.test(u)
    ? `<a class="link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} ${icon("external-link")}</a>`
    : "";
const literal = (value) => '<span translate="no">' + esc(value) + "</span>";
const content = (q, key) =>
  q.mine || q.id || S.topics.indexOf(q) >= 2 ? literal(q[key]) : esc(q[key]);
function card(q, i = keyOf(q)) {
  const following = !!S["follow" + i],
    saved = !!S["star" + i];
  return `<article class="card project">
 <a href="#project/${i}"><div class="crop"><img class="cover" src="${esc(q.img || "4.jpg")}" alt="${esc(q.name)} proje kapağı"></div>
 <span class="badge">${esc(q.stage)}</span>
 <div class="pad stack"><div class="row"><h3 translate="no">${esc(q.name)}</h3><small class="end">${esc(q.cat)}</small></div>
 <p>${content(q, "desc")}</p>
 <div class="flex">${q.skill ? ' <span class="tag">' + content(q, "skill") + "</span>" : ""}${q.role ? '<small class="need">' + icon("user-plus") + " " + content(q, "role") + "</small>" : ""}</div></div></a>
 <div class="row byline">${face(q)} ${q.mine ? "Sen" : q.id ? literal(q.owner.name) : people[i % 5]}
 ${q.id ? `<span class="row muted">${icon("heart")} ${q.likes || 0}</span>` : `<span class="row muted">${icon("heart")} ${likes(i)} ${icon("message-circle")} ${(q.comments || []).length + (q.mine ? 0 : 2)}</span>`}
 <button class="link end" aria-pressed="${following}" onclick="flip('follow${i}')">${following ? "Takiptesin" : "Takip et"}</button></div>
 <button aria-label="${esc(q.name)} projesini kaydet" aria-pressed="${saved}" class="save" onclick="flip('star${i}')">${icon("bookmark")}</button></article>`;
}
const likes = (i) => (P[i].mine ? 0 : 128 - i * 13) + Number(!!S["like" + i]);
function job(q) {
  let i = keyOf(q);
  return `<a class="card pad stack vacancy" href="#job/${i}"><div class="row">${q.id ? face(q) : avatar(i)}${literal(q.name)}</div><h3>${content(q, "role")}</h3><p>${q.skill ? content(q, "skill") : "Genel başvuru"} · ${esc(q.mode || "Uzaktan")}</p><span class="link">Pozisyonu incele ${icon("arrow-right")}</span></a>`;
}
function highlights(ids, events = false) {
  return ids
    .map((i, j) => {
      const [title, type] = records[i];
      const mark = events
        ? dates[i]
        : icon(["trophy", "landmark", "code-xml"][j]);
      return `<div class="highlight row"><a href="#record/${i}" class="row"><span class="stamp">${mark}</span><span><small>${type}</small><strong>${title}</strong></span>${events ? icon("arrow-up-right") : ""}</a>
 ${events ? "" : `<button class="plain" aria-label="${title} kaydet" aria-pressed="${!!S["rec" + i]}" onclick="flip('rec${i}')">${icon("bookmark")}</button>`}</div>`;
    })
    .join("");
}
let mascotEvents;
function setupMascot() {
  mascotEvents?.abort();
  const button = main.querySelector(".mascot");
  if (!button) return;
  mascotEvents = new AbortController();
  const { signal } = mascotEvents;
  const box = button.parentElement;
  let held = null, timer, frame;
  const syncBody = mountFloopy(button.querySelector(".character"), box, signal, motion);
  let reactionTimer, lastWave = -Infinity;
  function react(name, duration) {
    clearTimeout(reactionTimer);
    box.dataset.reaction = name;
    if (duration) reactionTimer = setTimeout(() => delete box.dataset.reaction, duration);
  }
  const poses = ["peek", "heart", "giggle", "star", "nod", "bounce", "wink", "sway"];
  let sleepTimer, sleepAt, lastSpin = -Infinity;
  function activity() {
    clearTimeout(sleepTimer);
    if (!visible || signal.aborted || document.hidden || motion.matches) return;
    if (box.dataset.pose === "sleep") {
      delete box.dataset.pose;
      schedulePose(2800);
    }
    sleepAt = performance.now() + 15000;
    sleepTimer = setTimeout(() => {
      if (held !== null) return;
      clearTimeout(idleTimer);
      box.classList.remove("aim");
      button.removeAttribute("style");
      box.dataset.pose = "sleep";
    }, 15000);
  }
  for (const event of ["pointermove", "pointerdown", "pointerup", "keydown", "scroll"]) {
    window.addEventListener(event, activity, { signal, passive: true });
  }
  let idleTimer, poseIndex = 0, idleCount = 0, visible = false;
  function schedulePose(delay) {
    clearTimeout(idleTimer);
    if (!visible || signal.aborted || document.hidden || motion.matches) return;
    idleTimer = setTimeout(() => {
      if (held !== null || box.classList.contains("lift") || sleepAt - performance.now() < 1800) return;
      box.classList.remove("aim");
      button.removeAttribute("style");
      if (idleCount++ % 3 === 1 && performance.now() - lastSpin > 18000) {
        lastSpin = performance.now();
        box.dataset.pose = "spin";
      } else {
        box.dataset.pose = poses[poseIndex++ % poses.length];
      }
      idleTimer = setTimeout(() => {
        delete box.dataset.pose;
        schedulePose(1700 + Math.random() * 1150);
      }, 1900);
    }, delay);
  }
  function reset() {
    activity();
    clearTimeout(reactionTimer);
    delete box.dataset.reaction;
    delete box.dataset.pose;
    schedulePose(2800);
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    held = null;
    box.classList.remove("lift", "aim");
    button.removeAttribute("style");
    syncBody(visible);
  }
  function aim(e) {
    if (motion.matches || held !== null || e.pointerType !== "mouse") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = button.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      delete box.dataset.pose;
      schedulePose(2400);
      // Aim from the face, independent of the animated body's position.
      const x = (e.clientX - r.left) / r.width - .505;
      const y = (e.clientY - r.top) / r.height - .425;
      const distance = Math.hypot(x, y, .23);
      const horizontal = x / distance, vertical = y / distance;
      box.classList.add("aim");
      const set = (key, value) => button.style.setProperty(key, value);
      set("--dx", horizontal * 10 + "px");
      set("--dy", vertical * 7 + "px");
      set("--angle", horizontal * 7 + "deg");
      set("--yaw", horizontal * 19 + "deg");
      set("--pitch", vertical * -16 + "deg");
      set("--look-x", horizontal * 4.1 + "%");
      set("--look-y", vertical * 3.3 + "%");

    });
  }
  window.addEventListener("pointermove", aim, { signal, passive: true });
  document.documentElement.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && held === null) reset();
  }, { signal });
  window.addEventListener("blur", reset, { signal });
  motion.addEventListener("change", reset, { signal });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    reset();
  });
  visibility.observe(button);
  document.addEventListener("visibilitychange", reset, { signal });
  signal.onabort = () => {
    visibility.disconnect();
    reset();
  };
  button.onpointerenter = (e) => {
    if (motion.matches || e.pointerType === "touch" || held !== null) return;
    aim(e);
    if (box.dataset.reaction || performance.now() - lastWave < 4500) return;
    lastWave = performance.now();
    react("wave", 1150);
  };
  function sparkle() {
    if (motion.matches) return;
    box.querySelectorAll(".floopy-star").forEach(star => star.remove());
    for (let i = 0; i < 7; i++) {
      const angle = i * 2 * Math.PI / 7 - 1.35;
      const star = document.createElement("i");
      star.className = "floopy-star";
      star.setAttribute("aria-hidden", "true");
      box.append(star);
      const position = radius =>
        "translate(" + Math.cos(angle) * radius + "%," + Math.sin(angle) * radius + "%)";
      const burst = star.animate([
        { transform: position(550) + " scale(0)", opacity: 0 },
        { transform: position(810) + " rotate(36deg)", opacity: 1, offset: .36 },
        { transform: position(1000) + " rotate(95deg) scale(.2)", opacity: 0 },
      ], { duration: 690, delay: i * 24, easing: "ease-out" });
      burst.onfinish = () => star.remove();
    }
  }
  button.onpointerdown = (e) => {
    if (motion.matches || !e.isPrimary || e.button !== 0) return;
    reset();
    // A quick tap goes straight to joy without flashing a hug.
    timer = setTimeout(() => react("heart"), 155);
    held = e.pointerId;
    button.setPointerCapture(held);
    box.classList.add("lift");
  };
  button.onpointerup = (e) => {
    if (held !== e.pointerId) return;
    sparkle();
    held = null;
    reset();
    aim(e);
    react("joy", 1250);
  };
  button.onpointercancel = button.onlostpointercapture = (e) => {
    if (held === e.pointerId) reset();
  };
  button.onblur = reset;
  button.onclick = (e) => {
    if (motion.matches || e.detail) return;
    reset();
    box.classList.add("lift");
    sparkle();
    react("joy", 1250);
    timer = setTimeout(() => box.classList.remove("lift"), 480);
  };
}
let pickIndex = 0;
function floopyPicks() {
  const jobs = P.filter(q => q.role);
  const project = P[pickIndex % P.length];
  const job = jobs[(pickIndex + 1) % jobs.length];
  const record = db ? realOffers[pickIndex % realOffers.length] : pickIndex % 10;
  const [title, kind] = records[record];
  const pick = (url, symbol, label, name, detail) => link(url,
    icon(symbol) + "<span><small>" + label + "</small><strong>" + name +
    "</strong><span>" + detail + "</span></span>" + icon("arrow-up-right"), "pick");
  return (project ? pick("project/" + keyOf(project), "layers", "Projeleri keşfet",
      literal(project.name), esc(project.cat)) : "") +
    (job ? pick("job/" + keyOf(job), "users", "Ekip bul",
      content(job, "role"), literal(job.name)) : "") +
    pick("record/" + record, "compass", "Fırsatlar", esc(title), esc(kind));
}
function nextPicks() {
  pickIndex++;
  modal.querySelector(".scout").classList.toggle("found");
  const results = modal.querySelector(".picks");
  results.innerHTML = floopyPicks();
  localize(results);
  lucide.createIcons();
}
function openPicks() {
  pop("Floopy’nin seçkisi", '<div class="pick-intro"><span class="scout" aria-hidden="true"></span>' + (db ? "" : "<small>Demo içerikler · Fırsat bilgileri örnektir.</small>") + "</div>" +
    '<div class="picks" aria-live="polite">' + floopyPicks() + '</div>' +
    btn(icon("shuffle") + " Başka öneriler göster", "nextPicks()", "more-picks"));
}
// Üyelik açıkken henüz içerik yoksa boş bölüm yerine ne yapılacağını söyle.
const latestCards = (cards, text) =>
  cards.length || !db ? grid(cards) : ready ? empty(text) : loading;
function home() {
  const jobs = P.filter((q) => q.role).slice(0, 3);
  return `<div class="hero"><div class="wrap intro">
 <div class="pitch"><span class="pill">${icon("users-round")} Girişimcilik topluluğu</span>
 <h1><span>Fikrini projeye,</span><span>projeni <em>ekibe dönüştür.</em></span></h1>
 <p>Infellas’ta projeni paylaş, ekibini kur ve fikrini büyütecek yarışmaları, destekleri ve etkinlikleri keşfet.</p>
 <div class="flex">${link("projects", "Projeleri keşfet " + icon("arrow-right"), "btn primary")}${link("create", icon("plus") + " Proje oluştur")}</div>
 ${btn(icon("shuffle") + " Floopy ile keşfet", "openPicks()", "link discover-picks")}
 </div><div class="art"><button type="button" class="mascot" aria-label="Floopy ile oyna"><span><i class="character"><img src="floopy-rest.svg" width="540" height="540" draggable="false" alt=""></i></span></button></div></div></div>
 <div class="wrap landing">
 <section>${head(db ? "Yeni projeler" : "Öne çıkan projeler", more("projects"))}${db ? "" : '<small class="demo">Demo projeler ve örnek ekipler</small>'}${latestCards(P.slice(0, 3).map((q) => card(q)), "Henüz proje yok. İlk projeyi sen paylaş.")}</section>
 ${section("Ekip arkadaşı arayanlar", "team", latestCards(jobs.map(job), "Henüz açık pozisyon yok."))}
 <div class="duo"><section>${head("Fırsatlar", more("offers"))}${highlights(db ? [0, 1, 6] : [0, 1, 2])}</section>
 <section class="night">${head("Topluluk etkinlikleri", more("events"))}${db ? eventHighlights() : highlights([3, 4, 5], true) + "<small>Demo takvimi · Tarihler örnektir.</small>"}</section></div>
 <div class="cta flex">${db ? "" : `<div class="faces">${people.map((_, i) => avatar(i)).join("")}</div>`}<h2>Bir sonraki adımı birlikte atalım.</h2>
 ${link(S.user ? "create" : "join", (S.user ? "Proje oluştur" : "Ücretsiz katıl") + " " + icon("arrow-right"), "btn primary")}</div></div>`;
}
// Form bileşenleri ve doğrulama
function field(k, t, v = "", type = "text", required = true) {
  let attrs = `name="${k}" ${required ? "required" : ""}`;
  return `<label>${t}${Array.isArray(type) ? `<select ${attrs}>${type.map((x) => `<option value="${esc(x)}" ${v === x ? "selected" : ""}>${x}</option>`).join("")}</select>` : type === "area" ? `<textarea maxlength="700" ${attrs}>${esc(v)}</textarea>` : `<input ${attrs} ${type === "password" ? 'minlength="8"' : ""} maxlength="${type === "password" ? 72 : 200}" type="${type}" ${type === "url" ? 'pattern="https?://.+"' : ""} value="${esc(v)}">`}</label>`;
}
function form(fields, title, fn) {
  return `<form class="stack" onsubmit="event.preventDefault();submitData(this,${fn})">${fields}<p class="error" role="alert"></p><button class="primary">${title}</button></form>`;
}
document.addEventListener(
  "invalid",
  (event) => {
    const field = event.target;
    const msg = field.closest("form")?.querySelector(".error");
    if (!msg) return;
    msg.textContent = field.validity.valueMissing
      ? "Zorunlu alanları doldur."
      : field.type === "email"
        ? "Geçerli bir e-posta adresi gir."
        : field.type === "url"
          ? "Bağlantı http:// veya https:// ile başlamalı."
          : field.type === "password"
            ? "Şifre en az 8 karakter olmalı."
          : "Girdiğin değeri kontrol et.";
    localize(msg);
    field.setAttribute("aria-invalid", "true");
  },
  true,
);
document.addEventListener("input", (e) =>
  e.target.removeAttribute("aria-invalid"),
);
function submitData(f, fn) {
  const d = Object.fromEntries(new FormData(f));
  for (let k in d) {
    if (k !== "password") d[k] = d[k].trim();
    if (f.elements.namedItem(k).required && !d[k]) {
      f.querySelector(".error").textContent = "Lütfen zorunlu alanları doldur.";
      localize(f);
      return;
    }
  }
  const inDialog = modal.contains(f);
  const pending = fn(d);
  // Sunucuya yazan pencere, kayıt başarılı olunca kapanır; hatada yazılanlar kalır.
  if (pending) attempt(pending, f.querySelector("button.primary"), f.querySelector(".error"), inDialog);
  else if (inDialog) closeForm();
}
function closeForm() {
  modal.close();
  if (!main.contains(document.activeElement))
    [...main.querySelectorAll("button")].find((b) => b.getAttribute("onclick") === opener)?.focus({ preventScroll: true });
}
// Sunucu yanıtını beklerken düğmeyi kilitle; hatayı formda ya da bildirimde göster.
async function attempt(pending, button, message, inDialog) {
  if (button) button.disabled = true;
  if (message) message.textContent = "";
  try {
    await pending;
    if (inDialog && message.isConnected) closeForm();
  } catch (e) {
    if (message?.isConnected && (!inDialog || modal.open)) {
      message.textContent = e.message;
      localize(message);
    } else tell(e.message);
  } finally {
    if (button) button.disabled = false;
  }
}
let opener;
function pop(t, c) {
  opener = document.activeElement?.getAttribute("onclick");
  modal.innerHTML = head(t, btn(icon("x"), "modal.close()", "plain")) + c;
  modal.querySelector("h2").id = "dialogTitle";
  modal.querySelector("button").setAttribute("aria-label", "Kapat");
  if (t === "Profili düzenle")
    for (const el of modal.querySelectorAll("input"))
      if (el.value === originalProfile[el.name])
        el.dataset.demoValue = el.value;
  const picker = document.querySelector("header .language").cloneNode(true);
  modal.querySelector("button").before(picker);
  syncLanguage();
  localize(modal);
  modal.showModal();
  lucide.createIcons();
}
function auth(join) {
  const intro = db
    ? join
      ? "Projeni paylaşmak ve ekiplere başvurmak için hesap oluştur."
      : "Hesabınla giriş yap."
    : "Demo hesabını bu tarayıcıda kullan. Şifre gerekmez, e-posta gönderilmez.";
  const fields =
    (join ? field("name", "Ad soyad") : "") +
    (db
      ? field("email", "E-posta", "", "email") +
        field("password", "Şifre (en az 8 karakter)", "", "password")
      : field("email", "Örnek e-posta", "deniz@example.com", "email"));
  return `<div class="panel stack" style="max-width:510px;margin:auto">${head(join ? "Ücretsiz katıl" : "Giriş yap")}<p>${intro}</p>${methods.email ? form(fields, join ? "Katıl" : "Giriş yap", "login") : ""}${oauthButtons() || (methods.email ? "" : "<p>Giriş yöntemleri yüklenemedi. Bağlantını kontrol edip sayfayı yenile.</p>")}${db ? link(join ? "login" : "join", join ? "Hesabın var mı? Giriş yap" : "Hesabın yok mu? Ücretsiz katıl", "link") + '<a class="link" href="privacy.html">Gizlilik politikası</a>' : ""}</div>`;
}
let methods = { google: false, github: false, email: !db };
const oauth = {
  google: {
    name: "Google",
    mark: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  },
  github: {
    name: "GitHub",
    mark: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16"><path fill="#1F2328" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
  },
};
const oauthButtons = () =>
  Object.entries(oauth)
    .filter(([key]) => methods[key])
    .map(([key, { name, mark }]) => btn(mark + " " + name + " ile devam et", `oauthLogin(this,'${key}')`))
    .join("");
const returnKey = "infellas-return";
function oauthLogin(button, provider) {
  // Sağlayıcıdan dönünce kullanıcının geldiği sayfayı aç.
  sessionStorage.setItem(returnKey, ["join", "login"].includes(page) ? "profile" : location.hash.slice(1));
  attempt(store.oauth(provider), button);
}
function finishOauth(error) {
  const target = sessionStorage.getItem(returnKey) || "profile";
  sessionStorage.removeItem(returnKey);
  history.replaceState(null, "", location.pathname + "#" + (S.user ? target : "login"));
  tell(
    error === "provider_email_needs_verification"
      ? "Önce giriş yaptığın hizmette e-posta adresini doğrula."
      : S.user
        ? "Oturum açıldı"
        : "Giriş tamamlanamadı. Tekrar dene.",
  );
}
function login(d) {
  if (db) return enter(d);
  S.user = true;
  if (d.name) me.name = d.name;
  save("Demo oturumu açıldı");
  location.hash = "profile";
}
async function enter(d) {
  if (!d.name) await store.signIn(d);
  else if (!(await store.signUp(d))) {
    tell("E-postana gelen bağlantıyla hesabını doğrula, ardından giriş yap.");
    location.hash = "login";
    return;
  }
  await refresh();
  // Üyelik isteyen bir sayfadan gelindiyse orada kal.
  if (["join", "login"].includes(page)) location.hash = "profile";
  save("Oturum açıldı");
}
function logout() {
  if (db)
    return attempt(
      store.signOut().then(async () => {
        await refresh();
        save();
        location.hash = "home";
      }),
    );
  S.user = false;
  save();
  location.hash = "home";
}
const projectFields = (q = {}) =>
  field("name", "Proje adı", q.name) +
  field("desc", "Hangi sorunu çözüyorsun?", q.desc, "area") +
  field("cat", "Alan", q.cat, categories) +
  field("stage", "Aşama", q.stage, stages) +
  field("img", "Kapak görseli bağlantısı (isteğe bağlı)", q.img, "url", false) +
  field("url", "Video veya demo bağlantısı (isteğe bağlı)", q.url, "url", false) +
  field("mode", "Çalışma biçimi", q.mode, ["Uzaktan", "Hibrit", "Ofiste"]) +
  field("role", "Açık pozisyon (isteğe bağlı)", q.role, "text", false) +
  field("skill", "Aranan beceri (isteğe bağlı)", q.skill, "text", false);
function create() {
  return (
    head("Proje oluştur") +
    `<div class="panel">${form(projectFields(), "Projeyi paylaş", "publish")}</div>`
  );
}
function publish(d) {
  if (db)
    return store.publish(d).then(async (id) => {
      await refresh();
      save("Projen yayımlandı");
      location.hash = "project/" + (sharedOffset + id);
    });
  P.push({ ...d, mine: true });
  save("Projen demoda yayımlandı");
  location.hash = "project/" + (P.length - 1);
}
function entry(key, t) {
  pop(
    t,
    form(
      field("text", t, "", "area"),
      "Paylaş",
      `d=>addEntry('${key}',d.text)`,
    ),
  );
}
function addEntry(k, t) {
  let target = page === "topic" ? S.topics[id] : p;
  (target[k] ??= []).push(t);
  S.alerts.unshift(
    (target.name || "") +
      " · " +
      {
        logs: "Güncelleme",
        chat: "Mesaj",
        answers: "Yanıt",
        comments: "Yorum",
      }[k] +
      ": " +
      t,
  );
  save("Paylaşıldı");
}
function lines(a = [], raw = true) {
  return a
    .map((x) => `<div class="panel">${raw ? literal(x) : esc(x)}</div>`)
    .join("");
}
function project() {
  return `<div class="split"><div class="panel stack"><img class="cover detail" src="${esc(p.img || "4.jpg")}" alt="${esc(p.name)} proje kapağı">${head(literal(p.name), '<span class="tag">' + esc(p.stage) + "</span>")}<p>${content(p, "desc")}</p>${ext(p.url, "Videoyu veya demoyu aç")}<div class="flex">${toggle("like" + id, "heart", likes(id))}${toggle("star" + id, "bookmark", S["star" + id] ? "Kaydedildi" : "Kaydet")}${toggle("follow" + id, "bell", S["follow" + id] ? "Takiptesin" : "Takip et")}</div>${discussion()}</div><div class="panel stack"><h3>${esc(p.cat)}</h3>${p.role ? link("job/" + id, esc(p.role) + " aranıyor", "btn primary") : ""}${link("ai/" + id, "Projeyi değerlendir")}${link("work", "Ekip çalışma alanı")}${link("offers/" + id, "Önerilen fırsatlar")}</div></div>`;
}
function discussion() {
  return `<h3>Proje günlüğü</h3>${p.mine ? "" : "<p>İlk kullanıcı görüşmelerini tamamladık. Sırada prototip testleri var.</p>"}${lines(p.logs)}${btn("Güncelleme ekle", "entry('logs','Güncelleme')")}<h3>Yorumlar ve geri bildirim</h3>${p.mine ? "" : lines(["Elif · Pilot çalışmaya nasıl katılabilirim?", "Can · Tanıtım videosuna bir kullanım örneği ekleyebilirsiniz."], false)}${lines(p.comments)}<div class="flex">${btn("Yorum yap", "entry('comments','Yorum')")}${btn("Geri bildirim ver", "entry('comments','Geri bildirim')")}</div>`;
}
// Kayıt sırası, daha önce kaydedilen takvim ve favori kimliklerini korur.
const records = [
  ["TEKNOFEST", "Yarışma", "Enerji", "https://www.teknofest.org/tr/"],
  ["TÜBİTAK", "Hibe", "Sağlık", "https://tubitak.gov.tr/"],
  ["Yeşil Fikirler Hackathonu", "Yarışma", "Tarım"],
  ["Demo Day", "Proje sunumu", "İş dünyası"],
  ["Mentorla tanış", "Mentorluk", "Eğitim"],
  ["Kurucular buluşması", "Çevrim içi", "Turizm"],
  ["İTÜ Çekirdek", "Merkez", "İstanbul", "https://itucekirdek.com/"],
  ["ODTÜ TEKNOKENT", "Merkez", "Ankara", "https://odtuteknokent.com.tr/"],
  ["İlk müşteriye ulaşmak", "Eğitim", "İş dünyası"],
  ["Fikirden pazara", "Hızlandırma", "Eğitim"],
  ["Girişimler pilot müşterilerle buluştu", "Girişimcilik", "İş dünyası"],
  ["Yatırımcı buluşmasında sağlık projeleri öne çıktı", "Yatırım", "Sağlık"],
  ["Akıllı sensörler tarlada test edildi", "Teknoloji", "Tarım"],
];
const dates = [
  "Resmî takvime bak",
  "Resmî takvime bak",
  "10 Mayıs",
  "12 Mayıs",
  "16 Mayıs",
  "21 Mayıs",
  "",
  "",
  "23 Mayıs",
  "30 Mayıs",
];
const descriptions = [
  "Teknoloji yarışmalarını ve güncel kategorileri resmî sitede incele.",
  "Projene uygun destek çağrılarını kurumun duyurularından kontrol et.",
  "Sürdürülebilir tarım için çalışan bir prototip geliştir. Örnek koşul olarak 2–4 kişilik bir ekip ve kısa bir proje özeti gerekiyor.",
  "Beş dakikalık sunumla ürününü tanıt, katılımcılardan geri bildirim al.",
  "Bir mentorla çevrim içi görüşerek iş modelini gözden geçir.",
  "İlk müşterisini arayan kurucularla deneyimlerini paylaş.",
  "Program, mentorluk, ofis desteği ve başvuru koşullarını merkezin resmî sitesinden kontrol et.",
  "Güncel kuluçka programlarını, altyapı desteklerini ve başvuru koşullarını resmî siteden incele.",
  "Hedef kitleni tanımla ve ilk satış görüşmeni planla.",
  "Altı haftalık örnek programda mentorlarla ürününü test et. Başvuru için bir prototip ve ekip tanıtımı hazırla.",
  "Beş ekip, geliştirdikleri ürünleri yerel işletmelerle denemek için pilot çalışmalara başladı.",
  "Sağlık teknolojileri ekipleri ilk kullanım sonuçlarını yatırımcılarla paylaştı.",
  "Bir öğrenci ekibi, sulama zamanını belirlemek için geliştirdiği sensörleri çiftçilerle denedi.",
];
function listing(ids) {
  if (db) return liveListing(ids);
  return grid(
    ids.map((i) => {
      let [t, k, c] = records[i];
      return `<a class="card stack pad opportunity" href="#record/${i}"><div class="row"><span class="tag">${k}</span><small>Demo</small></div><h3>${t}</h3><p>${c}</p><div class="date">${dates[i] || "İncele"} ${icon("arrow-up-right")}</div></a>`;
    }),
  );
}
records.push([
  "Yeni girişimler ilk ürünlerini tanıttı",
  "Yeni girişimler",
  "Eğitim",
]);
descriptions.push(
  "İki yeni ekip, öğretmenler için geliştirdikleri sınıf planlama araçlarını tanıttı.",
);
const groups = {
  Takvim: [2, 3, 4, 5, 8, 9],
  Yarışmalar: [0, 1, 2],
  "Hibe ve hızlandırma": [1, 9],
  "Eğitim ve mentorluk": [4, 8],
  Merkezler: [6, 7],
  Haberler: [10, 11, 12, 13],
};
function offerIds() {
  if (db) return (groups[filter] || realOffers).filter((i) => realOffers.includes(i));
  if (filter === "Önerilenler")
    return records.flatMap((r, i) => (i < 10 && r[2] === p.cat ? [i] : []));
  return groups[filter] || [0, 1, 2, 8, 9, 3, 4, 5, 6, 7, 10, 11, 12, 13];
}
function offers() {
  const events = page === "events";
  return (
    head(
      events ? "Topluluk etkinlikleri" : "Fırsatlar",
      link(events ? "offers" : "events", events ? "Fırsatlar" : "Etkinlikler"),
    ) +
    '<p class="notice">Demo bilgi · Tarihler ve koşullar örnektir. Güncel bilgiler için resmî kaynakları kontrol et.</p>' +
    (events
      ? listing([3, 4, 5])
      : tabs(["Tümü", ...Object.keys(groups), "Önerilenler"]) +
        (filter === "Önerilenler" ? picker("offers") : "") +
        searchBox(
          filter === "Merkezler"
            ? "Merkez adı veya şehir"
            : "Başlık, kategori veya alan",
        ) +
        '<div id="results" aria-live="polite"></div>')
  );
}
function participation() {
  const key = "join" + id;
  S[key] = !S[key];
  S["event" + id] = S[key];
  S.alerts.unshift(
    records[id][0] +
      (S[key]
        ? " · Demo katılımın takvimde, " + dates[id]
        : " · Demo katılımın iptal edildi."),
  );
  save(S.alerts[0]);
}
function centerInfo() {
  return `<div class="notice stack"><b>Demo bilgi · Örnek merkez profili</b><p>Program · ${id === 6 ? "Erken aşama kuluçka" : "Teknoloji girişimleri için hızlandırma"}<br>Destek · Mentor görüşmeleri ve ortak çalışma alanı<br>Örnek başvuru belgeleri · Proje özeti ve ekip tanıtımı</p>Bu örnekler merkezin güncel hizmetlerini veya şartlarını göstermez.</div>`;
}
function record() {
  let [t, k, c, u] = records[id];
  return `<div class="panel stack">${head(t)}<div>${k} · ${c} · Demo</div><p>${descriptions[id]}</p>${k === "Merkez" ? centerInfo() : ""}${[3, 4, 5].includes(id) ? btn(S["join" + id] ? "Katılımı iptal et" : "Etkinliğe katıl (demo)", "participation()", "primary") : ""}${u ? ext(u, "Başvuru şartları ve güncel bilgiler") : dates[id] ? `<b>Örnek ${[2, 9].includes(id) ? "son başvuru tarihi" : "etkinlik tarihi"} · ${dates[id]}</b>${btn(S["event" + id] ? "Takvimden çıkar" : "Takvime ekle", `flip('event${id}')`, "primary")}${link("work", "Takvimimi aç")}` : ""}${toggle("rec" + id, "bookmark", S["rec" + id] ? "Kaydedildi" : "Kaydet")}</div>`;
}
function team() {
  let jobs = P.filter(
    (q) =>
      q.role &&
      (filter === "Tümü" ||
        (filter === "Kurucu ortak" && /kurucu|co[- ]?founder/i.test(q.role)) ||
        (filter === "Ekip üyesi" && !/kurucu|co[- ]?founder/i.test(q.role)) ||
        (filter === "Becerilerime uygun" &&
          q.skill &&
          [q.skill, enKey(q.skill)].some((skill) =>
            norm(me.skill).includes(norm(skill)),
          )) ||
        (filter === "Başvurularım" && q.status)),
  );
  return (
    head("Ekip bul", link("profile", "Becerilerimi düzenle")) +
    tabs([
      "Tümü",
      "Kurucu ortak",
      "Ekip üyesi",
      "Becerilerime uygun",
      "Başvurularım",
      "Gelen başvurular",
    ]) +
    (filter === "Gelen başvurular" ? incoming() : grid(jobs.map(job)))
  );
}
function incoming() {
  if (db) {
    if (!S.user) return auth(false);
    const cards = P.flatMap(applicationCards);
    return cards.length ? grid(cards) : empty("Projelerine henüz başvuru gelmedi.");
  }
  const cards = P.flatMap((q, i) => {
    if (!q.role || (!q.mine && !q.status && i !== 2)) return [];
    const text =
      q.status ||
      "Ürün araştırması ve prototip geliştirme deneyimimle katkı sağlayabilirim.";
    return [
      `<div class="panel stack"><small>${esc(q.name)} · ${content(q, "role")}</small><h3>${q.status ? literal(me.name) : "Elif Aydın"} · Demo</h3><p>${q.status ? literal(text) : esc(text)}</p><div class="flex">${q.decision ? '<span class="tag">' + esc(q.decision) + "</span>" : btn("Kabul et", `decide(${i},true)`, "primary") + btn("Reddet", `decide(${i},false)`)}${link("job/" + i, "Mesajlar", "link")}</div></div>`,
    ];
  });
  return (
    '<p class="notice">Proje sahibi görünümü · Demo başvurularını burada değerlendirebilirsin.</p>' +
    grid(cards)
  );
}
// Başvuruda karşı tarafın profili. Bağlantılar iletişim için yalnızca kabulden sonra gösterilir.
function contact(q, links) {
  const rows = [
    ["Biyografi", q.bio],
    ["Beceriler", q.skill],
    ["Alanlar", q.area],
    ["Deneyim", q.exp],
    ["Haftalık uygunluk", q.hours],
  ].filter(([, v]) => v);
  const urls = ext(q.github, "GitHub") + ext(q.linkedin, "LinkedIn");
  return (
    (rows.length ? `<p>${rows.map(([k, v]) => `<span>${k}</span> · ${literal(v)}`).join("<br>")}</p>` : "") +
    (links
      ? `<h3>İletişim</h3>${urls ? `<div class="flex">${urls}</div>` : "<p>Bu üye henüz GitHub veya LinkedIn bağlantısı eklemedi.</p>"}`
      : "")
  );
}
function applicationCards(q) {
  return (q.applications || []).map(
    (a) =>
      `<div class="panel stack"><small><span translate="no">${esc(q.name)}</span> · ${literal(q.role)}</small><h3>${literal(a.applicant.name)}</h3><p>${literal(a.text)}</p>${contact(a.applicant, a.status === "accepted")}<div class="flex">${decisions[a.status] ? '<span class="tag">' + decisions[a.status] + "</span>" : btn("Kabul et", `answer(this,${a.id},true)`, "primary") + btn("Reddet", `answer(this,${a.id},false)`)}${page === "job" ? "" : link("job/" + keyOf(q), "Mesajlar", "link")}</div>${page === "job" ? conversation(a.id) : ""}</div>`,
  );
}
function answer(button, application, yes) {
  attempt(
    store.decide(application, yes).then(async () => {
      await refresh();
      save(decisions[yes ? "accepted" : "rejected"]);
    }),
    button,
  );
}
function decide(i, yes) {
  P[i].decision = yes ? "Kabul edildi" : "Reddedildi";
  S.alerts.unshift(P[i].name + " · " + P[i].decision);
  save(P[i].decision);
}
function jobDetail() {
  return `<div class="panel stack">${head(content(p, "role"), link("project/" + id, literal(p.name), "link"))}<p>${content(p, "desc")}</p><b>${p.skill ? content(p, "skill") : "Genel başvuru"} · ${esc(p.mode || "Uzaktan")}</b>${applicationPanel()}${db ? "" : teamChat()}</div>`;
}
function applicationPanel() {
  if (db && p.mine)
    return "<h3>Gelen başvurular</h3>" + (applicationCards(p).length ? applicationCards(p).join("") : empty("Projelerine henüz başvuru gelmedi."));
  if (db && !S.user) return link("login", "Başvurmak için giriş yap", "btn primary");
  if (p.status)
    return "<p>Başvuru · " + esc(p.decision || "İncelemede") + " · " + literal(p.status) + "</p>" + (p.contact ? `<h3>${literal(p.contact.name)}</h3>` + contact(p.contact, true) : "") + btn("Başvuruyu geri çek", db ? "withdraw(this)" : "applyJob({text:''})") + (db ? conversation(p.application, p.decision !== decisions.rejected) : "");
  return p.role || !db ? form(field("text", "Ekibe nasıl katkı sağlarsın?", "", "area"), "Başvuru gönder", "applyJob") : "";
}
function teamChat() {
  return `<h3>Ekip mesajları</h3><small>Demo sohbet · Mesajlar yalnızca bu tarayıcıda görünür.</small>${lines(p.chat || ["Merhaba! Proje hakkında ne öğrenmek istersin?"], !!p.chat)}${form(field("text", "Mesajın"), "Gönder", "d=>addEntry('chat',d.text)")}`;
}
function withdraw(button) {
  const { id, name } = p;
  attempt(
    store.withdraw(id, S.user).then(async () => {
      await refresh();
      save(name + " başvurunu geri çektin.");
    }),
    button,
  );
}
function applyJob(d) {
  if (db) {
    const { id, name } = p;
    return store.apply(id, d.text).then(async () => {
      await refresh();
      save(name + " başvurun gönderildi.");
    });
  }
  delete p.decision;
  p.status = d.text;
  S.alerts.unshift(
    p.name + (d.text ? " başvurun gönderildi." : " başvurunu geri çektin."),
  );
  save(S.alerts[0]);
}
const cats = ["Büyüme", "Tasarım", "Teknoloji", "Finans"];
function forum() {
  return (
    head("Topluluk forumu", link("events", "Etkinlikler")) +
    btn("Tartışma başlat", "newTopic()", "primary") +
    tabs(["Tümü", ...cats]) +
    grid(
      S.topics
        .map((q, i) =>
          filter === "Tümü" || filter === q.cat
            ? `<a class="card stack pad" href="#topic/${i}"><small>${esc(q.kind || "Soru")} · ${esc(q.cat)} · ${q.solved ? "Çözüldü" : "Açık"}</small><h3>${content(q, "name")}</h3><p>${content(q, "tags")}</p>${q.answers?.length || 0} yanıt · ${+!!q.vote} oy</a>`
            : "",
        )
        .filter(Boolean),
    )
  );
}
function newTopic() {
  pop(
    "Tartışma başlat",
    form(
      field("kind", "Konu türü", "", ["Soru", "Tartışma"]) +
        field("name", "Başlık") +
        field("desc", "Açıklama", "", "area") +
        field("cat", "Kategori", "", cats) +
        field("tags", "Etiketler"),
      "Paylaş",
      "postTopic",
    ),
  );
}
function postTopic(d) {
  if (db) return liveTopicAdd(d);
  S.topics.push(d);
  save("Tartışma açıldı");
  location.hash = "topic/" + (S.topics.length - 1);
}
function topic() {
  let q = S.topics[id];
  return `<div class="panel stack">${head(content(q, "name"))}<p>${content(q, "desc")}</p><small>${esc(q.cat)} · ${content(q, "tags")}</small><div class="flex">${btn(q.vote ? "1 · Oyu geri al" : "Oy ver", "topicFlip(0)")}${btn(q.solved ? "Çözüldü ✓" : "Çözüldü olarak işaretle", "topicFlip(1)")}</div>${lines(q.answers)}${form(field("text", "Yanıtın"), "Yanıtla", "d=>addEntry('answers',d.text)")}</div>`;
}
function topicFlip(i) {
  let q = S.topics[id],
    k = i ? "solved" : "vote";
  q[k] = !q[k];
  save();
}
const themes = { ocean: "Fiery Ocean", petrol: "Petrol", cobalt: "Kobalt", mint: "Mint", purple: "Mor" };
const root = document.documentElement;
function changeTheme(value, persist = true) {
  root.dataset.theme = Object.hasOwn(themes, value) ? value : "ocean";
  if (persist)
    try {
      localStorage.setItem("infounder-theme", root.dataset.theme);
      tell("Tema güncellendi");
    } catch {
      tell("Tema yalnızca bu oturumda uygulanabildi.");
    }
}
try {
  changeTheme(localStorage.getItem("infounder-theme"), false);
} catch {
  changeTheme("ocean", false);
}
function themePicker() {
  return `<fieldset class="flex palette"><legend>Vurgu rengi</legend>${Object.entries(
    themes,
  )
    .map(
      ([key, name]) =>
        `<label class="row"><input type="radio" name="theme" value="${key}" onchange="changeTheme(this.value)" ${root.dataset.theme === key ? "checked" : ""}>${name}${icon("check")}</label>`,
    )
    .join("")}</fieldset>`;
}
const told = (key) =>
  !me[key] ? "Belirtilmedi" : me[key] === originalProfile[key] ? esc(me[key]) : literal(me[key]);
function profile() {
  if (filter === "Tümü") filter = "Projelerim";
  return (
    head("Profilim", btn("Profili düzenle", "edit()")) +
    `<div class="panel stack"><img class="avatar" alt="Profil fotoğrafı" src="${esc(me.img || "floopy-rest.svg")}"><h3 translate="no">${esc(me.name)}</h3><p>${me.bio === originalProfile.bio ? esc(me.bio) : literal(me.bio)}</p>Deneyim · ${told("exp")}<p>Alanlar · ${told("area")}<br>Beceriler · ${me.skill ? literal(me.skill) : "Belirtilmedi"}<br>Haftalık uygunluk · ${told("hours")}</p><div class="flex">${ext(me.github, "GitHub")}${ext(me.linkedin, "LinkedIn")}${link("alerts", "Bildirimler")}${link("work", "Çalışma alanı")}${link("ai", "Yapay zekâ asistanı")}${shared.admin ? link("admin", "Yönetim paneli") : ""}${S.user ? btn("Çıkış yap", "logout()") : ""}</div></div>` +
    themePicker() +
    tabs(["Projelerim", "Kaydettiklerim", "Takip ettiklerim"]) +
    grid(
      P.filter((q) =>
        filter === "Kaydettiklerim"
          ? S["star" + keyOf(q)]
          : filter === "Takip ettiklerim"
            ? S["follow" + keyOf(q)]
            : q.mine || (q.status && q.decision === "Kabul edildi"),
      ).map((q) => card(q)),
    ) +
    (filter === "Kaydettiklerim" && records.some((_, i) => S["rec" + i])
      ? listing(records.map((_, i) => i).filter((i) => S["rec" + i]))
      : "") +
    link("create", "Proje oluştur")
  );
}
const originalProfile = { ...defaults.profile };
function edit() {
  pop(
    "Profili düzenle",
    form(
      Object.entries({
        name: "Ad soyad",
        bio: "Biyografi",
        skill: "Beceriler",
        area: "Çalışma alanları",
        exp: "Girişimcilik deneyimi",
        hours: "Haftalık uygunluk",
        github: "GitHub",
        linkedin: "LinkedIn",
        img: "Fotoğraf bağlantısı",
      })
        .map(([k, t], i) =>
          field(
            k,
            t,
            k === "img" && !me.img.startsWith("http") ? "" : me[k],
            i >= 6 ? "url" : "text",
            i < 6,
          ),
        )
        .join(""),
      "Kaydet",
      "updateMe",
    ),
  );
}
function updateMe(d) {
  if (db)
    return store.updateProfile(S.user, d).then(async () => {
      await refresh();
      save("Profil güncellendi");
    });
  for (const k in d)
    if (d[k] === enKey(originalProfile[k]) && me[k] === originalProfile[k])
      d[k] = me[k];
  Object.assign(me, d, { img: d.img || "a4.jpg" });
  save("Profil güncellendi");
}
function work() {
  let done = S.tasks.filter((_, i) => S["done" + i]).length;
  return (
    head("Ekip çalışma alanı") +
    `<div class="split"><div class="stack"><div class="panel stack"><h3>Görevler · ${done}/${S.tasks.length}</h3><b>İlerleme · %${Math.round((done * 100) / (S.tasks.length || 1))}</b><progress aria-label="Görev ilerlemesi" max="${S.tasks.length}" value="${done}"></progress>${S.tasks.map((t, i) => toggle("done" + i, S["done" + i] ? "check-square" : "square", i < 2 ? esc(t) : literal(t))).join("")}${workForm("tasks", "Yeni görev")}</div><div class="panel stack"><h3>Ekip notları</h3>${lines(S.notes)}${workForm("notes", "Yeni not")}</div></div><div class="stack"><div class="panel stack"><h3>Takvim</h3>${lines([...S.dates, ...records.flatMap(([n], i) => (S["event" + i] ? [dates[i] + " · " + n] : []))], false)}${workForm("dates", "Etkinlik")}</div><div class="panel stack"><h3>Dosyalar</h3>${S.files.map((u) => ext(u, u)).join("")}${workForm("files", "Dosya bağlantısı")}</div></div></div>`
  );
}
function workForm(k, t) {
  return form(
    (k === "dates" ? field("date", "Tarih", "", "date") : "") +
      field("text", t, "", k === "files" ? "url" : "text"),
    "Ekle",
    `d=>workAdd('${k}',d)`,
  );
}
function workAdd(k, d) {
  S[k].push((d.date ? d.date + " · " : "") + d.text);
  save("Eklendi");
}
function picker(route) {
  return `<label>Proje seç<select onchange="location.hash='${route}/'+this.value">${P.map((q) => `<option translate="no" value="${keyOf(q)}" ${q === p ? "selected" : ""}>${esc(q.name)}</option>`).join("")}</select></label><br>`;
}
function ai() {
  if (!p) return head("Yapay zekâ asistanı") + empty("Öneriler için önce bir proje gerekir.");
  return (
    head("Yapay zekâ asistanı") +
    `<div class="panel stack"><p>${db ? "" : "Demo · "}Seçtiğin projeye göre hazır öneriler sunulur. Canlı yapay zekâ bağlantısı yoktur.</p>${picker("ai")}${tabs(["Değerlendirme", "Yarışmalar", "Ekip", "İş modeli", "Başvuru"])}<h3 translate="no">${esc(p.name)}</h3><p>${{ Yarışmalar: !db && p.cat === "Tarım" ? "Yeşil Fikirler Hackathonu (demo) için sulama verimliliğini ölç." : "TEKNOFEST kategorilerinde " + p.cat + " alanına uygun çağrıları kontrol et.", Ekip: esc(p.skill || "Kullanıcı araştırması") + " becerisi ekipte yoksa bu alanda bir çalışma arkadaşı ara.", "İş modeli": p.cat + " alanında üç potansiyel müşteriyle görüş. Aylık abonelik ve kullanım başına ücret seçeneklerini karşılaştır.", Başvuru: "Sorunu, hedef kullanıcıyı ve çözümü birer cümlede özetle. " + p.stage + " aşamasında elde ettiğin kanıtları ve bütçeni ekle." }[filter] || (p.stage === "Fikir" ? "Çözümü geliştirmeden önce beş kişiyle sorun görüşmesi yap." : "İlk sürümü beş kullanıcıyla test et. Görevi yardımsız tamamlayanların oranını ölç.")}</p>${link(db ? "offers" : "offers/" + keyOf(p), "Fırsatları incele")}</div>`
  );
}
function alerts() {
  const unread = Math.max(0, S.alerts.length - (Number(S.read) || 0));
  return (
    head(
      "Bildirimler",
      unreadCount()
        ? btn(
            "Tümünü okundu işaretle",
            "S.read=S.alerts.length;save('Bildirimler okundu')",
          )
        : "<button disabled>Tüm bildirimler okundu</button>",
    ) +
    `<div class="stack">${S.alerts.map((t, i) => `<div class="panel flex">${icon("bell")} ${esc(t)} ${i < unread && !S["seen" + (S.alerts.length - i)] ? btn("Okundu işaretle", `flip('seen${S.alerts.length - i}')`, "on end") : '<small class="end">Okundu</small>'}</div>`).join("") || empty("Henüz bildirimin yok.")}</div>`
  );
}
const norm = (s) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");
function searchBox(label) {
  return `<label>${label}<input type="search" name="query" placeholder="Ara…" oninput="refreshResults()"></label>`;
}
function explore() {
  return (
    head("Projeler", link("create", "+ Proje oluştur", "btn primary")) +
    `<div class="panel searchBar">${searchBox("Proje veya beceri")}${field("category", "Kategori", "", ["Tümü", ...categories])}${field("stage", "Aşama", "", ["Tümü", ...stages])}<label class="check"><input type="checkbox" name="saved"> Kaydedilenler</label></div><div id="results" aria-live="polite"></div>`
  );
}
// Allow one missing, extra, swapped or mistyped letter in a search term.
function nearWord(a, b) {
  if (a === b) return true;
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length)
    return a.slice(i + Number(a.length > b.length)) === b.slice(i + Number(b.length > a.length));
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
function refreshResults() {
  const area = document.getElementById("results");
  if (!area) return;
  const val = (k) => main.querySelector('[name="' + k + '"]').value;
  const query = norm(val("query").trim());
  const projects = page === "projects";
  const candidates = projects ? P.filter((q) =>
    (val("category") === "Tümü" || val("category") === q.cat) &&
    (val("stage") === "Tümü" || val("stage") === q.stage) &&
    (!main.querySelector("[name=saved]").checked || S["star" + keyOf(q)])
  ) : offerIds();
  const searchable = candidates.map(item => {
    const fields = projects ? [item.name, item.desc, item.skill, item.role] : records[item].slice(0, 3);
    return norm([...fields, ...fields.map(enKey)].join(" "));
  });
  const items = candidates.filter((_, i) => searchable[i].includes(query));
  let suggestions = "";
  if (!items.length && query.length >= 4 && query.length <= 80) {
    const terms = query.split(/\s+/);
    const close = candidates.filter((_, i) => {
      const words = searchable[i].split(/[^\p{L}\p{N}]+/u);
      return terms.every(term => words.some(word => nearWord(term, word)));
    }).slice(0, 3);
    if (close.length) {
      suggestions = '<div class="near-results"><b>Bunlardan birini mi aradın?</b>' +
        close.map(item => projects
          ? link("project/" + keyOf(item), literal(item.name))
          : link("record/" + item, esc(records[item][0]))).join("") + "</div>";
    }
  }
  area.innerHTML =
    `<div class="row heading"><b>${items.length} sonuç</b>${btn("Filtreleri temizle", "choose('Tümü')", "link end")}</div>` +
    (items.length
      ? page === "projects"
        ? grid(items.map((q) => card(q)))
        : listing(items)
      : empty(
          "Sonuç bulunamadı. Arama metnini kısalt veya filtreleri temizle.",
        ) + suggestions);
  localize(area);
  lucide.createIcons();
}
main.addEventListener("change", (e) => {
  if (e.target.closest(".searchBar")) refreshResults();
});
// Hash yönlendirmesi
const routes = {
  home,
  projects: explore,
  create,
  project,
  team,
  job: jobDetail,
  forum,
  topic,
  offers,
  events: offers,
  record,
  profile,
  work,
  alerts,
  ai,
  join: () => auth(true),
  login: () => auth(false),
  missing: () =>
    head("Sayfa bulunamadı") +
    `<div class="panel stack"><p>Bu bağlantı hatalı olabilir veya içerik kaldırılmış olabilir.</p><div class="flex">${link("projects", "Projeleri keşfet", "btn primary")}</div></div>`,
};
// Adresteki numara bir içeriğe karşılık geliyor mu?
const found = {
  project: byKey,
  job: byKey,
  topic: (n) => (db ? topicOf(n) : S.topics[n]),
  record: (n) => (db ? realOffers.includes(n) : records[n]),
  edit: (n) => byKey(n)?.mine,
};
if (db) Object.assign(routes, liveRoutes);
let initialCategory;
const intros = {
  projects: "Alanına ve deneyimine uygun bir proje bul.",
  team: "Açık pozisyonları incele ve ekiplerle tanış.",
  forum: "Sorularını paylaş, diğer kurucuların deneyimlerinden öğren.",
  work: "Ekibinin görevlerini, notlarını ve takvimini birlikte yönet.",
  create: "Fikrini anlat ve ekibinde kimlere ihtiyaç duyduğunu belirt.",
  profile: "Topluluğun seni nasıl göreceğini ve tema rengini düzenle.",
  alerts: "Projelerindeki gelişmeleri ve yaklaşan tarihleri izle.",
};
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const observer =
  "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        let index = 0;
        for (const item of entries)
          if (item.isIntersecting) {
            observer.unobserve(item.target);
            if (!motion.matches)
              item.target.animate(
                [
                  { opacity: 0.65, transform: "translateY(6px)" },
                  { opacity: 1, transform: "none" },
                ],
                {
                  duration: 210,
                  delay: Math.min(index++, 3) * 35,
                  fill: "backwards",
                },
              );
          }
      })
    : null;
const curve = "cubic-bezier(.22,.78,.3,1)";
let firstRoute = true;
function startScene() {
  const target = document.querySelector("header .logo");
  const image = target.querySelector("img");
  if (!image.animate || motion.matches || scrollY) return;
  if (!image.complete) {
    const ready = () => {
      if (page === "home") startScene();
    };
    image.addEventListener("load", ready, { once: true });
    setTimeout(() => image.removeEventListener("load", ready), 100);
    return;
  }
  if (!image.naturalWidth) return;

  const duration = 2800,
    landing = 2610,
    departure = 1620;
  const easing = "cubic-bezier(.45,0,.22,1)";
  const scene = document.createElement("div");
  scene.className = "arrival";
  scene.setAttribute("aria-hidden", "true");
  // Reuse the header crop, including responsive image offsets at both breakpoints.
  const group = document.createElement("div");
  group.className = "logo lockup";
  scene.append(group);
  const [full, ...parts] = ["complete", "prefix", "suffix", "symbol"].map(
    (name) => {
      const part = image.cloneNode();
      part.className = name;
      part.alt = "";
      group.append(part);
      return part;
    },
  );
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  let cover, flight, watch;
  const finish = () => {
    controller.abort();
    clearTimeout(timeout);
    watch?.disconnect();
    cover?.cancel();
    scene.remove();
  };
  const timeout = setTimeout(finish, 2900);
  try {
    document.body.append(scene);
    const tween = (node, frames, delay, duration) =>
      node.animate(frames, { delay, duration, easing, fill: "both" });
    const fade = [{ opacity: 1 }, { opacity: 0 }];
    const backdrop = tween(
      scene,
      [{ backgroundColor: getComputedStyle(scene).backgroundColor }, { backgroundColor: "transparent" }],
      departure,
      760,
    );
    const revealContent = () => {
      if (backdrop.currentTime < departure) backdrop.currentTime = departure;
      backdrop.updatePlaybackRate(4);
    };
    for (const event of [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "hashchange",
    ])
      window.addEventListener(event, revealContent, options);
    window.addEventListener("pagehide", finish, options);
    motion.addEventListener("change", finish, options);
    parts.forEach((part, index) => {
      const from = [
        "translateX(-28%)",
        "translateX(28%)",
        "translateY(6px) scale(.91)",
      ][index];
      tween(
        part,
        [
          { opacity: 0, transform: from },
          { opacity: 1, transform: "none" },
        ],
        [0, 110, 825][index],
        index === 2 ? 490 : 670,
      );
    });
    // Use the intact PNG before the flight, so mask seams never reach the header.
    full.hidden = true;
    group.style.overflow = "visible";
    const assemble = setTimeout(() => {
      parts.forEach((part) => part.remove());
      full.hidden = false;
      group.style.removeProperty("overflow");
    }, 1360);
    controller.signal.addEventListener("abort", () => clearTimeout(assemble));
    const align = () => {
      const box = target.getBoundingClientRect();
      group.style.left = box.left + "px";
      group.style.top = box.top + "px";
      const dx = (scene.clientWidth - box.width) / 2 - box.left;
      const dy = (scene.clientHeight - box.height) / 2 - box.top;
      const scale =
        Math.min(scene.clientWidth * 0.52, scene.clientHeight * 0.4, 312) /
        box.width;
      const frames = [
        {
          transform:
            "translate(" + dx + "px," + dy + "px) scale(" + scale + ")",
        },
        { transform: "translate(0px,0px) scale(1)" },
      ];
      if (flight) flight.effect.setKeyframes(frames);
      else flight = tween(group, frames, departure, landing - departure);
    };
    align();
    watch = new ResizeObserver(align);
    watch.observe(target);
    watch.observe(scene);
    window.addEventListener("resize", align, options);
    window.addEventListener("scroll", align, options);
    // The same transparent artwork is aligned before the header takes over.
    cover = tween(image, [...fade].reverse(), landing, 60);
    tween(group, fade, landing + 60, duration - landing - 60).onfinish = finish;
  } catch {
    finish();
  }
}
function reveal() {
  const intro = firstRoute && page === "home";
  firstRoute = false;
  observer?.disconnect();
  if (motion.matches) return;
  if (intro) startScene();
  else
    main.animate(
      [
        { opacity: 0.82, translate: "0 4px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 180, easing: curve },
    );
  main.querySelectorAll(".card").forEach((c) => observer?.observe(c));
}
motion.addEventListener("change", () => {
  if (motion.matches) document.getAnimations().forEach((a) => a.cancel());
});
function positionMarker() {
  const active = nav.querySelector(".active");
  if (!active) return;
  nav.style.setProperty("--x", active.offsetLeft + 10 + "px");
  nav.style.setProperty("--width", active.offsetWidth - 20 + "px");
}
function updateNavigation() {
  const parent =
    {
      project: "projects",
      edit: "projects",
      create: "projects",
      job: "team",
      record: "offers",
      events: "forum",
      topic: "forum",
    }[page] || page;
  for (const a of nav.querySelectorAll("a")) {
    const selected = a.hash === "#" + parent;
    a.classList.toggle("active", selected);
    if (selected)
      a.setAttribute("aria-current", parent === page ? "page" : "location");
    else a.removeAttribute("aria-current");
  }
  positionMarker();
}
new ResizeObserver(positionMarker).observe(nav);
function unreadCount() {
  if (db) return unread();
  return S.alerts.filter(
    (_, i) =>
      i < S.alerts.length - (Number(S.read) || 0) &&
      !S["seen" + (S.alerts.length - i)],
  ).length;
}
function updateTitle() {
  const key =
    menu[page] ||
    {
      project: p?.name,
      job: p?.role,
      edit: "Projeyi düzenle",
      record: records[id]?.[0],
      topic: (db ? topicOf(id) : S.topics[id])?.name,
      work: "Çalışma alanı",
      profile: "Profil",
      create: "Proje oluştur",
      events: "Etkinlikler",
      alerts: "Bildirimler",
      admin: "Yönetim paneli",
      ai: "Yapay zekâ asistanı",
      join: "Ücretsiz katıl",
      login: "Giriş yap",
      missing: "Sayfa bulunamadı",
    }[page] ||
    "Keşfet";
  const literal =
    page === "project" ||
    (page === "job" && (db || p.mine)) ||
    (page === "topic" && (db || id >= 2));
  document.title = (literal ? key : translate(key)) + " · Infellas";
}
// Ortak veri ve oturum gelene kadar ana sayfa örneklerle, diğer sayfalar bekleme yazısıyla açılır.
let ready = !db;
const loading = '<p role="status">Yükleniyor…</p>';
function render() {
  const active = document.activeElement;
  const selector = active?.getAttribute("onclick");
  const focusIndex = selector
    ? [...main.querySelectorAll("button")]
        .filter((b) => b.getAttribute("onclick") === selector)
        .indexOf(active)
    : -1;
  updateNavigation();
  const unread = unreadCount();
  account.innerHTML = S.user
    ? link(
        "alerts",
        icon("bell") +
          '<span class="sr">Bildirimler, ' +
          unread +
          " okunmamış</span>",
        unread ? "btn bell unread" : "btn bell",
      ) + link("profile", "Profilim")
    : link("login", "Giriş yap", "btn plain") +
      link("join", "Ücretsiz katıl", "btn primary");

  const membersOnly = db && !S.user && ["create", "profile", "work", "alerts", "admin"].includes(page);
  const html = !ready && page !== "home" ? loading : membersOnly ? auth(false) : routes[page]();
  updateTitle();
  main.dataset.page = page;
  main.innerHTML =
    page === "home"
      ? html
      : `<section class="wrap"><div class="row heading">${link("home", icon("arrow-left") + " Keşfet", "link")}${!db ? "<small>Demo · Veriler bu tarayıcıda saklanır</small>" : ""}</div>${html}</section>`;
  const title = main.querySelector("section.wrap h2");
  if (title) {
    title.setAttribute("role", "heading");
    title.setAttribute("aria-level", "1");
    if (ready && intros[page] && !membersOnly)
      title.parentElement.insertAdjacentHTML(
        "afterend",
        `<p class="lede">${intros[page]}</p>`,
      );
  }
  if (pendingSearch) {
    main
      .querySelectorAll(".searchBar input,.searchBar select")
      .forEach((e, i) => {
        e.value = pendingSearch[i][0];
        e.checked = pendingSearch[i][1];
      });
    pendingSearch = null;
  }
  if (page === "projects" && !pendingSearch && initialCategory) {
    main.querySelector("[name=category]").value = initialCategory;
    initialCategory = null;
  }
  nav.querySelector(".mobile-login")?.remove();
  if (!S.user)
    nav.insertAdjacentHTML(
      "beforeend",
      link("login", "Giriş yap", "mobile-login"),
    );
  refreshResults();
  localize(main);
  localize(account);
  localize(nav);
  lucide.createIcons();
  setupMascot();
  reserveLandingSpace();
  if (focusIndex >= 0)
    [...main.querySelectorAll("button")]
      .filter((b) => b.getAttribute("onclick") === selector)
      [focusIndex]?.focus({ preventScroll: true });
}
function route() {
  modal.close();
  setMenu(false);
  let [r, n] = location.hash.slice(1).split("/");
  page = Object.hasOwn(routes, r) ? r : "home";
  if (found[page] && (!/^\d+$/.test(n) || !found[page](Number(n)))) page = "missing";
  id = Number(n) || 0;
  if (
    !Number.isInteger(id) ||
    id < 0 ||
    (!["topic", "record"].includes(page) && !byKey(id))
  )
    id = 0;
  p = byKey(id) || P[0];
  filter = !db && page === "offers" && n !== undefined ? "Önerilenler" : "Tümü";
  initialCategory =
    page === "projects" && n !== undefined ? categories[id] : null;
  render();
  reveal();
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
}
window.onhashchange = route;
document.addEventListener(
  "error",
  (e) => {
    if (e.target.tagName === "IMG" && !e.target.src.endsWith("/4.jpg"))
      e.target.src = "4.jpg";
  },
  true,
);
// Ortak veriyi yeniden oku. Üst üste binen isteklerde en son başlayan geçerlidir.
let latest, snapshot;
function refresh() {
  const request = (latest = store
    .load(currentView())
    .then((data) => (request === latest ? applyShared(data) : latest)));
  return request;
}
function applyShared(data) {
  const next = JSON.stringify(data);
  if (next === snapshot) return false;
  snapshot = next;
  switchAccount(data.user);
  S.user = data.user || false;
  for (const key of profileKeys) me[key] = data.profile?.[key] || "";
  P.splice(0, Infinity, ...data.projects);
  applyLive(data);
  // Adresteki proje bu yenilemeyle gelmiş olabilir.
  const wanted = Number(location.hash.split("/")[1]);
  if (wanted > sharedOffset && byKey(wanted)) id = wanted;
  p = byKey(id) || P[0];
  // Açık olan içerik silinmiş olabilir.
  if (found[page] && !found[page](wanted)) page = "missing";
  return true;
}
// Yazılmakta olan bir formu veya aramayı arka plandaki yenileme silmesin.
function editing() {
  return (
    modal.open ||
    main.contains(document.activeElement?.closest("input,select,textarea")) ||
    [...main.querySelectorAll("form input,form textarea")].some((e) => e.value !== e.defaultValue)
  );
}
async function sync() {
  try {
    if (!(await refresh()) || !page) return;
    if (editing()) patchLive();
    else {
      keepSearch();
      // Az önce bulunamayan içerik bu yenilemeyle gelmiş olabilir.
      if (ready && page === "missing") route();
      else render();
    }
  } catch {
    tell("Ortak verilere ulaşılamadı. Bağlantını kontrol et.");
  }
}
if (db) {
  const wait = new Promise((done) => setTimeout(done, 6000));
  // Oturum açılırken Supabase adresi temizler; dönüş olduğunu önceden not et.
  const query = new URLSearchParams(location.search);
  const returned = query.has("code") || query.has("error");
  const providers = store.methods().then(
    (open) => (methods = open),
    () => {},
  );
  if (returned) {
    main.innerHTML = `<section class="wrap">${loading}</section>`;
    localize(main);
  } else route();
  Promise.race([Promise.all([sync(), providers]), wait]).then(() => {
    ready = true;
    if (returned) finishOauth(query.get("error_code"));
    if (page !== "home") route();
    window.addEventListener("hashchange", sync);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) sync();
    });
    // Yazışılan sayfalar yarım dakikada, diğerleri iki dakikada bir yenilenir.
    let turn = 0;
    setInterval(() => {
      const chatting = ["job", "work"].includes(page);
      if (!document.hidden && (chatting || ++turn % 4 === 0)) sync();
    }, 30000);
  });
} else route();
