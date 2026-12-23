// Uygulamanın internetten aldığı bütün bilgiler: Dünya bölümü ve kelime anlamları.
// istek(adres, seçenek): fetch gibi çalışan işlev; bilgisayarda Electron, Android'de uygulama verir.
function kaynakKur(istek) {
  const onbellek = new Map(); // adres -> { zaman, veri }
  const TAZE = 15 * 60000;

  async function al(adres) {
    const eski = onbellek.get(adres);
    if (eski && Date.now() - eski.zaman < TAZE) return eski.veri;
    const yanit = await istek(adres, { headers: { 'User-Agent': 'desktop-app/1.0' }, signal: AbortSignal.timeout(10000) });
    if (!yanit.ok) throw new Error(`Yanıt ${yanit.status}`);
    const veri = await yanit.json();
    onbellek.set(adres, { zaman: Date.now(), veri });
    return veri;
  }
  const sorgu = (kok, p) => `${kok}?${new URLSearchParams(p)}`;
  const uzaklik = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180));

  const KAYNAK = {
    // Kelime anlamı, okunuşu ve örnek cümlesi (sozluk.js)
    sozluk: sozlukKur(al),
    // Şehir arama (Open-Meteo / GeoNames)
    async sehir({ ad }) {
      const { results = [] } = await al(sorgu('https://geocoding-api.open-meteo.com/v1/search', { name: String(ad).slice(0, 80), count: 8, language: 'tr', format: 'json' }));
      return results.filter((r) => r.country_code && /^PPL/.test(r.feature_code || ''))
        .map((r) => ({ id: r.id, ad: r.name, bolge: r.admin1 || '', kod: r.country_code, konum: [r.latitude, r.longitude], tz: r.timezone, nufus: r.population || 0 }));
    },
    // Şu anki hava (Open-Meteo)
    async hava({ konum }) {
      const v = await al(sorgu('https://api.open-meteo.com/v1/forecast', {
        latitude: Number(konum[0]), longitude: Number(konum[1]), current: 'temperature_2m,weather_code,is_day,wind_speed_10m', timezone: 'auto',
      }));
      return { derece: Math.round(v.current.temperature_2m), kod: v.current.weather_code, gunduz: v.current.is_day === 1, ruzgar: Math.round(v.current.wind_speed_10m), tz: v.timezone };
    },
    // Kolay İngilizceyle yazılmış kısa tanıtım (Simple English Wikipedia)
    async metin({ baslik, sehirId, konum }) {
      let ad = baslik;
      if (sehirId) ad = (await al(sorgu('https://geocoding-api.open-meteo.com/v1/get', { id: Number(sehirId), language: 'en', format: 'json' }))).name;
      const o = await al(`https://simple.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(String(ad).replace(/ /g, '_'))}`);
      if (o.type !== 'standard' || !o.extract) return null;
      // Aynı adlı başka bir yerin yazısı gelmesin
      if (sehirId && (!o.coordinates || uzaklik(konum, [o.coordinates.lat, o.coordinates.lon]) > 1)) return null;
      return { baslik: o.title, metin: o.extract };
    },
  };

  async function getir(tur, bilgi) {
    if (!Object.hasOwn(KAYNAK, tur)) return { hata: true };
    try {
      return { sonuc: await KAYNAK[tur](bilgi) };
    } catch (h) {
      console.error('Dünya bilgisi alınamadı:', tur, h.message);
      return { hata: true };
    }
  }
  return { getir };
}

if (typeof module !== 'undefined') {
  Object.assign(globalThis, require('./sozluk'));
  module.exports = { kaynakKur };
}
