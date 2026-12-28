# Infellas

Infellas, startup kurmak isteyenlerin fırsatları takip ettiği, startup’ını tanıttığı, ekip arkadaşı bulduğu ve diğer kuruculara soru sorduğu bir platformdur. Arayüz Türkçe ve İngilizcedir. Site: <https://resity2011-ui.github.io/infellas/>

## Nasıl çalışır

- Üyelik, startup'lar, başvurular, mesajlar, forum, etkinlikler, bildirimler ve çalışma alanı Supabase'de saklanır. Ayrıntılar: [UYELIK.md](UYELIK.md).
- Her bölümün kendi adresi vardır (`/firsatlar/`, `/startuplar/`, `/ekip/`, `/forum/`). Eski `#` bağlantıları yeni adrese yönlenir.
- TEKNOFEST ve TÜBİTAK gibi kurumların güncel koşulları kendi sitelerinden kontrol edilmelidir.

## Yerelde çalıştırma

Site düz HTML, CSS ve JavaScript'ten oluşur. Python 3 dışında kurulum gerekmez.

```sh
git clone https://github.com/resity2011-ui/infellas.git
cd infellas
python3 build.py --serve
```

Ardından <http://localhost:8000> adresini aç. Durdurmak için `Ctrl+C` tuşlarına bas. Windows'ta `python3` yerine `py` yaz. Dosyaları değiştirince komutu yeniden çalıştır.

**Dikkat:** Yerelde açılan site de canlı veritabanını kullanır. `index.html` dosyasını doğrudan açmak çalışmaz.

## Testler

Testler siteyi gerçek bir tarayıcıda açıp dener. Python 3 gerekir.

macOS ve Linux'ta kurulum:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright
```

Windows'ta (PowerShell) kurulum:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install playwright
```

[Microsoft Edge](https://www.microsoft.com/edge) kuruluysa başka bir şey gerekmez. Değilse Playwright'ın kendi tarayıcısını kur:

```sh
python -m playwright install chromium
```

Testi depo klasöründe çalıştır:

```sh
python check.py
```

`check.py` veritabanı olmadan sayfaları, adresleri, menüyü, filtreleri, iki dili, okunurluğu ve hata durumlarını dener. Üyelik gerektiren testler [UYELIK.md](UYELIK.md#üyelik-testi) içindedir. Hepsi her pull request'te kendiliğinden çalışır.

## Yayınlama

Site GitHub Pages için hazırlandı. Depo herkese açık olduğundan ücretsizdir ve GitHub dışında hesap gerektirmez. Ayar dosyası: [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

İlk yayın için, bu dosya `main` dalındayken:

1. Depoda [**Settings → Pages**](https://github.com/resity2011-ui/infellas/settings/pages) sayfasını aç.
2. **Build and deployment → Source** altında **GitHub Actions** seç. Önerilen şablonları geç.
3. [**Actions → GitHub Pages yayını**](https://github.com/resity2011-ui/infellas/actions/workflows/pages.yml) sayfasında **Run workflow** düğmesine bas ve `main` dalıyla çalıştır.
4. İş bitince siteyi <https://resity2011-ui.github.io/infellas/> adresinde kontrol et.

Pages açıldıktan sonra `main` dalına gelen her değişiklik otomatik yayınlanır. Pages kapalıyken bu iş atlanır. `build.py` her bölüm için kendi başlığı ve paylaşım bilgisi olan bir sayfa üretir; test dosyaları ve README siteye kopyalanmaz.

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `index.html` | Bütün sayfaların ortak iskeleti |
| `build.py` | Yayınlanacak klasörü hazırlar, yerelde açar |
| `router.js` | Sayfa adresleri ve eski bağlantılar |
| `ui.js` | Düğme, form, filtre, boş ve hata durumu gibi ortak parçalar |
| `pages.js`, `admin.js` | Sayfalar ve yönetim paneli |
| `app.js` | Ortak veri, sayfa çizimi, üst menü ve giriş |
| `config.js`, `store.js` | Supabase bağlantısı ve veri işlemleri |
| `supabase/` | Veritabanı şeması ve erişim kuralları |
| `locale.js` | Türkçe ve İngilizce geçişi |
| `style.css` | Görünüm |
| `privacy.html` | Gizlilik politikası |
| `tr.html` | Eski bağlantıları ana siteye yönlendirir |
| `icons.js`, `font.ttf` | Simgeler (Lucide) ve yazı tipi (lisanslar: `lucide-license.txt`, `OFL.txt`) |
