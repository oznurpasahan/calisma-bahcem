// Dünya: dönen küre, ülke ve şehir bilgisi, canlı gökyüzü, İngilizce metin, seyahat hedefi.
const ULKE = Object.fromEntries(ULKELER.map((u) => [u.kod, u]));
const ULKE_ID = Object.fromEntries(ULKELER.map((u) => [u.id, u]));
const KARA_KABA = topojson.feature(SINIR_KABA, SINIR_KABA.objects.countries).features;
const KARA_INCE = topojson.feature(SINIR_INCE, SINIR_INCE.objects.countries).features;
const WIKI_AD = { GE: 'Georgia (country)', TR: 'Turkey', MK: 'North Macedonia', CD: 'Democratic Republic of the Congo', CG: 'Republic of the Congo', FM: 'Federated States of Micronesia' };

let yer = null;           // { ulke, sehir, hava, metin, cevrimdisi }
let secilenKelime = null; // { kelime, cumle, anlam }
const kure = { don: [-32, -34], buyut: 1, ucus: null, surukle: null };

// Çiçek açan her gün biter bitmez bir ülkeye çiçek dikme hakkı verir
const kesifHakki = () => new Set(veri.pomodorolar.map((p) => p.gun).filter((g) => g < bugun())).size - veri.dunya.kesifler.length;
const sayiYaz = (n) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyon` : n.toLocaleString('tr-TR'));
const bayrak = (kod, sinif = '') => `<img class="bayrak ${sinif}" src="../node_modules/flag-icons/flags/4x3/${kod.toLowerCase()}.svg" alt="">`;
const yerSaati = (tz) => (tz ? new Date().toLocaleTimeString('tr-TR', { timeZone: tz, hour: '2-digit', minute: '2-digit' }) : '');
const yerTz = () => yer.hava?.tz || yer.sehir?.tz || yer.ulke.tz;

function saatFarki(tz) {
  const dk = (z) => { const p = new Date(new Date().toLocaleString('en-US', z ? { timeZone: z } : {})); return p.getTime() / 60000; };
  const fark = Math.round((dk(tz) - dk()) / 15) / 4;
  return fark === 0 ? 'Seninle aynı saatte' : `Senden ${Math.abs(fark).toLocaleString('tr-TR')} saat ${fark > 0 ? 'ileride' : 'geride'}`;
}

// ---------- Ekran ----------
EKRANLAR.dunya = {
  ad: 'Dünya',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><circle r="19" fill="#7DBBDD"/><path d="M-15 -11C-9 -20 1 -19 2 -13C2 -7 -7 -8 -7 -2C-7 4 -15 3 -18 -2ZM4 -3C11 -8 18 -5 18 1C17 10 9 15 6 13C2 9 7 5 4 2ZM-9 8C-3 6 0 11 -3 18C-9 17 -12 13 -9 8Z" fill="#6FA56B"/></svg>',
  sahne: () => '<div><h1>Dünya</h1><p>Küreyi çevir, bir ülkeye tıkla ya da ülke veya şehir ara.</p></div>',
  sekmeler: () => ({ kesfet: 'Keşfet', seyahat: 'Seyahatlerin' }),
  ciz() {
    const hak = kesifHakki(), kesif = veri.dunya.kesifler;
    return `
      <div class="sutunlar gezi">
        <section class="kart kure-kutu" data-s="kesfet">
          <div class="ara-kutu"><input id="yer-ara" type="search" autocomplete="off" placeholder="Japonya, Paris, İzmir..." aria-label="Ülke veya şehir ara"><div id="yer-sonuc"></div></div>
          <canvas id="kure" role="img" aria-label="Döndürülebilen dünya küresi"></canvas>
          <div class="satir" style="justify-content:center"><button class="dugme sade kucuk" data-is="kureYakin" data-n="1.5">Yaklaş</button><button class="dugme sade kucuk" data-is="kureYakin" data-n="0.66">Uzaklaş</button><button class="dugme sade kucuk" data-is="rastgeleUlke">Beni bir yere götür</button></div>
        </section>
        <div class="sutun" data-s="kesfet">${yer ? `${this.yerKarti()}${this.yerPlani(hak)}` : this.karsilama()}</div>
        <div class="sutun" data-s="seyahat">${this.hedefListesi()}
          <section class="kart"><h2>Çiçek diktiğin ülkeler</h2>
            ${kesif.length ? `<div class="satir">${kesif.map((k) => `<button class="dugme sade kucuk satir cicekli-ulke" data-is="yerSec" data-kod="${k.kod}"><svg viewBox="-24 -26 48 50" width="22" height="22" aria-hidden="true">${CIZIMLER[k.tur]()}</svg>${guvenli(ULKE[k.kod].ad)}</button>`).join('')}</div>` : ''}
            <p class="kucuk soluk">${kesif.length ? `${kesif.length} ülkeye çiçek diktin. ` : ''}${hak > 0 ? `${hak} ülkeye daha çiçek dikebilirsin.` : 'Buket yaptığın her gün, ertesi gün bir ülkeye çiçek dikme hakkı verir.'}</p>
          </section>
        </div>
      </div>
      ${yer ? this.metinBolumu() : ''}`;
  },
  hedefListesi() {
    const { hedefler } = veri.dunya;
    return hedefler.length && acikMi('para') ? `<section class="kart"><h2>Seyahat hedeflerin</h2><ul class="liste">${hedefler.map((h) => `<li>${bayrak(h.kod, 'mini')}<button class="esnek" style="background:none;text-align:left;font-weight:650" data-is="yerSec" data-kod="${h.kod}">${guvenli(h.ad)}</button><span class="kucuk soluk">${para(hedefBirikeni(h.id))} / ${para(h.tutar)}</span></li>`).join('')}</ul></section>` : '';
  },
  karsilama() {
    return `<section class="kart yer-bilgi"><h2>Nereye gidelim?</h2><p>Seçtiğin yerin bayrağı, saati, parası ve şu anki gökyüzü burada görünür. Altında da kısa bir İngilizce metin çıkar.</p>
      <div class="satir">${['JP', 'IT', 'NO', 'BR', 'NZ'].map((k) => `<button class="dugme sade kucuk satir" data-is="yerSec" data-kod="${k}">${bayrak(k, 'mini')}${ULKE[k].ad}</button>`).join('')}</div></section>`;
  },
  yerKarti() {
    const { ulke: u, sehir: s } = yer;
    const satir = (ad, deger) => (deger ? `<dt>${ad}</dt><dd>${deger}</dd>` : '');
    return `
      <section class="kart yer-bilgi"><div class="satir" style="flex-wrap:nowrap">${bayrak(u.kod)}<div class="esnek"><h2 style="font-size:1.5rem">${guvenli(s ? s.ad : u.ad)}</h2><p class="soluk">${s ? `${s.bolge && s.bolge !== s.ad ? `${guvenli(s.bolge)}, ` : ''}${guvenli(u.ad)}` : guvenli(u.kita || '')}</p></div>
        <button class="dugme sade kucuk" data-is="yerKapat">Kapat</button></div>
        <div class="gokyuzu" id="gokyuzu"></div>
        <dl class="kunye">
          ${s ? satir('Şehir nüfusu', s.nufus ? sayiYaz(s.nufus) : '') : satir('Başkent', guvenli(u.baskent))}
          ${satir('Dil', guvenli(u.diller.slice(0, 4).join(', ')))}
          ${satir('Para', guvenli(u.para.map((p) => `${p.ad}${p.simge ? ` (${p.simge})` : ''}`).slice(0, 2).join(', ')))}
          ${satir(s ? 'Ülke nüfusu' : 'Nüfus', u.nufus ? `${sayiYaz(u.nufus)} <span class="kucuk soluk">(${u.nufusYil})</span>` : '')}
          ${satir('Yüzölçümü', u.alan > 0 ? `${u.alan.toLocaleString('tr-TR')} km²` : '')}
        </dl></section>`;
  },
  yerPlani(hak) {
    const { ulke: u } = yer, hedef = veri.dunya.hedefler.find((h) => h.kod === u.kod), dikili = veri.dunya.kesifler.find((k) => k.kod === u.kod);
    if (!acikMi('para') && !dikili && hak < 1) return '';
    return `<section class="kart">
        ${!acikMi('para') ? '' : hedef ? `<div class="satir arada"><h2>${guvenli(u.ad)} için birikimin</h2><button class="simge" data-is="hedefSil" data-id="${hedef.id}" aria-label="Seyahat hedefini sil" title="Hedefi sil">✕</button></div>
          ${hedefOlcegi(hedefBirikeni(hedef.id), hedef.tutar, 'var(--dugme)', para)}<div><button class="dugme" data-is="seyahatBirik" data-id="${hedef.id}">Para ayır</button></div>`
          : `<h2>Buraya gitmek ister misin?</h2><form id="f-seyahat" data-form="seyahat" class="satir"><input class="esnek" type="number" name="tutar" min="1" step="1" required placeholder="Ne kadar gerekir? (${paraSimgesi(veri)})" aria-label="Seyahat için gereken tutar"><button class="dugme">Hedef yap</button></form>`}
        ${dikili ? `<div class="satir"><svg viewBox="-24 -26 48 50" width="34" height="34" aria-hidden="true">${CIZIMLER[dikili.tur]()}</svg><span>${gunYaz(dikili.gun)} günü buraya ${CICEK_ADI[dikili.tur].toLocaleLowerCase('tr')} diktin.</span></div>`
          : hak > 0 ? `<div><button class="dugme sade" data-is="cicekDik">Buraya çiçek dik</button></div>` : ''}
      </section>`;
  },
  metinBolumu: () => '<section class="kart" id="metin-kutu" data-s="kesfet"></section>',
  sonra() {
    kureKur();
    if (yer) { havaGoster(); metinGoster(); }
  },
};

// ---------- Yer seçimi ----------
function yerSec(ulke, sehir = null) {
  const bu = (yer = { ulke, sehir, hava: null, metin: undefined, cevrimdisi: false });
  secilenKelime = null;
  acikSekme = 'kesfet';
  const konum = sehir?.konum || ulke.konum;
  const hedef = sehir ? konum : ulke.merkez;
  kureUc([-hedef[1], -hedef[0]], Math.min(5, Math.max(sehir ? 3.4 : 1.2, 1.6 * Math.sqrt(3e6 / Math.max(ulke.alan, 1)))));
  ciz({ temiz: true });
  kap.scrollTop = 0;

  const guncelMi = () => yer === bu && aktif === 'dunya';
  kopru.dunya('hava', { konum }).then((y) => {
    if (y.hata) bu.cevrimdisi = true; else bu.hava = y.sonuc;
    if (guncelMi()) havaGoster();
  });
  (async () => {
    let y = await kopru.dunya('metin', sehir ? { sehirId: sehir.id, konum } : { baslik: WIKI_AD[ulke.kod] || ulke.en });
    if (sehir && !y.hata && !y.sonuc) y = await kopru.dunya('metin', { baslik: WIKI_AD[ulke.kod] || ulke.en });
    bu.metin = y.sonuc || null;
    if (guncelMi()) metinGoster();
  })();
}
EYLEM.yerSec = (d) => yerSec(ULKE[d.kod]);
EYLEM.yerKapat = () => { yer = null; ciz({ temiz: true }); };
EYLEM.rastgeleUlke = () => {
  const l = ULKELER.filter((u) => u.nufus > 1e6 && u !== yer?.ulke);
  yerSec(l[Math.floor(Math.random() * l.length)]);
};

let araZaman, sehirSonuc = [];
document.addEventListener('input', (o) => {
  if (o.target.id !== 'yer-ara') return;
  const kutu = document.getElementById('yer-sonuc'), ham = o.target.value.trim(), ara = ham.toLocaleLowerCase('tr');
  clearTimeout(araZaman);
  sehirSonuc = [];
  if (!ara) { kutu.innerHTML = ''; return; }
  const puan = (u) => (u.ad.toLocaleLowerCase('tr').startsWith(ara) || u.en.toLowerCase().startsWith(ham.toLowerCase()) ? 0 : 1);
  const ulkeler = ULKELER.filter((u) => u.ad.toLocaleLowerCase('tr').includes(ara) || u.en.toLowerCase().includes(ham.toLowerCase())).sort((a, b) => puan(a) - puan(b)).slice(0, 5);
  const yaz = (not = '') => {
    kutu.innerHTML = ulkeler.map((u) => `<button data-is="yerSec" data-kod="${u.kod}">${bayrak(u.kod, 'mini')}<b>${guvenli(u.ad)}</b></button>`).join('')
      + sehirSonuc.map((s, i) => `<button data-is="sehirSec" data-i="${i}">${bayrak(s.kod, 'mini')}<span>${guvenli(s.ad)} <span class="kucuk soluk">${guvenli([s.bolge, ULKE[s.kod].ad].filter((x) => x && x !== s.ad).join(', '))}</span></span></button>`).join('')
      + (not ? `<p class="kucuk">${not}</p>` : '');
  };
  yaz(ham.length > 1 ? 'Şehirler aranıyor' : '');
  if (ham.length < 2) return;
  araZaman = setTimeout(async () => {
    const y = await kopru.dunya('sehir', { ad: ham });
    if (o.target.value.trim() !== ham) return;
    sehirSonuc = (y.sonuc || []).filter((s) => ULKE[s.kod]);
    yaz(y.hata ? 'Şehir aramak için internet gerekiyor.' : ulkeler.length + sehirSonuc.length ? '' : 'Böyle bir yer bulamadım.');
  }, 350);
});
EYLEM.sehirSec = (d) => { const s = sehirSonuc[d.i]; yerSec(ULKE[s.kod], s); };

// ---------- Gökyüzü ----------
function havaGoster() {
  const kutu = document.getElementById('gokyuzu');
  if (!kutu) return;
  const tz = yerTz(), h = yer.hava;
  // İnternet yoksa gökyüzü yalnızca oradaki saate göre çizilir
  const saat = tz ? Number(new Date().toLocaleString('en-GB', { timeZone: tz, hour: '2-digit' }).slice(0, 2)) : 12;
  const gorunen = h || { kod: 0, gunduz: saat >= 7 && saat < 19, ruzgar: 6 };
  const nerede = yer.sehir ? '' : `${yer.ulke.baskent}: `;
  kutu.innerHTML = `<canvas></canvas><div class="bilgi"><strong id="yer-saat">${yerSaati(tz)}</strong><span>${tz ? saatFarki(tz) : ''}</span><br><span>${h ? `${guvenli(nerede)}${h.derece}°, ${havaCoz(h.kod).ad.toLocaleLowerCase('tr')}` : yer.cevrimdisi ? 'Hava durumu için internet gerekiyor' : 'Hava durumu geliyor'}</span></div>`;
  kutu.classList.toggle('aydinlik', gorunen.gunduz);
  gokyuzuBaslat(kutu.querySelector('canvas'), gorunen);
}
setInterval(() => { const e = document.getElementById('yer-saat'); if (e && yer) e.textContent = yerSaati(yerTz()); }, 5000);

// ---------- İngilizce metin ----------
function hazirMetin(u) {
  const liste = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
  return [`${u.en} is in ${u.bolgeEn}.`, u.baskentEn && `Its capital city is ${u.baskentEn}.`,
    u.nufus && `About ${u.nufus >= 1e6 ? `${Math.round(u.nufus / 1e5) / 10} million` : u.nufus.toLocaleString('en-US')} people live there.`,
    u.dillerEn.length && `People speak ${liste(u.dillerEn.slice(0, 4))}.`, u.para.length && `They use the ${liste(u.para.slice(0, 2).map((p) => p.en))}.`].filter(Boolean).join(' ');
}
function metinGoster() {
  const kutu = document.getElementById('metin-kutu');
  if (!kutu) return;
  if (yer.metin === undefined) { kutu.innerHTML = '<h2>İngilizce oku</h2><p class="bos">Metin geliyor</p>'; return; }
  const metin = yer.metin?.metin || hazirMetin(yer.ulke);
  const cumleler = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(metin)].map((x) => x.segment);
  const k = secilenKelime;
  kutu.innerHTML = `<div><h2>İngilizce oku</h2><p class="soluk">Bilmediğin kelimeye tıkla, defterine ekle.</p></div>
    <p class="metin" lang="en">${cumleler.map((c, ci) => [...new Intl.Segmenter('en', { granularity: 'word' }).segment(c)].map((w) =>
      (w.isWordLike && /[a-z]/i.test(w.segment) ? `<button data-is="kelimeTikla" data-k="${guvenli(w.segment)}" data-c="${ci}" class="${k?.kelime === w.segment.toLowerCase() ? 'secili' : ''}">${guvenli(w.segment)}</button>` : guvenli(w.segment))).join('')).join('')}</p>
    ${k ? `<form id="f-dunya-kelime" data-form="dunyaKelime" class="satir" style="align-items:end">
        <label class="alan">Kelime<input name="kelime" required maxlength="80" lang="en" value="${guvenli(k.kelime)}"></label>
        <label class="alan">Anlamı<input name="anlam" required maxlength="120" value="${guvenli(k.anlam)}" placeholder="${k.bekliyor ? 'Öneri geliyor' : 'Anlamını yaz'}"></label>
        <button class="dugme">Deftere ekle</button><div class="oneriler"></div></form>` : ''}
    <p class="kucuk soluk">${yer.metin ? `Metin: Simple English Wikipedia, "${guvenli(yer.metin.baslik)}" maddesi, CC BY-SA 4.0. ` : ''}Hava ve şehirler: Open-Meteo. Nüfus: Dünya Bankası.${k ? ' Anlam önerisi: Vikisözlük ve MyMemory, yanlış olabilir.' : ''}</p>`;
  kutu.dataset.cumleler = JSON.stringify(cumleler);
}
EYLEM.kelimeTikla = async (d) => {
  const cumle = JSON.parse(document.getElementById('metin-kutu').dataset.cumleler)[d.c].trim();
  const bu = (secilenKelime = { kelime: d.k.toLowerCase(), cumle, anlam: '', bekliyor: true });
  metinGoster();
  const y = await kopru.dunya('sozluk', { kelime: bu.kelime, yon: 'en-tr' });
  bu.bekliyor = false;
  const alan = document.querySelector('#f-dunya-kelime [name=anlam]');
  if (secilenKelime !== bu || !alan) return;
  bu.anlam = y.sonuc?.anlamlar[0] || '';
  if (!alan.value) alan.value = bu.anlam;
  alan.placeholder = 'Anlamını yaz';
  alan.form.querySelector('.oneriler').innerHTML = sozlukMaddesi(y);
};
FORM.dunyaKelime = (al) => {
  const kelime = al('kelime'), anlam = al('anlam');
  if (!kelime || !anlam) return false;
  const ornek = secilenKelime.cumle.slice(0, 240);
  secilenKelime = null;
  metinGoster();
  kelimeEkle({ kelime, anlam, ornek });
};

// ---------- Hedef ve çiçek ----------
FORM.seyahat = (al) => {
  const tutar = Number(al('tutar'));
  kaydet('dunya', { ...veri.dunya, hedefler: [...veri.dunya.hedefler, { id: yeniId(), kod: yer.ulke.kod, ad: yer.ulke.ad, tutar }] }, { temiz: true });
  haber('Seyahat hedefin hazır', `${yer.ulke.ad}: ${para(tutar)}`);
};
EYLEM.hedefSil = (d) => kaydet('dunya', { ...veri.dunya, hedefler: veri.dunya.hedefler.filter((h) => h.id !== d.id) });
EYLEM.seyahatBirik = (d) => { seyahatSecili = d.id; EYLEM.git({ ekran: 'para', sekme: 'birikim' }); document.querySelector('#f-birikim [name=tutar]').focus(); };
EYLEM.cicekDik = () => {
  if (kesifHakki() < 1) return;
  const tur = cicekSec(temaBul(veri.ayar), veri.dunya.kesifler.map((k) => k.tur));
  kaydet('dunya', { ...veri.dunya, kesifler: [...veri.dunya.kesifler, { kod: yer.ulke.kod, gun: bugun(), tur }] });
  haber(`${CICEK_ADI[tur]} dikildi`, yer.ulke.ad);
};

// ---------- Küre ----------
const cicekResim = {};
function cicekResmi(tur) {
  if (!cicekResim[tur]) {
    const r = (cicekResim[tur] = new Image());
    r.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="100" viewBox="-24 -26 48 50">${CIZIMLER[tur]()}</svg>`)}`;
  }
  return cicekResim[tur];
}
function kureUc(don, buyut) {
  const [a, b] = kure.don;
  const fark = ((((don[0] - a) % 360) + 540) % 360) - 180; // kısa yoldan dön
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { kure.don = don; kure.buyut = buyut; return; }
  kure.ucus = { t0: performance.now(), sure: 1500, a: [a, b], fark: [fark, don[1] - b], b0: kure.buyut, b1: buyut };
}
EYLEM.kureYakin = (d) => { kure.ucus = null; kure.buyut = Math.min(8, Math.max(1, kure.buyut * Number(d.n))); };

function kureKur() {
  const tuval = document.getElementById('kure'), c = tuval.getContext('2d');
  const oran = devicePixelRatio || 1;
  const stil = getComputedStyle(document.documentElement), renk = (ad) => stil.getPropertyValue(ad).trim();
  const R = { secili: renk('--dugme'), vurgu: renk('--vurgu'), murekkep: renk('--murekkep') };
  const projeksiyon = d3.geoOrthographic().clipAngle(90).precision(0.4), yol = d3.geoPath(projeksiyon, c), izgara = d3.geoGraticule10();
  const durgun = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dikili = Object.fromEntries(veri.dunya.kesifler.map((k) => [k.kod, k])), hedefli = new Set(veri.dunya.hedefler.map((h) => h.kod));
  let W = 0, son = '', onceki = 0;

  function boyutla() {
    W = tuval.clientWidth;
    tuval.width = tuval.height = W * oran;
    son = '';
  }
  function kare(t) {
    if (!tuval.isConnected) return;
    requestAnimationFrame(kare);
    if (!tuval.clientWidth) return; // öteki sekme açıkken küre görünmez
    if (tuval.clientWidth !== W) boyutla();
    const u = kure.ucus, dt = Math.min(60, t - onceki);
    onceki = t;
    if (u) {
      const p = Math.min(1, Math.max(0, (performance.now() - u.t0) / u.sure)), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      kure.don = [u.a[0] + u.fark[0] * e, u.a[1] + u.fark[1] * e];
      kure.buyut = (u.b0 + (u.b1 - u.b0) * e) * (1 - 0.35 * Math.sin(Math.PI * p) * Math.min(1, Math.hypot(...u.fark) / 60)); // uzağa giderken biraz geri çekil
      if (p === 1) { kure.ucus = null; kure.buyut = u.b1; }
    } else if (!yer && !kure.surukle && !durgun) kure.don = [kure.don[0] + dt * 0.006, kure.don[1]];
    const hazirResim = Object.values(cicekResim).filter((r) => r.complete).length;
    const imza = `${kure.don}|${kure.buyut}|${hazirResim}`;
    if (imza === son) return; // değişen bir şey yoksa boşuna çizme
    son = imza;
    ciz2(u || kure.surukle || !yer);
  }
  function ciz2(hareketli) {
    const yari = W / 2;
    projeksiyon.translate([yari, yari]).scale((yari - 6) * kure.buyut).rotate(kure.don);
    c.setTransform(oran, 0, 0, oran, 0, 0);
    c.clearRect(0, 0, W, W);
    c.save();
    c.beginPath(); c.arc(yari, yari, yari - 4, 0, 7); c.clip(); // yaklaşınca da yuvarlak kalsın
    c.fillStyle = '#A9D6EA'; c.fillRect(0, 0, W, W);
    c.beginPath(); yol(izgara); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 0.7; c.stroke();
    const kara = hareketli && kure.buyut < 2 ? KARA_KABA : KARA_INCE;
    const boya = (liste, dolgu) => { c.beginPath(); for (const f of liste) yol(f); c.fillStyle = dolgu; c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 0.8; c.stroke(); };
    const grup = { duz: [], hedef: [], dikili: [], secili: [] };
    for (const f of kara) { const k = ULKE_ID[f.id]?.kod; grup[k && k === yer?.ulke.kod ? 'secili' : dikili[k] ? 'dikili' : hedefli.has(k) ? 'hedef' : 'duz'].push(f); }
    boya(grup.duz, '#B9CF9F'); boya(grup.hedef, R.vurgu); boya(grup.dikili, '#7FB07A'); boya(grup.secili, R.secili);
    const merkez = [-kure.don[0], -kure.don[1]];
    const gorunur = (k) => d3.geoDistance([k[1], k[0]], merkez) < 1.5;
    for (const k of veri.dunya.kesifler) {
      const m = ULKE[k.kod].merkez;
      if (!gorunur(m)) continue;
      const [x, y] = projeksiyon([m[1], m[0]]), b = 26 + kure.buyut * 5, r = cicekResmi(k.tur);
      if (r.complete && r.naturalWidth) c.drawImage(r, x - b / 2, y - b / 2, b, b * 1.04);
    }
    if (yer) {
      const m = yer.sehir?.konum || yer.ulke.konum;
      if (gorunur(m)) { const [x, y] = projeksiyon([m[1], m[0]]); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = R.murekkep; c.stroke(); }
    }
    c.restore();
    c.beginPath(); c.arc(yari, yari, yari - 4, 0, 7); c.strokeStyle = '#7DB3CB'; c.lineWidth = 2; c.stroke();
  }

  tuval.onpointerdown = (o) => { tuval.setPointerCapture(o.pointerId); kure.ucus = null; kure.surukle = { x: o.clientX, y: o.clientY, don: kure.don, yol: 0 }; };
  tuval.onpointermove = (o) => {
    const s = kure.surukle;
    if (!s) return;
    const dx = o.clientX - s.x, dy = o.clientY - s.y, hiz = 57.3 / ((W / 2) * kure.buyut);
    s.yol = Math.max(s.yol, Math.hypot(dx, dy));
    kure.don = [s.don[0] + dx * hiz, Math.max(-85, Math.min(85, s.don[1] - dy * hiz))];
  };
  tuval.onpointercancel = () => { kure.surukle = null; };
  tuval.onpointerup = (o) => {
    const s = kure.surukle;
    kure.surukle = null; son = '';
    if (!s || s.yol > 5) return;
    const nokta = [o.offsetX, o.offsetY];
    if (Math.hypot(nokta[0] - W / 2, nokta[1] - W / 2) > W / 2 - 4) return;
    const yerNokta = projeksiyon.invert(nokta), f = yerNokta && KARA_INCE.find((x) => d3.geoContains(x, yerNokta));
    if (f && ULKE_ID[f.id]) yerSec(ULKE_ID[f.id]);
  };
  tuval.addEventListener('wheel', (o) => { o.preventDefault(); kure.ucus = null; kure.buyut = Math.min(8, Math.max(1, kure.buyut * Math.exp(-o.deltaY / 500))); }, { passive: false });
  boyutla();
  requestAnimationFrame(kare);
}
