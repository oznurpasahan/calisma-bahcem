// Kişiye göre değişen bölümlerin denemeleri: alanlar, kapalı sayfalar, eski kayıtların geçişi ve Firebase bağlantısı.
const test = require('node:test');
const assert = require('node:assert/strict');
const { veriTamamla, siradakiHatirlatmalar, cekirdekKur } = require('../src/cekirdek');
const { acikAlanlar, alanBul, alanEkle, sayfaAcik, HAZIR_ALANLAR } = require('../src/alanlar');
const { esitle } = require('../src/esitle');
const { baglantiAyikla } = require('../src/esitleme');

test('yeni kurulum boş başlar, alan seçilmeden de sayaç çalışır', () => {
  const veri = veriTamamla();
  assert.equal(veri.ayar.kuruldu, false); assert.deepEqual(veri.alanlar, []);
  const c = cekirdekKur({ veri, kaydet() {}, yolla() {}, bildir() {} });
  c.sayacKomut('baslat'); c.sayac.bitis = Date.now() - 1; c.tik();
  assert.equal(veri.pomodorolar[0].etiket, 'genel'); assert.equal(alanBul(veri, 'genel').ad, 'Genel');
});
test('ilk sürümün kayıtları kaybolmadan yeni biçime geçer', () => {
  const v = veriTamamla({
    ayar: { hedefIngilizce: 90, hedefYazilim: 200, calisma: 40 }, konular: [{ id: 'k', ad: 'React', adimlar: [] }],
    ingCalisma: [{ id: 'i', gun: '2026-12-01', beceri: 'Okuma', dk: 20, not: 'n' }], yazCalisma: [{ id: 'y', gun: '2026-12-02', konu: 'SQL', dk: 30, not: '' }], esitleme: { hesap: 'x', imlec: 5, taban: { 'yazCalisma:y': 'q' } },
  });
  assert.equal(v.ayar.kuruldu, true); assert.equal(v.ayar.calisma, 40);
  assert.deepEqual(v.alanlar.map((a) => [a.id, a.hedef]), [['ingilizce', 90], ['yazilim', 200], ['okuma', 0], ['is', 0], ['kisisel', 0]]);
  assert.deepEqual(v.calismalar, [{ id: 'i', gun: '2026-12-01', dk: 20, not: 'n', alan: 'ingilizce', konu: 'Okuma' }, { id: 'y', gun: '2026-12-02', konu: 'SQL', dk: 30, not: '', alan: 'yazilim' }]);
  assert.equal(v.konular[0].alan, 'yazilim'); assert.equal('ingCalisma' in v || 'esitleme' in v, false);
  assert.deepEqual(veriTamamla(structuredClone(v)), v); // ikinci açılışta değişmez
});
test('alan eklenir, aynısı iki kez eklenmez, arşivdeki geri açılır; silinen alanın kaydı adıyla görünür', () => {
  let l = alanEkle(alanEkle([], HAZIR_ALANLAR[5]), { id: 'g', ad: 'Gitar', renk: 'mor' });
  l = alanEkle(l, HAZIR_ALANLAR[5]); assert.deepEqual(l.map((a) => [a.id, a.sira]), [['matematik', 0], ['g', 1]]);
  l = l.map((a) => ({ ...a, arsiv: true }));
  const veri = { alanlar: l }; assert.equal(acikAlanlar(veri)[0].id, 'genel'); assert.equal(alanBul(veri, 'g').ad, 'Gitar');
  assert.equal('arsiv' in alanEkle(l, { id: 'g' })[1], false); assert.equal(alanBul(veri, 'yok').ad, 'Diğer');
});
test('kapatılan bölümün sayfaları ve bildirimleri gizlenir', () => {
  const temel = { program: [{ id: 'a', baslik: 'A', gunler: [2], saat: '10:00' }], aliskanliklar: [{ id: 's', ad: 'Su', gunler: [2], hedef: 1, saat: '09:00' }] };
  const l = (kapali) => siradakiHatirlatmalar(veriTamamla({ ...structuredClone(temel), ayar: { onceHatirlat: 0, kapali } }), new Date(2026, 11, 22, 8, 0), 1).map((h) => h.baslik.split(':')[0]);
  assert.deepEqual(l([]), ['Su', 'Zamanı geldi', 'Günün kelimesi']); assert.deepEqual(l(['program', 'aliskanliklar', 'ingilizce']), []);
  const v = veriTamamla({ ayar: { kapali: ['ingilizce'] } });
  assert.equal(sayfaAcik(v, 'defterler'), false); assert.equal(sayfaAcik(v, 'ingilizce'), false); assert.equal(sayfaAcik(v, 'bahcem'), true);
});
test('eşitleme, tanımadığı kayıtları hesaptan silmez', async () => {
  const kayit = { 'yazCalisma:y': { v: '{"id":"y"}', t: 1 } }, gonderilen = [];
  const uzak = { al: async () => ({ kayitlar: kayit, imlec: 1 }), yolla: async (d) => gonderilen.push(...Object.keys(d)) };
  const veri = veriTamamla({ alanlar: [{ id: 'a', ad: 'A', sira: 0 }] });
  await esitle(veri, 'ben', uzak); await esitle(veri, 'ben', uzak);
  assert.equal(gonderilen.includes('yazCalisma:y'), false); assert.ok(gonderilen.includes('alanlar:a'));
});
test('Firebase bağlantısı: konsoldan kopyalanan biçim kabul edilir, başka adres edilmez', () => {
  const k = 'ornek_anahtar_1234567890', a = 'https://proje-default-rtdb.europe-west1.firebasedatabase.app';
  assert.deepEqual(baglantiAyikla({ apiKey: `apiKey: "${k}",`, databaseURL: `"${a}/",` }), { apiKey: k, databaseURL: a });
  for (const [x, y] of [['kısa', a], [k, 'http://proje.firebaseio.com'], [k, 'https://kotu.com/?.firebaseio.com'], [k, 'https://firebaseio.com.kotu.com'], [k, '']]) assert.ok(baglantiAyikla({ apiKey: x, databaseURL: y }).hata, y);
});
