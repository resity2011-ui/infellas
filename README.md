# infellas

Girişimcilik topluluğu. Statik site (GitHub Pages) ve Supabase (üyelik, ortak projeler, başvurular).

`config.js` boşken site eskisi gibi yalnızca tarayıcıda çalışan bir demodur.

## Üyeliği açmak

1. [Supabase](https://supabase.com/dashboard) üzerinde ücretsiz planla bir proje oluştur.
2. SQL Editor'de `supabase/migrations/20261228000000_membership.sql` dosyasının tamamını bir kez çalıştır.
3. Authentication ayarlarında e-posta sağlayıcısının **Confirm email** seçeneğini kapat, en kısa şifreyi 8 karakter yap. Supabase'in kendi e-posta servisi yalnızca proje ekibine gönderim yapar. Siteyi herkese açmadan önce özel SMTP bağlayıp bu seçeneği yeniden aç.
4. Proje adresini ve **publishable** anahtarı `config.js` içine yaz. Bu anahtar herkese açık olabilir; `secret` veya `service_role` anahtarını asla ekleme.
5. GitHub'da Settings > Pages altında `main` dalını ve kök klasörü seç.

## Şu an ortak olan ve olmayan veriler

Profiller, projeler ve başvurular ortaktır. Forum, bildirimler, çalışma alanı, kaydedilenler ve takip listesi hâlâ yalnızca kullanıcının tarayıcısındadır. Şifre sıfırlama, proje düzenleme ve silme henüz yok.

## Üyelik testi

Docker, [Supabase CLI](https://supabase.com/docs/guides/local-development) ve Python Playwright gerekir.

```sh
supabase start
SUPABASE_KEY=<PUBLISHABLE_KEY> python membership-test.py
```
