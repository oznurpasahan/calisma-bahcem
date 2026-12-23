package io.github.calismabahcem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.PowerManager;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.concurrent.atomic.AtomicBoolean;

/** Sayaç bitişi, program saatleri, bildirim ve widget düğmeleri, yeni gün ve telefonun yeniden başlaması. */
public class Alarm extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        App app = App.ornek;
        String is = String.valueOf(i.getAction());
        if (is.equals("hatirlat")) {
            hatirlat(app);
            app.beyne("diskeYaz()"); // sonraki günlerin hatırlatmaları da kurulsun
        }
        else if (is.startsWith("sayac.")) app.beyne("beyinSayac('" + is.substring(6).replaceAll("[^a-z]", "") + "')");
        else if (is.equals("widget.is") || is.equals("widget.aliskanlik")) {
            String id = JSONObject.quote(String.valueOf(i.getStringExtra("id")));
            app.beyne((is.equals("widget.is") ? "widgetIs(" : "widgetAliskanlik(") + id + ")");
        }
        else if (is.equals("gun")) app.beyne("widgetYenile()");
        else app.beyne("beyinTik()"); // bitiş, yeniden başlama, saat değişimi

        // Beyin işini bitirene kadar telefon uyumasın
        PowerManager.WakeLock kilit = app.getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "bahce:alarm");
        kilit.acquire(9000);
        PendingResult s = goAsync();
        AtomicBoolean bitti = new AtomicBoolean();
        Runnable bitir = () -> { if (!bitti.getAndSet(true)) s.finish(); };
        app.ana.postDelayed(bitir, 8000);
        // Düğmelere arka arkaya dokunulabilir: sıradaki dokunuş 8 saniye beklemesin
        if (is.startsWith("sayac.") || is.startsWith("widget.")) app.hazirOlunca(() -> app.ana.postDelayed(bitir, 250));
    }

    private static void kur(Context c, String is, long zaman) {
        AlarmManager a = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Alarm.class).setAction(is).addFlags(Intent.FLAG_RECEIVER_FOREGROUND), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (zaman == 0) a.cancel(p);
        else if (Build.VERSION.SDK_INT < 31 || a.canScheduleExactAlarms()) a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, zaman, p);
        else a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, zaman, p);
    }
    static void gunKur(Context c, long zaman) { kur(c, "gun", zaman); }
    static void bitisKur(Context c, long zaman) { kur(c, "bitis", zaman); }

    private static SharedPreferences kutu(Context c) { return c.getSharedPreferences("hatirlatma", Context.MODE_PRIVATE); }
    static synchronized void hatirlatmalariKur(Context c, JSONArray liste) throws JSONException {
        kutu(c).edit().putString("liste", liste.toString()).apply();
        kur(c, "hatirlat", liste.length() == 0 ? 0 : liste.getJSONObject(0).getLong("zaman"));
    }
    private static synchronized void hatirlat(App app) {
        try {
            JSONArray eski = new JSONArray(kutu(app).getString("liste", "[]")), kalan = new JSONArray();
            long simdi = System.currentTimeMillis() + 1000;
            for (int i = 0; i < eski.length(); i++) {
                JSONObject h = eski.getJSONObject(i);
                long z = h.getLong("zaman");
                if (z > simdi) kalan.put(h);
                else if (simdi - z < 15 * 60000) Yerel.bildirimGoster(app, h.getString("baslik"), h.getString("metin"));
            }
            hatirlatmalariKur(app, kalan);
        } catch (JSONException h) { Log.e("Bahce", "Hatırlatma gösterilemedi", h); }
    }
}
