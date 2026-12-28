# Üyelik ve ortak veri

Site statiktir; üyelik, ortak projeler ve başvurular Supabase üzerinde durur.

`config.js` boşken veya `index.html` doğrudan dosyadan açılınca site yalnızca tarayıcıda çalışan bir demodur. Yerel sunucuyla (`http://localhost`) açılan site ise canlı veritabanını kullanır.

## Üyeliği açmak

1. [Supabase](https://supabase.com/dashboard) üzerinde ücretsiz planla bir proje oluştur.
2. SQL Editor'de `supabase/migrations/20261228000000_membership.sql` dosyasının tamamını bir kez çalıştır.
3. Authentication ayarlarında e-posta sağlayıcısının **Confirm email** seçeneğini kapat, en kısa şifreyi 8 karakter yap. Supabase'in kendi e-posta servisi yalnızca proje ekibine gönderim yapar. Siteyi herkese açmadan önce özel SMTP bağlayıp bu seçeneği yeniden aç.
4. Proje adresini ve **publishable** anahtarı `config.js` içine yaz. Bu anahtar herkese açık olabilir; `secret` veya `service_role` anahtarını asla ekleme.
5. Siteyi [README](README.md#yayınlama) içindeki adımlarla yayınla.

## Şu an ortak olan ve olmayan veriler

Profiller, projeler ve başvurular ortaktır. Forum, bildirimler, çalışma alanı, kaydedilenler ve takip listesi hâlâ yalnızca kullanıcının tarayıcısındadır. Şifre sıfırlama, proje düzenleme ve silme henüz yok.

## Üyelik testi

Docker, [Supabase CLI](https://supabase.com/docs/guides/local-development) ve Python Playwright gerekir.

```sh
supabase start
SUPABASE_KEY=<PUBLISHABLE_KEY> python membership-test.py
```
