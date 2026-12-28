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

// Özet: seçilen dönemdeki yeni kayıtlar ve önceki eşit dönemle karşılaştırma.
const adminRanges = {
  "Son 7 gün": { days: 7, step: 1 },
  "Son 30 gün": { days: 30, step: 1 },
  "Son 12 hafta": { days: 84, step: 7 },
};
let adminRange = "Son 30 gün";
const setRange = (range) => {
  adminRange = range;
  render();
};
const adminCharts = [
  ["Yeni üyeler", ["members"]],
  ["Yeni projeler", ["projects"]],
  ["Yeni başvurular", ["applications"]],
  ["Topluluk paylaşımları", ["posts", "forum", "events"], "Yorumlar, proje günlüğü, forum ve etkinlikler"],
];
const total = (rows, kinds) => rows.reduce((sum, row) => sum + kinds.reduce((n, kind) => n + (row.counts[kind] || 0), 0), 0);
function period(kinds) {
  const { days, step } = adminRanges[adminRange];
  const daily = shared.detail.report.daily;
  const rows = daily.slice(-days);
  const buckets = [];
  for (let i = 0; i < days; i += step) {
    const part = rows.slice(i, i + step);
    buckets.push({ from: part[0].day, to: part.at(-1).day, n: total(part, kinds) });
  }
  return { buckets, now: total(rows, kinds), before: total(daily.slice(-2 * days, -days), kinds) };
}
// Ekseni yuvarlak ve çift bir sayıda bitir; ortadaki çizgi de tam sayı olsun.
function axisTop(max) {
  for (let unit = 1; ; unit *= 10)
    for (const m of [2, 4, 6, 8, 10]) if (m * unit >= max) return m * unit;
}
const span = (b) => when(b.from) + (b.to === b.from ? "" : " – " + when(b.to));
function chart([title, kinds, note]) {
  const { buckets, now, before } = period(kinds);
  const top = axisTop(Math.max(...buckets.map((b) => b.n)));
  const weekly = adminRanges[adminRange].step > 1;
  return `<figure class="panel stack chart"><figcaption class="stack"><h3>${title}</h3><span><strong>${now}</strong> <small>Önceki dönem ${before}</small></span>${note ? `<small>${note}</small>` : ""}</figcaption>
 <div class="plot" tabindex="0" role="group" aria-label="${title}" aria-describedby="chartHelp"><span class="scale" aria-hidden="true"><i>${top}</i><i>${top / 2}</i><i>0</i></span><div class="bars">${buckets
   .map((b) => `<span class="slot" data-n="${b.n}" data-from="${b.from}" data-to="${b.to}"><i style="height:${(b.n * 100) / top}%"></i></span>`)
   .join("")}</div><div class="tip" role="status" hidden></div>${now ? "" : '<p class="none">Bu dönemde kayıt yok.</p>'}</div>
 <div class="row ends" aria-hidden="true"><small>${when(buckets[0].from)}</small><small class="end">${when(buckets.at(-1).to)}</small></div>
 <details><summary>Tablo olarak göster</summary><table><thead><tr><th>${weekly ? "Hafta" : "Gün"}</th><th>Sayı</th></tr></thead><tbody>${buckets
   .map((b) => `<tr><td>${span(b)}</td><td>${b.n}</td></tr>`)
   .reverse()
   .join("")}</tbody></table></details></figure>`;
}
function breakdown(title, rows) {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  return `<div class="panel stack"><h3>${title}</h3><dl class="shares">${rows
    .map(([label, n]) => `<dt>${label}</dt><dd><i style="width:${(n * 100) / top}%"></i><b>${n}</b></dd>`)
    .join("")}</dl></div>`;
}
const tally = (names, key) =>
  names.map((name) => [name, P.filter((q) => q[key] === name).length]).sort((a, b) => b[1] - a[1]);

// Grafikte fareyle, dokunarak veya ok tuşlarıyla gezinirken o günün sayısını göster.
function pointAt(plot, slot) {
  const tip = plot.querySelector(".tip");
  plot.querySelector(".slot.on")?.classList.remove("on");
  tip.hidden = !slot;
  if (!slot) return;
  slot.classList.add("on");
  const { n, from, to } = slot.dataset;
  tip.innerHTML = `<b>${n}</b> ${span({ from, to })}`;
  localize(tip);
  const box = plot.getBoundingClientRect();
  const { left, width } = slot.getBoundingClientRect();
  const half = tip.offsetWidth / 2;
  tip.style.left = Math.max(half, Math.min(box.width - half, left + width / 2 - box.left)) + "px";
}
const plotOf = (e) => e.target.closest?.(".plot");
for (const type of ["pointermove", "pointerdown"])
  main.addEventListener(type, (e) => {
    const plot = plotOf(e);
    const slot = e.target.closest(".slot");
    if (plot && slot && !slot.classList.contains("on")) pointAt(plot, slot);
  });
main.addEventListener("pointerout", (e) => {
  const plot = plotOf(e);
  if (plot && !plot.contains(e.relatedTarget)) pointAt(plot);
});
main.addEventListener("focusout", (e) => plotOf(e) && pointAt(plotOf(e)));
main.addEventListener("keydown", (e) => {
  const plot = plotOf(e);
  if (!plot || !["ArrowLeft", "ArrowRight", "Escape"].includes(e.key)) return;
  e.preventDefault();
  const slots = [...plot.querySelectorAll(".slot")];
  const at = slots.findIndex((s) => s.classList.contains("on"));
  const next = at < 0 ? slots.length - 1 : at + (e.key === "ArrowLeft" ? -1 : 1);
  pointAt(plot, e.key === "Escape" ? null : slots[Math.max(0, Math.min(slots.length - 1, next))]);
});

function adminOverview() {
  const { stats: s, report } = shared.detail;
  const tile = (tab, count, kinds, note = "") =>
    `<button class="panel stack stat" onclick="openTab('${tab}')"><span>${tab}</span><strong>${count}</strong>${report ? `<small>${adminRange} · +${period(kinds).now}</small>` : ""}${note ? `<small>${note}</small>` : ""}</button>`;
  const recent = collect(Object.keys(adminItems)).slice(0, 10);
  const statuses = Object.entries(adminStatus).map(([key, label]) => [label, report?.statuses[key] || 0]);
  return `${report ? `<div class="flex ranges" role="group" aria-label="Dönem">${Object.keys(adminRanges).map((x) => `<button aria-pressed="${x === adminRange}" onclick="setRange('${x}')">${x}</button>`).join("")}</div>` : '<p class="notice">Grafikler için veritabanı güncellemesi bekleniyor.</p>'}
 <div class="stats">${tile("Üyeler", s.members, ["members"], `${s.blocked} engelli`)}${tile("Projeler", s.projects, ["projects"])}${tile("Başvurular", s.applications, ["applications"], `${s.pending} incelemede`)}${tile("Yorumlar", s.posts, ["posts"])}${tile("Forum", s.topics + s.answers, ["forum"], `${s.topics} konu · ${s.answers} yanıt`)}${tile("Etkinlikler", s.events, ["events"], `${s.coming_events} yaklaşan`)}</div>
 ${report ? `<p class="sr" id="chartHelp">Günler arasında gezinmek için sol ve sağ ok tuşlarını kullan.</p><div class="charts">${adminCharts.map(chart).join("")}</div>
 <div class="charts three">${breakdown("Proje alanları", tally(categories, "cat"))}${breakdown("Proje aşamaları", tally(stages, "stage"))}${breakdown("Başvuru sonuçları", statuses)}</div>` : ""}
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
