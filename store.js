// Ortak veri katmanı. Yetki kuralları burada değil, supabase/migrations içindeki veritabanı kurallarındadır.
const db =
  config.url && config.key && location.protocol !== "file:"
    ? // Google ve GitHub'dan ?code= ile dönülür; adresin # kısmı sayfa yönlendirmesine kalır.
      supabase.createClient(config.url, config.key, { auth: { flowType: "pkce" } })
    : null;
const sharedOffset = 1000; // Örnek projelerin sıra numaralarıyla çakışmayan adresler
const profileKeys = ["name", "bio", "skill", "area", "hours", "exp", "github", "linkedin", "img"];
// Başvuruda iki tarafın birbirine gösterilen profil alanları
const contactKeys = "name, bio, skill, area, exp, hours, github, linkedin";
const decisions = { accepted: "Kabul edildi", rejected: "Reddedildi" };
const failures = {
  invalid_credentials: "E-posta veya şifre hatalı.",
  user_already_exists: "Bu e-postayla bir hesap var. Giriş yapmayı dene.",
  email_exists: "Bu e-postayla bir hesap var. Giriş yapmayı dene.",
  weak_password: "Daha güçlü bir şifre seç.",
  email_not_confirmed: "Önce e-postana gelen bağlantıyla hesabını doğrula.",
  over_email_send_rate_limit: "Çok fazla deneme yapıldı. Biraz sonra tekrar dene.",
  over_request_rate_limit: "Çok fazla deneme yapıldı. Biraz sonra tekrar dene.",
  23505: "Bu projeye zaten başvurdun.",
  42501: "Bu işlem için yetkin yok.",
  PT429: "En fazla 10 proje açabilirsin.",
};
function unwrap({ data, error }) {
  if (error)
    throw new Error(failures[error.code] || "İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.");
  return data;
}
const store = {
  async load() {
    const { session } = unwrap(await db.auth.getSession());
    const user = session?.user.id;
    const [rows, applications, profile] = await Promise.all([
      db
        .from("projects")
        .select("*, owner:profiles(name, img)")
        .order("id", { ascending: false })
        .then(unwrap),
      user
        ? db
            .from("applications")
            .select(`*, applicant:profiles(${contactKeys}), project:projects(owner:profiles(${contactKeys}))`)
            .order("id")
            .then(unwrap)
        : [],
      user
        ? db.from("profiles").select("*").eq("id", user).maybeSingle().then(unwrap)
        : null,
    ]);
    const projects = rows.map((row) => {
      const mine = row.owner_id === user;
      const own = applications.find((a) => a.project_id === row.id && a.applicant_id === user);
      return {
        ...row,
        mine,
        status: own?.text,
        decision: decisions[own?.status],
        contact: own?.status === "accepted" ? own.project.owner : null,
        applications: mine ? applications.filter((a) => a.project_id === row.id) : [],
      };
    });
    // GitHub'da adını yazmamış üyeye veritabanı "Infellas" adını verir; yerine kullanıcı adını koy.
    const login = session?.user.user_metadata.user_name;
    if (profile?.name === "Infellas" && login) {
      await store.updateProfile(user, { name: login });
      profile.name = login;
    }
    return { user: profile && user, profile, projects };
  },
  async signUp({ name, email, password }) {
    const data = unwrap(await db.auth.signUp({ email, password, options: { data: { name } } }));
    return !!data.session;
  },
  async signIn({ email, password }) {
    unwrap(await db.auth.signInWithPassword({ email, password }));
  },
  // Supabase'de açık olan giriş yöntemleri; kapalı olanlar sayfada gösterilmez.
  async methods() {
    const response = await fetch(config.url + "/auth/v1/settings", { headers: { apikey: config.key } });
    if (!response.ok) throw new Error(response.status);
    const { google, github, email } = (await response.json()).external;
    return { google, github, email };
  },
  async oauth(provider) {
    unwrap(
      await db.auth.signInWithOAuth({
        provider,
        options: { redirectTo: new URL("./", location.href.split(/[?#]/)[0]).href },
      }),
    );
  },
  async signOut() {
    unwrap(await db.auth.signOut({ scope: "local" }));
  },
  async publish(d) {
    return unwrap(await db.from("projects").insert(d).select("id").single()).id;
  },
  async apply(project, text) {
    unwrap(await db.from("applications").insert({ project_id: project, text }));
  },
  async withdraw(project, user) {
    unwrap(await db.from("applications").delete().eq("project_id", project).eq("applicant_id", user));
  },
  async decide(application, yes) {
    const changed = unwrap(
      await db
        .from("applications")
        .update({ status: yes ? "accepted" : "rejected" })
        .eq("id", application)
        .select("id"),
    );
    // Başvuru bu arada geri çekilmiş veya yetki yoksa hiçbir satır değişmez.
    if (!changed.length) throw new Error("Bu başvuru artık değerlendirilemiyor.");
  },
  async updateProfile(user, d) {
    unwrap(await db.from("profiles").update(d).eq("id", user));
  },
};
