// Eşitleme motorunun denemeleri. Çalıştırmak için: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { esitle } = require('../src/esitle');

const bos = (ek = {}) => ({
  ayar: { calisma: 25, tema: 'otomatik', miniSinir: null }, pomodorolar: [], notlar: {}, alanlar: [], calismalar: [], kelimeler: [],
  defterler: [{ id: 'genel', ad: 'Genel' }], program: [], programBitti: {}, harcamalar: [], harcamasiz: {}, birikimler: [],
  konular: [], dunya: { hedefler: [], kesifler: [] }, ...ek,
});
// İnternetteki hesabın yerine geçen sahte sunucu
function sunucu() {
  const kayit = {}; let saat = 0;
  return {
    kayit, kopuk: false,
    async al(imlec) {
      if (this.kopuk) throw new Error('internet yok');
      const kayitlar = Object.fromEntries(Object.entries(kayit).filter(([, k]) => k.t >= imlec));
      return structuredClone({ kayitlar, imlec: Math.max(imlec, ...Object.values(kayitlar).map((k) => k.t)) });
    },
    async yolla(d) {
      if (this.kopuk) throw new Error('internet yok');
      saat += 1;
      for (const [a, k] of Object.entries(d)) kayit[a] = { ...k, t: saat };
    },
  };
}
const es = (v, s) => esitle(v, 'ben', s);
const ortak = ({ esitleme, ...v }) => { const { miniSinir, ...ayar } = v.ayar; return { ...v, ayar }; };
async function ikili(ek) {
  const s = sunucu(), pc = bos(ek), tel = bos();
  await es(pc, s); await es(tel, s);
  return { s, pc, tel };
}
const hepsi = async (s, pc, tel) => { await es(pc, s); await es(tel, s); await es(pc, s); assert.deepEqual(ortak(pc), ortak(tel)); };

test('yeni telefon bütün kayıtları alır, bilgisayarın ayarlarını ezmez', async () => {
  const { s, pc, tel } = await ikili({ ayar: { calisma: 50, tema: 'yaz', miniSinir: { x: 5 } }, kelimeler: [{ id: 'a1', kelime: 'bank' }], konular: [{ id: 'k', ad: 'JS', adimlar: [] }] });
  assert.equal(tel.ayar.calisma, 50);
  assert.equal(tel.ayar.miniSinir, null);
  assert.deepEqual(tel.konular[0].adimlar, []);
  await hepsi(s, pc, tel);
});
test('iki cihazda ayrı ayrı eklenen kelimelerin ikisi de kalır, sırası aynıdır', async () => {
  const { s, pc, tel } = await ikili();
  pc.kelimeler.push({ id: 'b2', kelime: 'sea' }); tel.kelimeler.push({ id: 'b1', kelime: 'sun' });
  await hepsi(s, pc, tel);
  assert.deepEqual(pc.kelimeler.map((k) => k.id), ['b1', 'b2']);
});
test('silinen kayıt öbür cihazda da silinir ve geri gelmez', async () => {
  const { s, pc, tel } = await ikili({ harcamalar: [{ id: 'h', tutar: 10 }] });
  tel.harcamalar = [];
  await hepsi(s, pc, tel); await hepsi(s, pc, tel);
  assert.equal(pc.harcamalar.length, 0);
});
test('biri silerken öbürü düzeltirse düzeltilen kalır', async () => {
  for (const silen of ['pc', 'tel']) {
    const c = await ikili({ kelimeler: [{ id: 'a', anlam: 'x' }] });
    c[silen].kelimeler = []; c[silen === 'pc' ? 'tel' : 'pc'].kelimeler[0].anlam = 'y';
    await hepsi(c.s, c.pc, c.tel);
    assert.equal(c.pc.kelimeler[0]?.anlam, 'y');
  }
});
test('aynı günün notu iki cihazda yazılırsa ikisi de kalır', async () => {
  const { s, pc, tel } = await ikili();
  pc.notlar['2026-12-22'] = 'sabah'; tel.notlar['2026-12-22'] = 'akşam';
  await hepsi(s, pc, tel);
  assert.match(pc.notlar['2026-12-22'], /sabah/); assert.match(pc.notlar['2026-12-22'], /akşam/);
});
test('program işaretleri birleşir', async () => {
  const { s, pc, tel } = await ikili();
  pc.programBitti.g = ['a']; tel.programBitti.g = ['b'];
  await hepsi(s, pc, tel);
  assert.deepEqual([...pc.programBitti.g].sort(), ['a', 'b']);
});
test('internet yokken yazılanlar bağlanınca gider', async () => {
  const { s, pc, tel } = await ikili();
  s.kopuk = true; tel.pomodorolar.push({ id: 'p', dk: 25 });
  await assert.rejects(es(tel, s)); s.kopuk = false;
  await hepsi(s, pc, tel);
  assert.equal(pc.pomodorolar.length, 1);
});
test('gönderirken bağlantı koparsa kayıt kaybolmaz', async () => {
  const { s, pc, tel } = await ikili();
  tel.kelimeler.push({ id: 'z', kelime: 'sky' });
  const asil = s.yolla; s.yolla = async () => { throw new Error('koptu'); };
  await assert.rejects(es(tel, s)); s.yolla = asil;
  await hepsi(s, pc, tel);
  assert.equal(pc.kelimeler.length, 1);
});
test('gönderim sürerken eklenen kayıt sonraki seferde gider', async () => {
  const { s, pc, tel } = await ikili();
  tel.kelimeler.push({ id: 'm1' });
  const asil = s.yolla; s.yolla = async function (d) { tel.kelimeler.push({ id: 'm2' }); await asil.call(this, d); s.yolla = asil; };
  await es(tel, s); await hepsi(s, pc, tel);
  assert.equal(pc.kelimeler.length, 2);
});
test('eski yedeğe ya da boş dosyaya dönmek internetteki kayıtları silmez', async () => {
  const { s, pc, tel } = await ikili({ kelimeler: [{ id: 'a' }] });
  const yedek = structuredClone(pc);
  pc.kelimeler.push({ id: 'b' }); await hepsi(s, pc, tel);
  for (const donen of [yedek, bos()]) { await es(donen, s); assert.equal(donen.kelimeler.length, 2); }
  await es(tel, s); assert.equal(tel.kelimeler.length, 2);
});
test('değişiklik yoksa hiçbir şey gönderilmez', async () => {
  const { s, pc } = await ikili({ kelimeler: [{ id: 'a', kelime: 'x', anlam: 'y' }] });
  assert.deepEqual(await es(pc, s), { alinan: 0, gonderilen: 0 });
});
test('rastgele 300 işlemden sonra iki cihaz aynı olur', async () => {
  const { s, pc, tel } = await ikili(); let n = 0;
  for (let i = 0; i < 300; i++) {
    const v = Math.random() < 0.5 ? pc : tel, l = v.kelimeler, r = Math.random();
    if (r < 0.4) l.push({ id: `r${String(n++).padStart(4, '0')}`, a: 0 });
    else if (r < 0.55 && l.length) l.splice(Math.floor(Math.random() * l.length), 1);
    else if (r < 0.75 && l.length) l[Math.floor(Math.random() * l.length)].a = i;
    else await es(v, s);
  }
  await hepsi(s, pc, tel);
});
test('yapılacak ve alışkanlık eşitlenir; aynı gün iki cihazda işaretlenen alışkanlıkların ikisi de kalır', async () => {
  const s = sunucu(), a = bos({ yapilacaklar: [{ id: 'y', is: 'süt al', bitti: '' }], aliskanliklar: [{ id: 'su' }], aliskanlikIsaret: { g: { su: 3 } } }), b = bos({ yapilacaklar: [], aliskanliklar: [], aliskanlikIsaret: { g: { su: 1, kitap: 1 } } });
  await es(a, s); await es(b, s); await es(a, s);
  assert.equal(b.yapilacaklar.length, 1); assert.deepEqual(a.aliskanlikIsaret.g, { su: 3, kitap: 1 }); assert.deepEqual(ortak(a), ortak(b));
  a.yapilacaklar = []; await es(a, s); await es(b, s); assert.equal(b.yapilacaklar.length, 0);
});
test('güncellenmemiş cihazın yanlış silmesi yeni kayıtları götürmez', async () => {
  const s = sunucu(), a = bos({ yapilacaklar: [{ id: 'y', is: 'süt al', bitti: '' }], aliskanliklar: [], aliskanlikIsaret: {} });
  await es(a, s); await s.yolla({ 'yapilacaklar:y': { s: true } });
  await es(a, s); assert.equal(a.yapilacaklar.length, 1); assert.ok(s.kayit['yapilacaklar:y'].v);
});
test('koleksiyon eşitlenir: ilk kazanılan gün kalır, eski sürümün silmesi parçayı götürmez', async () => {
  const s = sunucu(), a = bos({ koleksiyon: { elma: '2026-12-22', saksi: '2026-12-20' } }), b = bos({ koleksiyon: { elma: '2026-12-21', serce: '2026-12-22' } });
  await es(a, s); await es(b, s); await es(a, s);
  const hepsi_ = { elma: '2026-12-21', saksi: '2026-12-20', serce: '2026-12-22' };
  assert.deepEqual(a.koleksiyon, hepsi_); assert.deepEqual(b.koleksiyon, hepsi_);
  await s.yolla({ 'koleksiyon:elma': { s: true } }); await es(a, s); await es(b, s);
  assert.deepEqual(a.koleksiyon, hepsi_); assert.deepEqual(b.koleksiyon, hepsi_);
});
