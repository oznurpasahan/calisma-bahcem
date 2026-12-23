package io.github.calismabahcem;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Outline;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Point;
import android.net.Uri;
import android.provider.Settings;
import android.util.Log;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewOutlineProvider;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.webkit.WebView;
import android.widget.FrameLayout;

import java.util.HashMap;
import java.util.Map;

/**
 * Tablette diğer uygulamaların üstünde duran küçük pencereler: "mini" (geri sayım) ve "hizli" (kelime ekleme).
 * Sürükleyince taşınır, sağ alt köşesinden çekince boyutu değişir. Yalnızca ana iş parçacığından kullanılır.
 */
@SuppressLint("ViewConstructor")
class Pencere extends FrameLayout {
    private static final Map<String, Pencere> ACIK = new HashMap<>();
    static String izinBekleyen; // izin verilince açılacak pencere

    static boolean tablet(Context c) { return c.getResources().getConfiguration().smallestScreenWidthDp >= 600; }
    static boolean izinVar(Context c) { return Settings.canDrawOverlays(c); }

    static void izinIste(App app, String tur) {
        izinBekleyen = tur;
        app.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + app.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
    static void ac(App app, String tur) {
        if (!tablet(app) || !izinVar(app) || ACIK.containsKey(tur)) return;
        Pencere p = new Pencere(app, tur);
        try {
            p.wm.addView(p, p.yer);
            ACIK.put(tur, p);
        } catch (RuntimeException h) { // izin bu sırada geri alındıysa
            Log.e("Bahce", "Küçük pencere açılamadı", h);
            p.birak();
        }
    }
    static void kapat(String tur) {
        Pencere p = ACIK.remove(tur);
        if (p == null) return;
        p.wm.removeViewImmediate(p);
        p.birak();
    }

    private final App app;
    private final String tur;
    private final boolean mini;
    private final String boyG, boyB;
    private final WindowManager wm;
    private final WindowManager.LayoutParams yer;
    private final SharedPreferences kutu;
    private final WebView web;
    private final int no, kaydirma;
    private final float dp;
    private final Paint kalem = new Paint(Paint.ANTI_ALIAS_FLAG);
    private float basX, basY;
    private int ilkX, ilkY, ilkG, ilkB, klavyeOncesiY = -1;
    private boolean tasinabilir, tasiniyor, boyutlaniyor;

    private Pencere(App app, String tur) {
        super(app);
        this.app = app;
        this.tur = tur;
        mini = tur.equals("mini");
        // Kelime penceresi küçüldü: eski sürümün sakladığı büyük boy okunmasın
        boyG = mini ? "G" : "G2";
        boyB = mini ? "B" : "B2";
        wm = app.getSystemService(WindowManager.class);
        kutu = app.getSharedPreferences("pencere", Context.MODE_PRIVATE);
        dp = getResources().getDisplayMetrics().density;
        kaydirma = ViewConfiguration.get(app).getScaledTouchSlop();

        // Sayaç hiç odak almaz, böylece alttaki uygulamada yazmaya devam edilir. Kelime penceresi yazı için odak alır.
        int bayrak = WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED
                | (mini ? WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE : WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH);
        yer = new WindowManager.LayoutParams(px(mini ? 210 : 340), px(mini ? 140 : 226), WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, bayrak, PixelFormat.TRANSLUCENT);
        yer.gravity = Gravity.TOP | Gravity.LEFT;
        yer.setTitle(mini ? "Kalan süre" : "Hızlı kelime");
        Point e = ekran();
        yer.width = kutu.getInt(tur + boyG, yer.width);
        yer.height = kutu.getInt(tur + boyB, yer.height);
        yer.x = kutu.getInt(tur + "X", e.x - yer.width - px(20));
        yer.y = kutu.getInt(tur + "Y", px(mini ? 60 : 210));
        sigdir();

        setOutlineProvider(new ViewOutlineProvider() {
            @Override public void getOutline(View v, Outline o) { o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), 14 * dp); }
        });
        setClipToOutline(true);
        kalem.setColor(0x99556661);
        kalem.setStrokeWidth(1.8f * dp);
        kalem.setStrokeCap(Paint.Cap.ROUND);

        web = new WebView(app);
        web.setBackgroundColor(Color.WHITE);
        web.setOverScrollMode(OVER_SCROLL_NEVER);
        addView(web);
        no = app.sayfaEkle(web, () -> kapat(tur));
        web.loadUrl(App.ADRES + "src/" + tur + ".html");
    }
    private void birak() {
        app.sayfaCikar(no);
        removeAllViews();
        web.destroy();
    }
    private int px(float d) { return Math.round(d * dp); }
    private Point ekran() {
        Point p = new Point();
        wm.getDefaultDisplay().getSize(p);
        return p;
    }
    private void sigdir() {
        Point e = ekran();
        yer.width = Math.max(px(mini ? 150 : 300), Math.min(yer.width, e.x));
        yer.height = Math.max(px(mini ? 100 : 210), Math.min(yer.height, e.y));
        yer.x = Math.max(0, Math.min(yer.x, e.x - yer.width));
        yer.y = Math.max(0, Math.min(yer.y, e.y - yer.height));
    }
    private void guncelle() { if (isAttachedToWindow()) wm.updateViewLayout(this, yer); }

    // Köşedeki boyut çizgileri
    @Override protected void dispatchDraw(Canvas c) {
        super.dispatchDraw(c);
        for (int i = 1; i <= 2; i++) c.drawLine(getWidth() - 5 * dp, getHeight() - (5 + 5 * i) * dp, getWidth() - (5 + 5 * i) * dp, getHeight() - 5 * dp, kalem);
    }
    @Override protected void onConfigurationChanged(Configuration y) {
        super.onConfigurationChanged(y);
        post(() -> { sigdir(); guncelle(); }); // tablet döndü
    }

    // ---------- Taşıma ve boyut ----------
    @Override public void requestDisallowInterceptTouchEvent(boolean b) { /* sayfa taşımayı engelleyemesin */ }
    @Override public boolean onInterceptTouchEvent(MotionEvent o) {
        if (o.getActionMasked() == MotionEvent.ACTION_DOWN) {
            basX = o.getRawX(); basY = o.getRawY();
            ilkX = yer.x; ilkY = yer.y; ilkG = yer.width; ilkB = yer.height;
            boyutlaniyor = o.getX() > getWidth() - 26 * dp && o.getY() > getHeight() - 26 * dp;
            tasinabilir = mini || o.getY() < 56 * dp; // kelime penceresi üst şeridinden taşınır
            tasiniyor = false;
            return boyutlaniyor;
        }
        if (o.getActionMasked() == MotionEvent.ACTION_MOVE && tasinabilir && Math.hypot(o.getRawX() - basX, o.getRawY() - basY) > kaydirma) tasiniyor = true;
        return tasiniyor || boyutlaniyor;
    }
    @SuppressLint("ClickableViewAccessibility")
    @Override public boolean onTouchEvent(MotionEvent o) {
        int dx = Math.round(o.getRawX() - basX), dy = Math.round(o.getRawY() - basY);
        switch (o.getActionMasked()) {
            case MotionEvent.ACTION_MOVE:
                if (boyutlaniyor) { yer.width = ilkG + dx; yer.height = ilkB + dy; }
                else if (tasiniyor) { yer.x = ilkX + dx; yer.y = ilkY + dy; klavyeOncesiY = -1; }
                else return true;
                sigdir();
                guncelle();
                return true;
            case MotionEvent.ACTION_UP:
            case MotionEvent.ACTION_CANCEL:
                if (boyutlaniyor || tasiniyor)
                    kutu.edit().putInt(tur + "X", yer.x).putInt(tur + "Y", yer.y).putInt(tur + boyG, yer.width).putInt(tur + boyB, yer.height).apply();
                boyutlaniyor = tasiniyor = false;
                return true;
            default: return true;
        }
    }

    // ---------- Klavye (yalnızca kelime penceresi) ----------
    @Override public boolean dispatchTouchEvent(MotionEvent o) {
        if (!mini && o.getActionMasked() == MotionEvent.ACTION_OUTSIDE) { odak(false); return false; }
        if (!mini && o.getActionMasked() == MotionEvent.ACTION_DOWN) odak(true);
        return super.dispatchTouchEvent(o);
    }
    /** Dışarıya dokununca klavye alttaki uygulamaya geçer; pencereye dokununca geri gelir. */
    private void odak(boolean olsun) {
        boolean var = (yer.flags & WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE) == 0;
        if (var == olsun) return;
        if (olsun) yer.flags &= ~WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE; else yer.flags |= WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
        guncelle();
    }
    @Override public void onWindowFocusChanged(boolean odakta) {
        super.onWindowFocusChanged(odakta);
        if (mini) return;
        if (odakta) {
            // Klavye pencerenin üstünü örtmesin diye ekranın üst yarısına alınır, odak gidince yerine döner
            int enAlt = Math.max(0, ekran().y / 2 - yer.height);
            if (yer.y > enAlt) { klavyeOncesiY = yer.y; yer.y = enAlt; guncelle(); }
            web.requestFocus();
            postDelayed(() -> app.getSystemService(InputMethodManager.class).showSoftInput(web, 0), 250);
        } else if (klavyeOncesiY >= 0) {
            yer.y = klavyeOncesiY;
            klavyeOncesiY = -1;
            guncelle();
        }
    }
    @Override public boolean dispatchKeyEvent(KeyEvent o) {
        if (o.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (o.getAction() == KeyEvent.ACTION_UP) app.ana.post(() -> kapat(tur));
            return true;
        }
        return super.dispatchKeyEvent(o);
    }
}
