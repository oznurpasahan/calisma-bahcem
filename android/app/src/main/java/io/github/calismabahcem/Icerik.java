package io.github.calismabahcem;

import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;

/** APK içindeki ekran dosyalarını verir. İnternetten kod indirilmez; yeni sürüm yeni APK ile gelir. */
class Icerik {
    private static final long SINIR = 60L * 1024 * 1024;
    private final Context c;

    Icerik(Context c) { this.c = c; }

    WebResourceResponse getir(Uri u) {
        String yol = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", "");
        if (!"bahce.yerel".equals(u.getHost()) || yol.contains("..")) return yok();
        try {
            InputStream g = c.getAssets().open("www/" + yol);
            String tur = tur(yol);
            return new WebResourceResponse(tur, tur.startsWith("text") || tur.endsWith("json") || tur.endsWith("script") ? "utf-8" : null, 200, "OK",
                    Collections.singletonMap("Cache-Control", "no-cache"), g);
        } catch (IOException h) { return yok(); }
    }
    private static WebResourceResponse yok() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
    private static String tur(String yol) {
        switch (yol.substring(yol.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "css": return "text/css";
            case "js": return "text/javascript";
            case "json": return "application/json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }
    static byte[] oku(InputStream g) throws IOException {
        ByteArrayOutputStream y = new ByteArrayOutputStream();
        byte[] t = new byte[16384];
        for (int n; (n = g.read(t)) > 0; ) {
            y.write(t, 0, n);
            if (y.size() > SINIR) throw new IOException("çok büyük");
        }
        return y.toByteArray();
    }
}
