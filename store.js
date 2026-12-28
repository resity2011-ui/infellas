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
  IF429: "Çok fazla deneme yapıldı. Biraz sonra tekrar dene.",
  PT429: "En fazla 10 proje açabilirsin.",
};
function unwrap({ data, error }) {
  if (error)
    throw new Error(failures[error.code] || "İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.");
  return data;
}
// Yeni tablolar henüz kurulmadıysa site yine açılsın.
const optional = (result) =>
  ["PGRST205", "42P01"].includes(result.error?.code) ? [] : unwrap(result);
const withAuthor = "*, author:profiles(name, img)";
// Yönetici mi? Hesap başına bir kez sorulur. Yetkiyi yine her istekte veritabanı denetler.
let adminCheck = {};
const store = {
  async isAdmin(user) {
    if (adminCheck.user === user) return adminCheck.admin;
    const { data, error } = await db.rpc("is_admin");
    // PGRST202: yönetim SQL'i henüz çalıştırılmadı.
    if (error && error.code !== "PGRST202") return false;
    adminCheck = { user, admin: !!data };
    return adminCheck.admin;
  },
  async block(member, block) {
    unwrap(await db.rpc("admin_block", { member, block }));
  },
  // view: açık sayfa ve içeriğinin numarası; yalnızca o sayfanın yorum, mesaj ve kayıtları okunur.
  async load(view) {
    const { session } = unwrap(await db.auth.getSession());
    const user = session?.user.id;
    const mine = (table, columns) =>
      user ? db.from(table).select(columns).then(optional) : [];
    const [rows, applications, profile, topics, events, notifications, marks, offers, going, admin] = await Promise.all([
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
      db
        .from("topics")
        .select(withAuthor + ", answers(count)")
        .order("id", { ascending: false })
        .limit(200)
        .then(optional),
      db
        .from("events")
        .select(withAuthor)
        .gte("day", today())
        .order("day")
        .limit(100)
        .then(optional),
      user
        ? db
            .from("notifications")
            .select("*, project:projects(name), topic:topics(name)")
            .order("id", { ascending: false })
            .limit(50)
            .then(optional)
        : [],
      mine("marks", "project_id, kind"),
      mine("saved_offers", "offer"),
      mine("event_members", "event_id"),
      user ? store.isAdmin(user) : false,
    ]);
    const projects = rows.map((row) => {
      const mine = row.owner_id === user;
      const own = applications.find((a) => a.project_id === row.id && a.applicant_id === user);
      return {
        ...row,
        mine,
        application: own?.id,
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
    for (const event of events) event.going = going.some((g) => g.event_id === event.id);
    return {
      user: profile && user,
      profile,
      projects,
      topics,
      events,
      notifications,
      marks,
      offers,
      admin,
      detail: { view, ...(await store.detail(view, user, projects, admin)) },
    };
  },
  async detail({ page, id }, user, projects, admin) {
    // En yeni 200 kaydı eskiden yeniye sırala.
    const latest = async (table, filter) =>
      (
        await filter(db.from(table).select(withAuthor))
          .order("id", { ascending: false })
          .limit(200)
          .then(optional)
      ).reverse();
    if (page === "project") return { posts: await latest("posts", (q) => q.eq("project_id", id)) };
    if (page === "topic")
      return {
        answers: await latest("answers", (q) => q.eq("topic_id", id)),
        votes: user ? await db.from("topic_votes").select("topic_id").eq("topic_id", id).then(optional) : [],
      };
    if (page === "job" && user)
      return {
        messages: await latest("messages", (q) => q.eq("project_id", id).not("application_id", "is", null)),
      };
    if (page === "admin" && admin) {
      const recent = (table, more = "") =>
        db.from(table).select(withAuthor + more).order("id", { ascending: false }).limit(200).then(unwrap);
      const [stats, report, members, requests, posts, topics, answers, events] = await Promise.all([
        db.rpc("admin_stats").then(unwrap),
        // Grafiklerin SQL'i henüz çalıştırılmadıysa panelin geri kalanı yine açılsın.
        db.rpc("admin_report").then((r) => (r.error?.code === "PGRST202" ? null : unwrap(r))),
        db.rpc("admin_members").then(unwrap),
        db.rpc("admin_applications").then(unwrap),
        recent("posts", ", project:projects(name)"),
        recent("topics"),
        recent("answers", ", topic:topics(name)"),
        recent("events"),
      ]);
      return { stats, report, members, requests, posts, topics, answers, events };
    }
    if (page === "work" && user) {
      const team = projects.filter((q) => q.mine || q.decision === decisions.accepted);
      const project = (team.find((q) => q.id === id) || team[0])?.id;
      if (!project) return {};
      const [items, messages] = await Promise.all([
        latest("work_items", (q) => q.eq("project_id", project)),
        latest("messages", (q) => q.eq("project_id", project).is("application_id", null)),
      ]);
      return { items, messages };
    }
    return {};
  },
  // Ortak tablolara kayıt ekle, değiştir, sil. Yetkiyi veritabanı denetler.
  async add(table, row) {
    return unwrap(await db.from(table).insert(row).select("id").single()).id;
  },
  async set(table, id, d) {
    if (!unwrap(await db.from(table).update(d).eq("id", id).select("id")).length)
      throw new Error("Bu kayıt artık yok veya değiştirme yetkin yok.");
  },
  async remove(table, id) {
    if (!unwrap(await db.from(table).delete().eq("id", id).select("id")).length)
      throw new Error("Bu kayıt artık yok veya silme yetkin yok.");
  },
  // Beğeni, kaydetme, takip, oy ve katılım: satır varsa açık, yoksa kapalı.
  async toggle(table, row, on) {
    unwrap(
      on
        ? await db.from(table).upsert(row, { onConflict: "user_id," + Object.keys(row), ignoreDuplicates: true })
        : await db.from(table).delete().match(row),
    );
  },
  async read(id) {
    const query = db.from("notifications").update({ read: true }).eq("read", false);
    unwrap(await (id ? query.eq("id", id) : query));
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
