// Pomodoro: süre, büyüyen çiçek, günün buketi ve önceki günlerin buketleri.
let yeniCicek = false;

EKRANLAR.pomodoro = {
  ad: 'Pomodoro',
  simge: () => cicekSimge('pomodoro'),
  sahneSinif: () => (sayac.mod === 'calisma' ? '' : 'mola'),
  // Çiçek bahçede büyür, süre gökyüzünde yazar
  sahne() {
    const a = veri.ayar, calisma = sayac.mod === 'calisma', hazir = sayac.durum === 'hazir';
    const ana = { hazir: ['baslat', 'Başlat'], calisiyor: ['duraklat', 'Duraklat'], duraklatildi: ['baslat', 'Devam et'] }[sayac.durum];
    const durum = !calisma ? (sayac.mod === 'mola' ? 'Kısa mola' : 'Uzun mola') : hazir ? (sayac.secim ? `${CICEK_ADI[sayac.secim]} büyüyecek` : 'Sürpriz bir çiçek büyüyecek') : `${CICEK_ADI[cicekTuru(sayac)]} büyüyor`;
    return `<h1>Pomodoro</h1>
      <svg class="fidan ${calisma && hazir ? 'hazir' : ''}" id="fidan" data-zemin viewBox="${calisma && hazir ? '20 124 160 88' : '20 10 160 202'}" aria-hidden="true"></svg>
      <div class="pomo-sure"><div class="saat" id="saat" role="timer"></div><h2>${durum}</h2>${calisma && !hazir && sayac.is ? `<p>${guvenli(sayac.is)}</p>` : ''}</div>
      <div class="pomo-dugme">
          ${calisma && hazir ? `<div class="sure-ayar">
              <button class="dugme sade kucuk" data-is="sureEkle" data-n="-5" aria-label="5 dakika azalt">−5</button>
              <input type="number" min="1" max="180" name="calisma" value="${a.calisma}" data-is="sureYaz" data-alan="calisma" aria-label="Çalışma süresi, dakika"><span>dakika</span>
              <button class="dugme sade kucuk" data-is="sureEkle" data-n="5" aria-label="5 dakika artır">+5</button>
            </div>` : ''}
          <div class="satir">
            <button class="dugme" data-is="sayacKomut" data-komut="${ana[0]}">${ana[1]}</button>
            ${!hazir ? '<button class="dugme sade" data-is="sayacKomut" data-komut="sifirla">Sıfırla</button>' : ''}
            ${!calisma ? '<button class="dugme sade" data-is="sayacKomut" data-komut="molayiGec">Molayı geç</button>' : ''}
            ${!hazir && (BILGISAYAR || TABLET_PENCERESI) ? '<button class="dugme sade" data-is="miniGoster">Küçük pencere</button>' : ''}
            ${!hazir && !BILGISAYAR && acikMi('defterler') ? '<button class="dugme sade" data-is="hizliAc">Kelime ekle</button>' : ''}
          </div>
      </div>`;
  },
  sekmeler: () => ({ calisma: 'Çalışma', buketler: 'Eski buketlerin' }),
  ciz() {
    const a = veri.ayar, calisma = sayac.mod === 'calisma', hazir = sayac.durum === 'hazir';
    // Her günün tek buketi var; gece yarısı yenisi başlar
    const gunler = {};
    for (const p of veri.pomodorolar) (gunler[p.gun] ||= []).push(p);
    const bugunku = gunler[bugun()] || [], haftaOnce = gunEkle(bugun(), -7);
    const hafta = Array.from({ length: 7 }, (_, i) => gunEkle(bugun(), -1 - i));
    const eski = Object.keys(gunler).filter((g) => g < haftaOnce).sort().reverse();
    const buketSatiri = (g) => {
      const b = gunler[g] || [];
      return `<li class="${b.length ? '' : 'bos-buket'}">${buketCiz(b)}<strong>${gunYaz(g, { day: 'numeric', month: 'long' })}</strong><span class="kucuk soluk">${gunYaz(g, { weekday: 'long' })}<br>${b.length ? `${b.length} çiçek, ${sureYaz(topla(b, 'dk'))}` : 'Çiçek yok'}</span></li>`;
    };

    return `
      <div class="sutunlar genis">
        <section class="kart pomo-secim" data-s="calisma">${!calisma ? `<h2>Moladan sonra</h2><form id="mola-konu" data-form="bosver">${cicekSecimi('Sıradaki çiçeğini seç', etiketHaplari('etiket', sayac.etiket))}</form>`
          : hazir ? `<h2>Ne çalışacaksın?</h2><form id="pomo-konu" data-form="bosver">${etiketHaplari('etiket', sayac.etiket)}
            ${cicekSecimi('Hangi çiçek büyüsün?')}
            <input name="is" data-is="pomoKonu" maxlength="80" aria-label="Çalışacağın iş" placeholder="İstersen yaz: 3. ünite, proje..." value="${guvenli(sayac.is)}"></form>`
          : `<h2>${guvenli(alanim(sayac.etiket).ad)}</h2>${cicekDegistir()}`}
          <p class="soluk kucuk">Bitirdiğin her çalışma o günün buketine bir çiçek ekler. Çiçeğini kendin seç ya da mevsime bırak.</p>
          <details id="mola-ayar"><summary>Mola süreleri</summary>
            <div class="satir">
              <label class="alan">Kısa mola (dakika)<input type="number" min="1" max="60" name="mola" value="${a.mola}" data-is="sureYaz" data-alan="mola"></label>
              <label class="alan">Uzun mola, her 4 çiçekte (dakika)<input type="number" min="1" max="90" name="uzunMola" value="${a.uzunMola}" data-is="sureYaz" data-alan="uzunMola"></label>
              <label class="satir"><input type="checkbox" data-is="ayarKutu" data-alan="otomatikMola" ${a.otomatikMola ? 'checked' : ''}>Mola kendiliğinden başlasın</label>
            </div>
          </details>
        </section>
        <section class="kart buket-kart" data-s="calisma">
          <h2>Bugünün buketi</h2>
          ${buketCiz(bugunku, yeniCicek)}
          <p class="soluk">${bugunku.length ? `${bugunku.length} çiçek, ${sureYaz(topla(bugunku, 'dk'))}.` : 'İlk pomodoronu bitirince ilk çiçeğin burada açacak.'} Gece yarısı yeni buket başlar.</p>
        </section>
      </div>
      <section class="kart" data-s="buketler"><h2>Son 1 haftanın buketleri</h2>
        <ul class="raf">${hafta.map(buketSatiri).join('')}</ul></section>
      ${eski.length ? `<details id="eski-buket" data-s="buketler"><summary>Daha eski buketler (${eski.length})</summary><ul class="raf">${listeBasi('buket', eski).map(buketSatiri).join('')}</ul>${dahaDugme('buket', eski)}</details>` : ''}`;
  },
  sonra: () => sayacGuncelle(),
};

// Bütün çiçekler her alanda seçilir. Mevsimin ilk on biri ve seçili olan açıkta, ötekiler katlı durur
function cicekKutulari(ad, secili) {
  const mevsim = MEVSIM_CICEK[temaBul(veri.ayar)], sira = [...mevsim, ...Object.keys(CICEK_ADI).filter((t) => !mevsim.includes(t))];
  const acik = sira.filter((t, i) => i < 11 || t === secili), katli = sira.filter((t) => !acik.includes(t));
  const kutular = (l) => l.map((t) => kutu(t, CICEK_ADI[t], `<svg viewBox="-24 -26 48 50" aria-hidden="true">${CIZIMLER[t]()}</svg>`)).join('');
  const kutu = (deger, isim, cizim) => `<label class="cicek-sec" title="${isim}"><input type="radio" name="${ad}" value="${deger}" aria-label="${isim}" ${secili === deger ? 'checked' : ''}><span>${cizim}</span></label>`;
  return `<div class="cicek-secenek" role="radiogroup" aria-label="Çiçek">${ad === 'secim' ? kutu('', 'Sürpriz', '<b>?</b>') : ''}${kutular(acik)}</div>
    <details id="cicek-hepsi"><summary>Bütün çiçekler</summary><div class="cicek-secenek" role="radiogroup" aria-label="Öteki çiçekler">${kutular(katli)}</div></details>`;
}
// Sayaç işlerken ya da durmuşken büyüyen çiçeği değiştirir
const cicekDegistir = () => `<div><h3>Çiçeğini değiştir</h3>${cicekKutulari('buyuyen', cicekTuru(sayac))}</div>`;
// Çalışmadan önce ve molada: sıradaki çiçek
function cicekSecimi(baslik, alanlar = '') {
  return `<div><h3>${baslik}</h3>${alanlar}
    ${cicekKutulari('secim', sayac.secim)}
    <p class="kucuk">${sayac.secim ? CICEK_ADI[sayac.secim] : 'Sürpriz: mevsimin çiçeklerinden biri açar'}</p></div>`;
}

function sayacGuncelle() {
  const saat = document.getElementById('saat');
  if (!saat) return;
  saat.textContent = saatYaz(sayac.kalan);
  const oran = sayac.mod === 'calisma' ? 1 - sayac.kalan / sayac.toplam : 1;
  document.getElementById('fidan').innerHTML = fidanCiz(cicekTuru(sayac), oran);
}

function sureKaydet(alan, deger) {
  const sinir = { calisma: 180, mola: 60, uzunMola: 90 }[alan];
  const dk = Math.min(sinir, Math.max(1, Math.round(Number(deger)) || veri.ayar[alan]));
  ayarla({ [alan]: dk }, { temiz: true });
}
function pomoKonuYolla() {
  const f = document.getElementById('pomo-konu') || document.getElementById('mola-konu');
  if (f) kopru.sayac('etiket', { etiket: f.etiket.value, is: f.elements.is ? f.elements.is.value.trim() : sayac.is, secim: f.querySelector('[name=secim]:checked')?.value || '' });
}
FORM.bosver = () => { pomoKonuYolla(); return false; };
EYLEM.pomoKonu = pomoKonuYolla;
document.addEventListener('change', (o) => { 
  const konu = o.target.closest('#pomo-konu, #mola-konu');
  if (konu && ['etiket', 'secim'].includes(o.target.name)) pomoKonuYolla();
  if (o.target.name === 'buyuyen') kopru.sayac('tur', { tur: o.target.value });
 });
EYLEM.sureEkle = (d) => sureKaydet('calisma', veri.ayar.calisma + Number(d.n));
EYLEM.sureYaz = (d, e) => sureKaydet(d.alan, e.value);
EYLEM.ayarKutu = (d, e) => ayarla({ [d.alan]: e.checked });
EYLEM.miniGoster = () => { if (BILGISAYAR) kopru.miniGoster(); else pencereIste('mini'); };
EYLEM.sayacKomut = (d) => { if (sayac.durum === 'hazir') pomoKonuYolla(); kopru.sayac(d.komut); };
