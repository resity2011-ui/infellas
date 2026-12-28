// Turkish labels are stable keys. Options keep their original values in storage.
const english = new Map(
  Object.entries({
    "E-posta veya şifre hatalı.":
      "Incorrect email or password.",
    "Bu e-postayla bir hesap var. Giriş yapmayı dene.":
      "An account with this email exists. Try logging in.",
    "Daha güçlü bir şifre seç.":
      "Choose a stronger password.",
    "Önce e-postana gelen bağlantıyla hesabını doğrula.":
      "Confirm your account with the link we emailed you first.",
    "Çok fazla deneme yapıldı. Biraz sonra tekrar dene.":
      "Too many attempts. Try again shortly.",
    "Bu projeye zaten başvurdun.":
      "You’ve already applied to this startup.",
    "Bu işlem için yetkin yok.":
      "You don’t have permission to do this.",
    "İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.":
      "That didn’t work. Check your connection and try again.",
    "Bu başvuru artık değerlendirilemiyor.":
      "This application can no longer be reviewed.",
    "Ortak verilere ulaşılamadı. Bağlantını kontrol et.":
      "Couldn’t load shared data. Check your connection.",
    "Şifre en az 8 karakter olmalı.":
      "Your password must be at least 8 characters.",
    "Şifre (en az 8 karakter)":
      "Password (at least 8 characters)",
    "E-posta":
      "Email",
    "Hesabınla giriş yap.":
      "Log in to your account.",
    "Projeni paylaşmak ve ekiplere başvurmak için hesap oluştur.":
      "Create an account to share your startup and apply to teams.",
    "Hesabın var mı? Giriş yap":
      "Have an account? Log in",
    "Hesabın yok mu? Ücretsiz katıl":
      "No account? Join for free",
    "E-postana gelen bağlantıyla hesabını doğrula, ardından giriş yap.":
      "Confirm your account with the link we emailed you, then log in.",
    "Oturum açıldı":
      "You’re logged in",
    "Projen yayımlandı":
      "Your startup is live",
    "Projelerine henüz başvuru gelmedi.":
      "No applications to your startups yet.",
    "Gizlilik politikası": "Privacy policy",
    "Google ile devam et": "Continue with Google",
    "Önce giriş yaptığın hizmette e-posta adresini doğrula.":
      "Verify your email address with the service you’re signing in with first.",
    "GitHub ile devam et": "Continue with GitHub",
    "Giriş tamamlanamadı. Tekrar dene.":
      "Sign-in didn’t finish. Try again.",
    Belirtilmedi: "Not specified",
    "Yükleniyor…": "Loading…",
    "Devam etmek için giriş yap.": "Log in to continue.",
    "Sil": "Delete",
    "Silmek için tekrar bas": "Press again to delete",
    "Silindi": "Deleted",
    "Yeni projeler": "New startups",
    "Henüz proje yok. İlk projeyi sen paylaş.": "No startups yet. Share the first one.",
    "Henüz açık pozisyon yok.": "No open roles yet.",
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
    "Başvurular ve mesajlar": "Applications and messages",
    "Projeyi düzenle": "Edit startup",
    "Projeyi sil": "Delete startup",
    "Yalnızca kendi projeni düzenleyebilirsin.": "You can only edit your own startup.",
    "Başvurular, mesajlar, yorumlar ve çalışma alanı da kalıcı olarak silinir.": "Its applications, messages, comments and workspace are also deleted permanently.",
    "Proje silindi": "Startup deleted",
    "Proje güncellendi": "Startup updated",
    "Gönderildi": "Sent",
    "Konu silindi": "Topic deleted",
    "Henüz konu açılmadı. İlk soruyu sen sor.": "No topics yet. Ask the first question.",
    "Başvurun kabul edildi.": "Your application was accepted.",
    "Başvurun reddedildi.": "Your application was declined.",
    "Yeni mesajın var.": "You have a new message.",
    "Ekibinden yeni mesaj var.": "Your team sent a new message.",
    "Projene yorum yapıldı.": "Someone commented on your startup.",
    "Takip ettiğin projede güncelleme var.": "A startup you follow posted an update.",
    "Konuna yanıt geldi.": "Your topic has a new reply.",
    "Yeni": "New",
    "Çalışma alanı bir projeyle açılır. Proje oluştur veya bir ekibe katıl.": "A workspace comes with a startup. Create one or join a team.",
    "Etkinlik ekle": "Add an event",
    "Etkinlik adı": "Event name",
    "Yer veya çevrim içi": "Location or online",
    "Bağlantı (isteğe bağlı)": "Link (optional)",
    "Etkinlik eklendi": "Event added",
    "Etkinlik silindi": "Event deleted",
    "Etkinlik sayfası": "Event page",
    "Etkinliğe katıl": "Join event",
    "Katılımın iptal edildi": "You left the event",
    "Etkinlik takvimine eklendi": "Added to your workspace calendar",
    "Yaklaşan etkinlik yok. İlk etkinliği sen ekle.": "No upcoming events. Add the first one.",
    "Öneriler için önce bir proje gerekir.": "Suggestions need a startup first.",
    "Bu kayıt artık yok veya değiştirme yetkin yok.": "This item no longer exists, or you can’t change it.",
    "Bu kayıt artık yok veya silme yetkin yok.": "This item no longer exists, or you can’t delete it.",
    "Sayfa bulunamadı": "Page not found",
    "Bu bağlantı hatalı olabilir veya içerik kaldırılmış olabilir.":
      "The link may be wrong, or the content may have been removed.",
    "Giriş yöntemleri yüklenemedi. Bağlantını kontrol edip sayfayı yenile.":
      "Sign-in options couldn’t be loaded. Check your connection and refresh the page.",
    "En fazla 10 proje açabilirsin.": "You can create up to 10 startups.",
    İletişim: "Contact",
    "Bu üye henüz GitHub veya LinkedIn bağlantısı eklemedi.":
      "This member hasn’t added a GitHub or LinkedIn link yet.",
    "Demo ilan":
      "Demo listing",
    "Başvuru alınmıyor.":
      "Not accepting applications.",
    "Başvurmak için giriş yap":
      "Log in to apply",
    "Bunlardan birini mi aradın?": "Did you mean one of these?",
    "Floopy ile oyna": "Play with Floopy",
    "Floopy ile keşfet": "Explore with Floopy",
    "Floopy’nin seçkisi": "Floopy’s picks",
    "Demo içerikler · Fırsat bilgileri örnektir.": "Demo content · Opportunity details are illustrative.",
    "Başka öneriler göster": "Show more picks",
    "İçeriğe geç": "Skip to content",
    "Infellas ana sayfası": "Infellas home",
    "Ana menü": "Main navigation",
    "Menüyü aç": "Open menu",
    "Menüyü kapat": "Close menu",
    Kapat: "Close",
    Keşfet: "Discover",
    Projeler: "Startups",
    "Ekip bul": "Find a team",
    Fırsatlar: "Opportunities",
    Topluluk: "Community",
    "Giriş yap": "Log in",
    "Ücretsiz katıl": "Join for free",
    "Girişimcilik topluluğu": "Founder community",
    "Fikrini projeye,": "Launch your startup.",
    projeni: "Build",
    "ekibe dönüştür.": "your team.",
    "Infellas’ta projeni paylaş, ekibini kur ve fikrini büyütecek yarışmaları, destekleri ve etkinlikleri keşfet.":
      "Share your startup on Infellas, meet teammates and discover competitions, funding and events to help you grow.",
    "Infellas maskotuyla etkileşime geç": "Interact with the Infellas mascot",
    "Lacivert halkalı Infellas maskotu": "Infellas mascot with a navy ring",
    "Projeleri keşfet": "Explore startups",
    "Proje oluştur": "Create a startup",
    "+ Proje oluştur": "+ Create a startup",
    "Öne çıkan projeler": "Featured startups",
    "Tümünü gör": "View all",
    "Demo projeler ve örnek ekipler": "Demo startups and sample teams",
    "Ekip arkadaşı arayanlar": "Teams looking for talent",
    "Topluluk etkinlikleri": "Community events",
    "Demo takvimi": "Demo calendar",
    "Tarihler örnektir.": "Dates are illustrative.",
    "Bir sonraki adımı birlikte atalım.": "Let’s take the next step together.",
    Araçlar: "Tools",
    "Çalışma alanı": "Workspace",
    "Yapay zekâ asistanı": "AI assistant",
    Bildirimler: "Notifications",
    Etkinlikler: "Events",
    Profil: "Profile",
    Profilim: "My profile",
    "Veriler bu tarayıcıda saklanır": "Data stays in this browser",
    "Alanına ve deneyimine uygun bir proje bul.":
      "Find a startup that fits your interests and experience.",
    "Açık pozisyonları incele ve ekiplerle tanış.":
      "Browse open roles and meet the teams behind them.",
    "Sorularını paylaş, diğer kurucuların deneyimlerinden öğren.":
      "Ask questions and learn from other founders.",
    "Ekibinin görevlerini, notlarını ve takvimini birlikte yönet.":
      "Keep your team’s tasks, notes and calendar in sync.",
    "Fikrini anlat ve ekibinde kimlere ihtiyaç duyduğunu belirt.":
      "Describe your idea and the teammates you need.",
    "Topluluğun seni nasıl göreceğini ve tema rengini düzenle.":
      "Customize your profile and pick an accent color.",
    "Projelerindeki gelişmeleri ve yaklaşan tarihleri izle.":
      "Follow startup updates and upcoming deadlines.",
    "Bu filtreye uygun sonuç yok. Başka bir filtre deneyebilirsin.":
      "No matches. Try a different filter.",
    "Sonuç bulunamadı. Arama metnini kısalt veya filtreleri temizle.":
      "No matches. Try fewer keywords or clear your filters.",
    "Proje veya beceri": "Startup or skill",
    "Ara…": "Search…",
    Kategori: "Category",
    Aşama: "Stage",
    Tümü: "All",
    Kaydedilenler: "Saved",
    "Filtreleri temizle": "Clear filters",
    Tarım: "Agriculture",
    Eğitim: "Education",
    Sağlık: "Health",
    Enerji: "Energy",
    "İş dünyası": "Business",
    Turizm: "Travel",
    Fikir: "Idea",
    Prototip: "Prototype",
    Yayında: "Live",
    "Toprak nemini izleyerek çiftçilere doğru sulama zamanını öneriyoruz.":
      "We track soil moisture to help farmers decide when to irrigate.",
    "Öğrencileri ortak hedeflere göre çalışma gruplarında buluşturuyoruz.":
      "We connect students with shared goals in study groups.",
    "Kalp sağlığı verilerini tek ekranda takip etmeyi kolaylaştırıyoruz.":
      "We bring heart health data together in one dashboard.",
    "Ofislerde enerji tüketimini ölçüyor ve tasarruf fırsatlarını gösteriyoruz.":
      "We track office energy use and spot ways to save.",
    "Bağımsız çalışanlar için paylaşımlı ofisleri bir araya getiriyoruz.":
      "We help freelancers find coworking spaces.",
    "Yerel rehberlerle doğa rotaları planlamayı kolaylaştırıyoruz.":
      "We help people plan hikes with local guides.",
    "IoT geliştiricisi": "IoT developer",
    "Ürün tasarımcısı": "Product designer",
    "Veri analisti": "Data analyst",
    "Web geliştiricisi": "Web developer",
    "Kurucu ortak": "Co-founder",
    Pazarlama: "Marketing",
    Satış: "Sales",
    Uzaktan: "Remote",
    Hibrit: "Hybrid",
    Ofiste: "On-site",
    "Takip et": "Follow",
    Takiptesin: "Following",
    Sen: "You",
    "Pozisyonu incele": "View role",
    Kaydet: "Save",
    Kaydedildi: "Saved",
    "Proje adı": "Startup name",
    "Hangi sorunu çözüyorsun?": "What problem are you solving?",
    Alan: "Industry",
    "Kapak görseli bağlantısı (isteğe bağlı)": "Cover image URL (optional)",
    "Video veya demo bağlantısı (isteğe bağlı)": "Video or demo URL (optional)",
    "Çalışma biçimi": "Work arrangement",
    "Açık pozisyon (isteğe bağlı)": "Open role (optional)",
    "Aranan beceri (isteğe bağlı)": "Required skill (optional)",
    "Projeyi paylaş": "Publish startup",
    "Videoyu veya demoyu aç": "Watch video or open demo",
    "Proje günlüğü": "Startup journal",
    "İlk kullanıcı görüşmelerini tamamladık. Sırada prototip testleri var.":
      "We’ve finished our first user interviews. Next up is prototype testing.",
    "Güncelleme ekle": "Post an update",
    "Yorumlar ve geri bildirim": "Comments and feedback",
    "Pilot çalışmaya nasıl katılabilirim?": "How can I join the pilot?",
    "Tanıtım videosuna bir kullanım örneği ekleyebilirsiniz.":
      "Consider showing a real use case in your demo video.",
    "Yorum yap": "Comment",
    "Geri bildirim ver": "Give feedback",
    Güncelleme: "Update",
    Yorum: "Comment",
    "Geri bildirim": "Feedback",
    Mesaj: "Message",
    Yanıt: "Reply",
    Paylaş: "Post",
    "Projeyi değerlendir": "Review startup",
    "Ekip çalışma alanı": "Team workspace",
    "Önerilen fırsatlar": "Recommended opportunities",
    "Becerilerimi düzenle": "Edit my skills",
    "Ekip üyesi": "Team member",
    "Becerilerime uygun": "Skill matches",
    Başvurularım: "My applications",
    "Gelen başvurular": "Received applications",
    "Proje sahibi görünümü": "Founder view",
    "Demo başvurularını burada değerlendirebilirsin.":
      "Review demo applications here.",
    "Ürün araştırması ve prototip geliştirme deneyimimle katkı sağlayabilirim.":
      "I can contribute my experience in product research and prototyping.",
    "Kabul et": "Accept",
    Reddet: "Decline",
    "Kabul edildi": "Accepted",
    Reddedildi: "Declined",
    Mesajlar: "Messages",
    "Genel başvuru": "General application",
    Başvuru: "Application",
    İncelemede: "Under review",
    "Başvuruyu geri çek": "Withdraw application",
    "Ekibe nasıl katkı sağlarsın?": "How can you contribute to the team?",
    "Başvuru gönder": "Apply",
    "Ekip mesajları": "Team messages",
    "Demo sohbet": "Demo chat",
    "Mesajlar yalnızca bu tarayıcıda görünür.":
      "Messages are only visible in this browser.",
    "Merhaba! Proje hakkında ne öğrenmek istersin?":
      "Hi! What would you like to know about the startup?",
    Mesajın: "Your message",
    Gönder: "Send",
    Büyüme: "Growth",
    Tasarım: "Design",
    Teknoloji: "Technology",
    Finans: "Finance",
    "Topluluk forumu": "Community forum",
    "Tartışma başlat": "Start a discussion",
    Soru: "Question",
    Tartışma: "Discussion",
    Çözüldü: "Solved",
    Açık: "Open",
    "Konu türü": "Topic type",
    Başlık: "Title",
    Açıklama: "Description",
    Etiketler: "Tags",
    "Oyu geri al": "Remove vote",
    "Oy ver": "Upvote",
    "Çözüldü ✓": "Solved ✓",
    "Çözüldü olarak işaretle": "Mark as solved",
    Yanıtın: "Your reply",
    Yanıtla: "Reply",
    "İlk kullanıcılarınıza nasıl ulaştınız?":
      "How did you find your first users?",
    "Pilot uygulama için ilk 20 kişiyi arıyoruz.":
      "We’re looking for our first 20 pilot users.",
    "MVP, kullanıcı araştırması": "MVP, user research",
    "Prototip için hangi araçları önerirsiniz?":
      "Which prototyping tools do you recommend?",
    "Etkileşimli bir akış hazırlamak istiyorum.":
      "I want to build an interactive flow.",
    "Demo hesabını bu tarayıcıda kullan. Şifre gerekmez, e-posta gönderilmez.":
      "Use a demo account in this browser. No password is required and no email will be sent.",
    "Ad soyad": "Full name",
    "Örnek e-posta": "Sample email",
    Katıl: "Join",
    "Profil fotoğrafı": "Profile photo",
    "Profili düzenle": "Edit profile",
    "Eğitim teknolojileri üzerine çalışıyorum.":
      "I work in education technology.",
    "İki hackathona katıldım.": "I’ve taken part in two hackathons.",
    "10 saat": "10 hours",
    Deneyim: "Experience",
    Alanlar: "Interests",
    Beceriler: "Skills",
    "Çıkış yap": "Log out",
    "Vurgu rengi": "Accent color",
    Petrol: "Petrol blue",
    Kobalt: "Cobalt",
    Mor: "Purple",
    Projelerim: "My startups",
    Kaydettiklerim: "Saved items",
    "Takip ettiklerim": "Following",
    "Henüz proje oluşturmadın.": "You haven’t created a startup yet.",
    "Henüz bir projeyi takip etmiyorsun.":
      "You aren’t following any startups yet.",
    "Henüz proje kaydetmedin.": "You haven’t saved a startup yet.",
    Biyografi: "Bio",
    "Çalışma alanları": "Areas of interest",
    "Girişimcilik deneyimi": "Founder experience",
    "Haftalık uygunluk": "Weekly availability",
    "Fotoğraf bağlantısı": "Photo URL",
    Görevler: "Tasks",
    "Görev ilerlemesi": "Task progress",
    "Kullanıcı görüşmelerini planla": "Plan user interviews",
    "Prototipi hazırla": "Build the prototype",
    "Yeni görev": "New task",
    "Ekip notları": "Team notes",
    "Yeni not": "New note",
    Takvim: "Calendar",
    Etkinlik: "Event",
    Dosyalar: "Files",
    "Dosya bağlantısı": "File URL",
    Tarih: "Date",
    Ekle: "Add",
    "Proje seç": "Choose a startup",
    "Seçtiğin projeye göre hazır öneriler sunulur. Canlı yapay zekâ bağlantısı yoktur.":
      "These sample suggestions depend on the selected startup. No live AI service is connected.",
    Değerlendirme: "Overview",
    Yarışmalar: "Competitions",
    Ekip: "Team",
    "İş modeli": "Business model",
    "Yeşil Fikirler Hackathonu (demo) için sulama verimliliğini ölç.":
      "Measure irrigation efficiency for the Green Ideas Hackathon (demo).",
    "Çözümü geliştirmeden önce beş kişiyle sorun görüşmesi yap.":
      "Interview five people about the problem before building your solution.",
    "İlk sürümü beş kullanıcıyla test et. Görevi yardımsız tamamlayanların oranını ölç.":
      "Test your first release with five users. Measure how many complete the task without help.",
    "Fırsatları incele": "Browse opportunities",
    "Kullanıcı araştırması": "User research",
    "Tümünü okundu işaretle": "Mark all as read",
    "Tüm bildirimler okundu": "All caught up",
    "Okundu işaretle": "Mark as read",
    Okundu: "Read",
    "DersMate günlüğüne yeni bir not eklendi.":
      "DersMate posted a journal update.",
    "Ece projene yorum yaptı.": "Ece commented on your startup.",
    "Mert sana mesaj gönderdi.": "Mert sent you a message.",
    "Yeni ekip başvurusu aldın.": "You received a new team application.",
    "Demo Day için son iki gün.": "Two days left until Demo Day.",
    "Örnek son başvuru 10 Mayıs.": "Sample deadline May 10.",
    "Takvim hatırlatması": "Calendar reminder",
    "Henüz bildirimin yok.": "No notifications yet.",
    "Teknoloji yarışmalarını ve güncel kategorileri resmî sitede incele.":
      "Check the official site for technology competitions and current categories.",
    "Projene uygun destek çağrılarını kurumun duyurularından kontrol et.":
      "Check the agency’s announcements for funding calls that fit your startup.",
    "Sürdürülebilir tarım için çalışan bir prototip geliştir. Örnek koşul olarak 2–4 kişilik bir ekip ve kısa bir proje özeti gerekiyor.":
      "Build a working prototype for sustainable farming. Sample requirements include a team of 2–4 and a short startup overview.",
    "Beş dakikalık sunumla ürününü tanıt, katılımcılardan geri bildirim al.":
      "Pitch your product in five minutes and get feedback from attendees.",
    "Bir mentorla çevrim içi görüşerek iş modelini gözden geçir.":
      "Meet a mentor online to review your business model.",
    "İlk müşterisini arayan kurucularla deneyimlerini paylaş.":
      "Share experiences with founders looking for their first customers.",
    "Program, mentorluk, ofis desteği ve başvuru koşullarını merkezin resmî sitesinden kontrol et.":
      "Check the center’s website for programs, mentoring, office space and eligibility.",
    "Güncel kuluçka programlarını, altyapı desteklerini ve başvuru koşullarını resmî siteden incele.":
      "Check the official site for current incubation programs, infrastructure support and eligibility.",
    "Hedef kitleni tanımla ve ilk satış görüşmeni planla.":
      "Define your audience and plan your first sales call.",
    "Altı haftalık örnek programda mentorlarla ürününü test et. Başvuru için bir prototip ve ekip tanıtımı hazırla.":
      "Test your product with mentors in this six-week sample program. Prepare a prototype and a team introduction to apply.",
    "Beş ekip, geliştirdikleri ürünleri yerel işletmelerle denemek için pilot çalışmalara başladı.":
      "Five teams have launched pilots with local businesses to test their products.",
    "Sağlık teknolojileri ekipleri ilk kullanım sonuçlarını yatırımcılarla paylaştı.":
      "Health tech teams shared early usage data with investors.",
    "Bir öğrenci ekibi, sulama zamanını belirlemek için geliştirdiği sensörleri çiftçilerle denedi.":
      "A student team tested irrigation sensors with farmers.",
    "İki yeni ekip, öğretmenler için geliştirdikleri sınıf planlama araçlarını tanıttı.":
      "Two new teams showcased lesson planning tools for teachers.",
    Yarışma: "Competition",
    Hibe: "Grant",
    "Yeşil Fikirler Hackathonu": "Green Ideas Hackathon",
    "Proje sunumu": "Startup pitch",
    "Mentorla tanış": "Meet a mentor",
    Mentorluk: "Mentoring",
    "Kurucular buluşması": "Founders meetup",
    "Çevrim içi": "Online",
    Merkez: "Hub",
    "İlk müşteriye ulaşmak": "Finding your first customer",
    "Fikirden pazara": "From idea to market",
    Hızlandırma: "Accelerator",
    "Girişimler pilot müşterilerle buluştu":
      "Startups meet their first pilot customers",
    Girişimcilik: "Entrepreneurship",
    "Yatırımcı buluşmasında sağlık projeleri öne çıktı":
      "Health startups take the spotlight at investor meetup",
    Yatırım: "Investment",
    "Akıllı sensörler tarlada test edildi":
      "Smart sensors put to the test on farms",
    "Resmî takvime bak": "Check official calendar",
    İncele: "View details",
    "Yeni girişimler ilk ürünlerini tanıttı":
      "New startups unveil their first products",
    "Yeni girişimler": "New startups",
    "Hibe ve hızlandırma": "Grants and accelerators",
    "Eğitim ve mentorluk": "Training and mentoring",
    Merkezler: "Hubs",
    Haberler: "News",
    Önerilenler: "Recommended",
    "Demo bilgi": "Sample information",
    "Tarihler ve koşullar örnektir. Güncel bilgiler için resmî kaynakları kontrol et.":
      "Dates and requirements are examples. Check official sources for current information.",
    "Merkez adı veya şehir": "Hub name or city",
    "Başlık, kategori veya alan": "Title, category or industry",
    "Örnek merkez profili": "Sample hub profile",
    "Erken aşama kuluçka": "Early-stage incubation",
    "Teknoloji girişimleri için hızlandırma": "Tech startup accelerator",
    Destek: "Support",
    "Mentor görüşmeleri ve ortak çalışma alanı":
      "Mentoring sessions and coworking space",
    "Örnek başvuru belgeleri": "Sample application materials",
    "Proje özeti ve ekip tanıtımı": "Startup overview and team introduction",
    "Bu örnekler merkezin güncel hizmetlerini veya şartlarını göstermez.":
      "These examples do not represent the hub’s current services or requirements.",
    "Katılımı iptal et": "Cancel registration",
    "Etkinliğe katıl (demo)": "Join event (demo)",
    "Başvuru şartları ve güncel bilgiler":
      "Eligibility and current information",
    "Örnek son başvuru tarihi": "Sample application deadline",
    "Örnek etkinlik tarihi": "Sample event date",
    "Takvimden çıkar": "Remove from calendar",
    "Takvime ekle": "Add to calendar",
    "Takvimimi aç": "Open my calendar",
    "Demo katılımın iptal edildi.": "Your demo registration was canceled.",
    "Tarayıcı depolama alanı dolu. Değişiklik kaydedilemedi.":
      "Browser storage is full. Your changes could not be saved.",
    "Kaydedilenlerden çıkarıldı": "Removed from saved items",
    "Proje kaydedildi": "Startup saved",
    "Kayıt kaldırıldı": "Removed from saved items",
    "Beğeni kaldırıldı": "Like removed",
    "Projeyi beğendin": "You liked this startup",
    "Takipten çıktın": "Unfollowed",
    "Projeyi takip ediyorsun": "You’re following this startup",
    "Demo oturumu açıldı": "Signed in to the demo",
    "Projen demoda yayımlandı": "Your startup is live in the demo",
    Paylaşıldı: "Posted",
    "Tartışma açıldı": "Discussion started",
    "Tema güncellendi": "Theme updated",
    "Tema yalnızca bu oturumda uygulanabildi.":
      "Theme applied for this session only.",
    "Profil güncellendi": "Profile updated",
    Eklendi: "Added",
    "Bildirimler okundu": "Notifications marked as read",
    "Zorunlu alanları doldur.": "Complete the required fields.",
    "Lütfen zorunlu alanları doldur.": "Please complete the required fields.",
    "Geçerli bir e-posta adresi gir.": "Enter a valid email address.",
    "Bağlantı http:// veya https:// ile başlamalı.":
      "The URL must start with http:// or https://.",
    "Girdiğin değeri kontrol et.": "Check your entry.",
    "Formlar, filtreler ve kayıt işlemleri için JavaScript gerekir.":
      "Enable JavaScript to use forms, filters and saved items.",
    "Toprak nemine göre sulama zamanını belirle.":
      "Plan irrigation based on soil moisture.",
    "Ortak hedefleri olan öğrencilerle çalışma grubu kur.":
      "Form a study group with students who share your goals.",
    "Kalp sağlığı verilerini tek ekranda izle.":
      "Track heart health data in one place.",
    "Güncel başvuru koşullarını resmî kaynaklardan incele.":
      "Check official sources for current application requirements.",
    "Başa dön": "Back to top",
    "Infellas’ta girişim projelerini keşfet, ekibini kur, yarışmaları ve kuluçka merkezlerini incele. Türkçe topluluk platformu.":
      "Discover startups, build your team and explore competitions and incubators on Infellas. Founder community.",
    "Dil seç": "Choose language",
    İngilizce: "English",
    Türkçe: "Turkish",
    "Dil tercihi yalnızca bu oturumda geçerli.":
      "Language saved for this session only.",
    "Yönetim paneli": "Admin panel",
    Özet: "Overview",
    Üyeler: "Members",
    Yorumlar: "Comments",
    Başvurular: "Applications",
    "Son eklenenler": "Latest activity",
    "Henüz içerik yok.": "Nothing here yet.",
    "Kayıt bulunamadı.": "No matching records.",
    "Listede ara": "Search this list",
    "Sayfada aç": "Open on the site",
    Katılım: "Joined",
    Yönetici: "Admin",
    Engelli: "Blocked",
    Engelle: "Block",
    "Engeli kaldır": "Unblock",
    "Üye engellendi": "Member blocked",
    "Engel kaldırıldı": "Member unblocked",
    "Engellenen üye siteyi okuyabilir ama yeni bir şey yazamaz. Eski içeriği kalır, onu ayrıca silebilirsin.":
      "A blocked member can read the site but can’t post anything new. Their existing content stays; you can delete it separately.",
    "Proje silinince başvuruları, mesajları, yorumları ve çalışma alanı da kalıcı olarak silinir.":
      "Deleting a startup permanently deletes its applications, messages, comments and workspace too.",
    "Başvuru metni ve mesajlar yalnızca başvuran ile proje sahibine açıktır, burada gösterilmez.":
      "Application text and messages are only open to the applicant and the startup’s owner, so they aren’t shown here.",
  }),
);
const originalLabels = new Map([...english].map(([k, v]) => [v, k]));

let language = "en";
try {
  const saved = localStorage.getItem("infounder-locale");
  if ((saved || navigator.language).startsWith("tr")) language = "tr";
} catch {}
document.documentElement.lang = language;
const trKey = (s) => originalLabels.get(s) || s;
const enKey = (s) => english.get(s) || s;
function translate(s) {
  const date = s.match(/^(\d{4}-\d{2}-\d{2})(?: · (.*))?$/s);
  if (date && !isNaN(Date.parse(date[1])))
    return (
      new Intl.DateTimeFormat(language, {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(new Date(date[1])) +
      (date[2] ? " · " + date[2] : "")
    );
  if (language === "tr") return s;
  if (english.has(s)) return english.get(s);
  if (s.endsWith(" ·")) return translate(s.slice(0, -2)) + " ·";
  if (s.startsWith("· ")) return "· " + translate(s.slice(2));
  const formats = [
    [/^(\d+) sonuç$/, (n) => n + (n === "1" ? " result" : " results")],
    [/^(\d+) Mayıs$/, (n) => "May " + n],
    [
      /^(\d+) yanıt · (\d+) oy$/,
      (n, v) =>
        n +
        (n === "1" ? " reply" : " replies") +
        " · " +
        v +
        (v === "1" ? " vote" : " votes"),
    ],
    [/^Bu hafta (\d+) yeni$/, (n) => n + " new this week"],
    [/^Bu hafta (\d+) yeni · (\d+) engelli$/, (n, b) => n + " new this week · " + b + " blocked"],
    [/^(\d+) incelemede$/, (n) => n + " pending"],
    [/^(\d+) konu · (\d+) yanıt$/, (n, a) => n + (n === "1" ? " topic" : " topics") + " · " + a + (a === "1" ? " reply" : " replies")],
    [/^(\d+) yaklaşan$/, (n) => n + " upcoming"],
    [/^(\d+) proje$/, (n) => n + (n === "1" ? " startup" : " startups")],
    [/^(\d+) katılımcı$/, (n) => n + (n === "1" ? " attendee" : " attendees")],
    [/^(\d+) yanıt$/, (n) => n + (n === "1" ? " reply" : " replies")],
    [/^İlerleme · %(\d+)$/, (n) => "Progress · " + n + "%"],
    [/^Haftada (.+)$/, (v) => enKey(v) + " per week"],
    [/^(.+) proje kapağı$/, (v) => v + " startup cover"],
    [/^(.+) projesini kaydet$/, (v) => "Save " + v],
    [/^(.+) kaydet$/, (v) => "Save " + enKey(v)],
    [/^Projeyi beğen, (\d+) beğeni$/, (n) => "Like startup, " + n + " likes"],
    [
      /^Bildirimler, (\d+) okunmamış$/,
      (n) => "Notifications, " + n + " unread",
    ],
    [/^(.+) aranıyor$/, (v) => "Hiring: " + enKey(v)],
    [
      /^(.+) güncellemelerini takip ediyorsun\.$/,
      (v) => "You’re following updates from " + v + ".",
    ],
    [/^(.+) başvurun gönderildi\.$/, (v) => "You applied to " + v + "."],
    [
      /^(.+) başvurunu geri çektin\.$/,
      (v) => "You withdrew your application to " + v + ".",
    ],
    [
      /^Demo katılımın takvimde, (.+)$/,
      (v) => "Demo registration added for " + translate(v),
    ],
    [
      /^(.+) · (Mesaj|Yanıt|Yorum|Güncelleme): ([^]*)$/,
      (v, k, msg) =>
        (v === "Alan" ? v : enKey(v)) + " · " + enKey(k) + ": " + msg,
    ],
    [
      /^TEKNOFEST kategorilerinde (.+) alanına uygun çağrıları kontrol et\.$/,
      (v) =>
        "Check TEKNOFEST for open calls in " + enKey(v).toLowerCase() + ".",
    ],
    [
      /^(.+) becerisi ekipte yoksa bu alanda bir çalışma arkadaşı ara\.$/,
      (v) =>
        "If your team lacks expertise in " +
        enKey(v) +
        ", look for a teammate with that skill.",
    ],
    [
      /^(.+) alanında üç potansiyel müşteriyle görüş.*$/,
      (v) =>
        "Interview three potential customers in " +
        enKey(v).toLowerCase() +
        ". Compare monthly subscriptions with pay-per-use pricing.",
    ],
    [
      /^Sorunu, hedef kullanıcıyı ve çözümü birer cümlede özetle\. (.+) aşamasında.*$/,
      (v) =>
        "Describe the problem, audience and solution in one sentence each. Include your budget and evidence from the current stage (" +
        enKey(v) +
        ").",
    ],
  ];
  for (const [pattern, format] of formats) {
    const m = s.match(pattern);
    if (m) return format(...m.slice(1));
  }
  if (s.includes(" · "))
    return s
      .split(" · ")
      .map((v, i) => (!i && v === "Alan" ? v : translate(v)))
      .join(" · ");
  return s;
}
// Cache the source text on each live node. Switching languages never rebuilds a form.
const sourceLabels = new WeakMap();
function localize(root, staticEnglish = false) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  function apply(node, key, raw, write) {
    if (!raw?.trim()) return;
    const cache = sourceLabels.get(node) || {};
    let entry = cache[key];
    if (!entry || entry.last !== raw) {
      const value = raw.trim();
      entry = cache[key] = {
        key: staticEnglish ? value.split(" · ").map(trKey).join(" · ") : value,
      };
      sourceLabels.set(node, cache);
    }
    const next = raw.replace(raw.trim(), () => translate(entry.key));
    entry.last = next;
    if (raw !== next) write(next);
  }
  while (nodes.nextNode()) {
    const n = nodes.currentNode;
    if (!n.parentElement.closest("textarea,script,style,svg,[translate=no]"))
      apply(n, "text", n.data, (v) => (n.data = v));
  }
  for (const el of root.querySelectorAll(
    "[aria-label],[alt],[placeholder],meta[name=description]",
  )) {
    for (const k of ["aria-label", "alt", "placeholder", "content"])
      if (el.hasAttribute(k))
        apply(el, k, el.getAttribute(k), (v) => el.setAttribute(k, v));
  }
  for (const field of root.querySelectorAll("[data-demo-value]")) {
    const initial = field.dataset.demoValue;
    if (field.value === initial || field.value === enKey(initial))
      field.value = translate(initial);
  }
}
function syncLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll(".language[role=group]").forEach((group) => {
    group.hidden = false;
    group.setAttribute("aria-label", translate("Dil seç"));
    for (const button of group.querySelectorAll("[data-lang]")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.lang === language),
      );
      button.setAttribute(
        "aria-label",
        translate(button.dataset.lang === "en" ? "İngilizce" : "Türkçe"),
      );
    }
  });
}
function applyLanguage(next) {
  const y = scrollY,
    dialogY = modal.scrollTop;
  language = next;
  localize(document.body);
  localize(document.head);
  syncLanguage();
  updateTitle();
  positionMarker();
  scrollTo({ top: y, behavior: "instant" });
  modal.scrollTop = dialogY;
  try {
    localStorage.setItem("infounder-locale", language);
  } catch {
    tell("Dil tercihi yalnızca bu oturumda geçerli.");
  }
}
// Measure both translations before paint. Only the landing content and footer
// participate, so open forms, focus and the navigation stay untouched.
function reserveLandingSpace() {
  const foot = document.querySelector(".foot");
  foot.style.removeProperty("min-height");
  if (!main.querySelector(".landing")) return;
  const current = language;
  const heights = [...main.querySelectorAll(
    ".pitch h1, .pitch p, .discover-picks, .pitch .flex, .pitch .btn, .heading, .demo, .project .stack > *, " +
    ".byline, .vacancy, .highlight, .night > small, .cta, .cta .btn"
  ), foot];
  const widths = [...main.querySelectorAll(".pitch .btn, .cta .btn, .vacancy .link")];
  heights.forEach(el => el.style.removeProperty("min-height"));
  widths.forEach(el => el.style.removeProperty("width"));
  function measure(lang) {
    language = lang;
    document.documentElement.lang = lang;
    localize(main);
    localize(foot);
    return {
      h: heights.map(el => el.offsetHeight),
      w: widths.map(el => el.getBoundingClientRect().width),
    };
  }
  const other = measure(current === "en" ? "tr" : "en");
  const active = measure(current);
  widths.forEach((el, i) => {
    el.style.width = Math.max(active.w[i], other.w[i]) + "px";
  });
  heights.forEach((el, i) => {
    el.style.minHeight = Math.max(active.h[i], other.h[i]) + 1 + "px";
  });
}
let landingWidth;
new ResizeObserver(([entry]) => {
  if (landingWidth === entry.contentRect.width) return;
  landingWidth = entry.contentRect.width;
  reserveLandingSpace();
}).observe(document.body);
document.fonts.addEventListener("loadingdone", reserveLandingSpace);

// A rippled expanding circle starts at the actual language control.
const waveStyle = document.head.appendChild(document.createElement("style"));
function prepareWave(button) {
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const frames = Array.from({ length: 9 }, (_, step) => {
    const t = step / 8;
    const points = Array.from({ length: 100 }, (_, i) => {
      const a = i * Math.PI / 50;
      const r = radius * t * 1.02 + Math.sin(t * Math.PI) * 18 * Math.sin(9 * a + t * 7);
      return Math.round(x + r * Math.cos(a)) + "px " + Math.round(y + r * Math.sin(a)) + "px";
    });
    return step * 12.5 + "%{clip-path:polygon(" + points.join(",") + ")}";
  });
  waveStyle.textContent = "@keyframes language-reveal{" + frames.join("") + "}";
}
let localeTransition, languageRequest = 0;
function changeLanguage(next, button = document.querySelector('header [data-lang="' + next + '"]')) {
  const request = ++languageRequest;
  localeTransition?.skipTransition();
  localeTransition = null;
  if (next === language) return;
  const update = () => {
    if (request === languageRequest) applyLanguage(next);
  };
  if (motion.matches || document.querySelector(".arrival")) {
    update();
    return;
  }
  prepareWave(button);
  if (document.startViewTransition) {
    const transition = localeTransition = document.startViewTransition(update);
    transition.ready.catch(() => {}); // Interrupted by a newer selection.
    transition.finished.then(() => {
      if (localeTransition === transition) localeTransition = null;
    });
    return;
  }
  const veil = document.createElement("div");
  veil.className = "language-veil";
  (modal.open ? modal : document.body).append(veil);
  const swap = setTimeout(update, 430);
  const cleanup = setTimeout(remove, 700);
  function remove() {
    clearTimeout(swap);
    clearTimeout(cleanup);
    veil.remove();
    localeTransition = null;
  }
  localeTransition = { skipTransition: remove };
}
document.addEventListener("click", (event) => {
  const button = event.target.closest(".language button[data-lang]");
  if (button) changeLanguage(button.dataset.lang, button);
});
localize(document.querySelector("header"), true);
localize(document.querySelector("footer"), true);
localize(document.querySelector(".skip"), true);
localize(document.head, true);
syncLanguage();
