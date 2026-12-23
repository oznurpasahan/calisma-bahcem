package io.github.calismabahcem;

import android.content.Context;
import android.content.Intent;
import android.text.SpannableString;
import android.text.style.StrikethroughSpan;
import android.util.Log;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Yapılacaklar ve Alışkanlıklar widget'larındaki satırlar. */
public class WidgetListe extends RemoteViewsService {
    @Override public RemoteViewsFactory onGetViewFactory(Intent i) { return new Satirlar(getApplicationContext(), i.getBooleanExtra("isler", true)); }

    private static class Satirlar implements RemoteViewsFactory {
        private final Context c;
        private final boolean isler;
        private JSONObject bilgi;
        private JSONArray liste = new JSONArray();

        Satirlar(Context c, boolean isler) { this.c = c; this.isler = isler; }
        @Override public void onCreate() { }
        @Override public void onDestroy() { }
        @Override public void onDataSetChanged() {
            bilgi = Widget.oku(c);
            JSONArray l = bilgi == null ? null : bilgi.optJSONArray(isler ? "isler" : "aliskanlik");
            liste = l == null ? new JSONArray() : l;
        }
        @Override public int getCount() { return liste.length(); }
        @Override public RemoteViews getViewAt(int n) {
            RemoteViews g = new RemoteViews(c.getPackageName(), isler ? R.layout.widget_is_satir : R.layout.widget_aliskanlik_kutu);
            try {
                JSONObject x = liste.getJSONObject(n);
                if (isler) is(g, x); else aliskanlik(g, x);
                g.setOnClickFillInIntent(R.id.satir, new Intent().putExtra("id", x.getString("id")));
            } catch (JSONException | IllegalArgumentException h) { Log.e("Bahce", "Widget satırı çizilemedi", h); }
            return g;
        }
        private void is(RemoteViews g, JSONObject x) throws JSONException {
            boolean bitti = x.getBoolean("bitti");
            SpannableString yazi = new SpannableString(x.getString("is"));
            if (bitti) yazi.setSpan(new StrikethroughSpan(), 0, yazi.length(), 0);
            g.setTextViewText(R.id.yazi, yazi);
            g.setTextColor(R.id.yazi, Widget.renk(bilgi, bitti ? "soluk" : "murekkep"));
            g.setImageViewResource(R.id.kutu, bitti ? R.drawable.kutu_dolu : R.drawable.kutu_bos);
            g.setInt(R.id.kutu, "setColorFilter", Widget.renk(bilgi, bitti ? "dugme" : "soluk"));
            g.setContentDescription(R.id.kutu, bitti ? "Bitti" : "Bitmedi");
        }
        private void aliskanlik(RemoteViews g, JSONObject x) throws JSONException {
            boolean tamam = x.getBoolean("tamam");
            int renk = android.graphics.Color.parseColor(x.getString("renk"));
            g.setInt(R.id.kutu, "setColorFilter", tamam ? renk : Widget.renk(bilgi, "acik"));
            g.setImageViewBitmap(R.id.simge, Widget.resim(bilgi.getJSONObject("simgeler").getString(x.getString("simge"))));
            g.setInt(R.id.simge, "setColorFilter", tamam ? 0xFFFFFFFF : renk);
            g.setTextViewText(R.id.yazi, tamam ? "✓" : x.getInt("n") + "/" + x.getInt("hedef"));
            g.setTextColor(R.id.yazi, Widget.renk(bilgi, tamam ? "murekkep" : "soluk"));
            g.setContentDescription(R.id.satir, x.getString("ad") + ", " + x.getInt("n") + " / " + x.getInt("hedef"));
        }
        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int n) { JSONObject x = liste.optJSONObject(n); return x == null ? n : x.optString("id").hashCode(); }
        @Override public boolean hasStableIds() { return true; }
    }
}
