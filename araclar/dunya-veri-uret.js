// Dünya bölümünün internetsiz verisini hazırlar: node araclar/dunya-veri-uret.js
// Kaynaklar: Natural Earth (sınırlar), mledoze/countries, Dünya Bankası (nüfus), Open-Meteo / GeoNames (başkentler)
const fs = require('fs');
const path = require('path');
const ulkeler = require('world-countries');
const s110 = require('world-atlas/countries-110m.json');
const s50 = require('world-atlas/countries-50m.json');

const ad = (tur) => new Intl.DisplayNames('tr', { type: tur, fallback: 'none' });
const [bolgeAd, dilAd, paraAd] = [ad('region'), ad('language'), ad('currency')];
const KITA = { Africa: 'Afrika', Americas: 'Amerika', Asia: 'Asya', Europe: 'Avrupa', Oceania: 'Okyanusya', Antarctic: 'Antarktika' };
// Kaynaklarda farklı yazılan adlar
const BASKENT = { US: 'Washington', EH: 'Laayoune', GG: 'Saint Peter Port', GD: "Saint George's", KI: 'Tarawa', SM: 'San Marino', HK: 'Hong Kong', MO: 'Macau' };
const AD = { CI: 'Fildişi Sahili' };
const al = async (url) => { const y = await fetch(url, { signal: AbortSignal.timeout(20000) }); if (!y.ok) throw new Error(`${y.status} ${url}`); return y.json(); };

(async () => {
  const [, satirlar] = await al('https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400');
  const nufus = Object.fromEntries(satirlar.map((s) => [s.countryiso3code, [s.value, Number(s.date)]]));
  const sinirli = new Set(s50.objects.countries.geometries.map((g) => g.id));
  const secilen = ulkeler.filter((u) => u.ccn3 && sinirli.has(u.ccn3) && u.cca2 !== 'AQ');
  const sonuc = [];
  const kuyruk = [...secilen];
  const eksik = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let u; (u = kuyruk.shift());) {
      const baskent = BASKENT[u.cca2] || u.capital[0];
      let yer = null;
      if (baskent) {
        try {
          const { results = [] } = await al(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(baskent)}&count=20&language=tr&format=json`);
          const ayni = results.filter((r) => r.country_code === u.cca2);
          yer = ayni.find((r) => r.feature_code === 'PPLC') || ayni[0];
        } catch (h) { console.error(u.cca2, h.message); }
      }
      if (!yer) eksik.push(`${u.cca2}:${baskent}`);
      sonuc.push({
        id: u.ccn3, kod: u.cca2, ad: AD[u.cca2] || bolgeAd.of(u.cca2) || u.name.common, en: u.name.common,
        kita: KITA[u.region], bolgeEn: u.subregion || u.region,
        baskent: yer?.name || baskent || '', baskentEn: baskent || '',
        konum: yer ? [yer.latitude, yer.longitude] : u.latlng, tz: yer?.timezone || '',
        merkez: u.latlng, alan: u.area,
        diller: Object.entries(u.languages).map(([k, en]) => dilAd.of(k) || en), dillerEn: Object.values(u.languages),
        para: Object.entries(u.currencies).map(([k, p]) => ({ kod: k, ad: paraAd.of(k) || p.name, en: p.name, simge: p.symbol })),
        nufus: nufus[u.cca3]?.[0] || 0, nufusYil: nufus[u.cca3]?.[1] || 0,
      });
    }
  }));
  sonuc.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  fs.writeFileSync(path.join(__dirname, '../src/veri/dunya-veri.js'),
    `// araclar/dunya-veri-uret.js tarafından üretildi, elle değiştirme.\nconst ULKELER = ${JSON.stringify(sonuc)};\nconst SINIR_KABA = ${JSON.stringify(s110)};\nconst SINIR_INCE = ${JSON.stringify(s50)};\n`);
  console.log(sonuc.length, 'ülke; başkenti bulunamayan:', eksik.join(' '), '; nüfussuz:', sonuc.filter((s) => !s.nufus).map((s) => s.kod).join(' '));
})();
