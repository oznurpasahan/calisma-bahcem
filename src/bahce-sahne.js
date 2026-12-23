// Sayfaların üstündeki bahçe. Rengi, ağaçları ve süsleri mevsime göre değişir; o gün biten her pomodoro bir çiçek diker.
// #sahne içinde iki şey vardır: arkada çizim (.bahce-cizim), önde o sayfanın yazıları (EKRANLAR.x.sahne ya da sayfa başlığı).
const SAHNE_RENK = {
  yilbasi: { gok: '#D3E1E6', tepe: '#BFD1D3', cit: '#A9795A', yer: '#F4F7F6', on: '#E3EBEB', golge: '#D3DEDF' },
  kis: { gok: '#D3E1E6', tepe: '#BFD1D3', cit: '#A9795A', yer: '#F4F7F6', on: '#E3EBEB', golge: '#D3DEDF' },
  ilkbahar: { gok: '#D9ECF5', tepe: '#C3DFC2', cit: '#FFFDF6', yer: '#AED29B', on: '#97C487', golge: '#8DB97D' },
  yaz: { gok: '#CDEBF0', tepe: '#ADD6B6', cit: '#FFFDF6', yer: '#98C986', on: '#82B874', golge: '#77AB69' },
  sonbahar: { gok: '#F5E6CD', tepe: '#DEC596', cit: '#8B6B4E', yer: '#D3B36F', on: '#C39C57', golge: '#B58E4B' },
};
const karliCam = '<rect x="-5" y="-14" width="10" height="16" fill="#76543C"/><path d="M-40 -12L0 -62L40 -12Z" fill="#3F6A59"/><path d="M-32 -42L0 -88L32 -42Z" fill="#4F7A68"/><path d="M-22 -72L0 -108L22 -72Z" fill="#3F6A59"/><path d="M-13 -87L0 -108L13 -87Q6 -92 0 -86Q-6 -92 -13 -87ZM-22 -57L-8 -76Q0 -64 10 -73L22 -57Q10 -64 0 -56Q-10 -64 -22 -57Z" fill="#FBFCFA"/>';
const SAHNE_AGAC = {
  yilbasi: karliCam, kis: karliCam,
  ilkbahar: `<g transform="scale(1.7)">${agac('#8A6B55', '#F6CBD5', '#F3BECA', '#FADDE3')}</g>`,
  yaz: `<g transform="scale(1.7)">${agac('#7E5F47', '#5E9E68', '#6FAE76', '#7FBB82')}</g>`,
  sonbahar: `<g transform="scale(1.7)">${agac('#76543C', '#D9762B', '#C9562B', '#E0A03A')}</g>`,
};
const kizilgerdan = '<path d="M-3 8v6M4 8v6" stroke="#6E5241" stroke-width="2"/><ellipse rx="13" ry="10" fill="#8A6A55"/><ellipse cx="-4" rx="8" ry="7" cy="2" fill="#C9553F"/><circle cx="-9" cy="-11" r="8" fill="#8A6A55"/><circle cx="-12" cy="-9" r="5" fill="#C9553F"/><path d="M-17 -11l-7 2l7 3z" fill="#D9A441"/><circle cx="-11" cy="-13" r="1.600" fill="#222"/><path d="M10 -2l18 -6l-5 10z" fill="#6E5241"/>';
const bank = (karli) => `<path d="M-34 0V-24M34 0V-24" stroke="#5F4634" stroke-width="6"/><path d="M-42 -24H42M-42 -38H42M-42 -51H42" stroke="#9A6E4B" stroke-width="7"/>${karli ? '<path d="M-42 -28Q0 -36 42 -28M-42 -55Q0 -62 42 -55" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>' : ''}`;

// Sayfanın kendi eşyası, bankın yerine çizilir. x: eşyanın ortası, b: ölçü
const saksida = (x, tur) => `<g transform="translate(${x} -50)"><path d="M0 -26V-44" stroke="#4A7355" stroke-width="4"/><g transform="translate(0 -56) scale(.95)">${CIZIMLER[tur]()}</g><path d="M-14 -24H14L10 0H-10Z" fill="#B96F55"/><rect x="-17" y="-29" width="34" height="8" rx="2" fill="#CF8468"/></g>`;
const gezenKirpi = '<path d="M-24 0Q-26 -26 2 -26Q24 -24 24 0Z" fill="#7A5B47"/><path d="M-22 -10l-7 -4M-17 -19l-6 -6M-7 -25l-3 -8M4 -26l2 -8M14 -22l6 -6" stroke="#7A5B47" stroke-width="4"/><path d="M14 0q0 -14 12 -11l14 9q-1 2 -26 2z" fill="#D9B48A"/><circle cx="28" cy="-6" r="1.600" fill="#222"/><circle cx="39" cy="-3" r="2.400" fill="#222"/>';
const SAHNE_NESNE = {
  // Bahçe tezgâhı: mevsimin iki çiçeği ve bir sulama kabı
  yapilacaklar: { en: 210, ciz: (tema) => `<path d="M-78 0V-44M78 0V-44" stroke="#5F4634" stroke-width="7"/><rect x="-92" y="-50" width="184" height="9" fill="#9A6E4B"/><rect x="-78" y="-20" width="156" height="6" fill="#84593B"/>
    <g transform="translate(54 -50)"><path d="M-18 0V-26H14V0Z" fill="#5B87A8"/><path d="M14 -8L32 -26" stroke="#5B87A8" stroke-width="6"/><path d="M-18 -22q-16 4 0 18" stroke="#47708E" stroke-width="4" fill="none"/></g>
    ${saksida(-64, MEVSIM_CICEK[tema][4])}${saksida(-20, MEVSIM_CICEK[tema][0])}` },
  // Gölet, kirpi ve çitteki kuş
  bahcem: { en: 230, ciz: (tema, kose) => `<ellipse cx="-40" cy="6" rx="66" ry="13" fill="#A9CBD6"/><ellipse cx="-52" cy="4" rx="30" ry="4" fill="#C3DDE5"/><g transform="translate(-46 -52)">${kizilgerdan}</g>${tema === 'sonbahar' && kose ? '' : `<g transform="translate(66 4)">${gezenKirpi}</g>`}` },
};

// Çamaşır ipi: en son eklenen kelimeler kâğıtlara yazılıp mandallanır (Kelimeler sayfası)
SAHNE_NESNE.defterler = (w) => {
  const dar = w < 560, n = dar || w < 900 ? 3 : 5, en = dar ? 256 : n * 100, a = -en / 2 + 4, b = en / 2 - 4;
  const l = (acikDefter ? defterKelimeleri(acikDefter) : veri.kelimeler).slice(-n).reverse();
  const kagit = Array.from({ length: n }, (_, i) => {
    const o = (i + 0.5) / n, x = a + (b - a) * o, k = l[i]?.kelime || '', yazi = k.length > 14 ? `${k.slice(0, 13)}…` : k;
    return `<g transform="translate(${x} ${-94 + 44 * o * (1 - o)}) rotate(${i % 2 ? 2 : -2})"><rect x="-39" width="78" height="42" rx="3" fill="${['#FDFBF5', '#FBE8B8', '#DCEBDD', '#F4D3CB', '#D9D3EA'][i]}"/><rect x="-3" y="-7" width="6" height="14" rx="2" fill="#A9795A"/><text y="27" text-anchor="middle" font-size="${Math.min(15, 118 / Math.max(1, yazi.length))}" font-weight="800" fill="#2C3440">${guvenli(yazi)}</text></g>`;
  }).join('');
  return { en, olcekDar: 1, gunes: dar ? 0 : 0.62, ciz: () => `<path d="M${a} 0V-102M${b} 0V-102" stroke="#76543C" stroke-width="7"/><path d="M${a} -96Q0 -74 ${b} -96" stroke="#5F4634" stroke-width="2.500" fill="none"/>${kagit}` };
};
// Okuma köşesi: sokak lambası, kitaplar ve uyuyan kedi (İngilizce sayfası)
SAHNE_NESNE.ingilizce = { en: 300, gunes: 0.67, ciz: (tema) => `<circle cx="-112" cy="-136" r="40" fill="#F2CF6B" opacity=".3"/><path d="M-112 0V-120" stroke="#4A5560" stroke-width="7"/><path d="M-132 -154H-92L-98 -118H-126Z" fill="#F2C75C"/><path d="M-138 -154L-112 -170L-86 -154Z" fill="#5C5F52"/>
  <g transform="translate(62 0) scale(1.5)">${bank(tema === 'kis' || tema === 'yilbasi')}</g>
  <g transform="translate(22 -40)"><rect x="-32" y="-14" width="66" height="14" rx="2" fill="#5B87A8"/><rect x="-26" y="-28" width="58" height="14" rx="2" fill="#C9705F"/><rect x="-30" y="-41" width="60" height="13" rx="2" fill="#5E8F72"/></g>
  <g transform="translate(98 -40)"><path d="M20 -3q18 0 15 -18q-1 -8 -7 -6q4 14 -10 14z" fill="#C98645"/><path d="M-24 0Q-24 -40 0 -40Q24 -40 24 0Z" fill="#DB9A56"/><path d="M-18 -68L-15 -50H15L18 -68L6 -60H-6Z" fill="#DB9A56"/><circle cy="-48" r="18" fill="#DB9A56"/><path d="M-10 -49q3 3 6 0M4 -49q3 3 6 0M-2 -43h4" stroke="#5F4634" stroke-width="2" fill="none" stroke-linecap="round"/></g>` };

// Haftanın yedi günü yedi fener; bugünün feneri yanar (Program)
SAHNE_NESNE.program = (w) => {
  const dar = w < 560, ara = dar ? 36 : w < 900 ? 43 : 62, en = ara * 7 + 6, b = dar ? 0.76 : w < 900 ? 0.9 : 1.15, bugunku = HAFTA.indexOf(new Date().getDay()), k = en / 2 - 3;
  const fener = (i) => `<g transform="translate(${(i - 3) * ara} -88)"><path d="M0 0V12" stroke="#5F4634" stroke-width="2"/><g transform="translate(0 16) scale(${b})">${i === bugunku ? '<circle cy="15" r="25" fill="#F2CF6B" opacity=".35"/>' : ''}<path d="M-9 0H9L12 30H-12Z" fill="${i === bugunku ? '#F2C75C' : i < bugunku ? '#D9C9A0' : '#8FA3A8'}"/><rect x="-7" y="-4" width="14" height="5" fill="#4E4038"/><rect x="-13" y="29" width="26" height="5" fill="#4E4038"/>${i === bugunku ? '<path d="M0 25q-8 -8 0 -18q8 10 0 18z" fill="#D9713A"/>' : ''}</g></g>`;
  return { en, olcekDar: 1, gunes: dar ? 0 : 0.62, ciz: () => `<path d="M${-k} 0V-92M${k} 0V-92" stroke="#76543C" stroke-width="6"/><path d="M${-k - 6} -88H${k + 6}" stroke="#76543C" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6].map(fener).join('')}` };
};
// Bugünün her alışkanlığı bir kuş evi; hedefi dolunca kuşu gelir (Alışkanlıklar)
SAHNE_NESNE.aliskanliklar = (w) => {
  const dar = w < 560, l = gununAliskanliklari(bugun()), sigan = dar ? 4 : w < 900 ? 3 : 5, evler = l.length ? l.slice(0, sigan) : [null];
  const ara = dar ? Math.min(80, 252 / evler.length) : 104, en = ara * evler.length, b = dar ? 0.78 : 1;
  const ev = (a, i, karli) => {
    const tamam = a && aliskanlikTamam(a, bugun());
    return `<g transform="translate(${(i + 0.5) * ara - en / 2} 0) scale(${b})"><path d="M0 0V-56" stroke="#76543C" stroke-width="7"/><rect x="-25" y="-96" width="50" height="42" fill="${a ? KAPAKLAR[a.renk] : '#B9805A'}"/><path d="M-34 -94L0 -124L34 -94Z" fill="#6E4F3A"/>${karli ? '<path d="M-28 -100L0 -126L28 -100Q14 -108 0 -101Q-14 -108 -28 -100Z" fill="#fff"/>' : ''}
      <circle cy="-76" r="11.500" fill="#3B2C24"/>${tamam ? '<circle cy="-75" r="9" fill="#EDB64C"/><circle cx="-3" cy="-78" r="1.800" fill="#222"/><path d="M-8 -76l-7 2l7 3z" fill="#D9713A"/>' : ''}</g>`;
  };
  return { en, olcekDar: 1, gunes: w < 900 ? 0 : 0.4, ciz: (tema) => evler.map((a, i) => ev(a, i, tema === 'kis' || tema === 'yilbasi')).join('') };
};

// Sera: seyahat hedefleri saksıda büyür; para ayırdıkça boy atar, yarısından sonra çiçek açar (Param)
SAHNE_NESNE.para = {
  en: 200, olcekDar: 0.9, get gunes() { return innerWidth < 560 ? 0 : 0.5; },
  ciz(tema) {
    const l = veri.dunya.hedefler.slice(0, 3).map((h) => Math.min(1, hedefBirikeni(h.id) / (h.tutar || Infinity))), fidanlar = l.length ? l : [0];
    const saksi = (o, i) => {
      const boy = 14 + o * 26, cicekli = o >= 0.5;
      return `<g transform="translate(${(i - (fidanlar.length - 1) / 2) * 56} -3)"><path d="M0 -24V${-24 - boy}" stroke="#4A7355" stroke-width="4"/><path d="M0 -30q11 -13 19 -8q-5 11 -19 8zM0 -28q-10 -12 -18 -8q5 10 18 8z" fill="#6FA374"/>
        ${cicekli ? `<g transform="translate(0 ${-30 - boy}) scale(${0.6 + o * 0.35})">${CIZIMLER[['papatya', 'gul', 'lale'][i]]()}</g>` : `<path d="M0 ${-20 - boy}q-9 -8 0 -18q9 10 0 18z" fill="#8DBB8A"/>`}
        <path d="M-14 -24H14L10 0H-10Z" fill="#B96F55"/><rect x="-17" y="-29" width="34" height="8" rx="2" fill="#CF8468"/></g>`;
    };
    return `<path d="M-92 0V-66L0 -110L92 -66V0Z" fill="#E9F3F0" stroke="#5E8F72" stroke-width="5"/><path d="M-92 -66H92M-46 0V-88M46 0V-88M0 -66V-110" stroke="#5E8F72" stroke-width="3" opacity=".7"/>
      ${tema === 'kis' || tema === 'yilbasi' ? '<path d="M-96 -68L0 -115L96 -68Q40 -84 0 -101Q-40 -84 -96 -68Z" fill="#fff"/>' : ''}${fidanlar.map(saksi).join('')}`;
  },
};
// Öğrenme yolu: her hedef bir tabela. Biten yeşildir ve dibinde çiçek açar, sarı olan şu anki duraktır (Öğrenme)
SAHNE_NESNE.ogrenme = (w) => {
  const dar = w < 560, sigan = dar || w < 900 ? 3 : 4, ara = dar ? 85 : 116, g = dar ? 38 : 52, simdi = simdikiKonu(), konular = alanKonulari(), sira = konular.indexOf(simdi);
  const bas = Math.max(0, Math.min((sira < 0 ? konular.length : sira) - 1, konular.length - sigan)), l = konular.slice(bas, bas + sigan);
  const duraklar = l.length ? l : [{ ad: 'İlk hedefin' }], en = ara * duraklar.length, enCok = dar ? 12 : 15;
  const tabela = (k, i) => {
    const bitti = k.adimlar && konuBitti(k), yazi = k.ad.length > enCok ? `${k.ad.slice(0, enCok - 1).trim()}…` : k.ad;
    return `<g transform="translate(${(i + 0.5) * ara - en / 2} 0)"><path d="M0 0V-58" stroke="#76543C" stroke-width="6"/><rect x="${-g}" y="-86" width="${g * 2}" height="30" rx="4" stroke="${k === simdi || bitti ? 'none' : '#B9A98A'}" stroke-width="1.500" fill="${k === simdi ? '#F2C75C' : bitti ? '#4F7F63' : '#EFE7D3'}"/>
      <text y="-66" text-anchor="middle" font-size="${Math.min(dar ? 13 : 15, (g * 2 - 8) / (yazi.length * 0.6))}" font-weight="800" fill="${bitti ? '#fff' : '#2C3440'}">${guvenli(yazi)}</text>
      ${bitti ? `<g transform="translate(${dar ? 20 : 28} 6) scale(${dar ? 0.62 : 0.8})"><path d="M0 0V-46" stroke="#4A7355" stroke-width="4"/><path d="M0 -10q12 -14 21 -9q-5 12 -21 9z" fill="#6FA374"/><g transform="translate(0 -52)">${CIZIMLER[['unutmabeni', 'anemon', 'papatya', 'lale'][(bas + i) % 4]]()}</g></g>` : ''}</g>`;
  };
  return { en, olcekDar: 1, gunes: dar ? 0 : 0.5, ciz: () => `<path d="M${-en / 2} 16Q0 4 ${en / 2} 14" stroke="#C9BFA9" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round" fill="none"/>${duraklar.map(tabela).join('')}` };
};

// Dünya gezisi için kalkmaya hazır balon (Dünya)
SAHNE_NESNE.dunya = { en: 150, get olcekDar() { return 0.66; }, get gunes() { return innerWidth < 560 ? 0 : 0.5; }, ciz: () => `<ellipse cx="-10" cy="4" rx="34" ry="6" opacity=".12"/><path d="M8 -4Q40 -2 52 4M-28 -4Q-46 -2 -56 4" stroke="#8B6B4E" stroke-width="2" fill="none"/><path d="M48 -6v12M-54 -6v12" stroke="#5F4634" stroke-width="4"/>
  <g transform="translate(-10 -52) scale(1.25)"><path d="M0 -72C-52 -72 -52 -18 -15 10H15C52 -18 52 -72 0 -72Z" fill="#C9705F"/><path d="M0 -72C-26 -60 -23 -12 -7 10H7C23 -12 26 -60 0 -72Z" fill="#F6E3C5"/><path d="M-13 10L-9 24M13 10L9 24" stroke="#5F4634" stroke-width="1.500"/><rect x="-12" y="24" width="24" height="16" rx="2" fill="#9A6E4B"/><path d="M-12 29H12M-12 34H12" stroke="#7D5638" stroke-width="1"/></g>` };
// Bahçıvan kulübesi (Ayarlar)
SAHNE_NESNE.ayarlar = { en: 190, olcekDar: 0.8, get gunes() { return innerWidth < 560 ? 0 : 0.5; }, ciz: (tema) => {
  const karli = tema === 'kis' || tema === 'yilbasi', pencere = (x) => `<rect x="${x}" y="-54" width="28" height="26" fill="#F2C75C" stroke="#6B4A38" stroke-width="3"/><path d="M${x + 14} -54v26" stroke="#6B4A38" stroke-width="2"/><rect x="${x - 3}" y="-28" width="34" height="8" rx="1" fill="#84593B"/>${karli ? '' : [5, 14, 23].map((c, i) => `<circle cx="${x + c}" cy="-31" r="4.500" fill="${['#D96F8A', '#F2C75C', '#C9553F'][i]}"/>`).join('')}`;
  return `<rect x="34" y="-128" width="16" height="38" fill="#8A5F50"/><rect x="-72" y="-76" width="144" height="76" fill="#9A6E4B"/><path d="M-72 -50H72M-72 -25H72" stroke="#8A6142" stroke-width="2"/><path d="M-90 -72L0 -132L90 -72Z" fill="#6B4A38"/>${karli ? '<path d="M-84 -76L0 -133L84 -76Q40 -92 0 -108Q-40 -92 -84 -76Z" fill="#fff"/><rect x="31" y="-132" width="22" height="7" rx="3" fill="#fff"/>' : ''}
    <rect x="-15" y="-48" width="30" height="48" fill="#5E8F72"/><circle cx="8" cy="-23" r="2.500" fill="#F2C75C"/>${pencere(-58)}${pencere(30)}<path d="M-80 0L-72 -44M-86 -40h28" stroke="#7A5B47" stroke-width="3"/>`;
} };

// Çiçekler öndeki sıradan başlayıp arkaya doğru dizilir; sığmayan en eskiler çizilmez
function cicekTarhi(cicekler, bas, son, y, b, golge) {
  const ara = 44 * b, sigan = Math.max(1, Math.floor((son - bas) / ara)), sira = Math.min(3, Math.ceil(cicekler.length / sigan));
  const gorunen = cicekler.slice(-sigan * sira);
  let s = '';
  for (let k = sira - 1; k >= 0; k--) {
    const dizi = gorunen.slice(k * sigan, (k + 1) * sigan), o = b * (1 - k * 0.16), genis = sira > 1 ? (son - bas) / sigan : Math.min((son - bas) / dizi.length, 110 * b);
    dizi.forEach((p, i) => {
      const x = bas + genis * (i + 0.5) + (k % 2 ? genis / 2 : 0), yy = y + (18 - k * 13 + (i % 2) * 5) * b, tur = cicekTuru(p), boy = o * (1 + (i % 2) * 0.1);
      s += `<g><title>${guvenli(CICEK_ADI[tur] + (p.is ? `: ${p.is}` : ''))}</title><ellipse cx="${x}" cy="${yy}" rx="${13 * boy}" ry="${4 * boy}" fill="${golge}"/><path d="M${x} ${yy}V${yy - 46 * boy}" stroke="#4A7355" stroke-width="${3.5 * boy}"/>
        <path d="M${x} ${yy - 10 * boy}q${12 * boy} ${-14 * boy} ${21 * boy} ${-9 * boy}q${-5 * boy} ${12 * boy} ${-21 * boy} ${9 * boy}z" fill="#6FA374"/><g transform="translate(${x} ${yy - 54 * boy}) scale(${boy})">${CIZIMLER[tur]()}</g></g>`;
    });
  }
  return s;
}

// w, h: alanın boyu. y: toprağın başladığı yer. kose: mevsimin köşe resmi (kardan adam, süslü çam...)
function bahceCiz({ w, h, y, tema, mola = false, sade = false, cicekler = [], kose = '', nesne = null }) {
  const R = SAHNE_RENK[tema], dar = w < 560, b = dar ? 0.8 : Math.min(1.15, 0.85 + w / 4000), karli = tema === 'kis' || tema === 'yilbasi';
  const yap = (x, yy, o, ic) => `<g transform="translate(${x} ${yy}) scale(${o})">${ic}</g>`;
  const koseEn = (dar ? 84 : 128) * b, koseBoy = koseEn * 214 / 180, sag = w - koseEn - (dar ? 2 : 22);
  const cit = Array.from({ length: Math.ceil(w / 28) }, (_, i) => `<path d="M${i * 28 + 5} ${y + 7}v-31l6 -7l6 7v31z"/>`).join('');
  const no = dar ? nesne?.olcekDar || b * 0.62 : b * 0.95, nx = (kose ? sag : dar ? w - 6 : w * 0.89) - (nesne ? nesne.en * no / 2 : 0);
  // Güneş yazıların arkasına denk gelmesin: Bugün'de tepenin ardından doğar, Pomodoro'da sürenin solunda durur
  const dogan = aktif === 'bugun' && !dar, gunes = sade ? (dar ? 0.08 : 0.32) : dogan ? 0.53 : nesne?.gunes ?? (dar ? 0.62 : nesne ? 0.52 : 0.72);
  const bankX = kose ? sag - 58 * b : w * 0.82;
  const tarhSonu = nesne ? nx - nesne.en * no / 2 - 6 : dar ? w * (kose ? 0.7 : 0.72) : Math.min(bankX - 50 * b, w * 0.72);
  return `<rect width="${w}" height="${h}" fill="${mola ? '#F7E1CC' : R.gok}"/>
    ${gunes ? `<circle cx="${w * gunes}" cy="${dar ? y - 74 : y - (dogan ? 66 : 118) * b}" r="${26 * b}" fill="#F9E6AE"/>` : ''}
    <path d="M0 ${y - 34}Q${w * 0.22} ${y - 84 * b} ${w * 0.48} ${y - 32}T${w} ${y - 56 * b}V${h}H0Z" fill="${R.tepe}"/>
    ${yap(w * 0.03, y + 3, b * 0.72, SAHNE_AGAC[tema])}${dar || sade || nesne ? '' : yap(w * 0.61, y + 2, b * 0.62, SAHNE_AGAC[tema])}${kose ? '' : yap(w * 0.95, y + 3, b, SAHNE_AGAC[tema])}
    <g fill="${R.cit}">${cit}<rect y="${y - 18}" width="${w}" height="5"/></g>
    <path d="M0 ${y}Q${w * 0.3} ${y - 8} ${w * 0.6} ${y}T${w} ${y - 2}V${h}H0Z" fill="${R.yer}"/>
    <path d="M0 ${y + 34 * b}Q${w * 0.4} ${y + 18 * b} ${w} ${y + 36 * b}V${h}H0Z" fill="${R.on}"/>
    ${kose ? `<svg x="${sag}" y="${y + 24 * b - koseBoy}" width="${koseEn}" height="${koseBoy}" viewBox="0 0 180 214">${kose}</svg>` : ''}
    ${nesne ? yap(nx, y + (dar ? 24 : 20) * b, no, nesne.ciz(tema, kose)) : dar ? yap(w * 0.75, y - 34, 0.8, kizilgerdan) : sade ? '' : yap(bankX, y + 20 * b, b * 0.85, bank(karli) + yap(-12, -66, 1, kizilgerdan))}
    ${cicekler.length ? cicekTarhi(cicekler, w * (dar ? 0.03 : 0.05), tarhSonu, y, b, R.golge) : ''}`;
}

// Yazılar yerleştikten sonra arkadaki bahçeyi onların boyuna göre çizer
function sahneBoya() {
  const s = document.getElementById('sahne'), cizim = s.querySelector('.bahce-cizim'), w = s.clientWidth, h = s.clientHeight;
  if (!cizim || !w) return;
  const saksi = s.querySelector('[data-zemin]'), tema = temaBul(veri.ayar), sus = MEVSIM_SUS[susTemasi(veri.ayar)];
  const y = saksi ? saksi.getBoundingClientRect().bottom - s.getBoundingClientRect().top - 12 : h - (w < 560 ? 40 : 58);
  const kose = sus && sus.kose().replace(/^<svg[^>]*>|<\/svg>$/g, '');
  cizim.setAttribute('viewBox', `0 0 ${w} ${h}`);
  cizim.innerHTML = bahceCiz({ w, h, y, tema, kose, mola: s.classList.contains('mola'), sade: !!saksi, nesne: typeof SAHNE_NESNE[aktif] === 'function' ? SAHNE_NESNE[aktif](w) : SAHNE_NESNE[aktif], cicekler: saksi ? [] : EKRANLAR[aktif].sahneCicek?.() || veri.pomodorolar.filter((p) => p.gun === (aktif === 'bugun' ? seciliGun : bugun())) });
}
function sahneKur(yazi, sinif = '') {
  const s = document.getElementById('sahne'), sus = MEVSIM_SUS[susTemasi(veri.ayar)];
  s.className = sinif;
  s.innerHTML = `<svg class="bahce-cizim" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>${sus ? `<div class="sahne-sus" aria-hidden="true">${sus.tane(18)}${sus.serit()}<i class="asili"></i></div>` : ''}<div class="sahne-yazi">${yazi}</div>`;
}
// Ekran dönünce, yazı boyu değişince ya da yazılar uzayınca bahçe yeni boya göre yeniden çizilir
new ResizeObserver(() => { if (veri) { sahneBoya(); digerIsaretle(); } }).observe(document.getElementById('sahne'));
