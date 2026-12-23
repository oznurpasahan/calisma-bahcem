// İngilizce: çalışma günlüğü, kelime defteri ve aralıklı tekrar kartları.
const BECERILER = ['Kelime', 'Dinleme', 'Konuşma', 'Okuma', 'Yazma', 'Gramer'];
const TEKRAR_GUN = [1, 2, 4, 8, 16, 30]; // bildikçe kelime daha seyrek sorulur
let kelimeAra = '';
let kartAcik = false;

// Bilinen kelime sonraki kutuya geçer, unutulan başa döner
const tekrarla = (k, bildi) => ({ ...k, kutu: bildi ? Math.min(k.kutu + 1, TEKRAR_GUN.length - 1) : 0, sonraki: gunEkle(bugun(), bildi ? TEKRAR_GUN[k.kutu] : 1) });
const sorulacaklar = () => veri.kelimeler.filter((k) => k.sonraki <= bugun()).sort((a, b) => a.sonraki.localeCompare(b.sonraki));

function kelimeListesi() {
  const ara = kelimeAra.toLocaleLowerCase('tr');
  const liste = veri.kelimeler.filter((k) => `${k.kelime} ${k.anlam}`.toLocaleLowerCase('tr').includes(ara)
    || k.kelime.toLowerCase().includes(kelimeAra.toLowerCase())).reverse();
  if (!liste.length) return bos(veri.kelimeler.length ? 'Bu aramaya uyan kelime yok.' : 'İlk kelimeni “Tekrar” bölümünden ekle.');
  return `<ul class="liste">${liste.slice(0, 100).map((k) => `<li>
    <div class="esnek"><strong lang="en">${guvenli(k.kelime)}</strong> · ${guvenli(k.anlam)}${k.ornek ? `<div class="kucuk soluk" lang="en">${guvenli(k.ornek)}</div>` : ''}</div>
    <span class="kucuk soluk">${gunKisaYaz(k.gun)}</span>${silDugme('kelimeler', k.id, k.kelime)}</li>`).join('')}</ul>
    ${liste.length > 100 ? bos(`İlk 100 kelime gösteriliyor, toplam ${liste.length}. Diğerleri için ara.`) : ''}`;
}

EKRANLAR.ingilizce = {
  ad: 'İngilizce',
  simge: () => cicekSimge('ingilizce'),
  sahneCicek: () => [], // burada okuma köşesi durur
  sahne() {
    const dk = topla(haftaninki(calismalar('ingilizce')), 'dk');
    return `<div><h1>İngilizce</h1><p>${dk ? `Bu hafta ${sureYaz(dk)} çalıştın` : 'Bu hafta henüz çalışma yok'}</p></div>`;
  },
  sekmeler: () => ({ tekrar: 'Tekrar', kelimeler: 'Kelimelerin', calisma: 'Çalışmaların' }),
  ciz() {
    const tum = calismalar('ingilizce'), hafta = haftaninki(tum), renk = alanim('ingilizce').renk;
    const sira = sorulacaklar(), kart = sira[0];
    const son = [...tum].reverse().sort((a, b) => b.gun.localeCompare(a.gun));
    return `
      <div class="sutunlar uc">
        <section class="kart uzun ing-hafta" data-s="calisma"><h2>Bu hafta (dakika)</h2>
          ${haftaGrafik(tum, renk)}
          ${hedefOlcegi(topla(hafta, 'dk'), alanim('ingilizce').hedef, renk, sureYaz)}
      <div class="ozet">
        <div><strong>${sureYaz(topla(tum.filter((c) => c.gun === bugun()), 'dk'))}</strong><span>bugün çalıştın</span></div>
        <div><strong>${veri.kelimeler.filter((k) => k.gun === bugun()).length}</strong><span>bugün öğrenilen kelime</span></div>
        <div><strong>${veri.kelimeler.length}</strong><span>defterindeki kelime</span></div>
        <div><strong>${seriHesapla(tum)} gün</strong><span>üst üste</span></div>
      </div>
          <p class="soluk kucuk">İngilizce pomodoroların da buraya kendiliğinden eklenir.</p>
        </section>
        <section class="kart sinav" data-s="tekrar"><h2>Kelime tekrarı</h2>
          ${kart ? `<div class="kelime-kart"><span class="kucuk">${sira.length} kelime seni bekliyor</span>
              <span class="kelime" lang="en">${guvenli(kart.kelime)}</span>
              ${kartAcik ? `<span>${guvenli(kart.anlam)}</span>${kart.ornek ? `<span class="kucuk soluk" lang="en">${guvenli(kart.ornek)}</span>` : ''}
                <div class="satir"><button class="dugme sade" data-is="kartCevap" data-id="${kart.id}" data-bildi="">Unutmuşum</button><button class="dugme" data-is="kartCevap" data-id="${kart.id}" data-bildi="1">Bildim</button></div>`
                : '<button class="dugme" data-is="kartAc">Anlamını göster</button>'}</div>`
            : bos(veri.kelimeler.length ? 'Bugünlük tekrar bitti. Yarın yeniden bak.' : 'Kelime ekledikçe burada sana soracağım. Bildiklerin daha seyrek, unuttukların ertesi gün gelir.')}
        </section>
        <section class="kart" data-s="tekrar"><h2>Yeni kelime</h2><p class="kucuk soluk">${guvenli(aktifDefter().ad)} defterine kaydedilir. <button class="dugme sade kucuk" data-is="git" data-ekran="defterler">Defterlerim</button></p>
          <form id="f-kelime" data-form="kelime">
            <div class="satir">
              <label class="alan">Kelime<input name="kelime" data-ilk required maxlength="80" lang="en" autocomplete="off"></label>
              <label class="alan">Anlamı<input name="anlam" required maxlength="120" autocomplete="off"></label>
            </div>
            <label class="alan">Örnek cümle (istersen)<input name="ornek" maxlength="240" lang="en" autocomplete="off"></label>
            <div><button class="dugme">Deftere ekle</button></div>
          </form>
        </section>
        <details id="ing-elle" data-s="calisma"><summary>Pomodoro dışında çalıştığını yaz</summary>
          <form id="f-ing" data-form="ingCalisma">
            <div class="haplar" role="radiogroup" aria-label="Beceri">${BECERILER.map((b, i) => `<label class="hap"><input type="radio" name="beceri" value="${b}" ${i ? '' : 'checked'}><span>${b}</span></label>`).join('')}</div>
            <div class="satir">
              <label class="alan">Süre (dakika)<input type="number" name="dk" min="1" max="720" required></label>
              <label class="alan">Gün<input type="date" name="gun" value="${bugun()}" max="${bugun()}" required></label>
            </div>
            <label class="alan">Not<input name="not" maxlength="240" placeholder="Hangi konu, video, kitap?"></label>
            <div><button class="dugme">Çalışmayı kaydet</button></div>
          </form>
        </details>
      </div>
      <div class="sutunlar">
        <section class="kart" data-s="kelimeler"><div class="satir arada"><h2>Bütün kelimelerin</h2><input style="max-width:200px" type="search" data-kelime-ara name="ara" value="${guvenli(kelimeAra)}" placeholder="Ara" aria-label="Kelime ara"></div>
          <div id="kelime-liste">${kelimeListesi()}</div></section>
        <section class="kart" data-s="calisma"><h2>Bütün çalışmaların</h2>
          ${son.length ? `<ul class="liste" style="--renk:${renk}">${listeBasi('ing', son).map((c) => `<li><span class="nokta"></span><div class="esnek">${guvenli(c.konu || c.baslik)}${c.not ? `<div class="kucuk soluk">${guvenli(c.not)}</div>` : ''}</div>
            <span class="kucuk soluk">${gunKisaYaz(c.gun)}, ${sureYaz(c.dk)}</span>${c.pomodoro ? '' : silDugme('calismalar', c.id, c.konu)}</li>`).join('')}</ul>${dahaDugme('ing', son)}` : bos('Henüz çalışma yok.')}
        </section>
      </div>`;
  },
};

FORM.kelime = (al, f) => {
  const kelime = al('kelime'), anlam = al('anlam'), ornek = al('ornek');
  if (!kelime || !anlam) return false;
  f.reset();
  kelimeEkle({ kelime, anlam, ornek });
  document.querySelector('#f-kelime [data-ilk]').focus();
};
FORM.ingCalisma = (al, f) => {
  const kayit = { alan: 'ingilizce', gun: al('gun'), konu: al('beceri'), dk: Number(al('dk')), not: al('not') };
  f.reset();
  ekle('calismalar', kayit);
  haber('Kaydedildi', `${kayit.konu}, ${sureYaz(kayit.dk)}`);
};
EYLEM.kartAc = () => { kartAcik = true; ciz(); };
EYLEM.kartCevap = (d) => {
  kartAcik = false;
  kaydet('kelimeler', veri.kelimeler.map((k) => (k.id === d.id ? tekrarla(k, d.bildi) : k)));
};
document.addEventListener('input', (o) => {
  if (!o.target.matches('[data-kelime-ara]')) return;
  kelimeAra = o.target.value.trim();
  document.getElementById('kelime-liste').innerHTML = kelimeListesi();
});
