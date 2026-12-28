// Yönetim paneli (/yonetim/). Sayfayı gizlemek güvenlik sağlamaz: listeleri, silmeyi ve engellemeyi
// supabase/migrations/20261228030000_admin.sql içindeki kurallar yalnızca yöneticiye açar.
const adminTabs = {
  "": "Özet",
  uyeler: "Üyeler",
  startuplar: "Startup’lar",
  yorumlar: "Yorumlar",
  forum: "Forum",
  etkinlikler: "Etkinlikler",
  basvurular: "Başvurular",
};
const adminStatus = { pending: "İncelemede", ...decisions };

// Farklı tablolardaki içeriği tek satır biçimine getir.
const adminItems = {
  projects: () =>
    shared.projects.map((q) => ({ ...q, table: "projects", label: "Startup", title: q.name, text: q.desc, author: q.owner, author_id: q.owner_id, href: "project/" + q.id })),
  posts: () =>
    detail("posts").map((x) => ({
      ...x,
      table: "posts",
      label: x.kind === "log" ? "Güncelleme" : "Yorum",
      title: x.project.name,
      href: "project/" + x.project_id,
    })),
  topics: () =>
    detail("topics").map((x) => ({ ...x, table: "topics", label: x.kind, title: x.name, text: x.desc, href: "topic/" + x.id })),
  answers: () =>
    detail("answers").map((x) => ({ ...x, table: "answers", label: "Yanıt", title: x.topic.name, href: "topic/" + x.topic_id })),
  events: () =>
    detail("events").map((x) => ({ ...x, table: "events", label: "Etkinlik", title: x.name, text: x.desc + " · " + x.place, href: "events" })),
};
const adminContent = {
  startuplar: ["projects"],
  yorumlar: ["posts"],
  forum: ["topics", "answers"],
  etkinlikler: ["events"],
};
const collect = (tables) =>
  tables.flatMap((table) => adminItems[table]()).sort((a, b) => b.created_at.localeCompare(a.created_at));
const adminRoute = (tab, q = "") => "admin" + (tab ? "?tab=" + tab + (q ? "&q=" + encodeURIComponent(q) : "") : "");
const memberLink = (id, name) =>
  link(esc(adminRoute("uyeler", detail("members").find((m) => m.id === id)?.email)), literal(name), "link");
const itemRow = (x) =>
  `<article class="panel"><div class="byline">${avatar(x.author)}${memberLink(x.author_id, x.author.name)}${tag(x.label)}<small>${when(x.created_at)}</small></div><h3>${literal(x.title)}</h3><p class="prose">${literal(x.text)}</p>${ext(x.url, literal(x.url))}<div class="actions">${link(x.href, "Sayfada aç", "link")}${removeButton(x.table, x.id)}</div></article>`;
const memberRow = (m) =>
  `<li class="list-row">${avatar(m)}<span class="row-main"><strong>${literal(m.name)}</strong><small>${literal(m.email)}</small><small><span>Katılım</span> · ${when(m.created_at)} · <span>${m.projects} startup</span></small></span>${
    m.admin
      ? tag("Yönetici")
      : (m.blocked ? tag("Engelli") : "") +
        btn(m.blocked ? "Engeli kaldır" : "Engelle", `press(this,store.block('${m.id}',${!m.blocked}),'${m.blocked ? "Engel kaldırıldı" : "Üye engellendi"}')`)
  }</li>`;
const applicationRow = (a) =>
  `<li class="list-row">${avatar({ name: a.applicant, img: a.img })}<span class="row-main">${memberLink(a.applicant_id, a.applicant)}<small>${link("project/" + a.project_id, literal(a.project), "link")} · ${when(a.created_at)}</small></span>${tag(adminStatus[a.status])}</li>`;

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
  ["Yeni startup’lar", ["projects"]],
  ["Yeni başvurular", ["applications"]],
  ["Topluluk paylaşımları", ["posts", "forum", "events"], "Yorumlar, güncellemeler, forum ve etkinlikler"],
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
  return `<figure class="panel chart"><figcaption><h3>${title}</h3><span><strong>${now}</strong> <small>Önceki dönem ${before}</small></span>${note ? `<small>${note}</small>` : ""}</figcaption>
 <div class="plot" tabindex="0" role="group" aria-label="${title}" aria-describedby="chartHelp"><span class="scale" aria-hidden="true"><i>${top}</i><i>${top / 2}</i><i>0</i></span><div class="bars">${buckets
   .map((b) => `<span class="slot" data-n="${b.n}" data-from="${b.from}" data-to="${b.to}"><i style="height:${(b.n * 100) / top}%"></i></span>`)
   .join("")}</div><div class="tip" role="status" hidden></div>${now ? "" : '<p class="none">Bu dönemde kayıt yok.</p>'}</div>
 <div class="ends" aria-hidden="true"><small>${when(buckets[0].from)}</small><small>${when(buckets.at(-1).to)}</small></div>
 <details><summary>Tablo olarak göster</summary><table><thead><tr><th>${weekly ? "Hafta" : "Gün"}</th><th>Sayı</th></tr></thead><tbody>${buckets
   .map((b) => `<tr><td>${span(b)}</td><td>${b.n}</td></tr>`)
   .reverse()
   .join("")}</tbody></table></details></figure>`;
}
function breakdown(title, rows) {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  return `<div class="panel"><h3>${title}</h3><dl class="shares">${rows
    .map(([label, n]) => `<dt>${label}</dt><dd><i style="width:${(n * 100) / top}%"></i><b>${n}</b></dd>`)
    .join("")}</dl></div>`;
}
const tally = (names, key) =>
  names.map((name) => [name, shared.projects.filter((q) => q[key] === name).length]).sort((a, b) => b[1] - a[1]);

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
    `<a class="card stat" href="${url(adminRoute(tab))}"><span>${adminTabs[tab]}</span><strong>${count}</strong>${report ? `<small>${adminRange} · +${period(kinds).now}</small>` : ""}${note ? `<small>${note}</small>` : ""}</a>`;
  const recent = collect(Object.keys(adminItems)).slice(0, 10);
  const statuses = Object.entries(adminStatus).map(([key, label]) => [label, report?.statuses[key] || 0]);
  return `${report ? `<div class="actions" role="group" aria-label="Dönem">${Object.keys(adminRanges).map((x) => `<button type="button" class="btn" aria-pressed="${x === adminRange}" onclick="setRange('${x}')">${x}</button>`).join("")}</div>` : '<p class="notice">Grafikler için veritabanı güncellemesi bekleniyor.</p>'}
 <div class="stats">${tile("uyeler", s.members, ["members"], `${s.blocked} engelli`)}${tile("startuplar", s.projects, ["projects"])}${tile("basvurular", s.applications, ["applications"], `${s.pending} incelemede`)}${tile("yorumlar", s.posts, ["posts"])}${tile("forum", s.topics + s.answers, ["forum"], `${s.topics} konu · ${s.answers} yanıt`)}${tile("etkinlikler", s.events, ["events"], `${s.coming_events} yaklaşan`)}</div>
 ${report ? `<p class="sr" id="chartHelp">Günler arasında gezinmek için sol ve sağ ok tuşlarını kullan.</p><div class="charts">${adminCharts.map(chart).join("")}</div>
 <div class="charts three">${breakdown("Startup alanları", tally(categories, "cat"))}${breakdown("Startup aşamaları", tally(stages, "stage"))}${breakdown("Başvuru sonuçları", statuses)}</div>` : ""}
 <h2>Son eklenenler</h2>${recent.map(itemRow).join("") || empty("Henüz içerik yok")}`;
}
function adminResults() {
  const tab = query("tab");
  const matches = (...values) => values.some((v) => norm(v || "").includes(norm(query("q"))));
  let rows;
  if (tab === "uyeler") rows = detail("members").filter((m) => matches(m.name, m.email)).map(memberRow);
  else if (tab === "basvurular") rows = detail("requests").filter((a) => matches(a.applicant, a.project)).map(applicationRow);
  else rows = collect(adminContent[tab]).filter((x) => matches(x.title, x.text, x.author.name)).map(itemRow);
  if (!rows.length) return filtered() ? noMatch() : empty("Henüz içerik yok");
  return count(rows.length) + (adminContent[tab] ? `<div class="column">${rows.join("")}</div>` : `<ul class="list boxed">${rows.join("")}</ul>`);
}
const adminNotes = {
  uyeler: "Engellenen üye siteyi okuyabilir ama yeni bir şey yazamaz. Eski içeriği kalır, onu ayrıca silebilirsin.",
  startuplar: "Startup silinince başvuruları, mesajları, yorumları ve çalışma alanı da kalıcı olarak silinir.",
  basvurular: "Başvuru metni ve mesajlar yalnızca başvuran ile startup sahibine açıktır, burada gösterilmez.",
};
function adminPage() {
  const tab = Object.hasOwn(adminTabs, query("tab")) ? query("tab") : "";
  let content = loading;
  if (loaded()) content = tab ? filterBar(searchField("Listede ara")) + results() : `<div class="column">${adminOverview()}</div>`;
  return (
    pageHead("Yönetim paneli") +
    tabs(Object.entries(adminTabs).map(([key, text]) => [adminRoute(key), text, key]), tab, "Yönetim bölümleri") +
    (adminNotes[tab] ? `<p class="notice">${adminNotes[tab]}</p>` : "") +
    content
  );
}
