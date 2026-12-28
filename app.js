// Uygulamanın çekirdeği: ortak veri, sayfa çizimi, üst menü ve giriş.
const blank = () => ({
  user: null,
  account: null,
  profile: null,
  projects: [],
  topics: [],
  events: [],
  notifications: [],
  marks: [],
  offers: [],
  admin: false,
  detail: {},
});
let shared = blank();
let status = "loading"; // loading → ready veya error
let methods = null; // Supabase'de açık olan giriş yöntemleri
let page = "home";
let id = null;

// member: yalnızca üyeler; static: veritabanını beklemeden çizilir; find: adresteki içerik var mı?
const pages = {
  home: { title: "", render: home, static: true },
  offers: { title: "Fırsatlar", render: offersPage, results: offerResults, static: true },
  record: { title: () => offerOf(id).name, render: offerPage, find: offerOf, static: true, section: "offers" },
  events: { title: "Etkinlikler", render: eventsPage, section: "offers" },
  projects: { title: "Startup’lar", render: projectsPage, results: projectResults },
  project: { title: () => projectOf(id).name, render: projectPage, find: projectOf, section: "projects" },
  create: { title: "Startup’ını ekle", render: createPage, member: true, section: "projects" },
  edit: { title: "Startup’ı düzenle", render: editPage, find: (n) => projectOf(n)?.mine, member: true, section: "projects" },
  team: { title: "Ekip bul", render: teamPage, results: teamResults },
  job: { title: () => projectOf(id).role || projectOf(id).name, render: jobPage, find: projectOf, section: "team" },
  forum: { title: "Forum", render: forumPage, results: forumResults },
  topic: { title: () => topicOf(id).name, render: topicPage, find: topicOf, section: "forum" },
  login: { title: "Giriş yap", render: signIn, static: true },
  profile: { title: "Profil", render: profilePage, member: true },
  settings: { title: "Ayarlar", render: settingsPage, member: true },
  work: { title: "Çalışma alanı", render: workPage, member: true },
  alerts: { title: "Bildirimler", render: alertsPage, member: true },
  admin: { title: "Yönetim paneli", render: adminPage, results: adminResults, member: true },
  missing: { title: "Sayfa bulunamadı", render: missingPage, static: true },
};
const view = () => ({ page, id });
const loaded = () => JSON.stringify(shared.detail.view) === JSON.stringify(view());
const detail = (key) => (loaded() && shared.detail[key]) || [];

// Sayfa çizimi
function currentPage() {
  const it = pages[page];
  if (it.member && status === "ready" && !shared.user) return { ...it, render: signIn };
  if (!it.static && status !== "ready") return { ...it, render: status === "error" ? failed : () => loading };
  if (it.find && !it.find(id)) return pages.missing;
  if (page === "admin" && !shared.admin) return pages.missing;
  return it;
}
const results = () => `<div id="results" aria-live="polite">${pages[page].results()}</div>`;
function showResults() {
  const area = document.getElementById("results");
  if (!area) return;
  area.innerHTML = pages[page].results();
  localize(area);
}
function render() {
  const active = document.activeElement;
  const action = main.contains(active) && active.getAttribute("onclick");
  const field = main.contains(active) && active.closest(".filters") && active.name;
  const it = currentPage();
  const html = it.render();
  main.innerHTML = page === "home" && it === pages.home ? html : `<div class="wrap page">${html}</div>`;
  main.dataset.page = page;
  updateTitle(it);
  updateNav(it);
  updateAccount();
  localize(main);
  syncLanguage();
  // Yeniden çizimden sonra klavye odağı aynı düğmede veya filtrede kalsın.
  const again = field
    ? main.querySelector(`.filters [name="${field}"]`)
    : action && [...main.querySelectorAll("button")].find((b) => b.getAttribute("onclick") === action);
  if (again) again.focus({ preventScroll: true });
}
function updateTitle(it = currentPage()) {
  const own = typeof it.title === "function";
  const title = own && it.render === pages[page].render ? it.title() : own ? "" : translate(it.title);
  document.title = title ? title + " · Infellas" : "Infellas · " + translate("Startup’ın için fırsat, ekip ve geri bildirim");
}
function updateNav(it) {
  const section = it.section || page;
  for (const a of nav.querySelectorAll("a"))
    if (new URL(a.href).pathname === url(paths[section] === undefined ? "home" : section) && section !== "home")
      a.setAttribute("aria-current", section === page ? "page" : "true");
    else a.removeAttribute("aria-current");
}
function openPage(scroll = 0) {
  if (modal.open) modal.close();
  closeMenus();
  ({ page, id } = parsePath(location.pathname));
  render();
  scrollTo(0, scroll);
  main.focus({ preventScroll: true });
  if (!loaded()) sync();
}

// Üst menü: telefonda sayfalar, giriş yapınca zil ve hesap menüsü. Aynı anda biri açıktır.
let openMenu = null;
const menuParts = () => ({
  pages: [menuButton, nav],
  bell: [document.getElementById("bellButton"), document.getElementById("bellPanel")],
  account: [document.getElementById("accountButton"), document.getElementById("accountPanel")],
});
function setMenu(name) {
  openMenu = name;
  for (const [key, [button, panel]] of Object.entries(menuParts())) {
    if (!button) continue;
    const open = key === name;
    button.setAttribute("aria-expanded", String(open));
    if (key === "pages") {
      nav.classList.toggle("open", open);
      menuButton.innerHTML = icon(open ? "x" : "menu");
      menuButton.setAttribute("aria-label", translate(open ? "Menüyü kapat" : "Menüyü aç"));
    } else panel.hidden = !open;
  }
}
const toggleMenu = (name) => setMenu(openMenu === name ? null : name);
function closeMenus(focus = false) {
  if (!openMenu) return;
  const [button] = menuParts()[openMenu];
  setMenu(null);
  if (focus) button.focus();
  updateAccount();
}
menuButton.onclick = () => toggleMenu("pages");
document.addEventListener("keydown", (e) => e.key === "Escape" && !modal.open && closeMenus(true));
for (const type of ["pointerdown", "focusin"])
  document.addEventListener(type, (e) => {
    if (openMenu && !menuParts()[openMenu].some((part) => part.contains(e.target))) closeMenus();
  });

let accountHtml;
function updateAccount() {
  let html;
  if (shared.user) {
    const n = unread();
    const item = (route, mark, text) => `<li>${link(route, icon(mark) + " <span>" + text + "</span>", "menu-item")}</li>`;
    html = `<div class="menu"><button type="button" id="bellButton" class="icon-button" aria-expanded="false" aria-controls="bellPanel" aria-label="Bildirimler, ${n} okunmamış" onclick="toggleMenu('bell')">${icon("bell")}${n ? `<span class="count" aria-hidden="true">${n > 9 ? "9+" : n}</span>` : ""}</button>
 <div id="bellPanel" class="menu-panel wide" hidden><div class="section-head"><h2>Bildirimler</h2>${n ? btn("Tümünü okundu işaretle", "readAll(this)", "link") : ""}</div>${alerts().length ? `<ul class="list">${alerts().slice(0, 8).map(alertRow).join("")}</ul>${link("alerts", "Bütün bildirimler", "menu-foot")}` : '<p class="muted">Henüz bildirimin yok</p>'}</div></div>
 <div class="menu"><button type="button" id="accountButton" class="avatar-button" aria-expanded="false" aria-controls="accountPanel" aria-label="Hesap menüsü" onclick="toggleMenu('account')">${avatar(shared.profile)}${icon("chevron-down")}</button>
 <div id="accountPanel" class="menu-panel" hidden><p class="menu-name">${literal(shared.profile.name)}</p><ul>${item("profile", "user", "Profil")}${item("work", "layout-dashboard", "Çalışma alanı")}${item("settings", "settings", "Ayarlar")}${shared.admin ? item("admin", "shield", "Yönetim paneli") : ""}<li><button type="button" class="menu-item" onclick="logout(this)">${icon("log-out")} <span>Çıkış yap</span></button></li></ul></div></div>`;
  } else html = status === "loading" ? "" : link("login", "Giriş yap", "btn primary");
  // Açık menü, arka plandaki yenilemeyle kapanmasın.
  if (html === accountHtml || ["bell", "account"].includes(openMenu)) return;
  accountHtml = html;
  account.innerHTML = html;
  localize(account);
}

// Ortak veriyi oku. Üst üste binen isteklerde en son başlayan geçerlidir.
let latest, snapshot;
function refresh() {
  const request = (latest = store.load(view()).then((data) => (request === latest ? apply(data) : latest)));
  return request;
}
function apply(data) {
  const next = JSON.stringify(data);
  const changed = next !== snapshot || status !== "ready";
  snapshot = next;
  shared = data;
  status = "ready";
  return changed;
}
// Yazılmakta olan bir formu arka plandaki yenileme silmesin.
const editing = () =>
  modal.open ||
  main.contains(document.activeElement?.closest("input,select,textarea")) ||
  [...main.querySelectorAll("form:not(.filters) :is(input,textarea)")].some((e) => e.value !== e.defaultValue);
function patchLive() {
  updateAccount();
  showResults();
  const lists = main.querySelectorAll("[data-live]");
  if (!lists.length) return;
  const next = document.createElement("template");
  next.innerHTML = currentPage().render();
  for (const list of lists) {
    const fresh = next.content.querySelector(`[data-live="${list.dataset.live}"]`);
    if (fresh) list.innerHTML = fresh.innerHTML;
  }
  localize(main);
}
async function sync() {
  // Yanıt gecikirse sonsuza kadar bekletme; veri sonradan gelirse sayfa yine açılır.
  const slow = setTimeout(() => {
    if (status !== "loading") return;
    status = "error";
    render();
  }, 10000);
  try {
    if (!(await refresh())) return;
    if (editing()) patchLive();
    else render();
  } catch {
    if (status === "ready") return tell("Verilere ulaşılamadı. Bağlantını kontrol et.");
    status = "error";
    render();
  } finally {
    clearTimeout(slow);
  }
}
function retry() {
  status = "loading";
  render();
  return Promise.all([sync(), loadMethods()]);
}

// Sunucuya yaz, yeni hâli çek ve göster.
async function change(work, message, route) {
  await work;
  await refresh();
  if (route) navigate(route, page === "edit");
  else if (modal.open) setTimeout(render); // Pencere kapandıktan sonra çiz
  else render();
  if (message) tell(message);
}
const press = (button, work, message, route) => attempt(change(work, message, route), button);
function needsMember() {
  if (shared.user) return false;
  if (status === "loading") return true;
  navigate("login");
  tell("Devam etmek için giriş yap.");
  return true;
}
// Silme iki basışla olur; ikinci basış birkaç saniye içinde gelmezse düğme eski hâline döner.
function removeRow(button, table, row, message, route) {
  if (button.dataset.sure) return press(button, store.remove(table, row), message, route);
  const text = button.innerHTML;
  button.dataset.sure = "1";
  button.textContent = "Silmek için tekrar bas";
  localize(button);
  setTimeout(() => {
    if (!button.isConnected || button.disabled) return;
    delete button.dataset.sure;
    button.innerHTML = text;
  }, 5000);
}
const removeButton = (table, row, message = "Silindi", route = "", text = "Sil", style = "link") =>
  btn(text, `removeRow(this,'${table}',${row},'${message}','${route}')`, style + " remove");

// Giriş ve çıkış
const returnKey = "infellas-return";
function oauthLogin(button, provider) {
  // Sağlayıcıdan dönünce kullanıcının geldiği sayfayı aç.
  sessionStorage.setItem(returnKey, page === "login" ? cameFrom || url("home") : location.pathname + location.search);
  attempt(store.oauth(provider), button);
}
let cameFrom = "";
function finishOauth(error) {
  const target = sessionStorage.getItem(returnKey) || url("home");
  sessionStorage.removeItem(returnKey);
  history.replaceState({}, "", shared.user && target.startsWith(root) ? target : url("login"));
  openPage();
  tell(
    error === "provider_email_needs_verification"
      ? "Önce giriş yaptığın hizmette e-posta adresini doğrula."
      : shared.user
        ? "Giriş yaptın"
        : "Giriş tamamlanamadı. Tekrar dene.",
  );
}
function logout(button) {
  closeMenus();
  attempt(
    store.signOut().then(async () => {
      await refresh();
      navigate("home");
      tell("Çıkış yaptın");
    }),
    button,
  );
}
const loadMethods = () =>
  store.methods().then(
    (open) => (methods = open),
    () => (methods = {}),
  ).then(() => currentPage().render === signIn && render());

// Eski sürümden kalan renk tercihi ve sunucudaki verinin tarayıcıdaki kopyaları artık kullanılmıyor.
try {
  for (const key of Object.keys(localStorage))
    if (key === "infounder-theme" || key === "infellas-account" || key.startsWith("infellas-shared-v1")) localStorage.removeItem(key);
} catch {}

function start() {
  menuButton.innerHTML = icon("menu");
  localize(document.body);
  const old = legacyRoute(location.hash);
  if (old && location.pathname === root) history.replaceState({}, "", url(old));
  // Oturum açılırken Supabase adresi temizler; dönüş olduğunu önceden not et.
  const params = new URLSearchParams(location.search);
  const returned = location.pathname === root && (params.has("code") || params.has("error"));
  loadMethods();
  if (returned) {
    main.innerHTML = `<div class="wrap page">${loading}</div>`;
    localize(main);
    sync().then(() => finishOauth(params.get("error_code")));
  } else {
    openPage();
  }
  addEventListener("visibilitychange", () => document.hidden || sync());
  // Yazışılan sayfalar yarım dakikada, diğerleri iki dakikada bir yenilenir.
  let turn = 0;
  setInterval(() => {
    if (!document.hidden && (["job", "work"].includes(page) || ++turn % 4 === 0)) sync();
  }, 30000);
}
start();
