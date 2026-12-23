// Widget'larda yazan bilgilerin denemeleri. Çalıştırmak için: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const oku = (ad) => fs.readFileSync(path.join(__dirname, '..', 'src', ad), 'utf8');
const { widgetBilgi, veriTamamla } = vm.runInNewContext(`${['alanlar.js', 'mevsim.js', 'cicekler.js', 'gun-kelimesi.js', 'cekirdek.js', 'simgeler.js', 'widget.js'].map(oku).join('\n')};({ widgetBilgi, veriTamamla })`, { structuredClone, Date, console });
const duz = (x) => JSON.parse(JSON.stringify(x));
const t = new Date(2026, 11, 22, 18, 5); // salı
const hazir = { mod: 'calisma', durum: 'hazir', kalan: 1500000, bitis: 0, etiket: 'is', is: '', tur: '' };

test('bugünün özeti, sıradaki program ve kalan işler doğru', () => {
  const b = duz(widgetBilgi(veriTamamla({
    pomodorolar: [{ id: 'p', gun: '2026-12-22', dk: 25, etiket: 'is' }, { id: 'q', gun: '2026-12-21', dk: 90, etiket: 'is' }], calismalar: [{ gun: '2026-12-22', dk: 40, alan: 'yazilim' }],
    program: [{ id: 'a', baslik: 'Geçmiş', gunler: [2], saat: '09:00' }, { id: 'b', baslik: 'Dinleme', gunler: [2], saat: '19:30' }, { id: 'c', baslik: 'Biten', gunler: [2], saat: '18:30' }], programBitti: { '2026-12-22': ['c'] },
    yapilacaklar: [{ id: '1', is: 'bugün', gun: '2026-12-22', bitti: '' }, { id: '2', is: 'dünden', gun: '2026-12-21', bitti: '' }, { id: '3', is: 'yarın', gun: '2026-12-23', bitti: '' }, { id: '4', is: 'bitti', gun: '2026-12-22', bitti: '2026-12-22' }, { id: '5', is: 'dün bitti', gun: '2026-12-21', bitti: '2026-12-21' }],
  }), hazir, t));
  assert.deepEqual(b.bugun, { sure: '1 sa 5 dk', cicek: '1 çiçek, bugün', sirada: '19:30 Dinleme' });
  assert.deepEqual(b.isler.map((y) => [y.is, y.bitti]), [['dünden', false], ['bugün', false], ['bitti', true]]);
  assert.equal(b.sayac.dugme, 'Pomodoro başlat');
});
test('alışkanlıklar yalnızca kendi gününde görünür; sayaç düğmesi duruma uyar', () => {
  const v = veriTamamla({ aliskanliklar: [{ id: 'su', ad: 'Su iç', simge: 'damla', renk: 'deniz', gunler: [2], hedef: 8 }, { id: 'x', ad: 'Spor', simge: 'yok', renk: 'yok', gunler: [3], hedef: 1 }], aliskanlikIsaret: { '2026-12-22': { su: 8 } } });
  const b = duz(widgetBilgi(v, { ...hazir, durum: 'calisiyor', is: 'Sunum' }, t));
  assert.equal(b.aliskanlik.length, 1); assert.equal(b.aliskanlik[0].tamam, true);
  assert.deepEqual([b.sayac.baslik, b.sayac.dugme, b.sayac.komut], ['Sunum', 'Duraklat', 'duraklat']);
});
