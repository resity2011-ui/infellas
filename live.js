// Üyelik açıkken kullanılan sayfalar: veriler Supabase'den gelir, örnek içerik gösterilmez.
// Demo (dosyadan açılan site) app.js içindeki sayfaları kullanır.
const shared = { topics: [], events: [], notifications: [], marks: [], offers: [], admin: false, detail: {} };
const realOffers = [0, 1, 6, 7]; // Resmî sitesi olan kurumlar; diğer kayıtlar örnektir.
const markKinds = { star: "save", follow: "follow", like: "like" };
const today = (date = new Date()) => date.toLocaleDateString("sv-SE");
// Tarih, seçili dile çeviri sırasında çevrilir.
const when = (value) => `<time datetime="${esc(value)}">${value.length === 10 ? value : today(new Date(value))}</time>`;
const topicOf = (n) => shared.topics.find((q) => q.id === n - sharedOffset);
const inTeam = (q) => q.mine || q.decision === decisions.accepted;
const teams = () => P.filter(inTeam);

// Açık sayfanın verisi (yorumlar, mesajlar…) yalnızca o sayfada okunur.
function currentView() {
  const [page, n] = location.hash.slice(1).split("/");
  return { page, id: Number(n) - sharedOffset || 0 };
}
const loaded = () => JSON.stringify(shared.detail.view) === JSON.stringify(currentView());
const detail = (key) => (loaded() && shared.detail[key]) || [];
const none = (text) => (loaded() ? `<p>${text}</p>` : loading);

function applyLive(data) {
  for (const key of Object.keys(shared)) shared[key] = data[key];
  for (const key of Object.keys(S)) if (/^(star|follow|like|rec)\d+$/.test(key)) delete S[key];
  for (const { project_id, kind } of data.marks) {
    const key = Object.keys(markKinds).find((k) => markKinds[k] === kind);
    S[key + (sharedOffset + project_id)] = true;
  }
  for (const { offer } of data.offers) S["rec" + offer] = true;
}
// Yazarken formu koru, yalnızca data-live listelerini tazele.
function patchLive() {
  const lists = main.querySelectorAll("[data-live]");
  if (!lists.length) return;
  const next = document.createElement("template");
  next.innerHTML = routes[page]();
  for (const list of lists) {
    const fresh = next.content.querySelector(`[data-live="${list.dataset.live}"]`);
    if (fresh) list.innerHTML = fresh.innerHTML;
  }
  localize(main);
  lucide.createIcons();
}
const live = (name, html) => `<div class="stack" data-live="${name}" aria-live="polite">${html}</div>`;

// Sunucuya yaz, yeni hâli çek ve göster.
async function change(work, message, hash) {
  await work;
  await refresh();
  save(message);
  if (hash) location.hash = hash;
}
const press = (button, work, message, hash) => attempt(change(work, message, hash), button);
function needsMember() {
  if (S.user) return false;
  location.hash = "login";
  tell("Devam etmek için giriş yap.");
  return true;
}
function removeRow(button, table, row, message, hash) {
  if (button.dataset.sure) return press(button, store.remove(table, row), message, hash);
  button.dataset.sure = "1";
  button.textContent = "Silmek için tekrar bas";
  localize(button);
}
const removeButton = (table, row, message, hash = "") =>
  btn("Sil", `removeRow(this,'${table}',${row},'${message}','${hash}')`, "link");

// Düğme hemen değişir; sunucu kabul etmezse geri döner.
function syncMark(key) {
  const [, name, number] = key.match(/^([a-z]+)(\d+)$/);
  const on = !!S[key];
  const work =
    name === "rec"
      ? store.toggle("saved_offers", { offer: Number(number) }, on)
      : store.toggle("marks", { project_id: number - sharedOffset, kind: markKinds[name] }, on);
  work.then(sync, (e) => {
    S[key] = !on;
    save();
    tell(e.message);
  });
}

const byline = (row, table, message, removable = row.author_id === S.user) =>
  `<div class="row author">${portrait(row.author.img)} ${literal(row.author.name)} <small class="end">${when(row.created_at)}</small>${removable ? removeButton(table, row.id, message) : ""}</div>`;
const posts = (rows, table, message, moderator) =>
  rows
    .map((row) => `<div class="panel stack">${byline(row, table, message, moderator || row.author_id === S.user)}<p>${literal(row.text)}</p></div>`)
    .join("");
const joinLink = (text) => link("login", text, "btn");

function liveProject() {
  const number = keyOf(p);
  const rows = detail("posts");
  const logs = rows.filter((x) => x.kind === "log");
  const comments = rows.filter((x) => x.kind === "comment");
  return `<div class="split"><div class="panel stack">${p.img ? `<img class="cover detail" src="${esc(p.img)}" alt="${esc(p.name)} proje kapağı">` : ""}${head(literal(p.name), '<span class="tag">' + esc(p.stage) + "</span>")}<p>${literal(p.desc)}</p>${ext(p.url, "Videoyu veya demoyu aç")}<div class="flex">${toggle("like" + number, "heart", p.likes || 0)}${toggle("star" + number, "bookmark", S["star" + number] ? "Kaydedildi" : "Kaydet")}${toggle("follow" + number, "bell", S["follow" + number] ? "Takiptesin" : "Takip et")}</div>
 <h3>Proje günlüğü</h3>${live("logs", posts(logs, "posts", "Silindi", p.mine) || none("Henüz güncelleme yok."))}${inTeam(p) ? form(field("text", "Güncelleme", "", "area"), "Güncelleme ekle", "d=>addPost('log',d.text)") : ""}
 <h3>Yorumlar ve geri bildirim</h3>${live("comments", posts(comments, "posts", "Silindi", p.mine) || none("Henüz yorum yok."))}${S.user ? form(field("text", "Yorum", "", "area"), "Yorum yap", "d=>addPost('comment',d.text)") : joinLink("Yorum yapmak için giriş yap")}</div>
 <div class="panel stack"><h3>${esc(p.cat)}</h3><div class="row">${face(p)} ${literal(p.owner.name)}</div>${p.role ? link("job/" + number, p.mine ? "Başvurular ve mesajlar" : literal(p.role) + " <span>aranıyor</span>", "btn primary") : ""}${p.mine ? link("edit/" + number, "Projeyi düzenle") : ""}${inTeam(p) ? link("work/" + number, "Ekip çalışma alanı") : ""}${link("offers", "Fırsatlar")}</div></div>`;
}
const addPost = (kind, text) => change(store.add("posts", { project_id: p.id, kind, text }), "Paylaşıldı");

function editProject() {
  if (!p?.mine) return empty("Yalnızca kendi projeni düzenleyebilirsin.");
  return (
    head("Projeyi düzenle", link("project/" + keyOf(p), literal(p.name), "link")) +
    `<div class="panel stack">${form(projectFields(p), "Kaydet", "saveProject")}<h3>Projeyi sil</h3><p>Başvurular, mesajlar, yorumlar ve çalışma alanı da kalıcı olarak silinir.</p>${btn("Projeyi sil", `removeRow(this,'projects',${p.id},'Proje silindi','profile')`)}</div>`
  );
}
const saveProject = (d) => change(store.set("projects", p.id, d), "Proje güncellendi", "project/" + keyOf(p));

const messageList = (rows) => posts(rows, "messages", "Silindi") || none("Henüz mesaj yok.");
// Başvuran ile proje sahibi arasındaki yazışma. Reddedilen başvuran yeni mesaj gönderemez.
const conversation = (application, open = true) =>
  `<h3>Mesajlar</h3>${live("messages" + application, messageList(detail("messages").filter((m) => m.application_id === application)))}${open ? form(field("text", "Mesajın", "", "area"), "Gönder", `d=>sendMessage({application_id:${application},text:d.text})`) : ""}`;
const sendMessage = (d) =>
  change(store.add("messages", { project_id: (page === "work" ? workProject() : p).id, ...d }), "Gönderildi");

function liveForum() {
  const rows = shared.topics.filter((q) => filter === "Tümü" || filter === q.cat);
  return (
    head("Topluluk forumu", `<div class="flex">${link("events", "Etkinlikler")}${btn("Tartışma başlat", "needsMember()||newTopic()", "primary")}</div>`) +
    `<div class="sheet"><div class="question"><b>Kategori</b>${tabs(["Tümü", ...cats])}</div></div>` +
    (rows.length
      ? grid(
          rows.map(
            (q) =>
              `<a class="card stack pad" href="#topic/${sharedOffset + q.id}"><small>${esc(q.kind)} · ${esc(q.cat)} · ${q.solved ? "Çözüldü" : "Açık"}</small><h3>${literal(q.name)}</h3><p>${literal(q.tags)}</p><small>${q.answers[0].count} yanıt · ${q.votes} oy</small></a>`,
          ),
        )
      : shared.topics.length ? empty() : blank("Henüz konu açılmadı. İlk soruyu sen sor.", btn("Tartışma başlat", "needsMember()||newTopic()", "primary"), "Büyüme, tasarım, teknoloji ve finans soruları. Herkes okuyabilir; üyeler konu açıp yanıtlayabilir."))
  );
}
const liveTopicAdd = (d) =>
  store.add("topics", d).then((row) => change(null, "Tartışma açıldı", "topic/" + (sharedOffset + row)));
function liveTopic() {
  const q = topicOf(id);
  const mine = q.author_id === S.user;
  const voted = detail("votes").length > 0;
  return `<div class="panel stack">${head(literal(q.name))}${byline(q, "topics", "Konu silindi", false)}<p>${literal(q.desc)}</p><small>${esc(q.cat)} · ${literal(q.tags)}</small><div class="flex">${btn(`${q.votes} · ${voted ? "Oyu geri al" : "Oy ver"}`, `needsMember()||press(this,store.toggle('topic_votes',{topic_id:${q.id}},${!voted}))`)}${mine ? btn(q.solved ? "Çözüldü ✓" : "Çözüldü olarak işaretle", `press(this,store.set('topics',${q.id},{solved:${!q.solved}}))`) + removeButton("topics", q.id, "Konu silindi", "forum") : q.solved ? '<span class="tag">Çözüldü</span>' : ""}</div>${live("answers", posts(detail("answers"), "answers", "Silindi") || none("Henüz yanıt yok."))}${S.user ? form(field("text", "Yanıtın", "", "area"), "Yanıtla", `d=>change(store.add('answers',{topic_id:${q.id},text:d.text}),'Paylaşıldı')`) : joinLink("Yanıtlamak için giriş yap")}</div>`;
}

const alertTexts = {
  application: ["Yeni ekip başvurusu aldın.", "job"],
  accepted: ["Başvurun kabul edildi.", "job"],
  rejected: ["Başvurun reddedildi.", "job"],
  message: ["Yeni mesajın var.", "job"],
  team: ["Ekibinden yeni mesaj var.", "work"],
  comment: ["Projene yorum yapıldı.", "project"],
  log: ["Takip ettiğin projede güncelleme var.", "project"],
  answer: ["Konuna yanıt geldi.", "topic"],
};
const unread = () => shared.notifications.filter((n) => !n.read).length;
function liveAlerts() {
  return (
    head(
      "Bildirimler",
      unread() ? btn("Tümünü okundu işaretle", "press(this,store.read(),'Bildirimler okundu')") : "",
    ) +
    `<div class="stack">${
      shared.notifications
        .filter((n) => alertTexts[n.kind])
        .map((n) => {
          const [text, target] = alertTexts[n.kind];
          const name = n.topic?.name || n.project?.name || "";
          return `<a class="panel flex" href="#${target}/${sharedOffset + (n.topic_id || n.project_id)}" onclick="${n.read ? "" : `store.read(${n.id}).then(sync)`}">${icon("bell")} <span>${literal(name)} · <span>${text}</span></span><small class="end">${n.read ? "" : '<span class="tag">Yeni</span> '}${when(n.created_at)}</small></a>`;
        })
        .join("") || empty("Henüz bildirimin yok.")
    }</div>`
  );
}

const workProject = () => teams().find((q) => keyOf(q) === id) || teams()[0];
const workNames = { task: "Yeni görev", note: "Yeni not", date: "Etkinlik", file: "Dosya bağlantısı" };
const liveWorkForm = (kind) =>
  form(
    (kind === "date" ? field("day", "Tarih", "", "date") : "") + field("text", workNames[kind], "", kind === "file" ? "url" : "text"),
    "Ekle",
    `d=>change(store.add('work_items',{project_id:${workProject().id},kind:'${kind}',...d}),'Eklendi')`,
  );
function liveWork() {
  const q = workProject();
  if (!q)
    return (
      head("Ekip çalışma alanı") +
      empty("Çalışma alanı bir projeyle açılır. Proje oluştur veya bir ekibe katıl.") +
      `<div class="flex">${link("create", "Proje oluştur", "btn primary")}${link("team", "Ekip bul")}</div>`
    );
  const items = detail("items");
  const of = (kind) => items.filter((x) => x.kind === kind);
  const tasks = of("task");
  const done = tasks.filter((t) => t.done).length;
  const drop = (x) => removeButton("work_items", x.id, "Silindi");
  const joined = shared.events.filter((e) => e.going);
  const calendar = [
    ...of("date").map((x) => [x.day, `${when(x.day)} · ${literal(x.text)} ${drop(x)}`]),
    ...joined.map((e) => [e.day, `${when(e.day)} · ${link("events", literal(e.name), "link")}`]),
  ].sort((a, b) => a[0].localeCompare(b[0]));
  return (
    head("Ekip çalışma alanı", link("project/" + keyOf(q), literal(q.name), "link")) +
    `<label>Proje seç<select onchange="location.hash='work/'+this.value">${teams()
      .map((x) => `<option translate="no" value="${keyOf(x)}" ${x === q ? "selected" : ""}>${esc(x.name)}</option>`)
      .join("")}</select></label><br>
 <div class="split"><div class="stack"><div class="panel stack"><h3>Görevler · ${done}/${tasks.length}</h3><b>İlerleme · %${Math.round((done * 100) / (tasks.length || 1))}</b><progress aria-label="Görev ilerlemesi" max="${tasks.length || 1}" value="${done}"></progress>${live("tasks", tasks.map((t) => `<div class="row"><button aria-pressed="${t.done}" onclick="press(this,store.set('work_items',${t.id},{done:${!t.done}}))">${icon(t.done ? "check-square" : "square")} ${literal(t.text)}</button>${drop(t)}</div>`).join("") || none("Henüz görev yok."))}${liveWorkForm("task")}</div>
 <div class="panel stack"><h3>Ekip notları</h3>${live("notes", of("note").map((x) => `<div class="panel stack">${byline(x, "work_items", "Silindi", true)}<p>${literal(x.text)}</p></div>`).join("") || none("Henüz not yok."))}${liveWorkForm("note")}</div></div>
 <div class="stack"><div class="panel stack"><h3>Ekip mesajları</h3>${live("team", messageList(detail("messages")))}${form(field("text", "Mesajın", "", "area"), "Gönder", "sendMessage")}</div>
 <div class="panel stack"><h3>Takvim</h3>${live("dates", calendar.map(([, x]) => `<div class="row">${x}</div>`).join("") || none("Takvim boş."))}${liveWorkForm("date")}</div>
 <div class="panel stack"><h3>Dosyalar</h3>${live("files", of("file").map((x) => `<div class="row">${ext(x.text, literal(x.text))}${drop(x)}</div>`).join("") || none("Henüz dosya yok."))}${liveWorkForm("file")}</div></div></div>`
  );
}

const eventCard = (e) =>
  `<div class="card stack pad"><div class="row"><span class="tag">${when(e.day)}</span><small class="end">${e.joined} katılımcı</small></div><h3>${literal(e.name)}</h3><p>${literal(e.desc)}</p><small>${literal(e.place)}</small>${ext(e.url, "Etkinlik sayfası")}<div class="flex">${btn(e.going ? "Katılımı iptal et" : "Etkinliğe katıl", `needsMember()||press(this,store.toggle('event_members',{event_id:${e.id}},${!e.going}),'${e.going ? "Katılımın iptal edildi" : "Etkinlik takvimine eklendi"}')`, e.going ? "" : "primary")}${e.author_id === S.user ? removeButton("events", e.id, "Etkinlik silindi") : ""}</div></div>`;
function liveEvents() {
  const rows = shared.events;
  return (
    head("Topluluk etkinlikleri", btn("Etkinlik ekle", "needsMember()||newEvent()", "primary")) +
    (rows.length ? `<div class="grid">${rows.map(eventCard).join("")}</div>` : blank("Yaklaşan etkinlik yok. İlk etkinliği sen ekle.", btn("Etkinlik ekle", "needsMember()||newEvent()", "primary")))
  );
}
function newEvent() {
  pop(
    "Etkinlik ekle",
    form(
      field("name", "Etkinlik adı") +
        field("desc", "Açıklama", "", "area") +
        field("day", "Tarih", "", "date") +
        field("place", "Yer veya çevrim içi") +
        field("url", "Bağlantı (isteğe bağlı)", "", "url", false),
      "Paylaş",
      "d=>change(store.add('events',d),'Etkinlik eklendi')",
    ),
  );
}

const liveListing = (ids) => highlights(ids);
function liveOffers() {
  return (
    head("Fırsatlar", link("events", "Etkinlikler")) +
    `<div class="sheet searchBar">${searchBox(filter === "Merkezler" ? "Merkez adı veya şehir" : "Başlık, kategori veya alan")}<div class="question"><b>Kategori</b>${tabs(["Tümü", "Yarışmalar", "Hibe ve hızlandırma", "Merkezler"])}</div></div>` +
    '<div id="results" aria-live="polite"></div>'
  );
}
function liveRecord() {
  const [title, kind, area, url] = records[id];
  return `<div class="panel stack">${head(title)}<div>${kind}${kind === "Merkez" ? " · " + area : ""}</div><p>${descriptions[id]}</p>${ext(url, "Başvuru şartları ve güncel bilgiler")}${toggle("rec" + id, "bookmark", S["rec" + id] ? "Kaydedildi" : "Kaydet")}</div>`;
}


const liveRoutes = {
  project: liveProject,
  edit: editProject,
  forum: liveForum,
  topic: liveTopic,
  offers: liveOffers,
  events: liveEvents,
  record: liveRecord,
  work: liveWork,
  alerts: liveAlerts,
};
const eventHighlights = () =>
  shared.events.length
    ? `<div class="grid">${shared.events
        .slice(0, 4)
        .map((e) => `<div class="card offer"><div class="about"><h3><a href="#events">${literal(e.name)}</a></h3><p>${when(e.day)}</p></div><small>${literal(e.place)}</small></div>`)
        .join("")}</div>`
    : ready
      ? `<p>Yaklaşan etkinlik yok. İlk etkinliği sen ekle.</p>${link("events", "Etkinlik ekle")}<span class="mini" aria-hidden="true"></span>`
      : loading;
