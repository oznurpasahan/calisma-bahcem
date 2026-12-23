// Kişiye göre değişen şeyler: çalışma alanları, açık sayfalar ve para birimi. Hem arka plan (cekirdek.js) hem ekranlar kullanır.
// Alan kaydı: { id, ad, renk: ALAN_RENK anahtarı, hedef: haftalık dakika, sira, arsiv? }
const ALAN_RENK = { mor: '#8577BD', mavi: '#4A82BE', yesil: '#3F9160', sari: '#C98A1E', kirmizi: '#D4655C', turkuaz: '#2F8F9A', pembe: '#C2608F', kahve: '#94694A' };
const RENK_ADI = { mor: 'Mor', mavi: 'Mavi', yesil: 'Yeşil', sari: 'Sarı', kirmizi: 'Kırmızı', turkuaz: 'Turkuaz', pembe: 'Pembe', kahve: 'Kahverengi' };

// İlk açılışta önerilenler. Kimlikleri sabittir; iki cihazda ayrı ayrı seçilen aynı alan eşitlenince tek kalır.
const HAZIR_ALANLAR = [
  { id: 'ingilizce', ad: 'İngilizce', renk: 'mor' },
  { id: 'yazilim', ad: 'Yazılım', renk: 'mavi' },
  { id: 'okuma', ad: 'Okuma', renk: 'yesil' },
  { id: 'is', ad: 'İş', renk: 'sari' },
  { id: 'kisisel', ad: 'Kişisel', renk: 'kirmizi' },
  { id: 'matematik', ad: 'Matematik', renk: 'turkuaz' },
  { id: 'sinav', ad: 'Sınava hazırlık', renk: 'pembe' },
  { id: 'muzik', ad: 'Müzik', renk: 'kahve' },
];
const GENEL_ALAN = { id: 'genel', ad: 'Genel', renk: 'yesil', hedef: 0, sira: 0 }; // hiç alan yokken kullanılır

// Kapatılabilen bölümler. Biri kapatılınca sayfası, bildirimleri ve özetlerdeki yeri birlikte gizlenir; kayıtları silinmez.
const BOLUMLER = {
  yapilacaklar: { ad: 'Yapılacaklar', ne: 'Günlük iş listesi', sayfalar: ['yapilacaklar'] },
  aliskanliklar: { ad: 'Alışkanlıklar', ne: 'Her gün işaretlediklerin', sayfalar: ['aliskanliklar'] },
  program: { ad: 'Haftalık program', ne: 'Saatli plan ve hatırlatma', sayfalar: ['program'] },
  ogrenme: { ad: 'Öğrenme', ne: 'Hedeflerin, adımların ve çalışma süren', sayfalar: ['ogrenme'] },
  ingilizce: { ad: 'İngilizce', ne: 'Kelime defterleri, sözlük ve tekrar kartları', sayfalar: ['ingilizce', 'defterler'] },
  para: { ad: 'Param', ne: 'Harcama ve birikim', sayfalar: ['para'] },
  dunya: { ad: 'Dünya', ne: 'Ülkeleri gez, kısa İngilizce metinler oku', sayfalar: ['dunya'] },
};
const bolumAcik = (veri, bolum) => !veri.ayar.kapali.includes(bolum);
const sayfaAcik = (veri, sayfa) => { const b = Object.keys(BOLUMLER).find((k) => BOLUMLER[k].sayfalar.includes(sayfa)); return !b || bolumAcik(veri, b); };

const PARA_BIRIMI = { TRY: ['₺', 'Türk lirası'], EUR: ['€', 'Euro'], USD: ['$', 'ABD doları'], GBP: ['£', 'İngiliz sterlini'], CHF: ['CHF', 'İsviçre frangı'], AZN: ['₼', 'Azerbaycan manatı'], SEK: ['kr', 'İsveç kronu'], CAD: ['C$', 'Kanada doları'], AUD: ['A$', 'Avustralya doları'] };
const paraSimgesi = (veri) => (PARA_BIRIMI[veri.ayar.paraBirimi] || PARA_BIRIMI.TRY)[0];

const siraliAlanlar = (veri) => [...veri.alanlar].sort((a, b) => a.sira - b.sira || (a.id < b.id ? -1 : 1));
// Seçim listelerinde görünenler
function acikAlanlar(veri) {
  const l = siraliAlanlar(veri).filter((a) => !a.arsiv);
  return l.length ? l : [GENEL_ALAN];
}
// Bir kaydın alanı. Alan silinmiş ya da başka cihazda henüz eşitlenmemiş olabilir; kayıt yine de görünür.
function alanBul(veri, id) {
  const a = veri.alanlar.find((x) => x.id === id) || HAZIR_ALANLAR.find((x) => x.id === id) || (id === GENEL_ALAN.id ? GENEL_ALAN : { id, ad: 'Diğer' });
  return { ...a, renk: ALAN_RENK[a.renk] || '#7A7F78' };
}
// Yeni alanlar listenin sonuna girer; arşivdeki aynı alan geri açılır
function alanEkle(alanlar, yeni) {
  if (alanlar.some((a) => a.id === yeni.id)) return alanlar.map((a) => { if (a.id !== yeni.id) return a; const { arsiv, ...acik } = a; return acik; });
  return [...alanlar, { hedef: 0, ...yeni, sira: Math.max(-1, ...alanlar.map((a) => a.sira)) + 1 }];
}

// Alanların sabit olduğu ilk sürümün kayıtları: hiçbir şey kaybolmadan yeni biçime geçer
function eskidenGecir(v) {
  if (v.alanlar || !v.ayar) return v;
  // Eşitleme bilgisi taşınmaz: eski biçimdeki kayıtlar yeni hesapta "silinmiş" sanılmasın
  const { ingCalisma = [], yazCalisma = [], esitleme, ...y } = v, { hedefIngilizce = 150, hedefYazilim = 300, ...ayar } = v.ayar;
  const hedef = { ingilizce: hedefIngilizce, yazilim: hedefYazilim };
  return {
    ...y, ayar: { kuruldu: true, ...ayar },
    alanlar: HAZIR_ALANLAR.slice(0, 5).map((a, i) => ({ ...a, hedef: hedef[a.id] || 0, sira: i })),
    calismalar: [...(v.calismalar || []), ...ingCalisma.map(({ beceri, ...c }) => ({ ...c, alan: 'ingilizce', konu: beceri })), ...yazCalisma.map((c) => ({ ...c, alan: 'yazilim' }))],
    konular: (v.konular || []).map((k) => ({ alan: 'yazilim', ...k })),
  };
}

if (typeof module !== 'undefined') module.exports = { ALAN_RENK, HAZIR_ALANLAR, GENEL_ALAN, BOLUMLER, PARA_BIRIMI, bolumAcik, sayfaAcik, paraSimgesi, acikAlanlar, siraliAlanlar, alanBul, alanEkle, eskidenGecir };
