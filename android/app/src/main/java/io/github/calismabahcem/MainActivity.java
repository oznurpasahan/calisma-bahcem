package io.github.calismabahcem;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;

import java.lang.ref.WeakReference;

/** Uygulamanın ekranı. Telefonda yalnızca dikey, tablette yatay ve dikey. */
public class MainActivity extends Activity {
    private static WeakReference<MainActivity> acik = new WeakReference<>(null);
    static boolean gorunur;
    private WebView web;
    private int no;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        acik = new WeakReference<>(this);
        boolean tablet = Pencere.tablet(this);
        setRequestedOrientation(tablet ? ActivityInfo.SCREEN_ORIENTATION_FULL_USER : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        web = new WebView(this);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        no = App.ornek.sayfaEkle(web, this::recreate);
        setContentView(web);
        String ekran = b == null ? istenenEkran(getIntent()) : "";
        web.loadUrl(App.ADRES + "src/index.html" + (ekran.isEmpty() ? "" : "#" + ekran));
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
    }
    /** Widget'tan gelen istek: "ekran.yapilacaklar" gibi. */
    private static String istenenEkran(Intent i) {
        String is = i == null ? null : i.getAction();
        return is != null && is.matches("ekran\\.[a-z]+") ? is.substring(6) : "";
    }
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        String ekran = istenenEkran(i);
        if (!ekran.isEmpty()) web.evaluateJavascript("window.ekranAc&&ekranAc('" + ekran + "')", null);
    }
    @Override protected void onStart() {
        super.onStart();
        gorunur = true;
        Pencere.kapat("mini"); // uygulamanın kendisi açıkken küçük sayaca gerek yok
    }
    @Override protected void onResume() {
        super.onResume();
        String bekleyen = Pencere.izinBekleyen;
        Pencere.izinBekleyen = null;
        if (bekleyen != null && Pencere.izinVar(this)) pencereAc(App.ornek, bekleyen);
    }
    /** Küçük pencereyi açar; sayaç için uygulama arkaya geçer. */
    static void pencereAc(App app, String tur) {
        Pencere.ac(app, tur);
        MainActivity m = acik.get();
        if (tur.equals("mini") && m != null && gorunur) m.moveTaskToBack(true);
    }
    @Override protected void onStop() {
        super.onStop();
        gorunur = false;
        App.ornek.beyne("window.uygulamaGizlendi&&uygulamaGizlendi()");
    }
    @Override protected void onDestroy() {
        App.ornek.sayfaCikar(no);
        ((ViewGroup) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.geriTus?geriTus():false", s -> { if (!"true".equals(s)) moveTaskToBack(true); });
    }

    @SuppressWarnings("deprecation")
    static void renkVer(String ust, String alt) {
        MainActivity m = acik.get();
        if (m == null || m.isDestroyed()) return;
        try {
            m.getWindow().setStatusBarColor(Color.parseColor(ust));
            m.getWindow().setNavigationBarColor(Color.parseColor(alt));
            m.web.setBackgroundColor(Color.parseColor(ust));
            // Açık renkli çubukta saat ve düğmeler koyu görünsün
            int g = 0;
            if (Color.luminance(Color.parseColor(ust)) > 0.4) g |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Color.luminance(Color.parseColor(alt)) > 0.4) g |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            m.getWindow().getDecorView().setSystemUiVisibility(g);
        } catch (IllegalArgumentException h) { /* renk okunamadıysa eskisi kalsın */ }
    }
}
