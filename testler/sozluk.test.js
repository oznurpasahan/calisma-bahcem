const test = require('node:test');
const assert = require('node:assert');
const { sozlukKur, vikiAnlamlari } = require('../src/sozluk');

const sayfa = (title, content) => ({ title, revisions: [{ slots: { main: { content } } }] });
const kaynak = ({ viki = {}, tanim, bellek = [] }) => async (adres) => {
  const u = new URL(adres);
  if (u.host === 'en.wiktionary.org') return { query: { pages: u.searchParams.get('titles').split('|').map((t) => (viki[t] ? sayfa(t, viki[t]) : { title: t, missing: true })).sort((a, b) => b.title.localeCompare(a.title)) } };
  if (u.host === 'api.dictionaryapi.dev') { const t = tanim?.[decodeURIComponent(u.pathname.split('/').at(-1))]; if (!t) throw new Error('yok'); return t; }
  return { responseStatus: 200, matches: bellek.map((translation) => ({ segment: u.searchParams.get('q'), translation, quality: '70' })) };
};

test('Vikisözlük çevirileri söz türüne göre ayrılır, eskimiş anlamlar ve başka diller alınmaz', () => {
  const l = vikiAnlamlari(`==English==\n===Noun===\n{{trans-top|act of running}}\n* Turkish: {{t+|tr|koşu}}, {{t|tr|koşma}}\n===Verb===\n{{trans-top|obsolete: to flee}}\n* Turkish: {{t|tr|kaçmak}}\n{{trans-top|to move quickly}}\n* Turkish: {{tt+|tr|koşmak}}, {{t|tr|koşu}}\n==Dutch==\n===Noun===\n* Turkish: {{t|tr|yanlış}}`);
  assert.deepStrictEqual(l.map((x) => [x.tur, x.anlamlar]), [['noun', ['koşu', 'koşma']], ['verb', ['koşmak']]]);
});

test('Çekimli kelime asıl hâline bağlanır', async () => {
  const s = sozlukKur(kaynak({}));
  for (const [k, a] of [['went', 'gitmek'], ['stories', 'hikâye'], ['running', 'koşmak'], ['to improve', 'geliştirmek'], ['gave up', 'vazgeçmek']])
    assert.strictEqual((await s({ kelime: k, yon: 'en-tr' })).anlamlar[0], a);
});

test('İsim ile sıfat karışmaz, açıklama ve örnek aynı anlamdan gelir', async () => {
  const tanim = { kind: [{ phonetic: '/kaɪnd/', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A type, race or category.', example: 'This is a strange type of tobacco.' }] }, { partOfSpeech: 'adjective', definitions: [{ definition: 'Friendly and generous.' }] }] }] };
  const y = await sozlukKur(kaynak({ tanim }))({ kelime: 'kind', yon: 'en-tr' });
  assert.deepStrictEqual(y.turler.map((t) => [t.tur, t.anlamlar, t.ornek]), [['sıfat', ['nazik'], ''], ['isim', ['tür'], 'This is a strange type of tobacco.']]);
  assert.strictEqual(y.okunus, '/kaɪnd/');
});

test('Çeviri belleğindeki bozuk ve türü tutmayan karşılıklar elenir', async () => {
  const tanim = { zorble: [{ meanings: [{ partOfSpeech: 'verb', definitions: [{ definition: 'To wobble around slowly.' }] }] }] };
  const y = await sozlukKur(kaynak({ tanim, bellek: ['adresi 1', 'erteleme', 'sallanmak', 'x = y', 'sallanmak.'] }))({ kelime: 'zorble', yon: 'en-tr' });
  assert.deepStrictEqual(y.anlamlar, ['sallanmak']);
});

test('Türkçeden İngilizceye en yaygın karşılık başta', async () => {
  const s = sozlukKur(kaynak({}));
  assert.strictEqual((await s({ kelime: 'Güzel', yon: 'tr-en' })).anlamlar[0], 'beautiful');
  assert.strictEqual((await s({ kelime: 'gitmek', yon: 'tr-en' })).anlamlar[0], 'go');
});
