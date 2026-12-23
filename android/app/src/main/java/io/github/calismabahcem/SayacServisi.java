package io.github.calismabahcem;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.IBinder;
import android.util.Log;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.Locale;

/** Sayaç başlamışken geri sayımı bildirimde gösterir ve uygulamanın kapatılmasını önler. */
public class SayacServisi extends Service {
    private static final int NO = 1;
    private static Notification bildirim;
    private static boolean acik, aciliyor;

    static PendingIntent uygulamayiAc(Context c) {
        return PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static void guncelle(App app, String json) {
        NotificationManager n = app.getSystemService(NotificationManager.class);
        try {
            JSONObject s = new JSONObject(json);
            String durum = s.getString("durum");
            boolean calisiyor = durum.equals("calisiyor");
            Alarm.bitisKur(app, calisiyor ? s.getLong("bitis") : 0);
            if (durum.equals("hazir")) {
                bildirim = null;
                // Açılmakta olan servis durdurulursa Android uygulamayı kapatır; o durumda onStartCommand kendisi durur
                if (!aciliyor) { app.stopService(new Intent(app, SayacServisi.class)); acik = false; }
                n.cancel(NO);
                return;
            }
            Notification.Builder b = new Notification.Builder(app, App.KANAL_SAYAC).setSmallIcon(R.drawable.ic_cicek).setColor(0xFFB23A48)
                    .setContentTitle(s.getString("baslik")).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
                    .setCategory(Notification.CATEGORY_STOPWATCH).setContentIntent(uygulamayiAc(app))
                    .addAction(dugme(app, calisiyor ? "duraklat" : "baslat", calisiyor ? "Duraklat" : "Devam et"))
                    .addAction(dugme(app, "sifirla", "Sıfırla"));
            if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
            if (calisiyor) b.setContentText(s.getString("metin")).setWhen(s.getLong("bitis")).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
            else {
                long sn = (s.getLong("kalan") + 999) / 1000;
                b.setShowWhen(false).setContentText(String.format(Locale.ROOT, "Duraklatıldı, kalan süre %02d:%02d", sn / 60, sn % 60));
            }
            bildirim = b.build();
        } catch (JSONException h) { Log.e("Bahce", "Sayaç bilgisi okunamadı", h); return; }

        if (acik) { n.notify(NO, bildirim); return; }
        try {
            app.startForegroundService(new Intent(app, SayacServisi.class));
            aciliyor = true;
        } catch (RuntimeException h) { // Android arka plandan başlatmaya izin vermediyse
            Log.i("Bahce", "Servis başlatılamadı, bildirim gösteriliyor");
            n.notify(NO, bildirim);
        }
    }
    private static Notification.Action dugme(Context c, String komut, String yazi) {
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Alarm.class).setAction("sayac." + komut), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_cicek), yazi, p).build();
    }

    @Override public int onStartCommand(Intent i, int bayrak, int no) {
        // Servis açılırken sayaç durdurulduysa bile Android'in beklediği bildirim bir an gösterilmeli
        Notification b = bildirim != null ? bildirim : new Notification.Builder(this, App.KANAL_SAYAC).setSmallIcon(R.drawable.ic_cicek).setContentTitle(getString(R.string.ad)).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(NO, b, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(NO, b);
        aciliyor = false;
        acik = bildirim != null;
        if (!acik) stopSelf();
        return START_NOT_STICKY;
    }
    @Override public void onDestroy() { acik = false; }
    @Override public IBinder onBind(Intent i) { return null; }
}
