// Yazdırılacak kelime sayfası. Arka plan bu sayfayı görünmeden açar, listeyi verir ve PDF'e çevirir.
async function sayfayiKur({ ad, cicek, renk, tarih, kelimeler, ornekler, bosAnlam }) {
  const oge = (etiket, sinif, yazi) => {
    const e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (yazi !== undefined) e.textContent = yazi;
    return e;
  };
  document.body.style.setProperty('--kapak', renk);

  const ust = oge('header'), yazilar = oge('div');
  ust.innerHTML = `<svg viewBox="-24 -26 48 50">${CIZIMLER[cicek]()}</svg>`;
  yazilar.append(oge('h1', '', ad), oge('p', '', `${kelimeler.length} kelime, ${tarih}`));
  ust.append(yazilar);

  const tablo = oge('table', bosAnlam ? 'yazmali' : ''), bas = oge('thead'), basSatir = oge('tr'), govde = oge('tbody');
  basSatir.append(oge('th', 'no', ''), oge('th', '', 'İngilizce'), oge('th', '', 'Anlamı'));
  bas.append(basSatir);
  kelimeler.forEach((k, i) => {
    const satir = oge('tr'), sol = oge('td');
    sol.append(oge('div', 'kelime', k.kelime));
    if (ornekler && k.ornek) sol.append(oge('div', 'ornek', k.ornek));
    satir.append(oge('td', 'no', String(i + 1)), sol, oge('td', 'anlam', bosAnlam ? '' : k.anlam));
    govde.append(satir);
  });
  tablo.append(bas, govde);
  document.body.append(ust, tablo);
  await document.fonts.ready;
}
