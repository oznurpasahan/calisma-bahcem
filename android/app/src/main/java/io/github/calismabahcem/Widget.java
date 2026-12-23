package io.github.calismabahcem;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.AtomicFile;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Calendar;
import java.util.Locale;

/** Ana ekran widget'ları. Yazacakları beyin hazırlar (widget.js), son hali dosyada durur; böylece uygulama kapalıyken de çizilir. */
public abstract class Widget extends AppWidgetProvider {
    public static class Bugun extends Widget { }
    public static class Isler extends Widget { }
    public static class Aliskanlik extends Widget { }

    @Override public void onUpdate(Context c, AppWidgetManager y, int[] nolar) {
        JSONObject b = oku(c);
        for (int no : nolar) ciz(c, y, no, getClass(), b);
        App.ornek.beyne("widgetYenile()");
    }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager y, int no, Bundle ayar) { ciz(c, y, no, getClass(), oku(c)); }

    private static int[] nolar(Context c, Class<?> tur) { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, tur)); }
    static boolean var(Context c) { return nolar(c, Bugun.class).length + nolar(c, Isler.class).length + nolar(c, Aliskanlik.class).length > 0; }

    // ---------- Son bilgi ----------
    private static AtomicFile dosya(Context c) { return new AtomicFile(new File(c.getFilesDir(), "widget.json")); }
    static synchronized JSONObject oku(Context c) {
        try { return new JSONObject(new String(dosya(c).readFully(), StandardCharsets.UTF_8)); } catch (IOException | JSONException h) { return null; }
    }
    private static synchronized void yaz(Context c, String json) throws IOException {
        AtomicFile f = dosya(c);
        FileOutputStream y = f.startWrite();
        try { y.write(json.getBytes(StandardCharsets.UTF_8)); f.finishWrite(y); } catch (IOException h) { f.failWrite(y); throw h; }
    }
    /** Beyinden yeni bilgi geldi: sakla, bütün widget'ları çiz, gece yarısı yeni güne geçilsin. */
    static void yenile(Context c, String json) {
        try {
            JSONObject b = new JSONObject(json);
            yaz(c, json);
            AppWidgetManager y = AppWidgetManager.getInstance(c);
            for (Class<?> tur : new Class<?>[]{Bugun.class, Isler.class, Aliskanlik.class}) for (int no : nolar(c, tur)) ciz(c, y, no, tur, b);
        } catch (IOException | JSONException h) { Log.e("Bahce", "Widget yenilenemedi", h); }
        Calendar yarin = Calendar.getInstance();
        yarin.add(Calendar.DATE, 1);
        yarin.set(Calendar.HOUR_OF_DAY, 0); yarin.set(Calendar.MINUTE, 0); yarin.set(Calendar.SECOND, 3);
        Alarm.gunKur(c, yarin.getTimeInMillis());
    }

    // ---------- Çizim ----------
    private static void ciz(Context c, AppWidgetManager y, int no, Class<?> tur, JSONObject b) {
        RemoteViews g;
        try {
            if (b == null) g = bekliyor(c);
            else if (tur == Bugun.class) g = bugun(c, b, y.getAppWidgetOptions(no));
            else g = liste(c, b, no, tur == Isler.class, y.getAppWidgetOptions(no));
        } catch (JSONException h) { Log.e("Bahce", "Widget çizilemedi", h); g = bekliyor(c); }
        y.updateAppWidget(no, g);
        if (b != null && tur != Bugun.class) y.notifyAppWidgetViewDataChanged(no, R.id.liste);
    }
    private static RemoteViews bekliyor(Context c) {
        RemoteViews g = new RemoteViews(c.getPackageName(), R.layout.widget_bekliyor);
        g.setOnClickPendingIntent(R.id.kok, SayacServisi.uygulamayiAc(c));
        return g;
    }
    static int renk(JSONObject b, String ad) throws JSONException { return Color.parseColor(b.getJSONObject("renk").getString(ad)); }
    static Bitmap resim(String base64) {
        byte[] d = Base64.decode(base64, Base64.DEFAULT);
        return BitmapFactory.decodeByteArray(d, 0, d.length);
    }

    // Android dik ve yatay ekranın ölçülerini ayrı verir: dikte dar ve uzun, yatayda geniş ve kısa
    private static boolean yatay(Context c) { return c.getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE; }
    private static int olcu(Bundle b, String ad, int yoksa) { int n = b.getInt(ad, 0); return n > 0 ? n : yoksa; }
    private static int en(Context c, Bundle b) { return olcu(b, yatay(c) ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300); }
    private static int yukseklik(Context c, Bundle b) { return olcu(b, yatay(c) ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 150); }

    private static RemoteViews bugun(Context c, JSONObject b, Bundle boy) throws JSONException {
        JSONObject o = b.getJSONObject("bugun"), s = b.getJSONObject("sayac");
        RemoteViews g = new RemoteViews(c.getPackageName(), R.layout.widget_bugun);
        int koyu = renk(b, "murekkep"), soluk = renk(b, "soluk");
        g.setInt(R.id.zemin, "setColorFilter", renk(b, "zemin"));
        g.setInt(R.id.dugme_zemin, "setColorFilter", renk(b, "dugme"));
        g.setTextColor(R.id.sure, koyu); g.setTextColor(R.id.geri_sayim, koyu); g.setTextColor(R.id.alt, soluk); g.setTextColor(R.id.sirada, koyu);
        g.setImageViewBitmap(R.id.buket, resim(b.getString("buket")));

        String durum = s.getString("durum");
        boolean calisiyor = durum.equals("calisiyor"), basladi = !durum.equals("hazir");
        long kalan = calisiyor ? s.getLong("bitis") - System.currentTimeMillis() : s.getLong("kalan");
        // Saniyeleri Android sayar, widget her saniye yenilenmez
        g.setViewVisibility(R.id.geri_sayim, calisiyor ? View.VISIBLE : View.GONE);
        g.setViewVisibility(R.id.sure, calisiyor ? View.GONE : View.VISIBLE);
        g.setChronometerCountDown(R.id.geri_sayim, true);
        g.setChronometer(R.id.geri_sayim, SystemClock.elapsedRealtime() + Math.max(0, kalan), null, calisiyor);
        long sn = (kalan + 999) / 1000;
        g.setTextViewText(R.id.sure, basladi ? String.format(Locale.ROOT, "%02d:%02d", sn / 60, sn % 60) : o.getString("sure"));
        g.setTextViewText(R.id.alt, basladi ? s.getString("baslik") + (calisiyor ? "" : " (durdu)") : o.getString("cicek"));
        g.setTextViewText(R.id.dugme, s.getString("dugme"));

        // Küçük boyda buket ya da sıradaki program gizlenir, düğme hep görünür
        int en = en(c, boy), yukseklik = yukseklik(c, boy);
        String sirada = o.getString("sirada");
        g.setViewVisibility(R.id.buket, en < 230 ? View.GONE : View.VISIBLE);
        g.setViewVisibility(R.id.sirada, sirada.isEmpty() || basladi || yukseklik < 145 ? View.GONE : View.VISIBLE);
        g.setTextViewText(R.id.sirada, "Sırada: " + sirada);

        g.setOnClickPendingIntent(R.id.kok, SayacServisi.uygulamayiAc(c));
        g.setOnClickPendingIntent(R.id.dugme, PendingIntent.getBroadcast(c, 0, new Intent(c, Alarm.class).setAction("sayac." + s.getString("komut")).addFlags(Intent.FLAG_RECEIVER_FOREGROUND), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        return g;
    }

    @SuppressWarnings("deprecation")
    private static RemoteViews liste(Context c, JSONObject b, int no, boolean isler, Bundle boy) throws JSONException {
        RemoteViews g = new RemoteViews(c.getPackageName(), isler ? R.layout.widget_isler : R.layout.widget_aliskanlik);
        String ekran = isler ? "yapilacaklar" : "aliskanliklar";
        g.setInt(R.id.zemin, "setColorFilter", renk(b, "zemin"));
        g.setTextColor(R.id.bos, renk(b, "soluk"));
        if (isler) {
            g.setTextColor(R.id.baslik, renk(b, "murekkep")); g.setTextColor(R.id.dugme, renk(b, "murekkep"));
            g.setInt(R.id.dugme_zemin, "setColorFilter", renk(b, "acik"));
            g.setOnClickPendingIntent(R.id.dugme, ekranAc(c, ekran));
        }
        else {
            // Sığıyorsa satırlar yukarıdan aşağıya ortalansın
            int sutun = Math.max(1, (en(c, boy) - 24) / 56), adet = b.getJSONArray("aliskanlik").length(), satir = Math.max(1, (adet + sutun - 1) / sutun);
            float dp = c.getResources().getDisplayMetrics().density;
            int bosluk = Math.max(6, (yukseklik(c, boy) - satir * 66) / 2);
            g.setViewPadding(R.id.liste, Math.round(12 * dp), Math.round(bosluk * dp), Math.round(12 * dp), Math.round(6 * dp));
        }
        g.setOnClickPendingIntent(R.id.kok, ekranAc(c, ekran));
        g.setOnClickPendingIntent(R.id.bos, ekranAc(c, ekran));
        Intent kaynak = new Intent(c, WidgetListe.class).putExtra("isler", isler);
        kaynak.setData(Uri.parse("bahce://widget/" + ekran + "/" + no)); // her widget'ın listesi ayrı
        g.setRemoteAdapter(R.id.liste, kaynak);
        g.setEmptyView(R.id.liste, R.id.bos);
        // Hangi satıra dokunulduğunu Android ekler; bu yüzden değiştirilebilir olmalı. Hedef belli olduğundan güvenli.
        int bayrak = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        g.setPendingIntentTemplate(R.id.liste, PendingIntent.getBroadcast(c, 0, new Intent(c, Alarm.class).setAction(isler ? "widget.is" : "widget.aliskanlik").addFlags(Intent.FLAG_RECEIVER_FOREGROUND), bayrak));
        return g;
    }
    private static PendingIntent ekranAc(Context c, String ekran) {
        return PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).setAction("ekran." + ekran).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    /** Ayarlar'daki düğme: Android kullanıcıya sorup widget'ı ana ekrana koyar. */
    static boolean ekle(Context c, String tur) {
        Class<?> s = tur.equals("bugun") ? Bugun.class : tur.equals("isler") ? Isler.class : Aliskanlik.class;
        AppWidgetManager y = AppWidgetManager.getInstance(c);
        return y.isRequestPinAppWidgetSupported() && y.requestPinAppWidget(new ComponentName(c, s), null, null);
    }
}
