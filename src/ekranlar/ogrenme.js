// Öğrenme: her çalışma alanı için günlük, süreler ve adım adım öğrenme yolu.
let ogrenmeAlani = ''; // açık olan alan
// İngilizce sayfası açıksa o alanın süreleri orada durur, burada yinelenmez
const ogrenmeAlanlari = () => acikAlanlar(veri).filter((a) => a.id !== 'ingilizce' || !acikMi('ingilizce'));
function ogrenmeAlan() {
  const l = ogrenmeAlanlari();
  // İlk açılışta hedefi olan alan gelir
  return l.find((a) => a.id === ogrenmeAlani) || l.find((a) => veri.konular.some((k) => k.alan === a.id)) || l[0];
}
const alanKonulari = () => { const a = ogrenmeAlan(); return a ? veri.konular.filter((k) => k.alan === a.id) : []; };
const konuBitti = (k) => k.adimlar.length > 0 && k.adimlar.every((a) => a.bitti);
const simdikiKonu = () => alanKonulari().find((k) => !konuBitti(k)); // yolda durduğun yer: bitmemiş ilk hedef
function konuBolumu(k, sinif = '') {
  const biten = k.adimlar.filter((a) => a.bitti).length;
  return `<section class="kart ${sinif}"><div class="satir arada"><h2 class="esnek">${guvenli(k.ad)}</h2>${silDugme('konular', k.id, k.ad)}</div>
    ${k.adimlar.length ? `<div><span class="kucuk soluk">${k.adimlar.length} adımın ${biten} tanesi bitti</span><div class="olcek" style="--renk:${alanim(k.alan).renk}"><i style="width:${(biten / k.adimlar.length) * 100}%"></i></div></div>
    <ul class="liste">${k.adimlar.map((a) => `<li><label class="satir esnek" style="flex-wrap:nowrap"><input type="checkbox" data-is="adimIsaret" data-konu="${k.id}" data-id="${a.id}" ${a.bitti ? 'checked' : ''}><span class="esnek ${a.bitti ? 'bitti' : ''}">${guvenli(a.ad)}</span></label>
      <button class="simge" data-is="adimSil" data-konu="${k.id}" data-id="${a.id}" aria-label="${guvenli(a.ad)} adımını sil" title="Sil">✕</button></li>`).join('')}</ul>` : ''}
    <form id="f-adim-${k.id}" data-form="adim" data-konu="${k.id}" class="satir"><input class="esnek" name="ad" required maxlength="160" placeholder="Sıradaki adım" aria-label="${guvenli(k.ad)} için yeni adım"><button class="dugme sade">Ekle</button></form>
  </section>`;
}
EKRANLAR.ogrenme = {
  ad: 'Öğrenme',
  simge: () => cicekSimge('ogrenme'),
  sahneCicek: () => [], // burada tabelalar durur
  sahne() {
    const k = simdikiKonu(), a = ogrenmeAlan();
    return `<div><h1>${a ? guvenli(a.ad) : 'Öğrenme'}</h1><p>${k ? `${guvenli(k.ad)} durağındasın` : alanKonulari().length ? 'Yolundaki bütün duraklar tamam' : 'İlk hedefini ekle, yolun başlasın'}</p></div>`;
  },
  sekmeler: () => ({ yol: 'Öğrenme yolum', yaz: 'Bu hafta', gecmis: 'Geçmişin' }),
  ciz() {
    const alan = ogrenmeAlan();
    if (!alan) return `<section class="kart"><h2>Henüz çalışma alanın yok</h2><p class="soluk">Matematik, gitar, sınav hazırlığı... Ne öğreniyorsan onun için bir alan aç.</p><div><button class="dugme" data-is="ayaraGit" data-k="alan">Alan ekle</button></div></section>`;
    const tum = calismalar(alan.id), hafta = haftaninki(tum), renk = alanim(alan.id).renk, alanlar = ogrenmeAlanlari(), hedefler = alanKonulari();
    const konuDk = {};
    for (const c of tum) { const k = c.konu || c.baslik; konuDk[k] = (konuDk[k] || 0) + c.dk; }
    const konular = Object.entries(konuDk).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([ad, dk]) => ({ ad, deger: dk, yazi: sureYaz(dk) }));
    const son = [...tum].reverse().sort((a, b) => b.gun.localeCompare(a.gun));
    const oneriler = new Set([...hedefler.map((k) => k.ad), ...veri.calismalar.filter((c) => c.alan === alan.id).map((c) => c.konu)]);
    const simdi = simdikiKonu(), digerleri = hedefler.filter((k) => k !== simdi);
    return `${alanlar.length > 1 ? `<div class="haplar" role="radiogroup" aria-label="Alan">${alanlar.map((a) => `<label class="hap"><input type="radio" name="ogrenmeAlan" value="${guvenli(a.id)}" data-is="ogrenmeAlan" ${a.id === alan.id ? 'checked' : ''}><span>${alanSimge(a.id)}${guvenli(a.ad)}</span></label>`).join('')}</div>` : ''}
      <div class="sutunlar uc">
        <div class="sutun uzun" data-s="yol">
          <section class="kart"><h2>Öğrenme yolum</h2>
            <form id="f-konu" data-form="konu" class="satir"><input class="esnek" name="ad" required maxlength="80" placeholder="Yeni hedef yaz" aria-label="Yeni hedef"><button class="dugme">Hedef ekle</button></form>
            ${hedefler.length ? '' : bos('Büyük bir hedef ekle, sonra küçük adımlara böl. Bitirdikçe işaretle.')}
          </section>
          ${simdi ? konuBolumu(simdi, 'manset') : ''}
        </div>
        <section class="kart ing-hafta" data-s="yaz"><h2>Bu hafta (dakika)</h2>
          ${haftaGrafik(tum, renk)}
          ${hedefOlcegi(topla(hafta, 'dk'), alan.hedef, renk, sureYaz)}
          <div class="ozet">
            <div><strong>${sureYaz(topla(tum.filter((c) => c.gun === bugun()), 'dk'))}</strong><span>bugün</span></div>
            <div><strong>${sureYaz(topla(hafta, 'dk'))}</strong><span>bu hafta</span></div>
            <div><strong>${sureYaz(topla(tum, 'dk'))}</strong><span>toplam</span></div>
            <div><strong>${seriHesapla(tum)} gün</strong><span>üst üste</span></div>
          </div>
          <p class="kucuk soluk">${guvenli(alan.ad)} pomodoroların da buraya kendiliğinden eklenir.${alan.hedef ? '' : ' Haftalık hedefini Ayarlar\'dan koyabilirsin.'}</p>
        </section>
        <section class="kart" data-s="yaz"><h2>Çalışmanı yaz</h2>
          <form id="f-yaz" data-form="calisma">
            <label class="alan">Konu<input name="konu" data-ilk list="konu-oneri" required maxlength="80" placeholder="Üzerinde çalıştığın konu" autocomplete="off"></label>
            <datalist id="konu-oneri">${[...oneriler].map((k) => `<option value="${guvenli(k)}">`).join('')}</datalist>
            <div class="satir">
              <label class="alan">Süre (dakika)<input type="number" name="dk" min="1" max="720" required></label>
              <label class="alan">Gün<input type="date" name="gun" value="${bugun()}" max="${bugun()}" required></label>
            </div>
            <label class="alan">Ne yaptın, ne öğrendin?<textarea name="not" maxlength="2000"></textarea></label>
            <div><button class="dugme">Çalışmayı kaydet</button></div>
          </form>
        </section>
      </div>
      ${digerleri.length ? `<div class="sutunlar duraklar" data-s="yol">${digerleri.map((k) => konuBolumu(k)).join('')}</div>` : ''}
      <div class="sutunlar ${konular.length ? 'genis' : ''}">
        <section class="kart" data-s="gecmis"><h2>Bütün çalışmaların</h2>
          ${son.length ? `<ul class="liste" style="--renk:${renk}">${listeBasi('yaz', son).map((c) => `<li><span class="nokta"></span><div class="esnek">${guvenli(c.konu || c.baslik)}${c.not ? `<div class="kucuk soluk" style="white-space:pre-wrap">${guvenli(c.not)}</div>` : ''}</div>
            <span class="kucuk soluk">${gunKisaYaz(c.gun)}, ${sureYaz(c.dk)}</span>${c.pomodoro ? '' : silDugme('calismalar', c.id, c.konu)}</li>`).join('')}</ul>${dahaDugme('yaz', son)}` : bos('Henüz çalışma yok.')}
        </section>
        ${konular.length ? `<section class="kart" data-s="gecmis"><h2>Zamanın nereye gitti?</h2>${yatayGrafik(konular, renk)}</section>` : ''}
      </div>`;
  },
};

EYLEM.ogrenmeAlan = (_d, e) => { ogrenmeAlani = e.value; ciz(); };
FORM.calisma = (al, f) => {
  const kayit = { alan: ogrenmeAlan().id, gun: al('gun'), konu: al('konu'), dk: Number(al('dk')), not: al('not') };
  if (!kayit.konu) return false;
  f.reset();
  ekle('calismalar', kayit);
  haber('Kaydedildi', `${kayit.konu}, ${sureYaz(kayit.dk)}`);
};
const konuDegistir = (id, islem) => kaydet('konular', veri.konular.map((k) => (k.id === id ? { ...k, adimlar: islem(k.adimlar) } : k)));
FORM.konu = (al, f) => {
  const ad = al('ad');
  if (!ad) return false;
  f.reset();
  ekle('konular', { alan: ogrenmeAlan().id, ad, adimlar: [] });
};
FORM.adim = (al, f) => {
  const ad = al('ad');
  if (!ad) return false;
  f.reset();
  konuDegistir(f.dataset.konu, (a) => [...a, { id: yeniId(), ad, bitti: false }]);
};
EYLEM.adimIsaret = (d) => konuDegistir(d.konu, (a) => a.map((x) => (x.id === d.id ? { ...x, bitti: !x.bitti } : x)));
EYLEM.adimSil = (d) => konuDegistir(d.konu, (a) => a.filter((x) => x.id !== d.id));
