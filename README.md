# 🌷 Çalışma Bahçem

[English](README.en.md)

Biten her çalışmanın bir çiçek olduğu çalışma takipçisi. Windows ve Android'de çalışır, hesap istemez.

![Pomodoro işlerken büyüyen çiçek](ekranlar/pomodoro.gif)

https://github.com/user-attachments/assets/7f59596c-144e-4bc7-92dd-097a6a727bf7

[Sunum (PDF)](tanitim/Calisma-Bahcem-sunum.pdf)

![Bugün sayfası](ekranlar/bugun.png)

| Öğrenme yolu | Bahçe | Telefon |
|---|---|---|
| ![Öğrenme](ekranlar/ogrenme.png) | ![Bahçem](ekranlar/bahcem.png) | ![Telefon](ekranlar/telefon.png) |

## Neler var?

- **Pomodoro:** Biten her çalışma o günün buketine bir çiçek ekler. 50 çiçek türü mevsime göre açar.
- **Kendi alanların:** Matematik, gitar, tez... Adını, rengini ve haftalık hedefini sen belirlersin.
- **Öğrenme yolu:** Hedeflerini adımlara böl, zamanının nereye gittiğini gör.
- **Yapılacaklar, alışkanlıklar, haftalık program:** Saatinde bildirim gelir.
- **İngilizce:** Kelime defterleri, Türkçe-İngilizce sözlük, aralıklı tekrar kartları, PDF çıktısı.
- **Param ve Dünya:** Harcama, birikim ve seyahat hedefleri; canlı havasıyla gezilebilen bir küre.
- **Koleksiyon:** Emek verdikçe bahçene 50 hayvan, eşya ve ağaç gelir.
- **Küçük pencereler ve widget'lar:** Bilgisayarda ve tablette üstte duran sayaç, Android ana ekranında üç widget.

Kullanmadığın bölümü kapatırsın; menüden, bildirimlerden ve özetlerden çıkar.

## Kurulum

Dosyalar bu sayfanın **Releases** bölümünde.

- **Windows (64 bit):** `Calisma-Bahcem-Kurulum-1.0.0.exe`. Kısayolun adı **Bahçem** olur. Dosya imzalı olmadığı için Windows "bilgisayarınızı korudu" diyebilir: **Ek bilgi > Yine de çalıştır**.
- **Android 8 ve üstü:** `Calisma-Bahcem.apk` ([adımlar](ANDROID-KURULUM.md)). Bu sürümde deneme (beta) olarak sunulur.

## Koddan çalıştırma

[Node.js](https://nodejs.org/) 22 ya da üstü gerekir.

```powershell
npm install
npm start
```

Testler: `npm test`

### Kurulum dosyalarını derleme

Windows için `npm run kurulum`; sonuç `dist` klasöründe oluşur.

APK için JDK 17, Android SDK (platform 36) ve Gradle gerekir. `JAVA_HOME`, `ANDROID_HOME` ve `GRADLE_HOME` tanımlıyken:

```powershell
npm run apk
```

## Kayıtların nerede?

Yalnızca kendi cihazında. Bilgisayarda her gün bir yedek alınır. Cihazların arasında ortak olsun istersen kendi ücretsiz Firebase projeni bağlarsın: [ESITLEME-KURULUM.md](ESITLEME-KURULUM.md)

## Nasıl yapıldı?

- Çerçeve (React vb.) yok: düz JavaScript, HTML ve CSS. Bütün çizimler kodla üretilen SVG.
- Aynı ekranlar ve aynı çekirdek iki yerde çalışır: bilgisayarda Electron, Android'de WebView ve Java.
- Eşitleme kayıtları tek tek karşılaştırır; iki cihazda ayrı ayrı yazılanların ikisi de kalır.

| Yer | Ne var |
|---|---|
| `src/cekirdek.js` | Sayaç, kayıtlar, hatırlatmalar |
| `src/alanlar.js` | Çalışma alanları, açılıp kapanan bölümler, para birimi |
| `src/ekranlar/` | Her sayfa bir dosya |
| `src/esitle.js` | Cihazlar arası birleştirme |
| `main.js`, `preload.js` | Bilgisayar tarafı |
| `android/` | Android tarafı |
| `testler/` | Otomatik testler |

## Lisans

Kod [MIT](LICENSE). Kullanılan veriler ve kaynaklar: [KAYNAKLAR.md](KAYNAKLAR.md)
