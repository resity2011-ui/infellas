// Türkçe metin aynı zamanda çeviri anahtarıdır; burada olmayan metin olduğu gibi kalır.
const english = new Map(
  Object.entries({
    "Çok fazla deneme yapıldı. Biraz sonra tekrar dene.": "Too many attempts. Try again shortly.",
    "Bu işlem için yetkin yok.": "You don’t have permission to do this.",
    "İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.":
      "That didn’t work. Check your connection and try again.",
    "Bu başvuru artık değerlendirilemiyor.": "This application can no longer be reviewed.",
    "E-posta": "Email",
    "Gizlilik politikası": "Privacy policy",
    "Önce giriş yaptığın hizmette e-posta adresini doğrula.":
      "Verify your email address with the service you’re signing in with first.",
    "Giriş tamamlanamadı. Tekrar dene.": "Sign-in didn’t finish. Try again.",
    "Yükleniyor…": "Loading…",
    "Devam etmek için giriş yap.": "Log in to continue.",
    "Sil": "Delete",
    "Silmek için tekrar bas": "Press again to delete",
    "Silindi": "Deleted",
    "Henüz güncelleme yok.": "No updates yet.",
    "Henüz yorum yok.": "No comments yet.",
    "Henüz mesaj yok.": "No messages yet.",
    "Henüz yanıt yok.": "No replies yet.",
    "Henüz görev yok.": "No tasks yet.",
    "Henüz not yok.": "No notes yet.",
    "Henüz dosya yok.": "No files yet.",
    "Takvim boş.": "The calendar is empty.",
    "Yorum yapmak için giriş yap": "Log in to comment",
    "Yanıtlamak için giriş yap": "Log in to reply",
    "Başvurular, mesajlar, yorumlar ve çalışma alanı da kalıcı olarak silinir.":
      "Its applications, messages, comments and workspace are also deleted permanently.",
    "Gönderildi": "Sent",
    "Konu silindi": "Topic deleted",
    "Başvurun kabul edildi.": "Your application was accepted.",
    "Başvurun reddedildi.": "Your application was declined.",
    "Yeni mesajın var.": "You have a new message.",
    "Ekibinden yeni mesaj var.": "Your team sent a new message.",
    "Konuna yanıt geldi.": "Your topic has a new reply.",
    "Etkinlik ekle": "Add an event",
    "Etkinlik adı": "Event name",
    "Yer veya çevrim içi": "Location or online",
    "Etkinlik eklendi": "Event added",
    "Etkinlik silindi": "Event deleted",
    "Etkinlik sayfası": "Event page",
    "Etkinliğe katıl": "Join event",
    "Katılımın iptal edildi": "You left the event",
    "Etkinlik takvimine eklendi": "Added to your workspace calendar",
    "Bu kayıt artık yok veya değiştirme yetkin yok.":
      "This item no longer exists, or you can’t change it.",
    "Bu kayıt artık yok veya silme yetkin yok.":
      "This item no longer exists, or you can’t delete it.",
    "Sayfa bulunamadı": "Page not found",
    "Giriş yöntemleri yüklenemedi. Bağlantını kontrol edip sayfayı yenile.":
      "Sign-in options couldn’t be loaded. Check your connection and refresh the page.",
    "İletişim": "Contact",
    "Bu üye henüz GitHub veya LinkedIn bağlantısı eklemedi.":
      "This member hasn’t added a GitHub or LinkedIn link yet.",
    "İçeriğe geç": "Skip to content",
    "Infellas ana sayfası": "Infellas home",
    "Ana menü": "Main navigation",
    "Menüyü aç": "Open menu",
    "Menüyü kapat": "Close menu",
    "Kapat": "Close",
    "Ekip bul": "Find a team",
    "Fırsatlar": "Opportunities",
    "Giriş yap": "Log in",
    "Tümünü gör": "View all",
    "Ekip arkadaşı arayanlar": "Teams looking for talent",
    "Çalışma alanı": "Workspace",
    "Bildirimler": "Notifications",
    "Etkinlikler": "Events",
    "Profil": "Profile",
    "Ara…": "Search…",
    "Kategori": "Category",
    "Aşama": "Stage",
    "Tümü": "All",
    "Filtreleri temizle": "Clear filters",
    "Tarım": "Agriculture",
    "Eğitim": "Education",
    "Sağlık": "Health",
    "Enerji": "Energy",
    "İş dünyası": "Business",
    "Turizm": "Travel",
    "Fikir": "Idea",
    "Prototip": "Prototype",
    "Yayında": "Live",
    "Kurucu ortak": "Co-founder",
    "Uzaktan": "Remote",
    "Hibrit": "Hybrid",
    "Ofiste": "On-site",
    "Takip et": "Follow",
    "Takiptesin": "Following",
    "Kaydet": "Save",
    "Kaydedildi": "Saved",
    "Alan": "Industry",
    "Çalışma biçimi": "Work arrangement",
    "Yorum yap": "Comment",
    "Güncelleme": "Update",
    "Yorum": "Comment",
    "Yanıt": "Reply",
    "Ekip üyesi": "Team member",
    "Becerilerime uygun": "Skill matches",
    "Başvurularım": "My applications",
    "Gelen başvurular": "Received applications",
    "Kabul et": "Accept",
    "Reddet": "Decline",
    "Kabul edildi": "Accepted",
    "Reddedildi": "Declined",
    "Mesajlar": "Messages",
    "İncelemede": "Under review",
    "Başvuruyu geri çek": "Withdraw application",
    "Ekibe nasıl katkı sağlarsın?": "How can you contribute to the team?",
    "Başvuru gönder": "Apply",
    "Ekip mesajları": "Team messages",
    "Mesajın": "Your message",
    "Gönder": "Send",
    "Büyüme": "Growth",
    "Tasarım": "Design",
    "Teknoloji": "Technology",
    "Finans": "Finance",
    "Soru": "Question",
    "Tartışma": "Discussion",
    "Çözüldü": "Solved",
    "Başlık": "Title",
    "Açıklama": "Description",
    "Etiketler": "Tags",
    "Çözüldü olarak işaretle": "Mark as solved",
    "Yanıtın": "Your reply",
    "Yanıtla": "Reply",
    "Ad soyad": "Full name",
    "Profili düzenle": "Edit profile",
    "Deneyim": "Experience",
    "Alanlar": "Interests",
    "Beceriler": "Skills",
    "Çıkış yap": "Log out",
    "Takip ettiklerim": "Following",
    "Çalışma alanları": "Areas of interest",
    "Haftalık uygunluk": "Weekly availability",
    "Fotoğraf bağlantısı": "Photo URL",
    "Görevler": "Tasks",
    "Görev ilerlemesi": "Task progress",
    "Yeni görev": "New task",
    "Yeni not": "New note",
    "Takvim": "Calendar",
    "Etkinlik": "Event",
    "Dosyalar": "Files",
    "Dosya bağlantısı": "File URL",
    "Tarih": "Date",
    "Ekle": "Add",
    "Yarışmalar": "Competitions",
    "Tümünü okundu işaretle": "Mark all as read",
    "Yeni ekip başvurusu aldın.": "You received a new team application.",
    "Teknoloji yarışmalarını ve güncel kategorileri resmî sitede incele.":
      "Check the official site for technology competitions and current categories.",
    "Program, mentorluk, ofis desteği ve başvuru koşullarını merkezin resmî sitesinden kontrol et.":
      "Check the center’s website for programs, mentoring, office space and eligibility.",
    "Güncel kuluçka programlarını, altyapı desteklerini ve başvuru koşullarını resmî siteden incele.":
      "Check the official site for current incubation programs, infrastructure support and eligibility.",
    "Yarışma": "Competition",
    "Hibe": "Grant",
    "Merkez": "Hub",
    "Merkezler": "Hubs",
    "Katılımı iptal et": "Cancel registration",
    "Kayıt kaldırıldı": "Removed from saved items",
    "Takipten çıktın": "Unfollowed",
    "Paylaşıldı": "Posted",
    "Profil güncellendi": "Profile updated",
    "Eklendi": "Added",
    "Bildirimler okundu": "Notifications marked as read",
    "Zorunlu alanları doldur.": "Complete the required fields.",
    "Dil seç": "Choose language",
    "İngilizce": "English",
    "Türkçe": "Turkish",
    "Yönetim paneli": "Admin panel",
    "Özet": "Overview",
    "Üyeler": "Members",
    "Yorumlar": "Comments",
    "Başvurular": "Applications",
    "Son eklenenler": "Latest activity",
    "Dönem": "Period",
    "Son 7 gün": "Last 7 days",
    "Son 30 gün": "Last 30 days",
    "Son 12 hafta": "Last 12 weeks",
    "Yeni üyeler": "New members",
    "Yeni başvurular": "New applications",
    "Topluluk paylaşımları": "Community posts",
    "Bu dönemde kayıt yok.": "Nothing in this period.",
    "Tablo olarak göster": "Show as a table",
    "Gün": "Day",
    "Hafta": "Week",
    "Sayı": "Count",
    "Başvuru sonuçları": "Application outcomes",
    "Günler arasında gezinmek için sol ve sağ ok tuşlarını kullan.":
      "Use the left and right arrow keys to move between days.",
    "Grafikler için veritabanı güncellemesi bekleniyor.":
      "Charts are waiting for a database update.",
    "Listede ara": "Search this list",
    "Sayfada aç": "Open on the site",
    "Katılım": "Joined",
    "Yönetici": "Admin",
    "Engelli": "Blocked",
    "Engelle": "Block",
    "Engeli kaldır": "Unblock",
    "Üye engellendi": "Member blocked",
    "Engel kaldırıldı": "Member unblocked",
    "Engellenen üye siteyi okuyabilir ama yeni bir şey yazamaz. Eski içeriği kalır, onu ayrıca silebilirsin.":
      "A blocked member can read the site but can’t post anything new. Their existing content stays; you can delete it separately.",
    "Yarışma ve destekleri takip et, startup’ını tanıt, ekibini kur ve diğer kuruculara soru sor.":
      "Track competitions and funding, present your startup, build your team and ask other founders.",
    "Startup’lar": "Startups",
    "Startup’ın için fırsat, ekip ve geri bildirim bul":
      "Find opportunities, teammates and feedback for your startup",
    "Startup’ın için fırsat, ekip ve geri bildirim.":
      "Opportunities, teammates and feedback for your startup.",
    "Startup’ın için fırsat, ekip ve geri bildirim":
      "Opportunities, teammates and feedback for your startup",
    "Alt menü": "Footer",
    "Sayfa yolu": "Breadcrumb",
    "Veriler yüklenemedi": "Couldn’t load the data",
    "Bağlantını kontrol edip tekrar dene.": "Check your connection and try again.",
    "Tekrar dene": "Try again",
    "(isteğe bağlı)": "(optional)",
    "Sonuç bulunamadı": "No matches",
    "Aramayı kısalt veya filtreleri temizle.": "Try fewer keywords or clear the filters.",
    "Startup’ına uygun destek çağrılarını kurumun duyurularından kontrol et.":
      "Check the agency’s announcements for funding calls that fit your startup.",
    "İstanbul": "Istanbul",
    "Hibe ve destekler": "Grants and funding",
    "Startup’ını tanıt": "Present your startup",
    "Ne çözdüğünü anlat, güncelleme paylaş, geri bildirim al.":
      "Say what you solve, post updates and get feedback.",
    "Ekibini kur": "Build your team",
    "Açık rol yayımla veya sana uyan bir ekibe başvur.":
      "Post an open role or apply to a team that suits you.",
    "Kuruculara sor": "Ask founders",
    "Takıldığın konuyu sor, benzer yoldan geçenlerden yanıt al.":
      "Ask about what’s blocking you and hear from people who’ve been there.",
    "Fırsatlara bak": "Browse opportunities",
    "Startup’ını ekle": "Add your startup",
    "Başvuru kaynakları": "Where to apply",
    "Infellas’ta neler yapabilirsin?": "What can you do on Infellas?",
    "Yeni startup’lar": "New startups",
    "Forumda son konular": "Latest forum topics",
    "Yaklaşan etkinlikler": "Upcoming events",
    "Yarışma, destek ve merkezlerin resmî kaynakları. Koşullar ve tarihler için kurumun kendi sitesine bak.":
      "Official sources for competitions, funding and hubs. Check each organisation’s own site for dates and requirements.",
    "Fırsat türü": "Opportunity type",
    "Kurum, tür veya şehir": "Organisation, type or city",
    "Başvuru tarihi ve koşulları bu sayfada yer almıyor. Güncel bilgi resmî sitededir.":
      "This page doesn’t list deadlines or requirements. The official site has current information.",
    "Resmî siteye git": "Go to the official site",
    "Üyelerin eklediği yaklaşan etkinlikler.": "Upcoming events added by members.",
    "Yaklaşan etkinlik yok": "No upcoming events",
    "Bildiğin bir etkinlik varsa ekleyebilirsin.": "If you know of one, you can add it.",
    "Bağlantı": "Link",
    "Etkinliği yayımla": "Publish event",
    "Üyelerin üzerinde çalıştığı startup’lar.": "Startups our members are working on.",
    "Ad, konu veya beceri": "Name, topic or skill",
    "Açık rolü olanlar": "With an open role",
    "Henüz startup eklenmedi": "No startups yet",
    "İlk startup’ı sen tanıtabilirsin.": "You can be the first to present yours.",
    "Güncellemeleri bildirim olarak alacaksın": "You’ll be notified about updates",
    "Tanıtım veya demo": "Presentation or demo",
    "Güncellemeler": "Updates",
    "Güncelleme paylaş": "Post an update",
    "Kurucu": "Founder",
    "Açık rol": "Open role",
    "Başvuruları gör": "View applications",
    "Rolü incele": "View role",
    "Yönet": "Manage",
    "Startup’ı düzenle": "Edit startup",
    "Çalışma alanını aç": "Open workspace",
    "Startup’ın adı": "Startup name",
    "Hangi sorunu, kimin için çözüyorsun?": "What problem do you solve, and for whom?",
    "Aradığın rol": "Role you’re looking for",
    "Örneğin kurucu ortak veya tasarımcı. Boş bırakırsan başvuru alınmaz.":
      "For example co-founder or designer. Leave empty to take no applications.",
    "Aradığın beceri": "Skill you’re looking for",
    "Bağlantılar": "Links",
    "Logo veya kapak görseli bağlantısı": "Logo or cover image URL",
    "Tanıtım veya demo bağlantısı": "Presentation or demo URL",
    "Herkes görebilir. Bilgileri sonra değiştirebilirsin.":
      "Anyone can see it. You can change the details later.",
    "Startup’ı yayımla": "Publish startup",
    "Startup’ın yayında": "Your startup is live",
    "Startup güncellendi": "Startup updated",
    "Startup’ı sil": "Delete startup",
    "Startup silindi": "Startup deleted",
    "Açık roller": "Open roles",
    "Henüz bir role başvurmadın": "You haven’t applied for a role yet",
    "Açık rolleri inceleyip sana uyan bir ekibe başvurabilirsin.":
      "Browse the open roles and apply to a team that suits you.",
    "Açık rollere bak": "Browse open roles",
    "Henüz başvuru gelmedi": "No applications yet",
    "Startup’ına açık rol eklediğinde başvurular burada görünür.":
      "Applications appear here once your startup has an open role.",
    "Şu an açık rol yok": "No open roles right now",
    "Ekip arkadaşı arıyorsan startup’ını ekleyip açık rol yayımlayabilirsin.":
      "Looking for teammates? Add your startup and post an open role.",
    "Açık rol yayımla": "Post an open role",
    "Rol, beceri veya startup": "Role, skill or startup",
    "Rol türü": "Role type",
    "Açık rolleri incele veya startup’ın için ekip arkadaşı ara.":
      "Browse open roles or look for teammates for your startup.",
    "Tanıtım": "About",
    "Açık rol yok": "No open role",
    "Beceri": "Skill",
    "Startup hakkında": "About the startup",
    "Başvur": "Apply",
    "Başvurmak ve ekiple yazışmak için giriş yap.": "Log in to apply and message the team.",
    "Başvurun": "Your application",
    "Profilin başvurunla birlikte startup’ın kurucusuna gösterilir.":
      "The founder sees your profile along with your application.",
    "Bu startup şu an başvuru almıyor.": "This startup isn’t taking applications right now.",
    "Başvurunu geri çektin": "You withdrew your application",
    "Başvurun gönderildi": "Application sent",
    "Sorunu sor, diğer kurucuların deneyimlerinden öğren.":
      "Ask questions and learn from other founders.",
    "Forum kategorileri": "Forum categories",
    "Başlık, içerik veya etiket": "Title, content or tag",
    "Sırala": "Sort by",
    "En çok oy alan": "Most votes",
    "Yanıtsız": "Unanswered",
    "En yeni": "Newest",
    "Henüz konu açılmadı": "No topics yet",
    "İlk soruyu sen sorabilirsin.": "You can ask the first question.",
    "Konu aç": "New topic",
    "Tür": "Type",
    "Virgülle ayır.": "Separate with commas.",
    "Konuyu yayımla": "Publish topic",
    "Konun yayında": "Your topic is live",
    "Yararlı": "Helpful",
    "Çözüldü işaretini kaldır": "Mark as unsolved",
    "Yanıtlar": "Replies",
    "Startup’ına yorum yapıldı.": "Someone commented on your startup.",
    "Takip ettiğin startup’ta güncelleme var.": "A startup you follow posted an update.",
    "Okunmadı": "Unread",
    "Henüz bildirimin yok": "No notifications yet",
    "Başvuru, mesaj ve yanıtlar burada görünür.": "Applications, messages and replies appear here.",
    "Henüz bir ekibin yok": "You don’t have a team yet",
    "Startup’ını eklediğinde veya bir ekibe kabul edildiğinde görev, not ve mesajlar burada açılır.":
      "Tasks, notes and messages open here once you add a startup or a team accepts you.",
    "Startup sayfası": "Startup page",
    "Startup seç": "Choose a startup",
    "Notlar": "Notes",
    "Startup’larım": "My startups",
    "Kaydettiğim fırsatlar": "Saved opportunities",
    "Kaydettiğin fırsat yok": "No saved opportunities",
    "Takip ettiğin startup yok": "You aren’t following any startups",
    "Startup’lara bak": "Browse startups",
    "Henüz startup eklemedin": "You haven’t added a startup yet",
    "Henüz kendini tanıtmadın.": "You haven’t introduced yourself yet.",
    "Profil bölümleri": "Profile sections",
    "Kısa tanıtım": "Short bio",
    "Ayarlar": "Settings",
    "Hesap bilgileri": "Account details",
    "Giriş yöntemi": "Sign-in method",
    "E-posta adresini diğer üyeler göremez.": "Other members can’t see your email address.",
    "Profili görüntüle ve düzenle": "View and edit profile",
    "Dil": "Language",
    "Güvenlik": "Security",
    "Ortak bir bilgisayarda oturumun açık kaldıysa diğer bütün cihazlardaki oturumları kapatabilirsin.":
      "If you stayed logged in on a shared computer, you can end your sessions on every other device.",
    "Diğer cihazlardan çıkış yap": "Log out of other devices",
    "Diğer cihazlardaki oturumlar kapatıldı": "Logged out of your other devices",
    "Gizlilik": "Privacy",
    "Hangi verileri sakladığımızı ve hesabını nasıl sildirebileceğini gizlilik politikasında bulabilirsin.":
      "The privacy policy explains what we store and how to have your account deleted.",
    "Infellas’a giriş yap": "Log in to Infellas",
    "Hesabın yoksa ilk girişte oluşturulur.":
      "If you don’t have an account, one is created when you first log in.",
    "Bağlantı hatalı olabilir veya içerik kaldırılmış olabilir.":
      "The link may be wrong, or the content may have been removed.",
    "Ana sayfaya dön": "Back to home",
    "Bütün bildirimler": "All notifications",
    "Hesap menüsü": "Account menu",
    "Verilere ulaşılamadı. Bağlantını kontrol et.": "Couldn’t load the data. Check your connection.",
    "Giriş yaptın": "You’re logged in",
    "Çıkış yaptın": "You’re logged out",
    "Yorumlar, güncellemeler, forum ve etkinlikler": "Comments, updates, forum and events",
    "Startup alanları": "Startup industries",
    "Startup aşamaları": "Startup stages",
    "Henüz içerik yok": "Nothing here yet",
    "Startup silinince başvuruları, mesajları, yorumları ve çalışma alanı da kalıcı olarak silinir.":
      "Deleting a startup permanently deletes its applications, messages, comments and workspace too.",
    "Başvuru metni ve mesajlar yalnızca başvuran ile startup sahibine açıktır, burada gösterilmez.":
      "Application text and messages are only open to the applicant and the startup’s owner, so they aren’t shown here.",
    "Yönetim bölümleri": "Admin sections",
    "Bu startup’a zaten başvurdun.": "You’ve already applied to this startup.",
    "En fazla 10 startup ekleyebilirsin.": "You can add up to 10 startups.",
  }),
);

let language = "en";
try {
  const saved = localStorage.getItem("infounder-locale");
  if ((saved || navigator.language).startsWith("tr")) language = "tr";
} catch {}
const enKey = (s) => english.get(s) || s;
const plural = (one, many) => (n) => n + " " + (n === "1" ? one : many);
const formats = [
  [/^(\d+) sonuç$/, plural("result", "results")],
  [/^(\d+) yanıt$/, plural("reply", "replies")],
  [/^(\d+) katılımcı$/, plural("attendee", "attendees")],
  [/^(\d+) startup$/, plural("startup", "startups")],
  [/^(\d+) konu$/, plural("topic", "topics")],
  [/^(\d+) engelli$/, (n) => n + " blocked"],
  [/^(\d+) incelemede$/, (n) => n + " pending"],
  [/^(\d+) yaklaşan$/, (n) => n + " upcoming"],
  [/^(\d+\/\d+) tamamlandı$/, (n) => n + " done"],
  [/^Önceki dönem (\d+)$/, (n) => "Previous period " + n],
  [/^Bildirimler, (\d+) okunmamış$/, (n) => "Notifications, " + n + " unread"],
];
function translate(s) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)))
    return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(s));
  if (language === "tr") return s;
  if (english.has(s)) return english.get(s);
  for (const [pattern, format] of formats) {
    const found = s.match(pattern);
    if (found) return format(...found.slice(1));
  }
  // "Yarışma · Ankara" gibi birleşik satırlarda her parçayı ayrı çevir.
  if (!/(^|\s)·(\s|$)/.test(s)) return s;
  return s.replace(/[^·]+/g, (part) => part.replace(part.trim(), translate));
}
// Her düğümün Türkçe aslını sakla; dil değişince sayfa ve yazılmakta olan formlar yeniden kurulmaz.
const sourceLabels = new WeakMap();
function localize(root) {
  function apply(node, key, raw, write) {
    if (!raw?.trim()) return;
    const cache = sourceLabels.get(node) || {};
    let entry = cache[key];
    if (!entry || entry.last !== raw) {
      entry = cache[key] = { key: raw.trim() };
      sourceLabels.set(node, cache);
    }
    const next = raw.replace(raw.trim(), () => translate(entry.key));
    entry.last = next;
    if (raw !== next) write(next);
  }
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const n = nodes.currentNode;
    if (!n.parentElement.closest("textarea,script,style,svg,noscript,[translate=no]")) apply(n, "text", n.data, (v) => (n.data = v));
  }
  for (const el of [root, ...root.querySelectorAll("[aria-label],[alt],[placeholder]")])
    for (const k of ["aria-label", "alt", "placeholder"])
      if (el.hasAttribute?.(k)) apply(el, k, el.getAttribute(k), (v) => el.setAttribute(k, v));
}
function syncLanguage() {
  document.documentElement.lang = language;
  for (const group of document.querySelectorAll(".language")) {
    group.hidden = false;
    for (const button of group.querySelectorAll("[data-lang]"))
      button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
}
document.addEventListener("click", (event) => {
  const button = event.target.closest(".language [data-lang]");
  if (!button || button.dataset.lang === language) return;
  language = button.dataset.lang;
  localize(document.body);
  syncLanguage();
  updateTitle();
  try {
    localStorage.setItem("infounder-locale", language);
  } catch {
    tell("Dil tercihi yalnızca bu oturumda geçerli.");
  }
});
