// Yönetim paneli (#admin). Sayfayı gizlemek güvenlik sağlamaz: listeleri, silmeyi ve engellemeyi
// supabase/migrations/20261228030000_admin.sql içindeki kurallar yalnızca yöneticiye açar.
let adminQuery = "";
const adminTabs = ["Özet", "Üyeler", "Projeler", "Yorumlar", "Forum", "Etkinlikler", "Başvurular"];
const adminStatus = { pending: "İncelemede", ...decisions };

// Farklı tablolardaki içeriği tek satır biçimine getir.
const adminItems = {
  projects: () =>
    P.map((q) => ({ ...q, table: "projects", label: "Proje", title: q.name, text: q.desc, author: q.owner, author_id: q.owner_id, href: "project/" + keyOf(q) })),
  posts: () =>
    detail("posts").map((x) => ({
      ...x,
      table: "posts",
      label: x.kind === "log" ? "Proje günlüğü" : "Yorum",
      title: x.project.name,
      href: "project/" + (sharedOffset + x.project_id),
    })),
  topics: () =>
    detail("topics").map((x) => ({ ...x, table: "topics", label: x.kind, title: x.name, text: x.desc, href: "topic/" + (sharedOffset + x.id) })),
  answers: () =>
    detail("answers").map((x) => ({ ...x, table: "answers", label: "Yanıt", title: x.topic.name, href: "topic/" + (sharedOffset + x.topic_id) })),
  events: () =>
    detail("events").map((x) => ({ ...x, table: "events", label: "Etkinlik", title: x.name, text: x.desc + " · " + x.place, href: "events" })),
};
const adminContent = {
  Projeler: ["projects"],
  Yorumlar: ["posts"],
  Forum: ["topics", "answers"],
  Etkinlikler: ["events"],
};
const collect = (tables) =>
  tables.flatMap((table) => adminItems[table]()).sort((a, b) => b.created_at.localeCompare(a.created_at));
const matches = (...values) => values.some((v) => norm(v || "").includes(norm(adminQuery.trim())));

const memberLink = (id, name) => btn(literal(name), `openMember('${id}')`, "link");
const itemRow = (x) =>
  `<div class="panel stack"><div class="row author">${portrait(x.author.img)} ${memberLink(x.author_id, x.author.name)}<span class="tag">${x.label}</span><small class="end">${when(x.created_at)}</small></div><b>${literal(x.title)}</b><p>${literal(x.text)}</p><div class="flex">${link(x.href, "Sayfada aç", "link")}${ext(x.url, literal(x.url))}${removeButton(x.table, x.id, "Silindi")}</div></div>`;
const memberRow = (m) =>
  `<div class="panel row member">${portrait(m.img)}<span class="stack who"><b>${literal(m.name)}</b><small>${literal(m.email)}</small><small><span>Katılım</span> · ${when(m.created_at)} · <span>${m.projects} proje</span></small></span><span class="flex end">${
    m.admin
      ? '<span class="tag">Yönetici</span>'
      : (m.blocked ? '<span class="tag">Engelli</span>' : "") +
        btn(m.blocked ? "Engeli kaldır" : "Engelle", `press(this,store.block('${m.id}',${!m.blocked}),'${m.blocked ? "Engel kaldırıldı" : "Üye engellendi"}')`)
  }</span></div>`;
const applicationRow = (a) =>
  `<div class="panel stack"><div class="row author">${portrait(a.img)} ${memberLink(a.applicant_id, a.applicant)}<span class="tag">${adminStatus[a.status]}</span><small class="end">${when(a.created_at)}</small></div>${link("project/" + (sharedOffset + a.project_id), literal(a.project), "link")}</div>`;

function adminOverview() {
  const s = shared.detail.stats;
  const tile = (tab, count, note) =>
    `<button class="panel stack stat" onclick="openTab('${tab}')"><span>${tab}</span><strong>${count}</strong><small>${note}</small></button>`;
  const recent = collect(Object.keys(adminItems)).slice(0, 10);
  return `<div class="stats">${tile("Üyeler", s.members, `Bu hafta ${s.new_members} yeni · ${s.blocked} engelli`)}${tile("Projeler", s.projects, `Bu hafta ${s.new_projects} yeni`)}${tile("Başvurular", s.applications, `${s.pending} incelemede`)}${tile("Yorumlar", s.posts, `Bu hafta ${s.new_posts} yeni`)}${tile("Forum", s.topics + s.answers, `${s.topics} konu · ${s.answers} yanıt`)}${tile("Etkinlikler", s.events, `${s.coming_events} yaklaşan`)}</div>
 <h3>Son eklenenler</h3>${recent.map(itemRow).join("") || empty("Henüz içerik yok.")}`;
}
function adminList() {
  if (!loaded()) return loading;
  if (filter === "Özet") return adminOverview();
  let rows;
  if (filter === "Üyeler") rows = detail("members").filter((m) => matches(m.name, m.email)).map(memberRow);
  else if (filter === "Başvurular")
    rows = detail("requests").filter((a) => matches(a.applicant, a.project)).map(applicationRow);
  else rows = collect(adminContent[filter]).filter((x) => matches(x.title, x.text, x.author.name)).map(itemRow);
  return `<b>${rows.length} sonuç</b>` + (rows.join("") || empty("Kayıt bulunamadı."));
}
const adminNotes = {
  Üyeler: "Engellenen üye siteyi okuyabilir ama yeni bir şey yazamaz. Eski içeriği kalır, onu ayrıca silebilirsin.",
  Projeler: "Proje silinince başvuruları, mesajları, yorumları ve çalışma alanı da kalıcı olarak silinir.",
  Başvurular: "Başvuru metni ve mesajlar yalnızca başvuran ile proje sahibine açıktır, burada gösterilmez.",
};
function adminPage() {
  if (!shared.admin) return routes.missing();
  if (!adminTabs.includes(filter)) {
    filter = adminTabs[0];
    adminQuery = "";
  }
  return (
    head("Yönetim paneli") +
    `<div class="flex filters">${adminTabs.map((x) => btn(x, `openTab('${x}')`, filter === x ? "on" : "")).join("")}</div>` +
    (adminNotes[filter] ? `<p class="notice">${adminNotes[filter]}</p>` : "") +
    (filter === "Özet"
      ? ""
      : `<label>Listede ara<input type="search" value="${esc(adminQuery)}" placeholder="Ara…" oninput="adminQuery=this.value;patchLive()"></label><br>`) +
    `<div class="stack" data-live="admin">${adminList()}</div>`
  );
}
function openTab(tab, query = "") {
  adminQuery = query;
  choose(tab);
  scrollTo(0, 0);
}
const openMember = (id) => openTab("Üyeler", detail("members").find((m) => m.id === id)?.email);
liveRoutes.admin = adminPage;
