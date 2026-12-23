# Telefona ve tablete kurma

Kurulacak dosya: `Calisma-Bahcem.apk`. Aynı dosya hem telefonda hem tablette çalışır (Android 8 ve üstü).

1. Dosyayı cihaza geçir: USB kablosuyla "İndirilenler" klasörüne kopyala ya da Google Drive'a yükleyip cihazda indir.
2. Cihazda dosyaya dokun. Android "bilinmeyen kaynak" izni isterse, dosyayı açtığın uygulama için izin ver. Bu uyarı, uygulama Play Store'dan gelmediği için çıkar.
3. **Yükle**'ye dokun. Play Protect sorarsa "yine de yükle" seçeneği ayrıntıların altındadır.
4. Uygulamayı aç ve bildirim iznine **İzin ver** de. Geri sayım ve hatırlatmalar bu izinle görünür.
5. Kayıtların bilgisayarınla ortak olsun istiyorsan **Ayarlar > Cihazlar arasında eşitleme** bölümüne bak ([adımlar](ESITLEME-KURULUM.md)).

Bildirimler geç geliyorsa: telefon ayarlarında Çalışma Bahçem'in pil kullanımını "Kısıtlanmamış" yap. Samsung ve Xiaomi gibi markalar arka plandaki uygulamaları erken kapatabiliyor.

## Tablette küçük pencereler

Sayaç işlerken **Küçük pencere**'ye bas. İlk seferde Android izin ister: listeden Çalışma Bahçem'i bul, izni aç, geri dön.
Kelime penceresi için **Kelime defterim > Küçük pencere**. Pencereyi sürükleyerek taşı, sağ alt köşesinden çekerek boyutunu değiştir.
Kelime penceresi üst şeridinden taşınır. Sayaçtaki düğmeler, sayaca dokununca çıkar.

İzin düğmesi soluksa: Ayarlar > Uygulamalar > Çalışma Bahçem > sağ üstteki üç nokta > "Kısıtlanmış ayarlara izin ver".

## Yeni sürüm

Yeni dosyayı eskisinin üstüne kur; kayıtların silinmez, önce uygulamayı kaldırma. Uygulama kendini güncellemez.

## Kendin derliyorsan

`npm run apk` dosyayı derler. İlk derlemede oluşan `android/imza.jks` ve `android/imza.properties` uygulamanın imzasıdır. Kaybolursa yeni sürüm eskisinin üstüne kurulamaz. İkisini bir yere yedekle ve kimseyle paylaşma.

## Ana ekran widget'ları

Üç widget var: Bugün, Yapılacaklar ve Alışkanlıklar.

1. Uygulamada **Ayarlar > Ana ekran widget'ları** bölümünden birine dokun ve Android'in sorusunu onayla.
2. Buradan eklenmezse ana ekranda boş bir yere basılı tut, **Widget'lar** bölümünden **Çalışma Bahçem**'i bul ve sürükle.
3. Boyutunu değiştirmek için widget'a basılı tutup kenarlarından çek.
