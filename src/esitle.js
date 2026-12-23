// Eşitleme motoru: bilgisayar, telefon ve tabletteki kayıtları birleştirir.
// Dosyanın tamamını değil, kayıtları tek tek karşılaştırır; iki cihazda ayrı ayrı eklenenlerin ikisi de kalır.
// Aynı kod bilgisayarda da Android'de de çalışır, internet kısmı dışarıdan verilir (uzak).
const LISTELER = ['pomodorolar', 'alanlar', 'calismalar', 'kelimeler', 'defterler', 'program', 'harcamalar', 'birikimler', 'konular', 'yapilacaklar', 'aliskanliklar'];
const GUNLUKLER = ['notlar', 'programBitti', 'harcamasiz', 'aliskanlikIsaret', 'koleksiyon'];
// Sonradan eklenen alanlar. Eski sürüm bunları tanımaz ve silinmiş sanır; yeni sürüm kendi silmelerini y: 1 ile işaretler, işaretsizlere uymaz.
const SONRADAN = ['alanlar', 'calismalar', 'yapilacaklar', 'aliskanliklar', 'aliskanlikIsaret', 'koleksiyon'];
const sonradanMi = (anahtar) => SONRADAN.includes(anahtar.slice(0, anahtar.indexOf(':')));
const DUNYA = ['hedefler', 'kesifler'];
// Başka sürümün yazdığı, burada bilinmeyen kayıtlar olduğu gibi bırakılır; "silinmiş" sanılmaz
const taniyor = (anahtar) => { const a = anahtar.slice(0, anahtar.indexOf(':')); return a === 'ayar' || LISTELER.includes(a) || GUNLUKLER.includes(a) || DUNYA.includes(a); };
// Bunlar her cihazda kendine özel kalır
const CIHAZA_OZEL = ['miniSinir', 'hizliSinir', 'acilistaBaslat', 'tepsiAnlatildi', 'yedekGun', 'yaziBoyu', 'sekilBoyu', 'miniKendi'];

// Bütün veriyi "alan:anahtar" -> kayıt biçimine açar
function kayitlaraAyir(veri) {
  const k = new Map();
  for (const a of LISTELER) for (const x of veri[a] || []) k.set(`${a}:${x.id}`, x);
  for (const a of GUNLUKLER) for (const [g, x] of Object.entries(veri[a] || {})) k.set(`${a}:${g}`, x);
  for (const [ad, x] of Object.entries(veri.ayar)) if (!CIHAZA_OZEL.includes(ad)) k.set(`ayar:${ad}`, x);
  for (const a of DUNYA) for (const x of veri.dunya[a]) k.set(`${a}:${x.kod}`, x);
  return k;
}

// Tek bir kaydı veriye işler; deger undefined ise siler
function isle(veri, anahtar, deger) {
  const i = anahtar.indexOf(':'), alan = anahtar.slice(0, i), ad = anahtar.slice(i + 1);
  if (LISTELER.includes(alan) || DUNYA.includes(alan)) {
    const kap = DUNYA.includes(alan) ? veri.dunya : veri, kimlik = DUNYA.includes(alan) ? 'kod' : 'id';
    const yer = kap[alan].findIndex((x) => x[kimlik] === ad);
    if (deger === undefined) { if (yer >= 0) kap[alan].splice(yer, 1); }
    else if (yer >= 0) kap[alan][yer] = deger;
    else {
      kap[alan].push(deger);
      // Kimlikler zamanla başlar: sıralayınca kayıtlar eklenme sırasına girer. "genel" defteri hep başta.
      if (kimlik === 'id') kap[alan].sort((a, b) => (b.id === 'genel') - (a.id === 'genel') || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    }
  } else if (GUNLUKLER.includes(alan) || (alan === 'ayar' && !CIHAZA_OZEL.includes(ad))) {
    if (deger !== undefined) veri[alan][ad] = deger;
    else if (alan !== 'ayar') delete veri[alan][ad];
  }
}

// Anahtar sırası değişse de aynı kayıt aynı yazıya dönüşür
const yaziya = (x) => JSON.stringify(x, (_a, d) => (d && typeof d === 'object' && !Array.isArray(d) ? Object.fromEntries(Object.entries(d).sort(([a], [b]) => (a < b ? -1 : 1))) : d));
function ozet(x) {
  if (x === undefined) return undefined;
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of yaziya(x)) {
    const k = c.codePointAt(0);
    a = Math.imul(a ^ k, 2654435761);
    b = Math.imul(b ^ k, 1597334677);
  }
  return ((a ^ (b >>> 15)) >>> 0).toString(36) + ((b ^ (a >>> 13)) >>> 0).toString(36);
}

// Aynı kayıt iki cihazda birden değiştiyse hangisi kalsın?
function cakisma(anahtar, burada, orada, ilkKez) {
  if (burada === undefined) return orada; // silme, düzeltmeye yenilir
  if (orada === undefined) return burada;
  if (anahtar.startsWith('notlar:')) {
    if (burada.includes(orada)) return burada;
    if (orada.includes(burada)) return orada;
    return `${orada}\n${burada}`; // iki not da kalsın
  }
  if (anahtar.startsWith('programBitti:')) return [...new Set([...orada, ...burada])];
  if (anahtar.startsWith('aliskanlikIsaret:')) { // aynı gün iki cihazda işaretlendiyse hiçbiri kaybolmasın
    const s = { ...orada };
    for (const [id, n] of Object.entries(burada)) s[id] = Math.max(n, s[id] || 0);
    return s;
  }
  if (anahtar.startsWith('koleksiyon:')) return burada < orada ? burada : orada; // ilk kazanıldığı gün
  return ilkKez ? orada : burada; // yeni kurulan cihazın hazır ayarları eskileri ezmesin
}

/*
  uzak.al(imlec)      -> { kayitlar: { anahtar: { v: yazı } | { s: true } }, imlec }
  uzak.yolla(degisen) -> { anahtar: { v } | { s: true } } gönderir
  veri.esitleme       -> { hesap, imlec, taban: { anahtar: özet } }; veriyle aynı dosyada durur,
                         böylece eski bir yedeğe dönülürse aradaki kayıtlar "silinmiş" sanılmaz.
*/
async function esitle(veri, hesap, uzak) {
  if (veri.esitleme?.hesap !== hesap) veri.esitleme = { hesap, imlec: 0, taban: {} };
  const e = veri.esitleme;
  const gelen = await uzak.al(e.imlec);

  let alinan = 0;
  const buradaki = kayitlaraAyir(veri);
  for (const [anahtar, k] of Object.entries(gelen.kayitlar)) {
    if (!taniyor(anahtar)) continue;
    if (k.s && !k.y && sonradanMi(anahtar)) { delete e.taban[anahtar]; continue; } // eski sürümün yanlış silmesi: aşağıda yeniden gönderilir
    const orada = k.s ? undefined : JSON.parse(k.v), oradaOzet = ozet(orada);
    if (oradaOzet === e.taban[anahtar]) continue; // bizim gönderdiğimiz ya da zaten bildiğimiz
    const burada = buradaki.get(anahtar), buradaOzet = ozet(burada);
    const degismis = buradaOzet !== e.taban[anahtar];
    const sonuc = degismis && buradaOzet !== oradaOzet ? cakisma(anahtar, burada, orada, e.taban[anahtar] === undefined) : orada;
    if (ozet(sonuc) !== buradaOzet) { isle(veri, anahtar, sonuc); alinan += 1; }
    if (orada === undefined) delete e.taban[anahtar]; else e.taban[anahtar] = oradaOzet;
  }
  e.imlec = gelen.imlec;

  const simdi = kayitlaraAyir(veri), degisen = {}, yeniOzet = {};
  for (const [anahtar, x] of simdi) {
    const o = ozet(x);
    if (o !== e.taban[anahtar]) { degisen[anahtar] = { v: yaziya(x) }; yeniOzet[anahtar] = o; }
  }
  for (const anahtar of Object.keys(e.taban)) if (!simdi.has(anahtar)) { degisen[anahtar] = sonradanMi(anahtar) ? { s: true, y: 1 } : { s: true }; yeniOzet[anahtar] = undefined; }
  const gonderilen = Object.keys(degisen).length;
  if (gonderilen) {
    await uzak.yolla(degisen); // başarısız olursa taban değişmez, bir sonrakinde yine denenir
    for (const [anahtar, o] of Object.entries(yeniOzet)) if (o === undefined) delete e.taban[anahtar]; else e.taban[anahtar] = o;
  }
  return { alinan, gonderilen };
}

if (typeof module !== 'undefined') module.exports = { esitle };
