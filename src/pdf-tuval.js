// Android'de kelime PDF'i: sayfaları tuvale çizip PDF dosyasına koyar. Görünüşü bilgisayardaki cikti.html ile aynıdır.
async function kelimePdfCiz({ ad, cicek, renk, tarih, kelimeler, ornekler, bosAnlam }) {
  const G = 1654, Y = 2339, KENAR = 130, ALT = Y - 150; // A4, 200 dpi
  const KOYU = '#24302c', SOLUK = '#56635d', CIZGI = '#d5ddd8', YAZI = '"Nunito Variable", sans-serif';
  const X = { no: KENAR + 16, kelime: KENAR + 96, anlam: KENAR + 750 }, SAG = G - KENAR;
  await Promise.all([document.fonts.load(`400 32px ${YAZI}`, 'aşğ'), document.fonts.load(`750 32px ${YAZI}`, 'aşğ')]);

  const sayfalar = [];
  let t, y;
  const yazi = (metin, x, yy, boy, kalin, r) => { t.font = `${kalin} ${boy}px ${YAZI}`; t.fillStyle = r; t.fillText(metin, x, yy); };
  const cizgi = (yy, kalinlik, r) => { t.fillStyle = r; t.fillRect(KENAR, yy, SAG - KENAR, kalinlik); };
  // Metni genişliğe göre satırlara böler; tek başına sığmayan kelimeyi harften böler
  function satirlar(metin, genislik, boy, kalin) {
    t.font = `${kalin} ${boy}px ${YAZI}`;
    const sonuc = [''];
    for (let k of String(metin).split(/\s+/)) {
      const deneme = sonuc.at(-1) ? `${sonuc.at(-1)} ${k}` : k;
      if (t.measureText(deneme).width <= genislik) { sonuc[sonuc.length - 1] = deneme; continue; }
      if (sonuc.at(-1)) sonuc.push('');
      while (t.measureText(k).width > genislik) {
        let n = k.length - 1;
        while (n > 1 && t.measureText(k.slice(0, n)).width > genislik) n -= 1;
        sonuc[sonuc.length - 1] = k.slice(0, n);
        sonuc.push('');
        k = k.slice(n);
      }
      sonuc[sonuc.length - 1] = k;
    }
    return sonuc;
  }
  function yeniSayfa() {
    const s = document.createElement('canvas');
    s.width = G; s.height = Y;
    t = s.getContext('2d');
    t.fillStyle = '#fff';
    t.fillRect(0, 0, G, Y);
    t.textBaseline = 'alphabetic';
    sayfalar.push(s);
    y = 130;
  }
  function tabloBasi() {
    yazi('İngilizce', X.kelime, y + 34, 27, 700, SOLUK);
    yazi('Anlamı', X.anlam, y + 34, 27, 700, SOLUK);
    y += 56;
  }

  yeniSayfa();
  const resim = new Image();
  resim.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="110" height="115" viewBox="-24 -26 48 50">${CIZIMLER[cicek]()}</svg>`)}`;
  await resim.decode();
  t.drawImage(resim, KENAR, y);
  const baslik = satirlar(ad, SAG - KENAR - 140, 56, 750);
  baslik.forEach((s, i) => yazi(s, KENAR + 140, y + 52 + i * 64, 56, 750, KOYU));
  y += Math.max(115, baslik.length * 64 + 44);
  yazi(`${kelimeler.length} kelime, ${tarih}`, KENAR + 140, y - 6, 28, 400, SOLUK);
  y += 18;
  cizgi(y, 6, renk);
  y += 12;
  tabloBasi();

  kelimeler.forEach((k, i) => {
    const kelime = satirlar(k.kelime, X.anlam - X.kelime - 40, 35, 750);
    const ornek = ornekler && k.ornek ? satirlar(k.ornek, X.anlam - X.kelime - 40, 28, 400) : [];
    const anlam = bosAnlam ? [] : satirlar(k.anlam, SAG - X.anlam - 16, 32, 400);
    const boy = Math.max(kelime.length * 46 + ornek.length * 40 + 44, anlam.length * 46 + 44, bosAnlam ? 130 : 0);
    if (y + boy > ALT) { yeniSayfa(); tabloBasi(); }
    cizgi(y, 2, CIZGI);
    if (bosAnlam) { t.fillStyle = CIZGI; t.fillRect(X.anlam - 20, y, 2, boy); }
    yazi(String(i + 1), X.no, y + 52, 31, 400, SOLUK);
    kelime.forEach((s, n) => yazi(s, X.kelime, y + 52 + n * 46, 35, 750, KOYU));
    ornek.forEach((s, n) => yazi(s, X.kelime, y + 50 + kelime.length * 46 + n * 40, 28, 400, SOLUK));
    anlam.forEach((s, n) => yazi(s, X.anlam, y + 52 + n * 46, 32, 400, KOYU));
    y += boy;
  });
  sayfalar.forEach((s, i) => {
    t = s.getContext('2d');
    t.textAlign = 'center';
    yazi(`${i + 1} / ${sayfalar.length}`, G / 2, Y - 70, 24, 400, SOLUK);
  });

  const resimler = await Promise.all(sayfalar.map((s) => new Promise((tamam) => s.toBlob(async (b) => tamam(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', 0.92))));
  return pdfDosyasi(resimler, G, Y);
}

// Her sayfası tek resim olan en yalın PDF dosyası
function pdfDosyasi(resimler, en, boy) {
  const parca = [], yer = [], kod = new TextEncoder();
  let uzunluk = 0;
  const ekle = (x) => { const b = typeof x === 'string' ? kod.encode(x) : x; parca.push(b); uzunluk += b.length; };
  const nesne = (no, ...icerik) => { yer[no] = uzunluk; ekle(`${no} 0 obj\n`); icerik.forEach(ekle); ekle('\nendobj\n'); };
  const cizim = 'q 595.28 0 0 841.89 0 0 cm /R Do Q';

  ekle('%PDF-1.4\n');
  nesne(1, '<< /Type /Catalog /Pages 2 0 R >>');
  nesne(2, `<< /Type /Pages /Count ${resimler.length} /Kids [${resimler.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  resimler.forEach((r, i) => {
    const n = 3 + i * 3;
    nesne(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents ${n + 1} 0 R /Resources << /XObject << /R ${n + 2} 0 R >> >> >>`);
    nesne(n + 1, `<< /Length ${cizim.length} >>\nstream\n${cizim}\nendstream`);
    nesne(n + 2, `<< /Type /XObject /Subtype /Image /Width ${en} /Height ${boy} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${r.length} >>\nstream\n`, r, '\nendstream');
  });
  const tablo = uzunluk;
  ekle(`xref\n0 ${yer.length}\n0000000000 65535 f \n${yer.slice(1).map((y) => `${String(y).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${yer.length} /Root 1 0 R >>\nstartxref\n${tablo}\n%%EOF`);
  const sonuc = new Uint8Array(uzunluk);
  let i = 0;
  for (const p of parca) { sonuc.set(p, i); i += p.length; }
  return sonuc;
}
