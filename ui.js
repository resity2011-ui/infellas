// Bütün sayfaların kullandığı ortak parçalar.
const [main, nav, account, modal, toast, menuButton] = ["main", "nav", "account", "modal", "toast", "menuButton"].map(
  (id) => document.getElementById(id),
);
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
// Üyenin yazdığı metin: kaçırılır ve çevrilmez.
const literal = (value) => `<span translate="no">${esc(value)}</span>`;
const icon = (name) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const link = (route, text, style = "btn") => `<a class="${style}" href="${url(route)}">${text}</a>`;
const btn = (text, action, style = "btn") => `<button type="button" class="${style}" onclick="${action}">${text}</button>`;
const ext = (address, text, style = "link") =>
  /^https?:\/\//i.test(address)
    ? `<a class="${style}" href="${esc(address)}" target="_blank" rel="noopener noreferrer">${text} ${icon("external-link")}</a>`
    : "";
const tag = (text, style = "") => `<span class="tag ${style}">${text}</span>`;

// Tarih, seçili dile çeviri sırasında çevrilir.
const today = (date = new Date()) => date.toLocaleDateString("sv-SE");
const when = (value) => `<time datetime="${esc(value)}">${value.length === 10 ? value : today(new Date(value))}</time>`;

// Fotoğraf yoksa veya açılmazsa adın baş harfi görünür.
const initial = (name) => esc((name || "?").trim()[0].toLocaleUpperCase("tr"));
const picture = (src, name, style) =>
  `<span class="${style}" translate="no" aria-hidden="true">${initial(name)}${/^https?:\/\//i.test(src) ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}</span>`;
const avatar = (person, size = "") => picture(person.img, person.name, "avatar " + size);
const logo = (project, size = "") => picture(project.img, project.name, "logo-tile " + size);
document.addEventListener("error", (e) => e.target.tagName === "IMG" && e.target.closest(".avatar,.logo-tile,.cover")?.lastElementChild.remove(), true);

const pageHead = (title, text = "", actions = "") =>
  `<div class="page-head"><div><h1>${title}</h1>${text ? `<p>${text}</p>` : ""}</div>${actions ? `<div class="actions">${actions}</div>` : ""}</div>`;
const crumbs = (...items) =>
  `<nav class="crumbs" aria-label="Sayfa yolu">${items.map(([route, text]) => link(route, text, "")).join(icon("chevron-right"))}</nav>`;
const sectionHead = (title, action = "") => `<div class="section-head"><h2>${title}</h2>${action}</div>`;
const more = (route) => link(route, `Tümünü gör ${icon("arrow-right")}`, "link");
const tabs = (items, current, label) =>
  `<nav class="tabs" aria-label="${label}">${items.map(([route, text, key]) => `<a href="${url(route)}"${key === current ? ' aria-current="page"' : ""}>${text}</a>`).join("")}</nav>`;

// Boş, yükleniyor ve hata durumları her sayfada aynıdır.
const empty = (title, text = "", action = "") =>
  `<div class="state"><img src="floopy-rest.svg" width="56" height="56" alt=""><h3>${title}</h3>${text ? `<p>${text}</p>` : ""}${action}</div>`;
const loading = `<div class="skeleton" role="status"><span class="sr">Yükleniyor…</span><i></i><i></i><i></i></div>`;
const failed = () =>
  `<div class="state" role="alert">${icon("circle-alert")}<h3>Veriler yüklenemedi</h3><p>Bağlantını kontrol edip tekrar dene.</p>${btn("Tekrar dene", "retry()")}</div>`;
const none = (text) => (loaded() ? `<p class="muted">${text}</p>` : loading);

// Formlar
function field(name, label, value = "", type = "text", required = true, hint = "") {
  const attrs = `name="${name}"${required ? " required" : ""}${hint ? ` aria-describedby="hint-${name}"` : ""}`;
  const control = Array.isArray(type)
    ? `<select ${attrs}>${type.map((x) => `<option value="${esc(x)}"${value === x ? " selected" : ""}>${x}</option>`).join("")}</select>`
    : type === "area"
      ? `<textarea maxlength="700" ${attrs}>${esc(value)}</textarea>`
      : `<input ${attrs} maxlength="200" type="${type}"${type === "url" ? ' pattern="https?://.+" placeholder="https://"' : ""} value="${esc(value)}">`;
  return `<div class="field"><label><span>${label}${required ? "" : ' <small>(isteğe bağlı)</small>'}</span>${control}</label>${hint ? `<small id="hint-${name}">${hint}</small>` : ""}</div>`;
}
const form = (fields, submit, action) =>
  `<form class="form" novalidate onsubmit="event.preventDefault();submitForm(this,${action})">${fields}<p class="error" role="alert"></p><div><button class="btn primary">${submit}</button></div></form>`;
function problem(control) {
  if (control.validity.valueMissing || (control.required && !control.value.trim())) return "Zorunlu alanları doldur.";
  if (control.validity.valid) return "";
  return control.type === "url" ? "Bağlantı http:// veya https:// ile başlamalı." : "Girdiğin değeri kontrol et.";
}
function submitForm(element, action) {
  const message = element.querySelector(".error");
  const controls = [...element.elements].filter((c) => c.name);
  const wrong = controls.filter(problem);
  for (const c of controls) c.setAttribute("aria-invalid", String(wrong.includes(c)));
  if (wrong.length) {
    message.textContent = problem(wrong[0]);
    localize(message);
    wrong[0].focus();
    return;
  }
  const values = Object.fromEntries(controls.map((c) => [c.name, c.value.trim()]));
  attempt(action(values), element.querySelector("button.primary"), message);
}
document.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
// Sunucu yanıtını beklerken düğmeyi kilitle. Hata formda, form yoksa bildirimde görünür; yazılanlar kaybolmaz.
async function attempt(work, button, message) {
  const inDialog = message && modal.contains(message);
  if (button) button.disabled = true;
  if (message) message.textContent = "";
  try {
    await work;
    if (inDialog && message.isConnected) modal.close();
  } catch (e) {
    if (message?.isConnected && (!inDialog || modal.open)) {
      message.textContent = e.message;
      localize(message);
    } else tell(e.message);
  } finally {
    if (button) button.disabled = false;
  }
}

function openDialog(title, content) {
  modal.innerHTML = `<div class="section-head"><h2 id="dialogTitle">${title}</h2><button type="button" class="icon-button" aria-label="Kapat" onclick="modal.close()">${icon("x")}</button></div>${content}`;
  localize(modal);
  modal.showModal();
}
let toastTimer;
function tell(text) {
  clearTimeout(toastTimer);
  toast.textContent = text;
  localize(toast);
  toast.classList.add("visible");
  toastTimer = setTimeout(() => {
    toast.classList.remove("visible");
    toast.textContent = "";
  }, 4000);
}

// Filtreler adreste durur; böylece sonuç listesi paylaşılabilir ve geri tuşu çalışır.
const query = (key) => new URLSearchParams(location.search).get(key) || "";
const filterBar = (controls) => `<form class="filters" role="search" onsubmit="event.preventDefault()">${controls}</form>`;
const searchField = (label) =>
  `<label class="search"><span>${label}</span><input type="search" name="q" value="${esc(query("q"))}" maxlength="80" placeholder="Ara…"></label>`;
const selectField = (name, label, options, all = "Tümü") =>
  `<label><span>${label}</span><select name="${name}"><option value="">${all}</option>${options.map((x) => `<option value="${esc(x)}"${query(name) === x ? " selected" : ""}>${x}</option>`).join("")}</select></label>`;
const checkField = (name, label) =>
  `<label class="check"><input type="checkbox" name="${name}" value="1"${query(name) ? " checked" : ""}> ${label}</label>`;
function filterChanged(bar) {
  const params = new URLSearchParams(location.search);
  for (const c of bar.elements) {
    if (!c.name) continue;
    const value = c.type === "checkbox" ? (c.checked ? "1" : "") : c.value.trim();
    if (value) params.set(c.name, value);
    else params.delete(c.name);
  }
  const text = params.toString();
  history.replaceState(history.state, "", location.pathname + (text ? "?" + text : ""));
  showResults();
}
main.addEventListener("input", (e) => {
  const bar = e.target.closest(".filters");
  if (bar) filterChanged(bar);
});
function clearFilters() {
  const tab = query("tab");
  history.replaceState(history.state, "", location.pathname + (tab ? "?tab=" + encodeURIComponent(tab) : ""));
  render();
}
const filtered = () => [...new URLSearchParams(location.search).keys()].some((key) => key !== "tab");
const count = (n) => `<div class="result-count"><span>${n} sonuç</span>${filtered() ? btn("Filtreleri temizle", "clearFilters()", "link") : ""}</div>`;
const noMatch = () => empty("Sonuç bulunamadı", "Aramayı kısalt veya filtreleri temizle.");

const norm = (s) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");
// Bir harfi eksik, fazla, yanlış veya yer değiştirmiş kelimeyi de eşleştir.
function nearWord(a, b) {
  if (a === b) return true;
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i + Number(a.length > b.length)) === b.slice(i + Number(b.length > a.length));
  return (
    a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}
// Önce tam eşleşenler; hiç yoksa yazım hatasına yakın olanlar. Arama iki dilde de çalışır.
function search(items, texts) {
  const terms = norm(query("q")).split(/\s+/).filter(Boolean);
  if (!terms.length) return items;
  const indexed = items.map((item) => {
    const values = texts(item).filter(Boolean);
    return [item, norm([...values, ...values.map(enKey)].join(" "))];
  });
  const exact = indexed.filter(([, text]) => terms.every((t) => text.includes(t)));
  const found = exact.length
    ? exact
    : indexed.filter(([, text]) => {
        const words = text.split(/[^\p{L}\p{N}]+/u);
        return terms.every((t) => words.some((w) => nearWord(t, w)));
      });
  return found.map(([item]) => item);
}
