// Ana ekran widget'larının bilgisi (yalnızca Android). Görünüşlerini Widget.java çizer; dokunuşlar da buraya gelir.
const WIDGET_RENK = ['zemin', 'murekkep', 'soluk', 'acik', 'dugme'];

// Üç widget'ta yazacakların hepsi; resimler hariç
function widgetBilgi(veri, s, t = new Date()) {
  const gun = gunAnahtari(t), saat = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`, g = t.getDay();
  const bugunku = (d) => d.filter((x) => x.gun === gun);
  const cicek = bugunku(veri.pomodorolar);
  const dk = [...cicek, ...bugunku(veri.calismalar)].reduce((n, x) => n + x.dk, 0);
  const bitti = veri.programBitti[gun] || [];
  const sirada = bolumAcik(veri, 'program') && veri.program.filter((p) => p.gunler.includes(g) && p.saat >= saat && !bitti.includes(p.id)).sort((a, b) => a.saat.localeCompare(b.saat))[0];
  const calisma = s.mod === 'calisma', isaret = veri.aliskanlikIsaret[gun] || {};
  return {
    gun,
    bugun: {
      sure: dk < 60 ? `${dk} dk` : `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}`,
      cicek: cicek.length ? `${cicek.length} çiçek, bugün` : 'Bugün ilk çiçeğin bekliyor',
      sirada: sirada ? `${sirada.saat} ${sirada.baslik}` : '',
    },
    sayac: {
      durum: s.durum, bitis: s.bitis, kalan: s.kalan,
      baslik: calisma ? (s.is || `${CICEK_ADI[cicekTuru(s)]} büyüyor`) : s.mod === 'mola' ? 'Kısa mola' : 'Uzun mola',
      dugme: s.durum === 'calisiyor' ? 'Duraklat' : s.durum === 'duraklatildi' ? 'Devam et' : calisma ? 'Pomodoro başlat' : 'Molayı başlat',
      komut: s.durum === 'calisiyor' ? 'duraklat' : 'baslat',
    },
    isler: [...veri.yapilacaklar.filter((y) => !y.bitti && y.gun <= gun).sort((a, b) => a.gun.localeCompare(b.gun)), ...veri.yapilacaklar.filter((y) => y.bitti === gun)]
      .map((y) => ({ id: y.id, is: y.is, bitti: !!y.bitti })),
    aliskanlik: veri.aliskanliklar.filter((a) => a.gunler.includes(g)).map((a) => {
      const n = isaret[a.id] || 0;
      return { id: a.id, ad: a.ad, n, hedef: a.hedef, tamam: n >= a.hedef, renk: KAPAKLAR[a.renk] || KAPAKLAR.yaprak, simge: SIMGELER[a.simge] ? a.simge : 'yildiz' };
    }),
  };
}

// ---------- Resimler ----------
const widgetResim = new Map(); // çizim -> PNG; aynı buket yeniden çizilmesin
async function svgPng(svg, en, boy) {
  const anahtar = `${en}|${svg}`;
  if (widgetResim.has(anahtar)) return widgetResim.get(anahtar);
  const r = new Image(), t = document.createElement('canvas');
  r.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await r.decode();
  t.width = en; t.height = boy;
  t.getContext('2d').drawImage(r, 0, 0, en, boy);
  const png = t.toDataURL('image/png').split(',')[1];
  if (widgetResim.size > 40) widgetResim.clear();
  widgetResim.set(anahtar, png);
  return png;
}

let widgetZaman = 0, widgetSira = 0;
// Kayıt ya da sayaç değiştikçe çağrılır; arka arkaya değişiklikler tek çizimde toplanır
function widgetYenile() {
  if (!cekirdek || !Yerel.widgetVar?.()) return;
  clearTimeout(widgetZaman);
  widgetZaman = setTimeout(async () => {
    const sira = ++widgetSira;
    try {
      const b = widgetBilgi(veri, cekirdek.durum());
      document.documentElement.dataset.tema = temaBul(veri.ayar);
      const stil = getComputedStyle(document.documentElement), renk = (ad) => stil.getPropertyValue(`--${ad}`).trim();
      b.renk = Object.fromEntries(WIDGET_RENK.map((ad) => [ad, renk(ad)]));
      const buket = buketCiz(veri.pomodorolar.filter((p) => p.gun === b.gun)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="362" ').replace(/var\(--([a-z-]+)\)/g, (_, ad) => renk(ad));
      b.buket = await svgPng(buket, 300, 362);
      b.simgeler = {};
      for (const { simge } of b.aliskanlik) b.simgeler[simge] ||= await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="#fff" color="#fff">${SIMGELER[simge][1]}</svg>`, 96, 96);
      if (sira === widgetSira) Yerel.widgetlar(JSON.stringify(b)); // bu arada daha yenisi istendiyse eskisi gösterilmesin
    } catch (h) { console.error('Widget hazırlanamadı:', h.message); }
  }, 60);
}

// ---------- Widget'taki dokunuşlar (Alarm.java) ----------
function widgetIs(id) {
  if (!veri.yapilacaklar.some((y) => y.id === id)) return;
  cekirdek.degistir('yapilacaklar', veri.yapilacaklar.map((y) => (y.id === id ? { ...y, bitti: y.bitti ? '' : gunAnahtari() } : y)));
  yolla('veri', veri);
}
function widgetAliskanlik(id) {
  const a = veri.aliskanliklar.find((x) => x.id === id), gun = gunAnahtari();
  if (!a) return;
  const n = veri.aliskanlikIsaret[gun]?.[id] || 0;
  cekirdek.degistir('aliskanlikIsaret', { ...veri.aliskanlikIsaret, [gun]: { ...veri.aliskanlikIsaret[gun], [id]: n >= a.hedef ? 0 : n + 1 } });
  yolla('veri', veri);
}

if (typeof module !== 'undefined') module.exports = { widgetBilgi };
