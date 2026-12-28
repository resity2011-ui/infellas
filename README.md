# Infellas

Infellas, girişimcilerin projelerini paylaşabildiği, ekip arkadaşı arayabildiği, yarışma, destek ve etkinlikleri keşfedebildiği bir topluluk sitesinin web demosudur. Arayüz Türkçe ve İngilizcedir.

## Bu bir demodur

- Projeler, kişiler, yorumlar ve etkinlik tarihleri örnek veridir. TEKNOFEST ve TÜBİTAK gibi gerçek kurumların güncel koşulları kendi sitelerinden kontrol edilmelidir.
- Yayındaki sitede üyelik, projeler ve başvurular gerçektir ve Supabase'de saklanır. Ayrıntılar: [UYELIK.md](UYELIK.md).
- `index.html` dosyası doğrudan açılırsa site üyeliksiz demo olarak çalışır. Giriş şifre istemez, e-posta gönderilmez.
- Demoda eklediğin her şey yalnızca kullandığın tarayıcıda (`localStorage`) saklanır. Başka kullanıcılar göremez, tarayıcı verilerini silersen kaybolur.
- "Yapay zekâ asistanı" hazır öneriler gösterir, canlı bir yapay zekâya bağlı değildir.

## Yerelde çalıştırma

Site düz HTML, CSS ve JavaScript'ten oluşur. Kurulum veya derleme gerekmez.

```sh
git clone https://github.com/resity2011-ui/infellas.git
cd infellas
```

En kolay yol `index.html` dosyasını tarayıcıda açmaktır. Yerel sunucu kullanmak istersen Python 3 ile:

```sh
python3 -m http.server 8000
```

Ardından <http://localhost:8000> adresini aç. Durdurmak için `Ctrl+C` tuşlarına bas. Windows'ta `python3` yerine `py` yaz.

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

Testleri depo klasöründe tek tek çalıştır:

```sh
python brand-test.py
python check.py
python floopy-test.py
python languages.py
python layout-test.py
```

Başarılı test sonunda `OK` yazar. Bazı testler klasöre ekran görüntüsü kaydeder, bunlar `.gitignore` içindedir.

| Test | Kapsam |
| --- | --- |
| `brand-test.py` | Logo ve dil geçişi |
| `check.py` | Sayfalar, formlar, filtreler ve temalar |
| `floopy-test.py` | Floopy önerileri ve yakın arama sonuçları |
| `languages.py` | Çeviriler ve maskot etkileşimi |
| `layout-test.py` | Ana sayfanın farklı genişliklerdeki yerleşimi |

## Yayınlama

Site GitHub Pages için hazırlandı. Depo herkese açık olduğundan ücretsizdir ve GitHub dışında hesap gerektirmez. Ayar dosyası: [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

İlk yayın için, bu dosya `main` dalındayken:

1. Depoda [**Settings → Pages**](https://github.com/resity2011-ui/infellas/settings/pages) sayfasını aç.
2. **Build and deployment → Source** altında **GitHub Actions** seç. Önerilen şablonları geç.
3. [**Actions → GitHub Pages yayını**](https://github.com/resity2011-ui/infellas/actions/workflows/pages.yml) sayfasında **Run workflow** düğmesine bas ve `main` dalıyla çalıştır.
4. İş bitince siteyi <https://resity2011-ui.github.io/infellas/> adresinde kontrol et.

Pages açıldıktan sonra `main` dalına gelen her değişiklik otomatik yayınlanır. Pages kapalıyken bu iş atlanır. Test dosyaları ve README siteye kopyalanmaz.

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `index.html` | Ana giriş sayfası |
| `tr.html` | JavaScript kapalıyken gösterilen Türkçe sayfa |
| `app.js` | Sayfalar, örnek veriler ve etkileşimler |
| `config.js`, `store.js` | Supabase bağlantısı ve ortak veri |
| `supabase/` | Veritabanı şeması ve erişim kuralları |
| `locale.js` | Türkçe ve İngilizce geçişi |
| `floopy.js` | Maskot Floopy |
| `style.css` | Görünüm |
| `lucide.js`, `font.ttf` | Simgeler ve yazı tipi (lisanslar: `lucide-license.txt`, `OFL.txt`) |
