package io.github.calismabahcem;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.speech.tts.TextToSpeech;
import android.util.AtomicFile;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;

import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Sayfaların kullandığı Android işlevleri. JavaScript'teki adı da "Yerel". */
public class Yerel {
    private static final ExecutorService AG = Executors.newFixedThreadPool(6);
    // Uygulama yalnızca bu adreslerle konuşur
    private static final Set<String> SUNUCULAR = new HashSet<>(Arrays.asList(
            "identitytoolkit.googleapis.com", "securetoken.googleapis.com",
            "en.wiktionary.org", "simple.wikipedia.org", "api.mymemory.translated.net", "api.dictionaryapi.dev",
            "geocoding-api.open-meteo.com", "api.open-meteo.com"));
    // Kişinin kendi Firebase veritabanının adresi projeden projeye değişir
    private static boolean izinli(String sunucu) { return SUNUCULAR.contains(sunucu) || sunucu.endsWith(".firebasedatabase.app") || sunucu.endsWith(".firebaseio.com"); }
    private static TextToSpeech ses;
    private static int bildirimNo = 100;
    private final App app;
    private final int sayfa; // 0: beyin

    Yerel(App app, int sayfa) { this.app = app; this.sayfa = sayfa; }

    // ---------- Ekran <-> beyin ----------
    @JavascriptInterface public void iste(int no, String komut, String bilgi) {
        app.ana.post(() -> app.beyne("beyinIstek(" + sayfa + "," + no + "," + JSONObject.quote(komut) + "," + bilgi + ")"));
    }
    @JavascriptInterface public void cevap(int hedef, int no, String json) { app.ana.post(() -> app.sayfaya(hedef, "yerelCevap(" + no + "," + json + ")")); }
    @JavascriptInterface public void yayin(String kanal, String json) { app.ana.post(() -> app.sayfalara("window.yerelYayin&&yerelYayin(" + JSONObject.quote(kanal) + "," + json + ")")); }
    @JavascriptInterface public void beyinHazir() { app.ana.post(app::beyinHazir); }

    // ---------- Dosya ----------
    private AtomicFile dosya(String ad) {
        if (sayfa != 0 || !ad.matches("[a-z]+\\.json")) throw new IllegalArgumentException("dosya adı");
        return new AtomicFile(new File(app.getFilesDir(), ad));
    }
    @JavascriptInterface public String oku(String ad) {
        try { return new String(dosya(ad).readFully(), StandardCharsets.UTF_8); } catch (IOException h) { return ""; }
    }
    @JavascriptInterface public void yaz(String ad, String yazi) {
        AtomicFile f = dosya(ad);
        FileOutputStream y = null;
        try {
            y = f.startWrite();
            y.write(yazi.getBytes(StandardCharsets.UTF_8));
            f.finishWrite(y);
        } catch (IOException h) {
            Log.e("Bahce", "Yazılamadı: " + ad, h);
            if (y != null) f.failWrite(y);
        }
    }

    // ---------- İnternet ----------
    @JavascriptInterface public void http(int no, String adres, String yontem, String basliklar, String govde) {
        AG.execute(() -> {
            int durum = 0;
            String yanit = "";
            HttpURLConnection b = null;
            try {
                URL u = new URL(adres);
                if (!"https".equals(u.getProtocol()) || !izinli(u.getHost())) throw new IOException("izinsiz adres");
                b = (HttpURLConnection) u.openConnection();
                b.setConnectTimeout(12000);
                b.setReadTimeout(20000);
                b.setUseCaches(false);
                b.setRequestMethod(yontem);
                b.setRequestProperty("User-Agent", "desktop-app/1.0");
                JSONObject h = new JSONObject(basliklar);
                for (Iterator<String> i = h.keys(); i.hasNext(); ) { String k = i.next(); b.setRequestProperty(k, h.getString(k)); }
                if (!govde.isEmpty()) {
                    b.setDoOutput(true);
                    try (OutputStream y = b.getOutputStream()) { y.write(govde.getBytes(StandardCharsets.UTF_8)); }
                }
                int d = b.getResponseCode();
                InputStream g = d >= 400 ? b.getErrorStream() : b.getInputStream();
                if (g != null) yanit = new String(Icerik.oku(g), StandardCharsets.UTF_8);
                durum = d;
            } catch (Exception h) {
                Log.i("Bahce", "İstek olmadı: " + h.getClass().getSimpleName());
            } finally { if (b != null) b.disconnect(); }
            String js = "httpCevap(" + no + "," + durum + "," + JSONObject.quote(yanit) + ")";
            app.ana.post(() -> app.beyneDogrudan(js));
        });
    }

    // ---------- Bildirimler ----------
    @JavascriptInterface public void bildirim(String baslik, String metin) { app.ana.post(() -> bildirimGoster(app, baslik, metin)); }
    static void bildirimGoster(App app, String baslik, String metin) {
        Notification b = new Notification.Builder(app, App.KANAL_HABER).setSmallIcon(R.drawable.ic_cicek).setColor(0xFFB23A48)
                .setContentTitle(baslik).setContentText(metin).setStyle(new Notification.BigTextStyle().bigText(metin))
                .setAutoCancel(true).setContentIntent(SayacServisi.uygulamayiAc(app)).build();
        app.getSystemService(NotificationManager.class).notify(++bildirimNo, b);
    }
    @JavascriptInterface public void sayacBildir(String json) { app.ana.post(() -> SayacServisi.guncelle(app, json)); }
    @JavascriptInterface public void hatirlatmalar(String json) {
        try { Alarm.hatirlatmalariKur(app, new JSONArray(json)); } catch (Exception h) { Log.e("Bahce", "Hatırlatma kurulamadı", h); }
    }

    // ---------- Ses, paylaşma, renk ----------
    @JavascriptInterface public void soyle(int no, String metin) {
        app.ana.post(() -> {
            Runnable konus = () -> {
                int d = ses.setLanguage(Locale.US);
                boolean olur = d >= TextToSpeech.LANG_AVAILABLE;
                if (olur) { ses.setSpeechRate(0.9f); ses.speak(metin, TextToSpeech.QUEUE_FLUSH, null, "kelime"); }
                app.sayfaya(sayfa, "yerelCevap(" + no + "," + olur + ")");
            };
            if (ses != null) { konus.run(); return; }
            ses = new TextToSpeech(app, durum -> app.ana.post(() -> {
                if (durum == TextToSpeech.SUCCESS) { konus.run(); return; }
                ses = null;
                app.sayfaya(sayfa, "yerelCevap(" + no + ",false)");
            }));
        });
    }
    @JavascriptInterface public void paylas(String ad, String base64) throws IOException {
        File k = new File(app.getCacheDir(), "paylas");
        File[] eskiler = k.listFiles();
        if (eskiler != null) for (File x : eskiler) x.delete();
        k.mkdirs();
        File f = new File(k, new File(ad).getName());
        try (FileOutputStream y = new FileOutputStream(f)) { y.write(Base64.decode(base64, Base64.DEFAULT)); }
        Uri u = FileProvider.getUriForFile(app, "io.github.calismabahcem.dosya", f);
        Intent i = new Intent(Intent.ACTION_SEND).setType("application/pdf").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri(ad, u));
        app.startActivity(Intent.createChooser(i, "Kelime PDF'ini gönder").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
    // ---------- Üstte duran küçük pencereler ----------
    /** "yok": telefon, "izin": önce izin gerekli, "hazir": açılabilir */
    @JavascriptInterface public String pencereDurumu() { return !Pencere.tablet(app) ? "yok" : Pencere.izinVar(app) ? "hazir" : "izin"; }
    @JavascriptInterface public void pencereAc(String tur) {
        if (!tur.equals("mini") && !tur.equals("hizli")) return;
        app.ana.post(() -> { if (Pencere.izinVar(app)) MainActivity.pencereAc(app, tur); else Pencere.izinIste(app, tur); });
    }
    @JavascriptInterface public void pencereKapat(String tur) { app.ana.post(() -> Pencere.kapat(tur)); }
    /** Sayaç işlerken uygulamadan çıkıldı: küçük sayaç kendiliğinden açılır. */
    @JavascriptInterface public void miniKendiliginden() { app.ana.post(() -> { if (!MainActivity.gorunur) Pencere.ac(app, "mini"); }); }
    @JavascriptInterface public void anaAc() {
        app.ana.post(() -> app.startActivity(new Intent(app, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)));
    }

    // ---------- Ana ekran widget'ları ----------
    @JavascriptInterface public boolean widgetVar() { return Widget.var(app); }
    @JavascriptInterface public void widgetlar(String json) { app.ana.post(() -> Widget.yenile(app, json)); }
    @JavascriptInterface public boolean widgetEkle(String tur) { return Widget.ekle(app, tur); }

    @JavascriptInterface public void renk(String ust, String alt) { app.ana.post(() -> MainActivity.renkVer(ust, alt)); }
}
