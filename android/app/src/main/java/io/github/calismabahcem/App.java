package io.github.calismabahcem;

import android.annotation.SuppressLint;
import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Uygulamanın merkezi: görünmez "beyin" sayfasını açık tutar, ekranlarla arasında haber taşır. */
public class App extends Application {
    static final String ADRES = "https://bahce.yerel/";
    static final String KANAL_SAYAC = "sayac", KANAL_HABER = "haber";
    static App ornek;

    final Handler ana = new Handler(Looper.getMainLooper());
    private final Map<Integer, WebView> sayfalar = new LinkedHashMap<>();
    private final List<String> bekleyen = new ArrayList<>();
    private final List<Runnable> hazirOlunca = new ArrayList<>();
    Icerik icerik;
    private WebView beyin;
    private boolean beyinHazir;
    private int sayfaNo;

    @Override public void onCreate() {
        super.onCreate();
        ornek = this;
        NotificationManager n = getSystemService(NotificationManager.class);
        NotificationChannel s = new NotificationChannel(KANAL_SAYAC, "Geri sayım", NotificationManager.IMPORTANCE_LOW);
        s.setShowBadge(false);
        n.createNotificationChannel(s);
        n.createNotificationChannel(new NotificationChannel(KANAL_HABER, "Hatırlatmalar", NotificationManager.IMPORTANCE_HIGH));
        icerik = new Icerik(this);
        beyinKur();
    }

    private void beyinKur() {
        beyinHazir = false;
        beyin = new WebView(this);
        hazirla(beyin, 0, () -> { beyin.destroy(); beyinKur(); });
        beyin.loadUrl(ADRES + "src/beyin.html");
    }

    /** Beyin yüklenmeden gelen istekler sıraya girer. Yalnızca ana iş parçacığından çağrılır. */
    void beyne(String js) {
        if (beyinHazir) beyin.evaluateJavascript(js, null); else bekleyen.add(js);
    }
    /** İnternet yanıtları beklemeden iletilir; sorusunu soran sayfa zaten yüklüdür. */
    void beyneDogrudan(String js) { beyin.evaluateJavascript(js, null); }
    void beyinHazir() {
        beyinHazir = true;
        for (String js : bekleyen) beyin.evaluateJavascript(js, null);
        bekleyen.clear();
        for (Runnable r : hazirOlunca) r.run();
        hazirOlunca.clear();
    }
    /** Sıradaki istekler beyne iletildikten sonra çalışır. */
    void hazirOlunca(Runnable r) { if (beyinHazir) r.run(); else hazirOlunca.add(r); }

    int sayfaEkle(WebView w, Runnable coktu) {
        int no = ++sayfaNo;
        sayfalar.put(no, w);
        hazirla(w, no, coktu);
        return no;
    }
    void sayfaCikar(int no) { sayfalar.remove(no); }
    void sayfaya(int no, String js) {
        WebView w = sayfalar.get(no);
        if (w != null) w.evaluateJavascript(js, null);
    }
    void sayfalara(String js) { for (WebView w : sayfalar.values()) w.evaluateJavascript(js, null); }

    @SuppressLint("SetJavaScriptEnabled")
    private void hazirla(WebView w, int no, Runnable coktu) {
        WebSettings a = w.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setTextZoom(100);
        w.addJavascriptInterface(new Yerel(this, no), "Yerel");
        w.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage m) {
                Log.println(m.messageLevel() == ConsoleMessage.MessageLevel.ERROR ? Log.ERROR : Log.INFO, "Bahce", m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }
        });
        w.setWebViewClient(new WebViewClient() {
            // Yalnızca uygulamanın kendi dosyaları açılır; internetten sayfa ya da kod yüklenmez
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest i) { return icerik.getir(i.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest i) { return !i.getUrl().toString().startsWith(ADRES); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                ana.post(coktu);
                return true;
            }
        });
    }
}
