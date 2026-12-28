// Sayfa adresleri. Uygulama içinde "project/12" gibi kısa yollar kullanılır, adres çubuğunda /startuplar/12/ görünür.
const root = new URL(document.baseURI).pathname;
const paths = {
  home: "",
  offers: "firsatlar",
  events: "etkinlikler",
  projects: "startuplar",
  create: "startuplar/yeni",
  team: "ekip",
  forum: "forum",
  login: "giris",
  profile: "profil",
  settings: "ayarlar",
  work: "calisma-alani",
  alerts: "bildirimler",
  admin: "yonetim",
};
const detailPaths = {
  record: (id) => `firsatlar/${id}`,
  project: (id) => `startuplar/${id}`,
  edit: (id) => `startuplar/${id}/duzenle`,
  job: (id) => `ekip/${id}`,
  topic: (id) => `forum/${id}`,
  work: (id) => `calisma-alani/${id}`,
};
// "project/12", "team?tab=mine" → gerçek adres
function url(route) {
  const [, name, id, query = ""] = route.match(/^([a-z]+)(?:\/([^?]+))?(\?.*)?$/);
  const path = id ? detailPaths[name](id) : paths[name];
  return root + (path ? path + "/" : "") + query;
}
// Adres → { page, id }. Tanınmayan adreste page "missing" olur.
function parsePath(pathname) {
  const path = pathname.slice(root.length).replace(/index\.html$/, "").replace(/\/+$/, "");
  const page = Object.keys(paths).find((name) => paths[name] === path);
  if (page) return { page, id: null };
  const [section, id, action, ...rest] = path.split("/");
  if (rest.length) return { page: "missing", id: null };
  if (section === "firsatlar" && !action) return { page: "record", id };
  const names = { startuplar: "project", ekip: "job", forum: "topic", "calisma-alani": "work" };
  if (!Object.hasOwn(names, section) || !/^[1-9]\d{0,14}$/.test(id)) return { page: "missing", id: null };
  if (section === "startuplar" && action === "duzenle") return { page: "edit", id: Number(id) };
  return action === undefined ? { page: names[section], id: Number(id) } : { page: "missing", id: null };
}
// Eski # adresleri paylaşılmış olabilir: #project/1012 → startuplar/12
function legacyRoute(hash) {
  const [name, n] = hash.slice(1).split("/");
  if (name === "join") return "login";
  if (name === "record") return Object.hasOwn(oldOffers, n) ? "record/" + oldOffers[n] : "offers";
  if (["project", "edit", "job", "topic", "work"].includes(name) && Number(n) > 1000) return `${name}/${Number(n) - 1000}`;
  return Object.hasOwn(paths, name) ? name : null;
}
const oldOffers = { 0: "teknofest", 1: "tubitak", 6: "itu-cekirdek", 7: "odtu-teknokent" };

function navigate(route, replace = false) {
  history.replaceState({ ...history.state, scroll: scrollY }, "");
  history[replace ? "replaceState" : "pushState"]({}, "", url(route));
  openPage();
}
history.scrollRestoration = "manual";
document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest("a[href]");
  if (!link || link.target || link.hasAttribute("download")) return;
  const to = new URL(link.href);
  if (to.origin !== location.origin || !to.pathname.startsWith(root) || /\.[a-z]+$/.test(to.pathname)) return;
  event.preventDefault();
  history.replaceState({ ...history.state, scroll: scrollY }, "");
  history.pushState({}, "", to);
  openPage();
});
addEventListener("popstate", () => openPage(history.state?.scroll || 0));
addEventListener("hashchange", () => {
  const route = legacyRoute(location.hash);
  if (route) navigate(route, true);
});
