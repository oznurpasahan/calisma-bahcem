// Bahçem: yılın her günü için bir çiçek, haftalık özet, gezilebilen bahçe ve 100 parçalık koleksiyon.
let bahceYili = new Date().getFullYear();
let koleksiyonTuru = 'cicek'; // açık olan koleksiyon bölümü
let gezintiYeri = 0;          // uzun bahçede kalınan yer
let ozetHaftasi = 0; // 0: bu hafta, -1: geçen hafta
const DURAKLAR = [1, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
const cicekCiz = (tur) => `<svg viewBox="-24 -26 48 50" aria-hidden="true">${CIZIMLER[tur]()}</svg>`;
const sayKez = (dizi) => { const s = {}; for (const x of dizi) s[x] = (s[x] || 0) + 1; return s; };

function enUzunSeri(gunler) {
  let enUzun = 0, n = 0, once = '';
  for (const g of [...gunler].sort()) { n = once && gunEkle(once, 1) === g ? n + 1 : 1; enUzun = Math.max(enUzun, n); once = g; }
  return enUzun;
}
function bahceAyi(ay, gunler, yil = bahceYili) {
  const ilk = `${yil}-${String(ay + 1).padStart(2, '0')}-01`, bosluk = (tarih(ilk).getDay() + 6) % 7, adet = new Date(yil, ay + 1, 0).getDate();
  let toplam = 0, icerik = '';
  for (let i = 0; i < adet; i++) {
    const g = gunEkle(ilk, i), p = gunler[g] || [], x = ((i + bosluk) % 7) * 24 + 12, y = Math.floor((i + bosluk) / 7) * 24 + 12;
    toplam += p.length;
    if (g === bugun()) icerik += `<circle cx="${x}" cy="${y}" r="11.500" fill="var(--sahne)"/>`;
    if (!p.length) { icerik += `<circle cx="${x}" cy="${y}" r="2.500" fill="var(--${g > bugun() ? 'acik' : 'cizgi'})"/>`; continue; }
    // O gün en çok açan çiçek; çok çalışılan gün daha büyük
    const tur = Object.entries(sayKez(p.map(cicekTuru))).sort((a, b) => b[1] - a[1])[0][0];
    const boy = p.length >= 6 ? 0.58 : p.length >= 4 ? 0.5 : p.length >= 2 ? 0.41 : 0.32;
    icerik += `<g data-is="bahceGun" data-gun="${g}" style="cursor:pointer"><title>${gunYaz(g)}: ${p.length} çiçek</title><rect x="${x - 12}" y="${y - 12}" width="24" height="24" fill="transparent"/><use href="#b-${tur}" transform="translate(${x} ${y}) scale(${boy})"/></g>`;
  }
  const ad = tarih(ilk).toLocaleDateString('tr-TR', { month: 'long' });
  return `<div><div class="satir arada"><h3>${ad}</h3><span class="kucuk soluk">${toplam || ''}</span></div><svg viewBox="0 0 168 144" role="group" aria-label="${ad}, ${toplam} çiçek">${icerik}</svg></div>`;
}

function haftaVerisi(bas, son) {
  const icinde = (d) => d.filter((x) => x.gun >= bas && x.gun <= son);
  const cicek = icinde(veri.pomodorolar);
  let gereken = 0, yapilan = 0;
  for (let g = bas; g <= son; g = gunEkle(g, 1)) for (const a of veri.aliskanliklar) { const t = aliskanlikTamam(a, g); if (t || aliskanlikGunu(a, g)) gereken += 1; if (t) yapilan += 1; }
  return { cicek, dk: topla(cicek, 'dk') + topla(icinde(veri.calismalar), 'dk'), kelime: icinde(veri.kelimeler).length,
    harcama: topla(icinde(veri.harcamalar), 'tutar'), is: veri.yapilacaklar.filter((y) => y.bitti >= bas && y.bitti <= son).length, gereken, yapilan };
}
function haftalikOzet() {
  const bas = gunEkle(haftaBasi(), ozetHaftasi * 7), tamSon = gunEkle(bas, 6), son = tamSon > bugun() ? bugun() : tamSon;
  // Hafta bitmediyse geçen haftanın aynı gününe kadar olan kısmıyla karşılaştırılır
  const b = haftaVerisi(bas, son), o = haftaVerisi(gunEkle(bas, -7), gunEkle(son, -7));
  const fark = (n, yaz) => (n === 0 ? 'öncekiyle aynı' : `öncekinden ${yaz(Math.abs(n))} ${n > 0 ? 'fazla' : 'az'}`);
  const kutu = (deger, ad, f) => `<div><strong>${deger}</strong><span>${ad}</span><span class="kucuk">${f}</span></div>`;
  const sayi = (n) => n;
  return `<section class="kart uzun" data-s="hafta"><h2>${ozetHaftasi === 0 ? 'Bu haftan' : ozetHaftasi === -1 ? 'Geçen haftan' : 'Haftalık özet'}</h2>
    <p class="kucuk">${gunYaz(bas)} – ${gunYaz(tamSon)}${son < tamSon ? '. Fark, geçen haftanın aynı gününe kadar hesaplanır.' : ''}</p>
    <div class="hafta-ozet">${buketCiz(b.cicek.slice(-24))}<div class="ozet">
      ${kutu(sureYaz(b.dk), 'çalışma', fark(b.dk - o.dk, sureYaz))}${kutu(b.cicek.length, 'çiçek', fark(b.cicek.length - o.cicek.length, sayi))}
      ${acikMi('defterler') ? kutu(b.kelime, 'yeni kelime', fark(b.kelime - o.kelime, sayi)) : ''}${acikMi('yapilacaklar') ? kutu(b.is, 'biten iş', fark(b.is - o.is, sayi)) : ''}
      ${acikMi('para') ? kutu(para(b.harcama), 'harcama', fark(Math.round((b.harcama - o.harcama) * 100) / 100, para)) : ''}
      ${b.gereken && acikMi('aliskanliklar') ? kutu(`%${Math.round((b.yapilan / b.gereken) * 100)}`, 'alışkanlık', `${b.gereken} işaretten ${b.yapilan}`) : ''}</div></div>
    <div class="satir"><button class="dugme sade kucuk" data-is="ozetHafta" data-n="-1">Önceki hafta</button>${ozetHaftasi ? '<button class="dugme sade kucuk" data-is="ozetHafta" data-n="1">Sonraki hafta</button>' : ''}</div></section>`;
}

// Koleksiyonun açık bölümü: çiçekler karışık renklerde, ötekiler kazanılma sırasıyla
function koleksiyonBolumu(sayim) {
  if (koleksiyonTuru === 'cicek') {
    const mevsimleri = (t) => Object.entries(MEVSIM_CICEK).filter(([, l]) => l.includes(t)).map(([m]) => TEMALAR[m].ad).join(', ');
    return `<p class="soluk">Hangi işi yaparsan yap, Pomodoro'da yetiştirdiğin her çiçek buraya eklenir. Soluk olanları henüz yetiştirmedin.</p>
      <ul class="koleksiyon">${Object.keys(CICEK_ADI).map((t) => `<li class="${sayim[t] ? '' : 'eksik'}">${cicekCiz(t)}<b>${CICEK_ADI[t]}</b><small>${sayim[t] ? `${sayim[t]} tane` : mevsimleri(t)}</small></li>`).join('')}</ul>`;
  }
  const t = KOLEKSIYON[koleksiyonTuru], p = siradakiParca(koleksiyonTuru);
  return `<p class="soluk">${t.nasil}</p>
    ${p ? `<div class="sirada">${parcaCiz(koleksiyonTuru, p.id)}<div><h3>Sıradaki: ${p.ad}</h3>${hedefOlcegi(p.sayi, p.esik, 'var(--vurgu)', (n) => `${n} ${t.birim}`)}
      <button class="dugme sade kucuk" data-is="git" data-ekran="${t.ekran}">${EKRANLAR[t.ekran].ad} sayfasına git</button></div></div>` : `<p><b>Hepsini kazandın.</b></p>`}
    <ul class="koleksiyon parcalar">${t.parcalar.map(([id, ad, esik]) => `<li class="${veri.koleksiyon[id] ? '' : 'eksik'}">${parcaCiz(koleksiyonTuru, id)}<b>${ad}</b><small>${veri.koleksiyon[id] ? gunYaz(veri.koleksiyon[id]) : `${esik} ${t.birim}`}</small></li>`).join('')}</ul>`;
}

EKRANLAR.bahcem = {
  ad: 'Bahçem',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><path d="M-10 12V-6M10 12V-2M0 12V-10" stroke="#6D9767" stroke-width="3"/><circle cx="-10" cy="-8" r="7" fill="#E79AA8"/><circle cx="-10" cy="-8" r="2.600" fill="#F7E3A1"/><circle cx="10" cy="-4" r="7" fill="#9B8DD2"/><circle cx="10" cy="-4" r="2.600" fill="#F7E3A1"/><circle cy="-14" r="7.500" fill="#F2C75C"/><circle cy="-14" r="2.800" fill="#B9782B"/><path d="M-21 11H21L17 21H-17Z" fill="#B9805A"/></svg>',
  // Bahçede bugüne kadar yetiştirdiğin her türden bir çiçek durur
  sahneCicek: () => [...new Map(veri.pomodorolar.map((p) => [cicekTuru(p), { ...p, is: '' }])).values()],
  sahne() {
    const n = veri.pomodorolar.length, seri = seriHesapla(veri.pomodorolar);
    return `<div><h1>Bahçem</h1><p>${n ? `${n} çiçek${seri ? `, ${seri} gün üst üste` : ''}` : 'İlk pomodoronu bitirince ilk çiçeğin burada açacak'}</p></div>`;
  },
  sekmeler: () => ({ bahce: 'Bahçen', koleksiyon: 'Koleksiyon', hafta: 'Haftan', yil: 'Yıl' }),
  ciz() {
    const gunler = gruplaGun(veri.pomodorolar), toplam = veri.pomodorolar.length;
    const yillar = Object.keys(gunler).map((g) => Number(g.slice(0, 4))), ilkYil = Math.min(...yillar, new Date().getFullYear());
    const sayim = sayKez(veri.pomodorolar.map(cicekTuru)), bulunan = Object.keys(sayim).length;
    const durak = DURAKLAR.find((d) => d > toplam) || Math.ceil((toplam + 1) / 1000) * 1000;
    const cicekSayisi = Object.keys(CICEK_ADI).length, sahip = (tur) => KOLEKSIYON[tur].parcalar.filter(([id]) => veri.koleksiyon[id]).length;
    const bolumler = [['cicek', 'Çiçekler', bulunan, cicekSayisi], ...Object.entries(KOLEKSIYON).filter(([, t]) => acikMi(t.ekran)).map(([k, t]) => [k, t.ad, sahip(k), t.parcalar.length])];
    if (!bolumler.some(([k]) => k === koleksiyonTuru)) koleksiyonTuru = 'cicek'; // bölümü kapatılmış
    const kazanilan = topla(bolumler.map((b) => ({ n: b[2] })), 'n'), tumu = topla(bolumler.map((b) => ({ n: b[3] })), 'n');
    return `
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.keys(sayim).map((t) => `<g id="b-${t}">${CIZIMLER[t]()}</g>`).join('')}</defs></svg>
      <div class="sutunlar uc">
      <section class="kart manset" data-s="bahce"><h2>${tumu} parçadan ${kazanilan} tanesi sende</h2>
      <div class="ozet">
        <div><strong>${toplam}</strong><span>toplam çiçek</span></div>
        <div><strong>${seriHesapla(veri.pomodorolar)} gün</strong><span>şu an üst üste</span></div>
        <div><strong>${enUzunSeri(Object.keys(gunler))} gün</strong><span>en uzun serin</span></div>
        <div><strong>${bulunan}/${cicekSayisi}</strong><span>çiçek türü</span></div>
      </div>
      <div><h3>Sıradaki durak: ${durak} çiçek</h3>${hedefOlcegi(toplam, durak, 'var(--vurgu)', (n) => n)}</div></section>
      ${haftalikOzet()}
      <section class="kart bu-ay" data-s="hafta"><h2>Bu ay</h2>${bahceAyi(new Date().getMonth(), gunler, new Date().getFullYear())}
        <p class="kucuk soluk">Bir güne dokunursan o günün buketi açılır. Çok çalıştığın günün çiçeği daha büyük olur.</p></section>
      </div>
      <section class="kart" data-s="bahce"><h2>Bahçende gezin</h2>
        <div class="gezinti" tabindex="0" role="region" aria-label="Bahçen, yana kaydırılır">${gezintiCiz(Object.keys(CICEK_ADI).filter((t) => sayim[t]), icerikEni())}</div>
        <p class="kucuk soluk">${kazanilan ? 'Kazandığın her parça burada yerini alır. Bahçe büyüdükçe yana kaydırarak gezebilirsin.' : `${['Çiçek yetiştirdikçe', acikMi('yapilacaklar') && 'iş bitirdikçe', acikMi('defterler') && 'kelime ekledikçe', acikMi('aliskanliklar') && 'alışkanlıklarını tamamladıkça'].filter(Boolean).join(', ')} burası dolar.`}</p></section>
      <section class="kart" id="koleksiyon" data-s="koleksiyon"><h2>Koleksiyonun</h2>
        <div class="satir kol-sekme" role="group" aria-label="Koleksiyon bölümleri">${bolumler.map(([k, ad, n, m]) => `<button data-is="koleksiyonTuru" data-tur="${k}" aria-pressed="${k === koleksiyonTuru}"><b>${ad}</b><small>${n}/${m}</small></button>`).join('')}</div>
        ${koleksiyonBolumu(sayim)}</section>
      <section class="kart" data-s="yil"><div class="satir arada"><h2>${bahceYili} bahçen</h2><div class="satir">
          ${bahceYili > ilkYil ? `<button class="dugme sade kucuk" data-is="bahceYil" data-n="-1">${bahceYili - 1}</button>` : ''}${bahceYili < new Date().getFullYear() ? `<button class="dugme sade kucuk" data-is="bahceYil" data-n="1">${bahceYili + 1}</button>` : ''}</div></div>
        <div class="bahce-yil">${Array.from({ length: 12 }, (_, i) => bahceAyi(i, gunler)).join('')}</div></section>`;
  },
  // Sayfa yeniden çizilince uzun bahçe başa sarmasın
  sonra() {
    const g = document.querySelector('.gezinti');
    g.scrollLeft = gezintiYeri;
    g.onscroll = () => { gezintiYeri = g.scrollLeft; };
  },
};
EYLEM.koleksiyonTuru = (d) => { koleksiyonTuru = d.tur; ciz(); document.querySelector('.kol-sekme [aria-pressed=true]').focus({ preventScroll: true }); };
EYLEM.koleksiyonAc = (d) => { koleksiyonTuru = d.tur; EYLEM.git({ ekran: 'bahcem', sekme: 'koleksiyon' }); };
EYLEM.bahceYil = (d) => { bahceYili += Number(d.n); ciz(); };
EYLEM.ozetHafta = (d) => { ozetHaftasi = Math.min(0, ozetHaftasi + Number(d.n)); ciz(); };
EYLEM.bahceGun = (d) => {
  const p = veri.pomodorolar.filter((x) => x.gun === d.gun), kutu = document.getElementById('gun-buketi');
  kutu.innerHTML = `<div class="ic"><h2 id="gun-buketi-baslik">${gunYaz(d.gun, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>${buketCiz(p)}
    <p>${p.length} çiçek, ${sureYaz(topla(p, 'dk'))}</p><div class="satir"><button class="dugme" data-is="bahceGit" data-gun="${d.gun}">O güne git</button><button class="dugme sade" data-is="bahceKapat">Kapat</button></div></div>`;
  kutu.showModal();
};
EYLEM.bahceKapat = () => document.getElementById('gun-buketi').close();
EYLEM.bahceGit = (d) => { EYLEM.bahceKapat(); seciliGun = d.gun; EYLEM.git({ ekran: 'bugun' }); };
