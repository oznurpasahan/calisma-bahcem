// Bugün: günün özeti ve günlük. Geçmiş günlere de buradan bakılır.
let seciliGun = bugun();

EKRANLAR.bugun = {
  ad: 'Bugün',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><path d="M0 20V-2" stroke="#6D9767" stroke-width="4" stroke-linecap="round"/><path d="M0 4C-20 4 -20 -12 -19 -16C-6 -16 0 -8 0 4Z" fill="#7DA777"/><path d="M0 0C2 -16 12 -20 20 -20C20 -6 14 0 0 0Z" fill="#A5C39B"/></svg>',
  // Gazetenin başlığı bahçenin göğünde durur
  sahne() {
    const g = seciliGun, saat = new Date().getHours();
    const selam = saat < 5 ? 'İyi geceler' : saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';
    return `<span>${g === bugun() ? selam : 'Geçmiş bir gün'}</span><h1>${gunYaz(g, { weekday: 'long' })}, ${gunYaz(g)}</h1><span>${g.slice(0, 4)}, ${TEMALAR[temaBul(veri.ayar, tarih(g))].ad} sayısı</span>`;
  },
  sekmeler: () => ({ plan: 'Planım', gunluk: 'Günlüğüm' }),
  ciz() {
    const g = seciliGun, simdi = g === bugun();
    const cicekler = veri.pomodorolar.filter((p) => p.gun === g);
    const program = gununProgrami(g);
    const kelimeler = veri.kelimeler.filter((k) => k.gun === g);
    const harcama = veri.harcamalar.filter((h) => h.gun === g), birikim = veri.birikimler.filter((b) => b.gun === g);
    const elle = veri.calismalar.filter((c) => c.gun === g).map((c) => ({ etiket: c.alan, ad: c.konu, dk: c.dk, not: c.not }));
    const yapilan = [...cicekler.map((p) => ({ etiket: p.etiket, ad: p.is || `${alanim(p.etiket).ad} pomodorosu`, dk: p.dk, not: '' })), ...elle];
    const isler = simdi ? [...kalanIsler(g), ...bitenIsler(g)] : bitenIsler(g), gunAliskanlik = acikMi('aliskanliklar') ? gununAliskanliklari(g) : [];
    return `
      ${simdi ? geriSayim() : ''}
      <div class="sutunlar">
        <section class="kart manset" data-s="plan"><h2>${bahceHaberi(cicekler.length, simdi)}</h2>
      <div class="ozet">
        <div><strong>${sureYaz(topla(yapilan, 'dk'))}</strong><span>çalışma</span></div>
        <div><strong>${cicekler.length}</strong><span>çiçek</span></div>
        ${acikMi('defterler') ? `<div><strong>${kelimeler.length}</strong><span>yeni kelime</span></div>` : ''}
        ${acikMi('para') ? `<div><strong>${para(topla(harcama, 'tutar'))}</strong><span>${veri.harcamasiz[g] ? 'harcamasız gün' : 'harcama'}</span></div>` : ''}
        ${birikim.length && acikMi('para') ? `<div><strong>${para(topla(birikim, 'tutar'))}</strong><span>kenara ayrılan</span></div>` : ''}
      </div>
          <div class="satir">${simdi ? `<button class="dugme" data-is="git" data-ekran="pomodoro">${sayac.durum === 'hazir' ? 'Pomodoro başlat' : 'Pomodoro’ya dön'}</button>` : ''}<button class="dugme sade" data-is="gunDegis" data-n="-1">Önceki gün</button>
          ${simdi ? '' : '<button class="dugme sade" data-is="gunDegis" data-n="1">Sonraki gün</button><button class="dugme sade" data-is="gunDegis" data-n="0">Bugüne dön</button>'}</div></section>
        ${!acikMi('program') ? '' : `<section class="kart ana-kart" data-s="plan"><h2>${simdi ? 'Bugünün programı' : 'O günün programı'}</h2>
          ${program.length ? `<ul class="liste">${program.map((p) => `<li style="--renk:${alanim(p.etiket).renk}"><input type="checkbox" id="p-${p.id}" data-is="programIsaret" data-gun="${g}" data-id="${p.id}" ${programBittiMi(g, p.id) ? 'checked' : ''}>
            <label class="esnek ${programBittiMi(g, p.id) ? 'bitti' : ''}" for="p-${p.id}">${guvenli(p.baslik)}</label><span class="nokta"></span><span class="kucuk soluk sayi">${guvenli(alanim(p.etiket).ad)}, ${p.saat}</span></li>`).join('')}</ul>`
            : `${bos('Bu gün için program yok.')}<div><button class="dugme sade" data-is="git" data-ekran="program" data-sekme="ekle">Program ekle</button></div>`}
        </section>`}
        ${acikMi('yapilacaklar') && (simdi || isler.length) ? `<section class="kart" data-s="plan"><h2>${simdi ? 'Yapılacaklar' : 'O gün bitirdiklerin'}</h2>
          ${simdi ? `<form id="f-hizli-is" data-form="hizliIs" class="satir"><input class="esnek" name="is" required maxlength="120" placeholder="Yeni iş yaz" aria-label="Yeni iş" autocomplete="off"><select name="etiket" aria-label="Alan" style="width:auto">${ETIKET_SECENEK('kisisel')}</select><button class="dugme sade">Ekle</button></form>` : ''}
          ${isler.length ? `<ul class="liste">${isler.map((y) => isSatiri(y, false)).join('')}</ul>` : ''}
          ${simdi ? '<div><button class="dugme sade kucuk" data-is="git" data-ekran="yapilacaklar">Bütün işler</button></div>' : ''}</section>` : ''}
      ${gunAliskanlik.length ? `<section class="kart" data-s="plan"><h2>Alışkanlıklar</h2><div class="aliskanliklar">${gunAliskanlik.map((a) => aliskanlikDugme(a, g)).join('')}</div></section>` : ''}
        <section class="kart" data-s="gunluk"><h2>${simdi ? 'Bugün neler çalıştın?' : 'Neler çalıştın?'}</h2>
          ${yapilan.length ? `<ul class="liste">${yapilan.map((y) => `<li style="--renk:${alanim(y.etiket).renk}"><span class="nokta"></span><div class="esnek">${guvenli(y.ad)}${y.not ? `<div class="kucuk soluk">${guvenli(y.not)}</div>` : ''}</div><span class="kucuk soluk">${guvenli(alanim(y.etiket).ad)}, ${sureYaz(y.dk)}</span></li>`).join('')}</ul>`
            : `${bos(simdi ? 'İlk çiçeğin seni bekliyor.' : 'O gün için kayıt yok.')}`}
          ${kelimeler.length && acikMi('defterler') ? `<h3>Öğrendiğin kelimeler</h3><p>${kelimeler.map((k) => `<span lang="en"><strong>${guvenli(k.kelime)}</strong></span> ${guvenli(k.anlam)}`).join(', ')}</p>` : ''}
        </section>
        ${simdi && acikMi('defterler') ? gunKelimesiKutusu() : ''}
        <section class="kart" data-s="gunluk"><h2><label for="gun-notu">Günün notu</label></h2>
        <textarea id="gun-notu" name="not-${g}" data-gun-notu="${g}" placeholder="Neler yaptın, nasıl geçti?">${guvenli(veri.notlar[g])}</textarea>
        <p class="kucuk soluk">Yazdıkça kendiliğinden kaydedilir.</p></section>
      </div>`;
  },
};

// Günün manşeti
function bahceHaberi(n, simdi) {
  if (!n) return simdi ? 'Bahçe bugün ilk çiçeğini bekliyor' : 'O gün bahçe dinlendi';
  return `Bahçede ${['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'][n] || n} çiçek açtı`;
}

// ---------- Günün kelimesi ----------
function gunKelimesiKutusu() {
  const k = gununKelimesi(veri, bugun()), kayitli = veri.kelimeler.some((x) => x.kelime.toLowerCase() === k.kelime.toLowerCase());
  return `<section class="kart gun-kelimesi" data-s="gunluk"><h2>Günün kelimesi</h2><p><span class="kelime" lang="en">${guvenli(k.kelime)}</span> ${guvenli(k.anlam)}</p>
    ${k.ornek ? `<p class="soluk" lang="en">${guvenli(k.ornek)}</p>` : ''}
    <div class="satir"><button class="dugme sade kucuk" data-is="gunKelimeDinle">Dinle</button>${kayitli ? '<span class="kucuk soluk">Defterinde</span>' : '<button class="dugme sade kucuk" data-is="gunKelimeEkle">Defterime ekle</button>'}</div></section>`;
}
EYLEM.gunKelimeEkle = () => { const { kelime, anlam, ornek } = gununKelimesi(veri, bugun()); kelimeEkle({ kelime, anlam, ornek }); };
EYLEM.gunKelimeDinle = () => soyle(gununKelimesi(veri, bugun()).kelime);

EYLEM.gunDegis = (d) => { seciliGun = Number(d.n) ? gunEkle(seciliGun, Number(d.n)) : bugun(); ciz({ temiz: true }); };

// Not yazarken ekran yeniden çizilmez, yalnızca kaydedilir
document.addEventListener('input', (o) => {
  const gun = o.target.dataset.gunNotu;
  if (!gun) return;
  veri.notlar = { ...veri.notlar, [gun]: o.target.value };
  kopru.degistir('notlar', veri.notlar);
});
