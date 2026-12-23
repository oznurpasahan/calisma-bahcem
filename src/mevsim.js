// Mevsim temaları ve her mevsimde açan çiçekler. Hem arka plan (main.js) hem ekranlar kullanır.
const TEMALAR = {
  yilbasi: { ad: 'Yılbaşı', ne: '15 Aralık – 5 Ocak' },
  kis: { ad: 'Kış', ne: 'Aralık – Şubat' },
  ilkbahar: { ad: 'İlkbahar', ne: 'Mart – Mayıs' },
  yaz: { ad: 'Yaz', ne: 'Haziran – Ağustos' },
  sonbahar: { ad: 'Sonbahar', ne: 'Eylül – Kasım' },
};

// Hangi mevsimde hangi çiçekler açar. Çiçekler alanlara bağlı değildir; yan yana gelenler farklı renkte olsun diye karışık dizilir.
// İlk beşi menüdeki sayfaların simgesidir (SIMGE_SIRA).
const MEVSIM_CICEK = {
  yilbasi: [
    'siklamen', 'mimoza', 'deniztopu', 'kokina', 'kardelen', 'sumbul', 'kasimpati', 'anemon', 'ataturk', 'noelgulu',
    'cigdem', 'nergis', 'misk', 'karanfil', 'pamuk', 'cuha', 'orkide',
  ],
  kis: [
    'siklamen', 'nergis', 'anemon', 'kokina', 'kardelen', 'sumbul', 'mimoza', 'deniztopu', 'ataturk', 'noelgulu',
    'menekse', 'kasimpati', 'misk', 'gul', 'pamuk', 'cigdem', 'cuha', 'karanfil', 'orkide', 'frezya',
  ],
  ilkbahar: [
    'menekse', 'nergis', 'susen', 'lale', 'papatya', 'sumbul', 'mimoza', 'unutmabeni', 'gelincik', 'manolya',
    'can', 'altincanak', 'anemon', 'gul', 'kardelen', 'cigdem', 'frezya', 'misk', 'kiraz', 'karahindiba',
    'morsalkim', 'cuha', 'haseki', 'sakayik', 'gala', 'leylak', 'corekotu',
  ],
  yaz: [
    'lavanta', 'aycicegi', 'peygamber', 'gelincik', 'papatya', 'can', 'kadife', 'ortanca', 'gul', 'zambak',
    'devedikeni', 'altinbasak', 'deniztopu', 'dalya', 'yasemin', 'morsalkim', 'nilufer', 'hezaren', 'karanfil', 'gala',
    'corekotu', 'sakayik', 'karahindiba', 'haseki', 'kupe',
  ],
  sonbahar: [
    'yildizpati', 'kasimpati', 'ortanca', 'dalya', 'pamuk', 'menekse', 'kadife', 'deniztopu', 'gul', 'papatya',
    'siklamen', 'altinbasak', 'peygamber', 'kupe', 'yasemin', 'devedikeni', 'aycicegi', 'hezaren', 'karanfil', 'orkide',
    'cigdem', 'nilufer',
  ],
};
const CICEK_TURLERI = [...new Set(Object.values(MEVSIM_CICEK).flat())];

function temaBul(ayar, t = new Date()) {
  if (TEMALAR[ayar.tema]) return ayar.tema;
  const ay = t.getMonth() + 1, gun = t.getDate();
  if ((ay === 12 && gun >= 15) || (ay === 1 && gun <= 5)) return 'yilbasi';
  if (ay === 12 || ay <= 2) return 'kis';
  return ay <= 5 ? 'ilkbahar' : ay <= 8 ? 'yaz' : 'sonbahar';
}

// Mevsimin çiçeklerinden birini seçer. eldeki: bugünün buketindekiler, en son açan en sonda; mevsimde başka çiçek kaldıkça yinelenmezler
function cicekSec(tema, eldeki = []) {
  const mevsim = MEVSIM_CICEK[tema], yeni = mevsim.filter((c) => !eldeki.includes(c));
  const havuz = yeni.length ? yeni : mevsim.filter((c) => c !== eldeki.at(-1));
  return havuz[Math.floor(Math.random() * havuz.length)];
}

if (typeof module !== 'undefined') module.exports = { TEMALAR, MEVSIM_CICEK, CICEK_TURLERI, temaBul, cicekSec };
