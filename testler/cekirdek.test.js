const test = require('node:test');
const assert = require('node:assert/strict');
const { veriTamamla, siradakiHatirlatmalar, cekirdekKur } = require('../src/cekirdek');
const { MEVSIM_CICEK, CICEK_TURLERI } = require('../src/mevsim');

const kur = (ek) => {
  const veri = veriTamamla(ek), olay = [];
  return { veri, olay, c: cekirdekKur({ veri, kaydet: () => olay.push('kaydet'), yolla: (k) => olay.push(k), bildir: (b) => olay.push(b) }) };
};
test('biten çalışma çiçek ekler ve mola başlar, dördüncüde uzun mola gelir', () => {
  const { veri, c } = kur();
  for (let i = 0; i < 4; i++) {
    c.sayacKomut('molayiGec'); c.sayacKomut('baslat'); c.sayac.bitis = Date.now() - 1; c.tik();
    assert.equal(c.sayac.mod, i === 3 ? 'uzunMola' : 'mola'); assert.equal(c.sayac.durum, 'calisiyor');
  }
  assert.equal(veri.pomodorolar.length, 4);
});
test('telefon kapalıyken biten çalışma doğru güne yazılır, mola kendiliğinden başlamaz', () => {
  const { veri, c } = kur();
  c.sayacKomut('baslat'); c.sayac.bitis = new Date(2026, 11, 20, 23, 0).getTime(); c.tik();
  assert.equal(veri.pomodorolar[0].gun, '2026-12-20'); assert.equal(c.sayac.durum, 'hazir');
});
test('sayaç saklanıp geri alınınca sürer', () => {
  const a = kur().c, b = kur().c;
  a.sayacKomut('etiket', { etiket: 'is', is: 'x', secim: 'nergis' }); a.sayacKomut('baslat'); b.sayacGeriAl(JSON.parse(JSON.stringify(a.sayacSakla())));
  assert.equal(b.durum().bitis, a.durum().bitis); assert.equal(b.durum().tur, 'nergis');
});
test('hatırlatmalar sıralı gelir, geçmiş ve tamamlanan atlanır', () => {
  const v = veriTamamla({ ayar: { onceHatirlat: 5, aksam: true, gunKelimesi: false }, program: [{ id: 'a', baslik: 'A', gunler: [2, 3], saat: '10:00' }], programBitti: { '2026-12-23': ['a'] } });
  const l = siradakiHatirlatmalar(v, new Date(2026, 11, 22, 9, 57), 2); // salı
  assert.deepEqual(l.map((h) => h.baslik), ['Zamanı geldi: A', 'Günün nasıl geçti?', 'Günün nasıl geçti?']);
  assert.equal(l[0].zaman, new Date(2026, 11, 22, 10, 0).getTime());
});
test('pomodorolar ve eşitleme bilgisi ekrandan değiştirilemez', () => {
  const { c, veri } = kur(); veri.esitleme = { x: 1 };
  assert.equal(c.degistir('pomodorolar', []), false); assert.equal(c.degistir('esitleme', {}), false); assert.equal(c.degistir('notlar', { a: 'b' }), true);
});
test('büyüyen çiçek sayaç işlerken değişir; başlamadan, molada ve bilinmeyen çiçekle değişmez', () => {
  const { veri, c } = kur();
  c.sayacKomut('tur', { tur: 'can' }); assert.equal(c.durum().tur, '');
  c.sayacKomut('etiket', { etiket: 'is', is: '', secim: 'nergis' }); c.sayacKomut('baslat');
  c.sayacKomut('tur', { tur: 'yok' }); assert.equal(c.durum().tur, 'nergis');
  c.sayacKomut('tur', { tur: 'gul' }); assert.equal(c.durum().tur, 'gul');
  c.sayacKomut('tur', { tur: 'mimoza' }); assert.equal(c.durum().tur, 'mimoza');
  c.sayac.bitis = Date.now() - 1; c.tik(); assert.equal(veri.pomodorolar[0].tur, 'mimoza');
  c.sayacKomut('tur', { tur: 'kadife' }); assert.equal(c.durum().tur, 'mimoza');
  c.sayacKomut('etiket', { etiket: 'okuma', is: '', secim: 'papatya' }); c.sayacKomut('molayiGec'); c.sayacKomut('baslat');
  assert.equal(c.durum().tur, 'papatya');
});
test('günün kelimesi, alışkanlık ve haftalık özet hatırlatılır; yapılan alışkanlık atlanır', () => {
  const v = veriTamamla({ aliskanliklar: [{ id: 'su', ad: 'Su iç', gunler: [6, 0], hedef: 2, saat: '09:00' }], aliskanlikIsaret: { '2026-12-26': { su: 2 } } });
  const l = siradakiHatirlatmalar(v, new Date(2026, 11, 26, 8, 0), 2).map((h) => h.baslik.split(':')[0]); // cumartesi
  assert.deepEqual(l, ['Günün kelimesi', 'Su iç', 'Günün kelimesi', 'Haftalık özetin hazır']);
});
test('günün kelimesi gün içinde değişmez ve hazır liste 60 gün tekrar etmez', () => {
  const { gununKelimesi, YENI_KELIMELER } = require('../src/gun-kelimesi');
  const v = veriTamamla({ kelimeler: [{ id: 'a', kelime: 'wander', anlam: 'x', gun: '2026-01-01' }, { id: 'b', kelime: 'river', anlam: 'y', gun: '2026-01-02' }] });
  const once = gununKelimesi(v, '2026-05-05').kelime; v.kelimeler.push({ id: 'c', kelime: 'yeni', anlam: 'z', gun: '2026-05-05' });
  assert.equal(gununKelimesi(v, '2026-05-05').kelime, once);
  v.ayar.gunKelimeKaynak = 'yeni';
  const gunler = Array.from({ length: YENI_KELIMELER.length }, (_, i) => gununKelimesi(v, new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)).kelime);
  assert.equal(new Set(gunler).size, YENI_KELIMELER.length);
});
test('koleksiyon: emek parça kazandırır, kayıt silinince parça kalır, bir parça iki kez kazanılmaz', () => {
  const veri = veriTamamla({ yapilacaklar: [{ id: 'eski', is: 'x', bitti: '2026-12-01' }] }), haber = [];
  const c = cekirdekKur({ veri, kaydet() {}, yolla: (k, v) => { if (k === 'kazanildi') haber.push(...v.yeni); }, bildir() {} });
  assert.deepEqual(Object.keys(veri.koleksiyon), ['saksi']); assert.deepEqual(haber, []); // eski emek sessizce sayılır
  c.degistir('aliskanliklar', [{ id: 'su', ad: 'Su', hedef: 8, gunler: [] }]);
  c.degistir('aliskanlikIsaret', { '2026-12-22': { su: 7 } }); assert.deepEqual(haber, []);
  c.degistir('aliskanlikIsaret', { '2026-12-22': { su: 8 } }); assert.deepEqual(haber, ['Uğur böceği']);
  for (let i = 0; i < 5; i++) c.kelimeEkle({ kelime: 'k' + i, anlam: 'a', defter: 'genel' });
  c.degistir('yapilacaklar', []); c.degistir('kelimeler', []); c.degistir('kelimeler', []);
  assert.deepEqual(haber, ['Uğur böceği', 'Elma ağacı']); assert.deepEqual(Object.keys(veri.koleksiyon).sort(), ['elma', 'saksi', 'ugurbocegi']);
  assert.equal(c.degistir('koleksiyon', {}), false);
});
test('koleksiyonda 50 parça var, kimlikler tekil, eşikler artıyor ve her parçanın çizimi var', () => {
  const { KOLEKSIYON } = require('../src/koleksiyon'), cizim = require('node:fs').readFileSync(require('node:path').join(__dirname, '../src/koleksiyon-cizim.js'), 'utf8');
  const hepsi = Object.values(KOLEKSIYON).flatMap((t) => t.parcalar);
  assert.equal(hepsi.length, 50); assert.equal(new Set(hepsi.map((p) => p[0])).size, 50);
  for (const t of Object.values(KOLEKSIYON)) t.parcalar.reduce((o, p) => { assert.ok(p[2] > o); return p[2]; }, 0);
  for (const [id] of hepsi) assert.ok(cizim.includes(`\n  ${id}: () =>`), id);
});
test('sürpriz çiçek alana bağlı değildir ve günün buketinde yinelenmez', () => {
  const { veri, c } = kur({ ayar: { tema: 'kis', otomatikMola: false } });
  c.sayacKomut('etiket', { etiket: 'ingilizce', is: '', secim: '' });
  for (let i = 0; i < 30; i++) { c.sayacKomut('molayiGec'); c.sayacKomut('baslat'); c.sayac.bitis = Date.now() - 1; c.tik(); }
  const tur = veri.pomodorolar.map((p) => p.tur), mevsim = MEVSIM_CICEK.kis;
  assert.equal(new Set(tur.slice(0, mevsim.length)).size, mevsim.length);
  assert.ok(tur.every((t, i) => mevsim.includes(t) && t !== tur[i - 1]));
  assert.equal(CICEK_TURLERI.length, 50);
});
