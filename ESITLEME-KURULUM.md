# Cihazlar arasında eşitleme (isteğe bağlı)

Uygulama hesapsız da tam çalışır. Kayıtların bilgisayar, telefon ve tabletinde ortak olsun istersen kendi ücretsiz Firebase projeni açarsın. Proje senin, parolasını yalnızca sen bilirsin; uygulamayı yapanlar kayıtlarını göremez.
Menüdeki adlar zamanla biraz değişebilir. Türkçe açılırsa benzer anlamdaki düğmeyi seç.

## 1. Projeyi aç
1. https://console.firebase.google.com adresine Google hesabınla gir.
2. **Create a project** de, adını `calisma-bahcem` koy.
3. Google Analytics ve yapay zekâ önerilerini kapat, gerek yok. Plan **Spark** (ücretsiz) kalsın, kart ekleme.

## 2. Giriş yöntemini aç
1. Soldan **Authentication** > **Get started**.
2. **Sign-in method** > **Email/Password** > ilk düğmeyi aç > **Save**.
3. **Users** > **Add user**: e-postanı ve bu uygulamaya özel yeni bir parola yaz. Google parolanı kullanma.

## 3. Kayıt yerini aç
1. Soldan **Realtime Database** > **Create Database**. (Firestore değil.)
2. Konum: **Belgium (europe-west1)**.
3. **Start in locked mode** > **Enable**.
4. Üstteki **Rules** sekmesinde yazanların hepsini sil, şunu yapıştır, **Publish** de:

```json
{
  "rules": {
    "kisiler": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid",
        "kayit": { ".indexOn": "t" }
      }
    }
  }
}
```

Bu kural, kayıtlarını senin girişin olmadan kimsenin okuyamamasını sağlar.

## 4. Projeyi uygulamaya bağla
1. Sol üstte dişli > **Project settings** > **General**, en altta **Your apps** > **</>** simgesi.
2. Ad olarak `bahce` yaz, **Register app** de. Hosting kutusunu işaretleme.
3. Uygulamada **Ayarlar > eşitleme** bölümünü aç. Çıkan yazıdaki `apiKey` ve `databaseURL` değerlerini oraya yapıştır, **Projemi bağla** de.
   `databaseURL` görünmüyorsa Realtime Database sayfasının üstündeki `https://...firebasedatabase.app` adresidir.

4. 2. adımda yazdığın e-posta ve parolayla giriş yap. Aynısını öbür cihazlarında da yap.

`apiKey` parola değildir, projenin adresi gibidir. Kayıtlarını koruyan şey 3. adımdaki kuraldır, onu atlama.
