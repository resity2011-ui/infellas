// Ziyaretçi ve üye sayfaları. Her işlev sayfanın HTML'ini döndürür; veriler `shared` içindedir.
const categories = ["Tarım", "Eğitim", "Sağlık", "Enerji", "İş dünyası", "Turizm"];
const stages = ["Fikir", "Prototip", "MVP", "Yayında"];
const modes = ["Uzaktan", "Hibrit", "Ofiste"];
const topicCategories = ["Büyüme", "Tasarım", "Teknoloji", "Finans"];

// number: saved_offers tablosundaki sıra numarası, değiştirme.
const offers = [
  {
    id: "teknofest",
    number: 0,
    name: "TEKNOFEST",
    kind: "Yarışma",
    icon: "trophy",
    text: "Teknoloji yarışmalarını ve güncel kategorileri resmî sitede incele.",
    site: "https://www.teknofest.org/tr/",
  },
  {
    id: "tubitak",
    number: 1,
    name: "TÜBİTAK",
    kind: "Hibe",
    icon: "landmark",
    text: "Startup’ına uygun destek çağrılarını kurumun duyurularından kontrol et.",
    site: "https://tubitak.gov.tr/",
  },
  {
    id: "itu-cekirdek",
    number: 6,
    name: "İTÜ Çekirdek",
    kind: "Merkez",
    city: "İstanbul",
    icon: "rocket",
    text: "Program, mentorluk, ofis desteği ve başvuru koşullarını merkezin resmî sitesinden kontrol et.",
    site: "https://itucekirdek.com/",
  },
  {
    id: "odtu-teknokent",
    number: 7,
    name: "ODTÜ TEKNOKENT",
    kind: "Merkez",
    city: "Ankara",
    icon: "building-2",
    text: "Güncel kuluçka programlarını, altyapı desteklerini ve başvuru koşullarını resmî siteden incele.",
    site: "https://odtuteknokent.com.tr/",
  },
];
const offerTabs = { yarisma: ["Yarışmalar", "Yarışma"], hibe: ["Hibe ve destekler", "Hibe"], merkez: ["Merkezler", "Merkez"] };

const projectOf = (id) => shared.projects.find((q) => q.id === id);
const topicOf = (id) => shared.topics.find((q) => q.id === id);
const offerOf = (id) => offers.find((q) => q.id === id);
const inTeam = (q) => q.mine || q.decision === decisions.accepted;
const teams = () => shared.projects.filter(inTeam);

// Ana sayfa
const offerRow = (o) =>
  `<li><a class="list-row" href="${url("record/" + o.id)}"><span class="row-icon">${icon(o.icon)}</span><span class="row-main"><strong>${o.name}</strong><small>${o.kind}${o.city ? " · " + o.city : ""}</small></span>${icon("chevron-right")}</a></li>`;
const steps = [
  ["projects", "rocket", "Startup’ını tanıt", "Ne çözdüğünü anlat, güncelleme paylaş, geri bildirim al."],
  ["team", "users", "Ekibini kur", "Açık rol yayımla veya sana uyan bir ekibe başvur."],
  ["forum", "message-circle", "Kuruculara sor", "Takıldığın konuyu sor, benzer yoldan geçenlerden yanıt al."],
];
function home() {
  const jobs = shared.projects.filter((q) => q.role).slice(0, 4);
  // İçeriği olmayan bölüm hiç gösterilmez.
  const block = (rows, title, route, content) =>
    rows.length ? `<section>${sectionHead(title, more(route))}${content}</section>` : "";
  const newest = shared.projects.slice(0, 3);
  const topics = shared.topics.slice(0, 4);
  const events = shared.events.slice(0, 4);
  return `<div class="hero"><div class="wrap hero-grid"><div>
 <h1>Startup’ın için fırsat, ekip ve geri bildirim bul</h1>
 <p>Yarışma ve destekleri takip et, startup’ını tanıt, ekibini kur ve diğer kuruculara soru sor.</p>
 <div class="actions">${link("offers", "Fırsatlara bak", "btn primary")}${link("create", "Startup’ını ekle")}</div></div>
 <section class="panel" aria-labelledby="homeOffers"><div class="section-head"><h2 id="homeOffers">Başvuru kaynakları</h2>${more("offers")}</div><ul class="list">${offers.map(offerRow).join("")}</ul></section></div></div>
 <div class="wrap page sections">
 <section><h2 class="sr">Infellas’ta neler yapabilirsin?</h2><div class="grid">${steps.map(([route, mark, title, text]) => `<a class="card step" href="${url(route)}"><span class="row-icon">${icon(mark)}</span><h3>${title}</h3><p>${text}</p></a>`).join("")}</div></section>
 ${status === "error" ? failed() : ""}
 ${block(newest, "Yeni startup’lar", "projects", `<div class="grid">${newest.map(projectCard).join("")}</div>`)}
 ${block(jobs, "Ekip arkadaşı arayanlar", "team", `<ul class="list boxed">${jobs.map(jobRow).join("")}</ul>`)}
 ${block(topics, "Forumda son konular", "forum", `<ul class="list boxed">${topics.map(topicRow).join("")}</ul>`)}
 ${block(events, "Yaklaşan etkinlikler", "events", `<ul class="list boxed">${events.map((e) => `<li><a class="list-row" href="${url("events")}"><span class="row-main"><strong>${literal(e.name)}</strong><small>${when(e.day)} · ${literal(e.place)}</small></span>${icon("chevron-right")}</a></li>`).join("")}</ul>`)}
 </div>`;
}

// Fırsatlar
const isSaved = (o) => shared.offers.some((x) => x.offer === o.number);
const saveButton = (o) =>
  `<button type="button" class="btn" aria-pressed="${isSaved(o)}" onclick="saveOffer(this,'${o.id}')">${icon("bookmark")} ${isSaved(o) ? "Kaydedildi" : "Kaydet"}</button>`;
function saveOffer(button, id) {
  if (needsMember()) return;
  const offer = offerOf(id);
  const on = !isSaved(offer);
  press(button, store.toggle("saved_offers", { offer: offer.number }, on), on ? "Kaydedildi" : "Kayıt kaldırıldı");
}
const offerCard = (o) =>
  `<a class="card" href="${url("record/" + o.id)}"><div class="card-top">${tag(o.kind)}${o.city ? `<small>${icon("map-pin")} ${o.city}</small>` : ""}</div><h3>${o.name}</h3><p>${o.text}</p></a>`;
function offersPage() {
  return (
    pageHead("Fırsatlar", "Yarışma, destek ve merkezlerin resmî kaynakları. Koşullar ve tarihler için kurumun kendi sitesine bak.", link("events", `${icon("calendar")} Etkinlikler`)) +
    tabs([["offers", "Tümü", ""], ...Object.entries(offerTabs).map(([key, [text]]) => ["offers?tab=" + key, text, key])], query("tab"), "Fırsat türü") +
    filterBar(searchField("Kurum, tür veya şehir")) +
    results()
  );
}
function offerResults() {
  const kind = offerTabs[query("tab")]?.[1];
  const rows = search(offers.filter((o) => !kind || o.kind === kind), (o) => [o.name, o.kind, o.city, o.text]);
  return count(rows.length) + (rows.length ? `<div class="grid">${rows.map(offerCard).join("")}</div>` : noMatch());
}
function offerPage() {
  const o = offerOf(id);
  return `${crumbs(["offers", "Fırsatlar"])}<article class="panel narrow">${tag(o.kind)}<h1>${o.name}</h1>${o.city ? `<p class="meta">${icon("map-pin")} ${o.city}</p>` : ""}<p>${o.text}</p><p class="notice">Başvuru tarihi ve koşulları bu sayfada yer almıyor. Güncel bilgi resmî sitededir.</p><div class="actions">${ext(o.site, "Resmî siteye git", "btn primary")}${saveButton(o)}</div></article>`;
}

// Etkinlikler
const eventCard = (e) =>
  `<article class="card"><div class="card-top">${tag(when(e.day))}<small>${e.joined} katılımcı</small></div><h3>${literal(e.name)}</h3><p>${literal(e.desc)}</p><p class="meta">${icon("map-pin")} ${literal(e.place)}</p>${ext(e.url, "Etkinlik sayfası")}<div class="actions">${btn(e.going ? "Katılımı iptal et" : "Etkinliğe katıl", `needsMember()||press(this,store.toggle('event_members',{event_id:${e.id}},${!e.going}),'${e.going ? "Katılımın iptal edildi" : "Etkinlik takvimine eklendi"}')`, e.going ? "btn" : "btn primary")}${e.author_id === shared.user ? removeButton("events", e.id, "Etkinlik silindi") : ""}</div></article>`;
function eventsPage() {
  return (
    crumbs(["offers", "Fırsatlar"]) +
    pageHead("Etkinlikler", "Üyelerin eklediği yaklaşan etkinlikler.", btn(`${icon("plus")} Etkinlik ekle`, "needsMember()||newEvent()", "btn primary")) +
    (shared.events.length
      ? `<div class="grid">${shared.events.map(eventCard).join("")}</div>`
      : empty("Yaklaşan etkinlik yok", "Bildiğin bir etkinlik varsa ekleyebilirsin."))
  );
}
function newEvent() {
  openDialog(
    "Etkinlik ekle",
    form(
      field("name", "Etkinlik adı") +
        field("desc", "Açıklama", "", "area") +
        field("day", "Tarih", "", "date") +
        field("place", "Yer veya çevrim içi") +
        field("url", "Bağlantı", "", "url", false),
      "Etkinliği yayımla",
      "d=>change(store.add('events',d),'Etkinlik eklendi')",
    ),
  );
}

// Startup'lar
const projectCard = (q) =>
  `<a class="card" href="${url("project/" + q.id)}"><div class="card-top">${logo(q)}<div class="card-title"><h3>${literal(q.name)}</h3><small>${q.cat}</small></div>${tag(q.stage)}</div><p class="clamp">${literal(q.desc)}</p>${q.role ? `<p class="meta">${icon("user-plus")} ${literal(q.role)}</p>` : ""}</a>`;
function projectsPage() {
  return (
    pageHead("Startup’lar", "Üyelerin üzerinde çalıştığı startup’lar.", link("create", `${icon("plus")} Startup’ını ekle`, "btn primary")) +
    (shared.projects.length
      ? filterBar(
          searchField("Ad, konu veya beceri") +
            selectField("alan", "Alan", categories) +
            selectField("asama", "Aşama", stages) +
            checkField("rol", "Açık rolü olanlar"),
        ) + results()
      : empty("Henüz startup eklenmedi", "İlk startup’ı sen tanıtabilirsin."))
  );
}
function projectResults() {
  const rows = search(
    shared.projects.filter(
      (q) =>
        (!query("alan") || q.cat === query("alan")) &&
        (!query("asama") || q.stage === query("asama")) &&
        (!query("rol") || q.role),
    ),
    (q) => [q.name, q.desc, q.cat, q.skill, q.role],
  );
  return count(rows.length) + (rows.length ? `<div class="grid">${rows.map(projectCard).join("")}</div>` : noMatch());
}
const isFollowing = (q) => shared.marks.some((m) => m.project_id === q.id && m.kind === "follow");
const followButton = (q) =>
  `<button type="button" class="btn" aria-pressed="${isFollowing(q)}" onclick="follow(this,${q.id})">${icon("bell")} ${isFollowing(q) ? "Takiptesin" : "Takip et"}</button>`;
function follow(button, project) {
  if (needsMember()) return;
  const on = !isFollowing(projectOf(project));
  press(button, store.toggle("marks", { project_id: project, kind: "follow" }, on), on ? "Güncellemeleri bildirim olarak alacaksın" : "Takipten çıktın");
}
function projectPage() {
  const q = projectOf(id);
  const rows = detail("posts");
  const logs = rows.filter((x) => x.kind === "log");
  const comments = rows.filter((x) => x.kind === "comment");
  return `${crumbs(["projects", "Startup’lar"])}
 <div class="split"><div class="column"><article class="panel">
 <div class="card-top">${logo(q, "large")}<div class="card-title"><h1>${literal(q.name)}</h1><p class="meta">${q.cat} · ${q.stage}</p></div></div>
 ${/^https?:/i.test(q.img) ? `<div class="cover"><img src="${esc(q.img)}" alt="" referrerpolicy="no-referrer"></div>` : ""}
 <p class="prose">${literal(q.desc)}</p><div class="actions">${followButton(q)}${ext(q.url, "Tanıtım veya demo", "btn")}</div></article>
 <section class="panel"><h2>Güncellemeler</h2>${live("logs", posts(logs, "posts", q.mine) || none("Henüz güncelleme yok."))}${inTeam(q) ? form(field("text", "Güncelleme", "", "area"), "Güncelleme paylaş", "d=>addPost('log',d.text)") : ""}</section>
 <section class="panel"><h2>Yorumlar</h2>${live("comments", posts(comments, "posts", q.mine) || none("Henüz yorum yok."))}${shared.user ? form(field("text", "Yorum", "", "area"), "Yorum yap", "d=>addPost('comment',d.text)") : link("login", "Yorum yapmak için giriş yap")}</section></div>
 <aside class="column"><section class="panel"><h2>Kurucu</h2><div class="person">${avatar(q.owner)}<strong>${literal(q.owner.name)}</strong></div></section>
 ${q.role ? `<section class="panel"><h2>Açık rol</h2><h3>${literal(q.role)}</h3><p class="meta">${q.skill ? literal(q.skill) + " · " : ""}<span>${q.mode}</span></p>${link("job/" + q.id, q.mine ? "Başvuruları gör" : "Rolü incele", "btn primary")}</section>` : ""}
 ${inTeam(q) ? `<section class="panel"><h2>Yönet</h2>${q.mine ? link("edit/" + q.id, "Startup’ı düzenle") : ""}${link("work/" + q.id, "Çalışma alanını aç")}</section>` : ""}</aside></div>`;
}
const addPost = (kind, text) => change(store.add("posts", { project_id: id, kind, text }), "Paylaşıldı");
const projectFields = (q = {}) =>
  `<fieldset><legend>Startup</legend>${
    field("name", "Startup’ın adı", q.name) +
    field("desc", "Hangi sorunu, kimin için çözüyorsun?", q.desc, "area") +
    `<div class="pair">${field("cat", "Alan", q.cat, categories)}${field("stage", "Aşama", q.stage, stages)}</div>`
  }</fieldset><fieldset><legend>Açık rol</legend>${
    `<div class="pair">${field("role", "Aradığın rol", q.role, "text", false, "Örneğin kurucu ortak veya tasarımcı. Boş bırakırsan başvuru alınmaz.")}${field("skill", "Aradığın beceri", q.skill, "text", false)}</div>` +
    field("mode", "Çalışma biçimi", q.mode, modes)
  }</fieldset><fieldset><legend>Bağlantılar</legend>${
    field("img", "Logo veya kapak görseli bağlantısı", q.img, "url", false) + field("url", "Tanıtım veya demo bağlantısı", q.url, "url", false)
  }</fieldset>`;
const createPage = () =>
  crumbs(["projects", "Startup’lar"]) +
  pageHead("Startup’ını ekle", "Herkes görebilir. Bilgileri sonra değiştirebilirsin.") +
  `<div class="panel narrow">${form(projectFields(), "Startup’ı yayımla", "publish")}</div>`;
const publish = (d) =>
  store.publish(d).then(async (id) => {
    await refresh();
    tell("Startup’ın yayında");
    navigate("project/" + id);
  });
function editPage() {
  const q = projectOf(id);
  return `${crumbs(["projects", "Startup’lar"], ["project/" + q.id, literal(q.name)])}${pageHead("Startup’ı düzenle")}
 <div class="panel narrow">${form(projectFields(q), "Kaydet", `d=>change(store.set('projects',${q.id},d),'Startup güncellendi','project/${q.id}')`)}</div>
 <section class="panel narrow danger"><h2>Startup’ı sil</h2><p>Başvurular, mesajlar, yorumlar ve çalışma alanı da kalıcı olarak silinir.</p><div>${removeButton("projects", q.id, "Startup silindi", "projects", "Startup’ı sil", "btn")}</div></section>`;
}

// Ekip bul
const isFounderRole = (q) => /kurucu|co[- ]?founder/i.test(q.role);
const jobRow = (q) =>
  `<li><a class="list-row" href="${url("job/" + q.id)}">${logo(q)}<span class="row-main"><strong>${literal(q.role)}</strong><small>${literal(q.name)} · <span>${q.mode}</span>${q.skill ? " · " + literal(q.skill) : ""}</small></span>${q.decision || q.status ? tag(q.decision || "İncelemede") : ""}${icon("chevron-right")}</a></li>`;
const teamTabs = [
  ["team", "Açık roller", ""],
  ["team?tab=basvurularim", "Başvurularım", "basvurularim"],
  ["team?tab=gelen", "Gelen başvurular", "gelen"],
];
function teamPage() {
  const tab = query("tab");
  let content;
  if (tab && !shared.user) return signIn();
  if (tab === "basvurularim") {
    const rows = shared.projects.filter((q) => q.status);
    content = rows.length
      ? `<ul class="list boxed">${rows.map(jobRow).join("")}</ul>`
      : empty("Henüz bir role başvurmadın", "Açık rolleri inceleyip sana uyan bir ekibe başvurabilirsin.", link("team", "Açık rollere bak"));
  } else if (tab === "gelen") {
    const cards = shared.projects.flatMap(applicationCards);
    content = cards.length
      ? `<div class="column">${cards.join("")}</div>`
      : empty("Henüz başvuru gelmedi", "Startup’ına açık rol eklediğinde başvurular burada görünür.");
  } else if (!shared.projects.some((q) => q.role))
    content = empty("Şu an açık rol yok", "Ekip arkadaşı arıyorsan startup’ını ekleyip açık rol yayımlayabilirsin.");
  else
    content =
      filterBar(
        searchField("Rol, beceri veya startup") +
          selectField("tur", "Rol türü", ["Kurucu ortak", "Ekip üyesi"]) +
          selectField("calisma", "Çalışma biçimi", modes) +
          (shared.profile?.skill ? checkField("bana", "Becerilerime uygun") : ""),
      ) + results();
  return (
    pageHead("Ekip bul", "Açık rolleri incele veya startup’ın için ekip arkadaşı ara.", link("create", `${icon("plus")} Açık rol yayımla`, "btn primary")) +
    (shared.user ? tabs(teamTabs, tab, "Ekip bul") : "") +
    content
  );
}
function teamResults() {
  const mySkills = norm(shared.profile?.skill || "").split(/[,;/]+/).map((s) => s.trim()).filter(Boolean);
  const rows = search(
    shared.projects.filter(
      (q) =>
        q.role &&
        (!query("tur") || isFounderRole(q) === (query("tur") === "Kurucu ortak")) &&
        (!query("calisma") || q.mode === query("calisma")) &&
        (!query("bana") || (q.skill && mySkills.some((s) => [q.skill, enKey(q.skill)].some((x) => norm(x).includes(s) || s.includes(norm(x)))))),
    ),
    (q) => [q.role, q.skill, q.name, q.mode],
  );
  return count(rows.length) + (rows.length ? `<ul class="list boxed">${rows.map(jobRow).join("")}</ul>` : noMatch());
}
// Başvuruda karşı tarafın profili. Bağlantılar iletişim için yalnızca kabulden sonra gösterilir.
function contact(q, links) {
  const rows = [
    ["Tanıtım", q.bio],
    ["Beceriler", q.skill],
    ["Alanlar", q.area],
    ["Deneyim", q.exp],
    ["Haftalık uygunluk", q.hours],
  ].filter(([, v]) => v);
  const addresses = ext(q.github, "GitHub") + ext(q.linkedin, "LinkedIn");
  return (
    facts(rows) +
    (links
      ? `<h3>İletişim</h3>${addresses ? `<div class="actions">${addresses}</div>` : `<p class="muted">Bu üye henüz GitHub veya LinkedIn bağlantısı eklemedi.</p>`}`
      : "")
  );
}
const facts = (rows) => (rows.length ? `<dl class="facts">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${literal(v)}</dd>`).join("")}</dl>` : "");
const applicationCards = (q) =>
  q.applications.map(
    (a) =>
      `<article class="panel"><p class="meta">${literal(q.name)} · ${literal(q.role)}</p><h3>${literal(a.applicant.name)}</h3><p class="prose">${literal(a.text)}</p>${contact(a.applicant, a.status === "accepted")}<div class="actions">${decisions[a.status] ? tag(decisions[a.status]) : btn("Kabul et", `answer(this,${a.id},true)`, "btn primary") + btn("Reddet", `answer(this,${a.id},false)`)}${page === "job" ? "" : link("job/" + q.id, "Mesajlar", "link")}</div>${page === "job" ? conversation(a.id) : ""}</article>`,
  );
const answer = (button, application, yes) =>
  press(button, store.decide(application, yes), decisions[yes ? "accepted" : "rejected"]);
function jobPage() {
  const q = projectOf(id);
  const about = `<article class="panel"><div class="card-top">${logo(q, "large")}<div class="card-title"><h1>${q.role ? literal(q.role) : "Açık rol yok"}</h1><p class="meta">${link("project/" + q.id, literal(q.name), "link")}</p></div></div>${facts([["Beceri", q.skill]].filter(([, v]) => v))}<p class="meta">${icon("briefcase")} ${q.mode}</p><h2>Startup hakkında</h2><p class="prose">${literal(q.desc)}</p></article>`;
  let side;
  if (q.mine) {
    const cards = applicationCards(q);
    side = `<h2>Gelen başvurular</h2>${cards.join("") || empty("Henüz başvuru gelmedi")}`;
  } else if (!shared.user) side = `<section class="panel"><h2>Başvur</h2><p>Başvurmak ve ekiple yazışmak için giriş yap.</p>${link("login", "Giriş yap", "btn primary")}</section>`;
  else if (q.status)
    side = `<section class="panel"><h2>Başvurun</h2><div>${tag(q.decision || "İncelemede")}</div><p class="prose">${literal(q.status)}</p>${q.contact ? `<h3>${literal(q.contact.name)}</h3>${contact(q.contact, true)}` : ""}<div>${btn("Başvuruyu geri çek", "withdraw(this)")}</div>${conversation(q.application, q.decision !== decisions.rejected)}</section>`;
  else if (q.role)
    side = `<section class="panel"><h2>Başvur</h2><p>Profilin başvurunla birlikte startup’ın kurucusuna gösterilir.</p>${form(field("text", "Ekibe nasıl katkı sağlarsın?", "", "area"), "Başvuru gönder", "applyJob")}</section>`;
  else side = `<section class="panel"><p>Bu startup şu an başvuru almıyor.</p></section>`;
  return `${crumbs(["team", "Ekip bul"])}<div class="split even">${about}<div class="column">${side}</div></div>`;
}
const withdraw = (button) => press(button, store.withdraw(id, shared.user), "Başvurunu geri çektin");
const applyJob = (d) => change(store.apply(id, d.text), "Başvurun gönderildi");

// Yazışma, yorum ve güncellemeler
const live = (name, html) => `<div class="posts" data-live="${name}" aria-live="polite">${html}</div>`;
const byline = (row, table, removable) =>
  `<div class="byline">${avatar(row.author)}<strong>${literal(row.author.name)}</strong><small>${when(row.created_at)}</small>${removable ? removeButton(table, row.id) : ""}</div>`;
const posts = (rows, table, moderator = false) =>
  rows
    .map((row) => `<article class="post">${byline(row, table, moderator || row.author_id === shared.user)}<p class="prose">${literal(row.text)}</p></article>`)
    .join("");
const messageList = (rows) => posts(rows, "messages") || none("Henüz mesaj yok.");
// Başvuran ile startup sahibi arasındaki yazışma. Reddedilen başvuran yeni mesaj gönderemez.
const conversation = (application, open = true) =>
  `<h3>Mesajlar</h3>${live("messages" + application, messageList(detail("messages").filter((m) => m.application_id === application)))}${open ? form(field("text", "Mesajın", "", "area"), "Gönder", `d=>sendMessage({project_id:${id},application_id:${application},text:d.text})`) : ""}`;
const sendMessage = (d) => change(store.add("messages", d), "Gönderildi");

// Forum
const topicRow = (q) =>
  `<li><a class="list-row" href="${url("topic/" + q.id)}"><span class="row-main"><strong>${literal(q.name)}</strong><small>${q.cat} · ${literal(q.author.name)} · ${when(q.created_at)}</small></span>${q.solved ? tag("Çözüldü", "good") : ""}<small class="row-count">${q.answers[0].count} yanıt</small></a></li>`;
function forumPage() {
  return (
    pageHead("Forum", "Sorunu sor, diğer kurucuların deneyimlerinden öğren.", btn(`${icon("plus")} Konu aç`, "needsMember()||newTopic()", "btn primary")) +
    (shared.topics.length
      ? tabs([["forum", "Tümü", ""], ...topicCategories.map((c) => ["forum?tab=" + encodeURIComponent(c), c, c])], query("tab"), "Forum kategorileri") +
        filterBar(searchField("Başlık, içerik veya etiket") + selectField("sirala", "Sırala", ["En çok oy alan", "Yanıtsız"], "En yeni")) +
        results()
      : empty("Henüz konu açılmadı", "İlk soruyu sen sorabilirsin."))
  );
}
function forumResults() {
  const rows = search(
    shared.topics.filter((q) => (!query("tab") || q.cat === query("tab")) && (query("sirala") !== "Yanıtsız" || !q.answers[0].count)),
    (q) => [q.name, q.desc, q.tags, q.cat],
  );
  if (query("sirala") === "En çok oy alan") rows.sort((a, b) => b.votes - a.votes);
  return count(rows.length) + (rows.length ? `<ul class="list boxed">${rows.map(topicRow).join("")}</ul>` : noMatch());
}
function newTopic() {
  openDialog(
    "Konu aç",
    form(
      field("name", "Başlık") +
        field("desc", "Açıklama", "", "area") +
        `<div class="pair">${field("kind", "Tür", "", ["Soru", "Tartışma"])}${field("cat", "Kategori", topicCategories.includes(query("tab")) ? query("tab") : "", topicCategories)}</div>` +
        field("tags", "Etiketler", "", "text", false, "Virgülle ayır."),
      "Konuyu yayımla",
      "addTopic",
    ),
  );
}
const addTopic = (d) => store.add("topics", d).then((id) => change(null, "Konun yayında", "topic/" + id));
function topicPage() {
  const q = topicOf(id);
  const mine = q.author_id === shared.user;
  const voted = detail("votes").length > 0;
  const tags = q.tags.split(",").map((x) => x.trim()).filter(Boolean);
  return `${crumbs(["forum", "Forum"], ["forum?tab=" + encodeURIComponent(q.cat), q.cat])}<div class="column narrow">
 <article class="panel"><h1>${literal(q.name)}</h1>${byline(q, "topics", false)}<p class="prose">${literal(q.desc)}</p>${tags.length || q.solved ? `<div class="tags">${q.solved ? tag("Çözüldü", "good") : ""}${tags.map((x) => tag(literal(x))).join("")}</div>` : ""}
 <div class="actions"><button type="button" class="btn" aria-pressed="${voted}" onclick="needsMember()||press(this,store.toggle('topic_votes',{topic_id:${q.id}},${!voted}))">${icon("thumbs-up")} <span>Yararlı</span> · ${q.votes}</button>${mine ? btn(q.solved ? "Çözüldü işaretini kaldır" : "Çözüldü olarak işaretle", `press(this,store.set('topics',${q.id},{solved:${!q.solved}}))`) + removeButton("topics", q.id, "Konu silindi", "forum") : ""}</div></article>
 <section class="panel"><h2>Yanıtlar</h2>${live("answers", posts(detail("answers"), "answers") || none("Henüz yanıt yok."))}${shared.user ? form(field("text", "Yanıtın", "", "area"), "Yanıtla", `d=>change(store.add('answers',{topic_id:${q.id},text:d.text}),'Paylaşıldı')`) : link("login", "Yanıtlamak için giriş yap")}</section></div>`;
}

// Bildirimler: zildeki kısa liste ve tam sayfa aynı satırı kullanır.
const alertTexts = {
  application: ["Yeni ekip başvurusu aldın.", "job"],
  accepted: ["Başvurun kabul edildi.", "job"],
  rejected: ["Başvurun reddedildi.", "job"],
  message: ["Yeni mesajın var.", "job"],
  team: ["Ekibinden yeni mesaj var.", "work"],
  comment: ["Startup’ına yorum yapıldı.", "project"],
  log: ["Takip ettiğin startup’ta güncelleme var.", "project"],
  answer: ["Konuna yanıt geldi.", "topic"],
};
const alerts = () => shared.notifications.filter((n) => alertTexts[n.kind]);
const unread = () => alerts().filter((n) => !n.read).length;
function alertRow(n) {
  const [text, target] = alertTexts[n.kind];
  return `<li><a class="list-row${n.read ? "" : " unread"}" href="${url(`${target}/${n.topic_id || n.project_id}`)}"${n.read ? "" : ` onclick="markRead(${n.id})"`}><span class="row-main"><strong>${text}</strong><small>${literal(n.topic?.name || n.project?.name || "")} · ${when(n.created_at)}</small></span>${n.read ? "" : '<span class="sr">Okunmadı</span>'}</a></li>`;
}
const markRead = (n) => store.read(n).then(sync, () => {});
const readAll = (button) => press(button, store.read(), "Bildirimler okundu");
const alertsPage = () =>
  pageHead("Bildirimler", "", unread() ? btn("Tümünü okundu işaretle", "readAll(this)") : "") +
  (alerts().length
    ? `<ul class="list boxed">${alerts().map(alertRow).join("")}</ul>`
    : empty("Henüz bildirimin yok", "Başvuru, mesaj ve yanıtlar burada görünür."));

// Çalışma alanı
const workProject = () => teams().find((q) => q.id === id) || teams()[0];
const workNames = { task: "Yeni görev", note: "Yeni not", date: "Başlık", file: "Dosya bağlantısı" };
const workForm = (kind) =>
  form(
    (kind === "date" ? field("day", "Tarih", "", "date") : "") + field("text", workNames[kind], "", kind === "file" ? "url" : "text"),
    "Ekle",
    `d=>change(store.add('work_items',{project_id:${workProject().id},kind:'${kind}',...d}),'Eklendi')`,
  );
function workPage() {
  const q = workProject();
  if (!q)
    return (
      pageHead("Çalışma alanı") +
      empty(
        "Henüz bir ekibin yok",
        "Startup’ını eklediğinde veya bir ekibe kabul edildiğinde görev, not ve mesajlar burada açılır.",
        `<div class="actions">${link("create", "Startup’ını ekle", "btn primary")}${link("team", "Ekip bul")}</div>`,
      )
    );
  const items = detail("items");
  const of = (kind) => items.filter((x) => x.kind === kind);
  const tasks = of("task");
  const done = tasks.filter((t) => t.done).length;
  const drop = (x) => removeButton("work_items", x.id);
  const calendar = [
    ...of("date").map((x) => [x.day, `${when(x.day)} · ${literal(x.text)}`, drop(x)]),
    ...shared.events.filter((e) => e.going).map((e) => [e.day, `${when(e.day)} · ${link("events", literal(e.name), "link")}`, ""]),
  ].sort((a, b) => a[0].localeCompare(b[0]));
  const line = (content, action) => `<div class="line"><span>${content}</span>${action}</div>`;
  const block = (title, name, content, blank, kind) =>
    `<section class="panel"><h2>${title}</h2>${live(name, content || none(blank))}${kind ? workForm(kind) : ""}</section>`;
  return (
    pageHead("Çalışma alanı", "", link("project/" + q.id, "Startup sayfası")) +
    (teams().length > 1 ? tabs(teams().map((x) => ["work/" + x.id, literal(x.name), x.id]), q.id, "Startup seç") : `<h2 class="work-name">${literal(q.name)}</h2>`) +
    `<div class="split even"><div class="column">
 <section class="panel"><h2>Görevler</h2>${live("tasks", tasks.length ? `<p class="meta"><span>${done}/${tasks.length} tamamlandı</span></p><progress aria-label="Görev ilerlemesi" max="${tasks.length}" value="${done}"></progress>${tasks.map((t) => line(`<button type="button" class="task" aria-pressed="${t.done}" onclick="press(this,store.set('work_items',${t.id},{done:${!t.done}}))">${icon(t.done ? "square-check-big" : "square")} ${literal(t.text)}</button>`, drop(t))).join("")}` : none("Henüz görev yok."))}${workForm("task")}</section>
 ${block("Notlar", "notes", of("note").map((x) => `<article class="post">${byline(x, "work_items", true)}<p class="prose">${literal(x.text)}</p></article>`).join(""), "Henüz not yok.", "note")}</div>
 <div class="column"><section class="panel"><h2>Ekip mesajları</h2>${live("team", messageList(detail("messages")))}${form(field("text", "Mesajın", "", "area"), "Gönder", `d=>sendMessage({project_id:${q.id},...d})`)}</section>
 ${block("Takvim", "dates", calendar.map(([, content, action]) => line(content, action)).join(""), "Takvim boş.", "date")}
 ${block("Dosyalar", "files", of("file").map((x) => line(ext(x.text, literal(x.text)), drop(x))).join(""), "Henüz dosya yok.", "file")}</div></div>`
  );
}

// Profil ve ayarlar
const profileTabs = [
  ["profile", "Startup’larım", ""],
  ["profile?tab=takip", "Takip ettiklerim", "takip"],
  ["profile?tab=firsatlar", "Kaydettiğim fırsatlar", "firsatlar"],
];
function profilePage() {
  const me = shared.profile;
  const tab = query("tab");
  const blank = [
    ["Beceriler", me.skill],
    ["Alanlar", me.area],
    ["Deneyim", me.exp],
    ["Haftalık uygunluk", me.hours],
  ].filter(([, v]) => v);
  const links = ext(me.github, "GitHub") + ext(me.linkedin, "LinkedIn");
  let content;
  if (tab === "firsatlar") {
    const rows = offers.filter(isSaved);
    content = rows.length ? `<div class="grid">${rows.map(offerCard).join("")}</div>` : empty("Kaydettiğin fırsat yok", "", link("offers", "Fırsatlara bak"));
  } else {
    const rows = tab === "takip" ? shared.projects.filter(isFollowing) : teams();
    content = rows.length
      ? `<div class="grid">${rows.map(projectCard).join("")}</div>`
      : tab === "takip"
        ? empty("Takip ettiğin startup yok", "", link("projects", "Startup’lara bak"))
        : empty("Henüz startup eklemedin", "", link("create", "Startup’ını ekle", "btn primary"));
  }
  return `<article class="panel profile">${avatar(me, "large")}<div class="profile-main"><h1>${literal(me.name)}</h1><p class="prose">${me.bio ? literal(me.bio) : '<span class="muted">Henüz kendini tanıtmadın.</span>'}</p>${facts(blank)}${links ? `<div class="actions">${links}</div>` : ""}</div>${btn("Profili düzenle", "editProfile()")}</article>
 ${tabs(profileTabs, tab, "Profil bölümleri")}${content}`;
}
function editProfile() {
  const me = shared.profile;
  openDialog(
    "Profili düzenle",
    form(
      field("name", "Ad soyad", me.name) +
        field("bio", "Kısa tanıtım", me.bio, "text", false) +
        field("skill", "Beceriler", me.skill, "text", false, "Virgülle ayır.") +
        field("area", "Çalışma alanları", me.area, "text", false) +
        field("exp", "Deneyim", me.exp, "text", false) +
        field("hours", "Haftalık uygunluk", me.hours, "text", false) +
        field("github", "GitHub", me.github, "url", false) +
        field("linkedin", "LinkedIn", me.linkedin, "url", false) +
        field("img", "Fotoğraf bağlantısı", me.img, "url", false),
      "Kaydet",
      "d=>change(store.updateProfile(shared.user,d),'Profil güncellendi')",
    ),
  );
}
const providerNames = { google: "Google", github: "GitHub", email: "E-posta" };
function settingsPage() {
  const { email, providers } = shared.account;
  return `${pageHead("Ayarlar")}<div class="column narrow">
 <section class="panel"><h2>Hesap bilgileri</h2>${facts([["E-posta", email], ["Giriş yöntemi", providers.map((p) => providerNames[p] || p).join(", ")]])}<p class="muted">E-posta adresini diğer üyeler göremez.</p><div>${link("profile", "Profili görüntüle ve düzenle")}</div></section>
 <section class="panel"><h2>Dil</h2><div class="language" role="group" aria-label="Dil seç"><button type="button" data-lang="tr">Türkçe</button><button type="button" data-lang="en">English</button></div></section>
 <section class="panel"><h2>Güvenlik</h2><p>Ortak bir bilgisayarda oturumun açık kaldıysa diğer bütün cihazlardaki oturumları kapatabilirsin.</p><div>${btn("Diğer cihazlardan çıkış yap", "attempt(store.signOutOthers().then(()=>tell('Diğer cihazlardaki oturumlar kapatıldı')),this)")}</div></section>
 <section class="panel"><h2>Gizlilik</h2><p>Hangi verileri sakladığımızı ve hesabını nasıl sildirebileceğini gizlilik politikasında bulabilirsin.</p><div><a class="btn" href="${root}privacy.html">Gizlilik politikası</a></div></section></div>`;
}

// Giriş
const providerMarks = {
  google: '<svg class="icon" aria-hidden="true" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  github: '<svg class="icon" aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
};
function signIn() {
  const buttons = Object.keys(providerMarks)
    .filter((key) => methods?.[key])
    .map((key) => btn(`${providerMarks[key]} <span>${providerNames[key]} ile devam et</span>`, `oauthLogin(this,'${key}')`))
    .join("");
  return `<div class="panel sign-in"><img src="floopy-rest.svg" width="64" height="64" alt=""><h1>Infellas’a giriş yap</h1><p>Hesabın yoksa ilk girişte oluşturulur.</p>${
    buttons || (methods ? '<p class="error" role="alert">Giriş yöntemleri yüklenemedi. Bağlantını kontrol edip sayfayı yenile.</p>' : loading)
  }<p><a class="link" href="${root}privacy.html">Gizlilik politikası</a></p></div>`;
}

const missingPage = () =>
  empty("Sayfa bulunamadı", "Bağlantı hatalı olabilir veya içerik kaldırılmış olabilir.", link("home", "Ana sayfaya dön", "btn primary"));
