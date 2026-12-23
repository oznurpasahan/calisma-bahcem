// Kelime anlamı, sözlük düzeninde: isim ve fiil ayrı, yaygın anlam başta, kısa İngilizce açıklama ve örnek cümleyle.
// Kaynaklar: sık kelimelerin Türkçesi veri/temel-sozluk.js; diğerleri Vikisözlük (anlam anlam ayrılmış çeviriler);
// açıklama, örnek ve okunuş dictionaryapi.dev (o da Vikisözlük'ten). MyMemory yalnızca hiçbiri bilmiyorsa, süzülerek kullanılır.
const vikiAdres = (basliklar) => `https://en.wiktionary.org/w/api.php?${new URLSearchParams({
  action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', format: 'json', formatversion: '2', titles: basliklar,
})}`;
const SOZ_TURU = { noun: 'isim', verb: 'fiil', adjective: 'sıfat', adverb: 'zarf', preposition: 'edat', conjunction: 'bağlaç', pronoun: 'zamir', interjection: 'ünlem', determiner: 'belirteç', numeral: 'sayı', phrase: 'kalıp' };
const MASTAR = /(mek|mak)$/;

const temizle = (s) => s.replace(/\{\{[^{}]*\}\}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\([^)]*\)|'{2,}|<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const tekil = (l) => [...new Set(l)];

// Vikisözlük sayfasındaki Türkçe çeviriler: [{ tur: 'verb', aciklama, anlamlar }]
function vikiAnlamlari(yazi) {
  const l = [];
  let tur = '', aciklama = '', ingilizce = true;
  for (const satir of yazi.split('\n')) {
    const baslik = satir.match(/^(={2,6})\s*([^=]+?)\s*\1\s*$/);
    if (baslik) {
      const ad = baslik[2].toLowerCase().replace(/ \d+$/, '');
      if (baslik[1].length === 2) ingilizce = ad === 'english';
      if (SOZ_TURU[ad]) tur = ad; else if (ad === 'prepositional phrase' || ad === 'proverb') tur = 'phrase';
      continue;
    }
    const ust = satir.match(/\{\{trans-top(?:-see|-also)?\|(?:id=[^|]*\|)?([^|}]*)/);
    if (ust) { aciklama = ust[1]; continue; }
    if (!ingilizce || !tur || !satir.includes('|tr|')) continue;
    if (/obsolete|archaic|dated|rare/i.test(aciklama)) continue;
    const anlamlar = tekil([...satir.matchAll(/\{\{tt?\+?\|tr\|([^|}]+)/g)].map((m) => temizle(m[1]).toLocaleLowerCase('tr')).filter((a) => a && a.length <= 40 && (tur !== 'verb' || MASTAR.test(a))));
    if (anlamlar.length) l.push({ tur, aciklama: temizle(aciklama), anlamlar });
  }
  return l;
}

// Türkçeden İngilizceye: temel sözlüğü tersinden okur, ilk anlamı bu olan kelimeler başta gelir
function terstenBul(k) {
  const l = [];
  for (const [en, a] of TEMEL) { const i = a.indexOf(k); if (i >= 0) l.push([en, i * 10 + (en.includes(' ') ? 5 : 0)]); }
  return l.sort((a, b) => a[1] - b[1]).map(([en]) => en).slice(0, 6);
}

function sozlukKur(al) {
  const viki = async (basliklar) => {
    const v = await al(vikiAdres(basliklar.join('|')));
    // Yönlendirme ve alfabe sırası karışmasın diye başlığa göre döner
    return new Map((v.query?.pages || []).map((p) => [p.title, p.revisions?.[0].slots.main.content || '']));
  };
  // Çeviri belleğini herkes doldurur: rakamlı, yarım kalmış, çevrilmemiş ya da fazla uzun olanlar atılır
  const bellek = async (kelime, cift) => {
    const v = await al(`https://api.mymemory.translated.net/get?${new URLSearchParams({ q: kelime, langpair: cift })}`);
    if (v.responseStatus !== 200) return [];
    const [kucult, enCok] = [(x) => temizle(x).toLocaleLowerCase(cift.endsWith('tr') ? 'tr' : 'en').replace(/[\s.,;:!?…-]+$/, ''), kelime.split(' ').length + 2];
    return tekil((v.matches || []).filter((m) => m.segment?.trim().toLowerCase() === kelime.toLowerCase()).sort((a, b) => Number(b.quality) - Number(a.quality)).map((m) => kucult(m.translation || ''))
      .filter((a) => a && a !== kelime && a.length <= 60 && a.split(' ').length <= enCok && !/[\d=_/\\<>{}|]|\.\./.test(a))).slice(0, 3);
  };
  const dene = (soz) => soz.then((deger) => ({ deger }), () => ({ hata: true }));

  async function turkceden(k) {
    const anlamlar = terstenBul(k);
    if (anlamlar.length < 3) {
      const v = await dene(viki([k]));
      const bolum = ([...(v.deger?.values() || [])].join('\n').split(/^==Turkish==\s*$/m)[1] || '').split(/^==[^=]/m)[0];
      for (const satir of (bolum.match(/^# .*/gm) || []).filter((s) => !/^# *\{\{/.test(s)).slice(0, 3))
        for (const x of temizle(satir.slice(2)).split(/[,;]/).slice(0, 2)) { const a = x.trim().replace(/^(to|a|an|the) /, '').replace(/[.:]+$/, '').toLowerCase(); if (a && a.split(' ').length <= 3 && a.length <= 40) anlamlar.push(a); }
      if (!anlamlar.length) {
        const b = await dene(bellek(k, 'tr|en'));
        if (v.hata && b.hata) throw new Error('sözlük kaynaklarına ulaşılamadı');
        anlamlar.push(...(b.deger || []));
      }
    }
    return { anlamlar: tekil(anlamlar).slice(0, 6), turler: [], okunus: '', ornek: '' };
  }

  async function ingilizceden(ham) {
    const k = ham.replace(/^to (?=\w)/, ''), adaylar = [k, ...asilBicimler(k)];
    // "went" için "go", "stories" için "story"
    let asil = adaylar.find((x) => TEMEL.has(x)) || k;
    const bilinen = TEMEL.has(asil), sorulan = bilinen ? [asil] : adaylar.slice(0, 5);
    const [v, t] = await Promise.all([
      dene(viki(sorulan.flatMap((x) => [x, `${x}/translations`]))),
      dene(al(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(asil)}`)),
    ]);
    const vikide = (x) => vikiAnlamlari(`${v.deger?.get(x) || ''}\n==English==\n${v.deger?.get(`${x}/translations`) || ''}`);
    if (!bilinen) asil = sorulan.find((x) => vikide(x).length) || k;
    const viki_ = vikide(asil).map((x) => ({ ...x, anlamlar: x.anlamlar.filter((a) => a !== asil || !bilinen) })).filter((x) => x.anlamlar.length), temel = (TEMEL.get(asil) || []).slice();
    const girdi = Array.isArray(t.deger) ? t.deger : [], tanimlar = girdi.flatMap((g) => g.meanings || []);

    // Her anlamı söz türüne yerleştir
    const gruplar = new Map(), koy = (tur, a) => { if (!gruplar.has(tur)) gruplar.set(tur, []); if (!gruplar.get(tur).includes(a)) gruplar.get(tur).push(a); };
    const varTurler = tekil([...tanimlar.map((m) => m.partOfSpeech), ...viki_.map((x) => x.tur)]).filter((x) => SOZ_TURU[x]);
    for (const a of temel) {
      const fiil = MASTAR.test(a) && !/^(yemek|ekmek|çakmak|parmak)$/.test(a) || (a.endsWith('yemek yemek'));
      const adaylar = varTurler.filter((x) => x !== 'verb'), sifat = SIFATLAR.has(a) || /(l[ıiuü]|s[ıiuü]z|ıcı|ici|ucu|ücü)$/.test(a);
      koy(fiil ? 'verb' : viki_.find((x) => x.tur !== 'verb' && x.anlamlar.includes(a))?.tur || adaylar.find((x) => (x === 'adjective') === sifat) || adaylar[0] || '', a);
    }
    // Bilinen kelimede Vikisözlük yalnızca eksik türü tamamlar, bilinmeyende asıl kaynaktır
    for (const tur of tekil(viki_.map((x) => x.tur))) {
      if (gruplar.has(tur)) continue;
      const l = viki_.filter((x) => x.tur === tur);
      if (bilinen) l[0].anlamlar.slice(0, 2).forEach((a) => koy(tur, a));
      else tekil(l.slice(0, 4).flatMap((x) => x.anlamlar.slice(0, 2))).slice(0, 5).forEach((a) => koy(tur, a));
    }
    if (!gruplar.size) {
      const b = await dene(bellek(k, 'en|tr'));
      if (v.hata && b.hata) throw new Error('sözlük kaynaklarına ulaşılamadı');
      const fiilVar = !varTurler.length || varTurler.includes('verb'), digerleri = varTurler.filter((x) => x !== 'verb');
      // Söz türü tutmayan karşılık yanlıştır: fiil olan kelimeye isim, isim olana mastar yazma
      for (const a of b.deger || []) {
        if (MASTAR.test(a) ? fiilVar : digerleri.length || !varTurler.length) koy(MASTAR.test(a) ? 'verb' : digerleri[0] || '', a);
      }
    }

    // Örnek tam bir cümle olsun, yarım söz öbeği olmasın
    const kisa = (x) => !!x && x.length <= 140 && !x.includes(';') && x.split(' ').length > 3 && /^["“'‘]?[A-Z]/.test(x) && /[.!?]["”'’]?$/.test(x);
    // Türkçesi hiç bulunmadıysa İngilizce açıklaması yine de görünsün
    if (!gruplar.size) for (const tur of varTurler.slice(0, 2)) gruplar.set(tur, []);
    const turler = [...gruplar].slice(0, 4).map(([tur, anlamlar]) => {
      const bloklar = tanimlar.filter((m) => m.partOfSpeech === tur);
      const l = bloklar.flatMap((m) => m.definitions).filter((d) => d.definition && d.definition.length <= 220 && d.definition.length > 12 && !d.definition.endsWith(':') && !d.definition.toLowerCase().split(/[^a-z-]+/).includes(asil));
      const kelimeler = (x) => new Set(x.toLowerCase().match(/[a-z]{4,}/g) || []);
      // Seçilen Türkçe anlama en çok benzeyen tanım: Vikisözlük'teki açıklaması ve aynı anlama gelen İngilizce kelimeler ipucu olur
      const ipucu = kelimeler([viki_.find((x) => x.tur === tur && x.anlamlar.some((a) => anlamlar.includes(a)))?.aciklama || '', ...anlamlar.slice(0, 2).flatMap(terstenBul)].join(' '));
      const benzer = (d) => [...kelimeler(d.definition)].filter((x) => ipucu.has(x)).length;
      const puan = (d) => benzer(d) * 2 + (kisa(d.example) ? 1 : 0) - l.indexOf(d) * 0.4;
      let tanim = l.slice(0, 16).reduce((en, d) => (!en || puan(d) > puan(en) ? d : en), null);
      // "light" gibi aynı yazılan ayrı kelimelerde hangisinin açıklaması olduğu belli değilse hiç gösterme
      if (tanim && !benzer(tanim) && (bloklar.length > 1 || tanim !== bloklar[0].definitions[0])) tanim = null;
      return { tur: SOZ_TURU[tur] || '', anlamlar, tanim: tanim?.definition.replace(/^\([^)]*\)\s*/, '') || '', ornek: kisa(tanim?.example) ? tanim.example : '' };
    });
    const okunus = girdi.flatMap((g) => [g.phonetic, ...(g.phonetics || []).map((p) => p.text)]).find((x) => x && !/^.?-/.test(x)) || '';
    return {
      anlamlar: tekil([...temel, ...turler.flatMap((x) => x.anlamlar)]).slice(0, 8), turler,
      okunus: [asil !== k && gruplar.size ? `“${asil}” kelimesinden` : '', okunus].filter(Boolean).join(' · '),
      ornek: turler[0]?.ornek || '', // kendiliğinden yazılan ilk anlamın örneği
    };
  }

  return async function sozluk({ kelime, yon }) {
    const k = String(kelime).trim().replace(/[|#[\]{}]/g, '').replace(/\s+/g, ' ').slice(0, 60);
    if (!k) return { anlamlar: [], turler: [] };
    return yon === 'tr-en' ? turkceden(k.toLocaleLowerCase('tr')) : ingilizceden(k.toLowerCase());
  };
}

if (typeof module !== 'undefined') {
  Object.assign(globalThis, require('./veri/temel-sozluk'));
  module.exports = { sozlukKur, vikiAnlamlari };
}
