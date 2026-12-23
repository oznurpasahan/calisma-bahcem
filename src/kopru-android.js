// Android'de preload.js'in karşılığı: ekranlarla beyin.js arasındaki köprü. Bilgisayarda hiçbir şey yapmaz.
if (!window.kopru) {
  const bekleyen = new Map(), dinleyen = {};
  let no = 0, son = null;
  const bekle = (yolla) => new Promise((tamam) => { bekleyen.set(++no, tamam); yolla(no); });
  const sor = (komut, ...bilgi) => bekle((n) => Yerel.iste(n, komut, JSON.stringify(bilgi)));
  const dagit = (kanal, icerik) => (dinleyen[kanal] || []).forEach((islev) => islev(icerik));

  window.yerelCevap = (n, deger) => { bekleyen.get(n)?.(deger); bekleyen.delete(n); };
  window.yerelYayin = (kanal, icerik) => {
    if (kanal === 'sayac') son = icerik;
    dagit(kanal, icerik);
  };
  // Saniyeler ekranda sayılır; süre bitince beyne haber verilir
  setInterval(() => {
    if (son?.durum !== 'calisiyor' || document.hidden) return;
    son = { ...son, kalan: Math.max(0, son.bitis - Date.now()) };
    dagit('sayac', son);
    if (!son.kalan) sor('tik');
  }, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sor('gorundu'); });

  window.kopru = {
    cihaz: 'android',
    veriAl: async () => { const v = await sor('veriAl'); son = v.sayac; return v; },
    degistir: (alan, deger) => sor('degistir', alan, deger),
    dunya: (tur, bilgi) => sor('dunya', tur, bilgi),
    hesap: (komut, bilgi) => sor('hesap', komut, bilgi),
    kelimeEkle: (bilgi) => sor('kelimeEkle', bilgi),
    defterSec: (id) => sor('defterSec', id),
    sayac: (komut, bilgi) => sor('sayac', komut, bilgi),
    deneBildirim: () => sor('deneBildirim'),
    soyle: (metin) => bekle((n) => Yerel.soyle(n, metin)),
    async kelimePdf(bilgi) {
      try {
        const ad = `${bilgi.ad.replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ').trim() || 'Kelimeler'} - ${bugun()}.pdf`;
        const bayt = await kelimePdfCiz(bilgi);
        let yazi = '';
        for (let i = 0; i < bayt.length; i += 32768) yazi += String.fromCharCode(...bayt.subarray(i, i + 32768));
        Yerel.paylas(ad, btoa(yazi));
        return { durum: 'paylasildi' };
      } catch (h) {
        console.error('PDF yapılamadı:', h);
        return { durum: 'hata', mesaj: 'Beklenmeyen bir sorun oldu.' };
      }
    },
    // Tablette üstte duran küçük pencereler. Telefonda ve eski APK'da "yok" döner.
    pencereDurumu: () => (Yerel.pencereDurumu ? Yerel.pencereDurumu() : 'yok'),
    miniGoster: () => Yerel.pencereAc('mini'),
    miniGizle: () => Yerel.pencereKapat('mini'),
    miniSurukle() {}, // taşımayı Android yapar (Pencere.java)
    hizliAc: () => Yerel.pencereAc('hizli'),
    hizliKapat: () => Yerel.pencereKapat('hizli'),
    anaAc: () => Yerel.anaAc(),
    widgetEkle: (tur) => (Yerel.widgetEkle ? Yerel.widgetEkle(tur) : false), // eski APK'da yok
    dinle: (kanal, islev) => { (dinleyen[kanal] ||= []).push(islev); },
  };

  // Üst ve alt sistem çubukları temanın renginde olsun
  new MutationObserver(() => {
    if (typeof SAHNE_RENK === 'undefined') return; // küçük pencereler
    const s = getComputedStyle(document.documentElement);
    Yerel.renk(SAHNE_RENK[document.documentElement.dataset.tema].gok, s.getPropertyValue('--zemin').trim());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });

  // Geri tuşu: açık pencereyi, sonra defteri ya da ayar konusunu kapatır, sonra Bugün'e döner; orada uygulama arkaya geçer
  window.geriTus = () => {
    const pencere = document.querySelector('dialog[open]');
    if (pencere) { pencere.close(); return true; }
    if (aktif === 'defterler' && acikDefter) { EYLEM.defterKapat(); return true; }
    if (aktif === 'ayarlar' && acikAyar && innerWidth <= 640) { EYLEM.ayarKapat(); return true; }
    if (aktif === 'kurulum') return false;
    if (aktif !== 'bugun') { EYLEM.git({ ekran: 'bugun' }); return true; }
    return false;
  };
}
