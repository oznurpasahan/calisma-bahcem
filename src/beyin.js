// Android'de main.js'in yaptığı iş: kayıtları, sayacı ve eşitlemeyi yöneten görünmez sayfa.
// Ekranlar buraya kopru-android.js üzerinden istek yollar. "Yerel", Android uygulamasının sunduğu nesnedir (Yerel.java).
let veri, cekirdek, hesap, dunya;

// ---------- Android'e bağlanan işlevler ----------
const httpBekleyen = new Map();
let httpNo = 0;
function httpCevap(no, durum, govde) {
  httpBekleyen.get(no)?.(durum, govde);
  httpBekleyen.delete(no);
}
// fetch gibi davranır; istek Android tarafından yapılır
const istek = (adres, { method = 'GET', headers = {}, body = '' } = {}) => new Promise((tamam, hata) => {
  const no = ++httpNo;
  httpBekleyen.set(no, (durum, govde) => {
    if (!durum) hata(new Error('bağlantı yok'));
    else tamam({ ok: durum >= 200 && durum < 300, status: durum, json: async () => JSON.parse(govde) });
  });
  Yerel.http(no, adres, method, JSON.stringify(headers), body);
});

function yolla(kanal, icerik = null) {
  Yerel.yayin(kanal, JSON.stringify(icerik));
  if (kanal === 'sayac') sayacDegisti(icerik);
}
function bildir(baslik, metin) {
  Yerel.bildirim(baslik, metin);
  yolla('bildirim', { baslik, metin });
}
function diskeYaz() {
  Yerel.yaz('veriler.json', JSON.stringify(veri));
  // Tamamlanan program ya da yeni saat, kurulmuş alarmları değiştirir
  Yerel.hatirlatmalar(JSON.stringify(siradakiHatirlatmalar(veri).slice(0, 80)));
  widgetYenile();
}

// Bildirimdeki geri sayım yalnızca sayacın hali değişince yenilenir, saniyeleri Android sayar
let sayacImza = '';
function sayacDegisti(s) {
  const imza = [s.mod, s.durum, s.bitis, s.toplam, s.tur, s.etiket, s.secim, s.is].join('|');
  if (imza === sayacImza) return;
  sayacImza = imza;
  Yerel.yaz('sayac.json', JSON.stringify(cekirdek.sayacSakla()));
  const baslik = s.mod === 'calisma' ? `${CICEK_ADI[cicekTuru(s)]} büyüyor` : s.mod === 'mola' ? 'Kısa mola' : 'Uzun mola';
  Yerel.sayacBildir(JSON.stringify({ durum: s.durum, bitis: s.bitis, kalan: s.kalan, baslik, metin: s.mod === 'calisma' ? s.is : '' }));
  widgetYenile();
}

// ---------- Ekranlardan gelen istekler ----------
const KOMUT = {
  veriAl: () => ({ veri, sayac: cekirdek.durum() }),
  degistir(alan, deger) {
    cekirdek.degistir(alan, deger);
  },
  kelimeEkle: (b) => cekirdek.kelimeEkle(b),
  defterSec: (id) => cekirdek.defterSec(id),
  sayac: (komut, bilgi) => cekirdek.sayacKomut(komut, bilgi),
  tik: () => cekirdek.tik(),
  dunya: (tur, bilgi) => dunya.getir(tur, bilgi),
  hesap(komut, bilgi = {}) {
    if (komut === 'giris') return hesap.giris(bilgi.eposta, bilgi.parola);
    if (komut === 'cikis') return hesap.cikis();
    if (komut === 'baglan') return hesap.baglan(bilgi);
    if (komut === 'ayir') return hesap.ayir();
    if (komut === 'simdi') { hesap.simdi(); return undefined; }
    return hesap.durum();
  },
  gorundu() { cekirdek.tik(); hesap.simdi(); },
  deneBildirim: () => bildir('Bildirimler çalışıyor', 'Program saatlerin geldiğinde böyle haber vereceğim.'),
};
async function beyinIstek(sayfa, no, komut, bilgi) {
  let sonuc;
  try { sonuc = await KOMUT[komut](...bilgi); } catch (h) { console.error('İstek yapılamadı:', komut, h); }
  Yerel.cevap(sayfa, no, JSON.stringify(sonuc ?? null));
}
// Bitiş alarmı ve bildirimdeki düğmeler (Alarm.java)
const beyinTik = () => { cekirdek.tik(); };
// Uygulamadan çıkıldı: sayaç başlamışsa küçük pencere açılsın (tablette, izin verildiyse)
window.uygulamaGizlendi = () => { if (cekirdek.sayac.durum !== 'hazir' && veri.ayar.miniKendi) Yerel.miniKendiliginden?.(); };
const beyinSayac = (komut) => cekirdek.sayacKomut(komut);

// ---------- Başlangıç ----------
function kayitOku() {
  for (const ad of ['veriler.json', 'yedek.json']) {
    const yazi = Yerel.oku(ad);
    if (!yazi) continue;
    try {
      const v = veriTamamla(JSON.parse(yazi));
      if (ad === 'veriler.json') Yerel.yaz('yedek.json', yazi);
      return v;
    } catch (h) {
      console.error('Kayıt okunamadı:', ad, h.message);
      Yerel.yaz('bozuk.json', yazi);
    }
  }
  return veriTamamla();
}
(async () => {
  veri = kayitOku();
  dunya = kaynakKur(istek);
  cekirdek = cekirdekKur({ veri, kaydet: () => { diskeYaz(); hesap.degisti(); }, yolla, bildir });
  hesap = esitlemeKur({
    ayar: JSON.parse(Yerel.oku('baglanti.json') || '{}'), istek,
    ayarYaz: async (a) => Yerel.yaz('baglanti.json', a ? JSON.stringify(a) : ''),
    oturumOku: async () => JSON.parse(Yerel.oku('oturum.json') || 'null'),
    oturumYaz: async (o) => Yerel.yaz('oturum.json', o ? JSON.stringify(o) : ''),
    veriAl: () => veri,
    kaydet: (alinan) => { diskeYaz(); cekirdek.esitlendi(alinan); },
    bildir: (d) => yolla('hesap', d),
  });
  const eskiSayac = Yerel.oku('sayac.json');
  if (eskiSayac) try { cekirdek.sayacGeriAl(JSON.parse(eskiSayac)); } catch (h) { console.error('Sayaç geri alınamadı:', h.message); }
  cekirdek.ayarYenile();
  cekirdek.tik(); // telefon kapalıyken biten sayaç
  diskeYaz();
  Yerel.beyinHazir();
  widgetYenile();
  hesap.basla();
})();
