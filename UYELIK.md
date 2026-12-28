# Üyelik ve ortak veri

Site statiktir; üyelik ve ortak veriler Supabase üzerinde durur.

`config.js` boşken veya `index.html` doğrudan dosyadan açılınca site yalnızca tarayıcıda çalışan bir demodur. Yerel sunucuyla (`http://localhost`) açılan site ise canlı veritabanını kullanır.

## Üyeliği açmak

1. [Supabase](https://supabase.com/dashboard) üzerinde ücretsiz planla bir proje oluştur.
2. SQL Editor'de `supabase/migrations/` içindeki dosyaları ad sırasıyla çalıştır. İlk dosya (`20261228000000_membership.sql`) yalnızca bir kez çalıştırılır, sonrakiler tekrar çalıştırılabilir.
3. Authentication ayarlarında e-posta sağlayıcısının **Confirm email** seçeneğini kapat, en kısa şifreyi 8 karakter yap. Supabase'in kendi e-posta servisi yalnızca proje ekibine gönderim yapar. Siteyi herkese açmadan önce özel SMTP bağlayıp bu seçeneği yeniden aç.
4. Proje adresini ve **publishable** anahtarı `config.js` içine yaz. Bu anahtar herkese açık olabilir; `secret` veya `service_role` anahtarını asla ekleme.
5. Siteyi [README](README.md#yayınlama) içindeki adımlarla yayınla.

## Google ile giriş

Google sağlayıcısı Supabase'de açılınca giriş sayfasında düğme kendiliğinden görünür. Sitede değişiklik gerekmez.

1. Google Cloud'da bir OAuth istemcisi (Web application) oluştur. Yönlendirme adresi: `https://ksqtptagqccdjbtbypco.supabase.co/auth/v1/callback`.
2. Client ID ve Client Secret'ı yalnızca Supabase'de Authentication altındaki Google sağlayıcısına gir. Depoya yazma.
3. Google Auth Platform > Branding altında ana sayfa olarak `https://resity2011-ui.github.io/infellas/`, gizlilik politikası olarak `https://resity2011-ui.github.io/infellas/privacy.html` adresini gir. Sonra Audience altında uygulamayı yayınla.
4. Supabase'de Authentication > URL Configuration altında Site URL ve Redirect URL olarak `https://resity2011-ui.github.io/infellas/` adresini ekle.
5. E-posta doğrulaması kapalıyken **Email** sağlayıcısını kapat. Aksi hâlde biri başkasının adresiyle şifreli hesap açabilir; o kişi sonra Google ile girince aynı hesaba bağlanır ve ilk açan da girebilir. Sağlayıcı kapanınca e-posta formu siteden kalkar. Özel SMTP bağlayıp doğrulamayı açtıktan sonra yeniden açılabilir.

## GitHub ile giriş

**Önce** Supabase'de Email sağlayıcısının **Confirm email** seçeneğini aç, sonra GitHub'ı aç. Email sağlayıcısının kendisi kapalı kalabilir. Confirm email kapalıyken Supabase, GitHub'da doğrulanmamış adresleri de kabul eder: biri GitHub hesabına başkasının adresini ekleyip o kişinin Infellas hesabına girebilir. Açıkken doğrulanmamış adresle giriş reddedilir.

1. GitHub'da Settings > Developer settings > OAuth Apps altında bir uygulama oluştur. Homepage URL: `https://resity2011-ui.github.io/infellas/`. Authorization callback URL: `https://ksqtptagqccdjbtbypco.supabase.co/auth/v1/callback`.
2. Client ID ve Client Secret'ı yalnızca Supabase'de GitHub sağlayıcısına gir. Düğme sitede kendiliğinden görünür.

## Ortak veriler

| Veri | Kim görür | Kim yazar |
| --- | --- | --- |
| Projeler | Herkes | Sahibi ekler, düzenler, siler |
| Yorumlar, forum, etkinlikler | Herkes | Üyeler; yazan siler, projedeki yorumu proje sahibi de siler |
| Proje günlüğü | Herkes | Proje sahibi ve kabul edilmiş ekip |
| Başvuru ve mesajları | Başvuran ve proje sahibi | İkisi; reddedilen başvuran yeni mesaj yazamaz |
| Çalışma alanı ve ekip mesajları | Proje sahibi ve kabul edilmiş ekip | Aynı kişiler |
| Beğeni, kaydetme, takip, oy, katılım, bildirim | Yalnızca kendisi; sayılar herkese açık | Kendisi; bildirimleri veritabanı oluşturur |

Yazma işlemlerinde üye başına saatlik sınır vardır. Yeni mesajlar açık sayfada yaklaşık yarım dakikada bir gelir.

## Yönetim paneli

Panel yalnızca yöneticinin hesabında açılır: Profilim sayfasındaki **Yönetim paneli** düğmesi veya `#admin` adresi. Yetkiyi veritabanı denetler; panelin adresini bilen başka biri hiçbir listeyi göremez ve hiçbir şeyi silemez.

1. `supabase/migrations/20261228030000_admin.sql` ve `20261228050000_admin_report.sql` dosyalarını SQL Editor'de sırayla çalıştır.
2. Yönetici olacak hesapla siteye en az bir kez giriş yap.
3. SQL Editor'de aşağıdaki satırı kendi giriş e-postanla çalıştır. Adresi depoya yazma. Sonuçta bir satır görünmeli; hiç satır yoksa bu adresle üyelik yoktur.

```sql
insert into public.admins select id from auth.users where email = lower('GİRİŞ E-POSTAN')
on conflict (user_id) do update set user_id = excluded.user_id returning user_id;
```

Yetkiyi geri almak için: `delete from public.admins where user_id = (select id from auth.users where email = lower('E-POSTA'));`

Özet sayfası toplamları ve son 7 gün, 30 gün veya 12 haftadaki yeni kayıtları grafikle gösterir. Silinen kayıtlar sayılmaz, ziyaretçi sayısı tutulmaz.

Yönetici üyeleri (e-postalarıyla), projeleri, yorumları, forumu, etkinlikleri ve başvuruların kimden kime olduğunu görür. Herkese açık içeriği silebilir ve üyeyi engelleyebilir. Engellenen üye okuyabilir ama yazamaz; engel geri alınabilir. Başvuru metinleri, mesajlar ve çalışma alanları panelde yoktur.

Şifre sıfırlama ve hesap silme düğmesi henüz yok.

## Üyelik testi

Docker, [Supabase CLI](https://supabase.com/docs/guides/local-development) ve Python Playwright gerekir.

```sh
supabase start
SUPABASE_KEY=<PUBLISHABLE_KEY> python membership-test.py
SUPABASE_KEY=<PUBLISHABLE_KEY> python community-test.py
SUPABASE_KEY=<PUBLISHABLE_KEY> python admin-test.py
```
