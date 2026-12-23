// Yapılacaklar: günlük işler. Bitmeyen iş ertesi güne kendiliğinden geçer; bir işle doğrudan Pomodoro başlatılabilir.
// Kayıt: { id, is, etiket, gun: yapılacağı gün, bitti: bittiği gün ya da '' }
let duzenlenenIs = null;

const kalanIsler = (g) => veri.yapilacaklar.filter((y) => !y.bitti && y.gun <= g).sort((a, b) => a.gun.localeCompare(b.gun));
const bitenIsler = (g) => veri.yapilacaklar.filter((y) => y.bitti === g);
const ETIKET_SECENEK = (istenen) => { const { l, secili } = alanSecenekleri(istenen); return l.map((a) => `<option value="${guvenli(a.id)}" ${a.id === secili ? 'selected' : ''}>${guvenli(a.ad)}</option>`).join(''); };

function isSatiri(y, duzenle = true) {
  const gun = y.bitti || y.gun >= bugun() ? '' : y.gun === gunEkle(bugun(), -1) ? 'Dünden' : `${gunYaz(y.gun)} gününden`;
  return `<li style="--renk:${alanim(y.etiket).renk}"><input type="checkbox" id="is-${y.id}" data-is="isIsaret" data-id="${y.id}" ${y.bitti ? 'checked' : ''}>
    <label class="esnek ${y.bitti ? 'bitti' : ''}" for="is-${y.id}">${guvenli(y.is)}${gun ? `<span class="kucuk soluk blok">${gun} kaldı</span>` : ''}</label><span class="nokta" title="${guvenli(alanim(y.etiket).ad)}"></span>
    ${y.bitti || y.gun > bugun() ? '' : `<button class="dugme sade kucuk" data-is="isBaslat" data-id="${y.id}" aria-label="${guvenli(y.is)} için Pomodoro başlat">Başlat</button>`}
    ${duzenle ? `<button class="simge" data-is="isDuzenle" data-id="${y.id}" aria-label="${guvenli(y.is)} işini değiştir" title="Değiştir"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>` : ''}</li>`;
}

EKRANLAR.yapilacaklar = {
  ad: 'Yapılacaklar',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><rect x="-16" y="-19" width="32" height="38" rx="5" fill="#F4EBD8"/><rect x="-7" y="-23" width="14" height="8" rx="3" fill="#C98A5B"/><path d="M-10 -6l3 3 5-6M-10 7l3 3 5-6" stroke="#4B8A5A" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 -5h7M3 8h7" stroke="#B7A98C" stroke-width="3" stroke-linecap="round"/></svg>',
  sahneCicek: () => [], // burada bahçe tezgâhı durur
  sahne() {
    const n = kalanIsler(bugun()).length, biten = bitenIsler(bugun()).length;
    return `<div><h1>Yapılacaklar</h1><p>${n ? `${n} iş seni bekliyor` : biten ? 'Bugünün işleri bitti' : 'Bugün için iş yok'}</p></div>`;
  },
  sekmeler() {
    const eski = veri.yapilacaklar.filter((y) => y.bitti && y.bitti < bugun()).length, ileri = veri.yapilacaklar.filter((y) => !y.bitti && y.gun > bugun()).length;
    return { bugun: 'Bugün', ileri: `Sonraki günler${ileri ? ` (${ileri})` : ''}`, ...(eski && { biten: `Bitirdiklerin (${eski})` }) };
  },
  ciz() {
    const kalan = kalanIsler(bugun()), biten = bitenIsler(bugun());
    const yarin = gunEkle(bugun(), 1), ileri = veri.yapilacaklar.filter((y) => !y.bitti && y.gun > bugun()).sort((a, b) => a.gun.localeCompare(b.gun));
    const sonra = ileri.filter((y) => y.gun > yarin);
    const eski = veri.yapilacaklar.filter((y) => y.bitti && y.bitti < bugun()).sort((a, b) => b.bitti.localeCompare(a.bitti));
    const d = veri.yapilacaklar.find((y) => y.id === duzenlenenIs);
    return `
      <section class="kart yeni-is">${d ? '<h2>İşi değiştir</h2>' : ''}
          <form id="f-is" data-form="is">
            <input class="cizgili" name="is" data-ilk required maxlength="120" value="${guvenli(d?.is)}" placeholder="Ne yapacaksın?" aria-label="Yapılacak iş" autocomplete="off">
            <details id="is-ayrinti" ${d ? 'open' : ''}><summary>Türünü ve gününü seç</summary><div class="is-secim">${etiketHaplari('etiket', d?.etiket || 'kisisel', !!d)}
            <div class="satir gun-sec"><button type="button" class="dugme sade" data-is="isGun" data-n="0">Bugün</button><button type="button" class="dugme sade" data-is="isGun" data-n="1">Yarın</button>
              <input type="date" name="gun" aria-label="Hangi gün?" required value="${d?.gun || bugun()}"></div></div></details>
            <div class="satir"><button class="dugme">${d ? 'Değişikliği kaydet' : 'Listeye ekle'}</button>
              ${d ? '<button type="button" class="dugme sade" data-is="isVazgec">Vazgeç</button><button type="button" class="dugme sade" data-is="isSil">Sil</button>' : ''}</div>
          </form>
        </section>
      <div class="sutunlar">
        <section class="kart" data-s="bugun"><h2>Bugün</h2>
          ${kalan.length || biten.length ? `${hedefOlcegi(biten.length, kalan.length + biten.length, 'var(--vurgu)', (n) => `${n} iş`)}${isListesi([...kalan, ...biten])}` : bos('Bugün için iş yok. İlkini ekleyebilirsin.')}
          <p class="kucuk soluk">Bitmeyen iş ertesi güne kendiliğinden geçer. “Başlat” o işle bir Pomodoro açar.</p>
          ${siradakiSatir('esya')}
        </section>
        <section class="kart" data-s="ileri"><h2>Yarın</h2>${isListesi(ileri.filter((y) => y.gun === yarin)) || bos('Yarın için iş yok.')}</section>
        ${sonra.length ? `<section class="kart" data-s="ileri"><h2>Sonraki günler</h2>${Object.entries(gruplaGun(sonra)).map(([g, l]) => `<div><h3>${gunYaz(g, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>${isListesi(l)}</div>`).join('')}</section>` : ''}
      </div>
      ${eski.length ? `<section class="kart" data-s="biten"><h2>Bitirdiklerin</h2><ul class="liste">${listeBasi('is', eski).map((y) => `<li style="--renk:${alanim(y.etiket).renk}"><span class="nokta"></span><span class="esnek">${guvenli(y.is)}</span><span class="kucuk soluk">${gunKisaYaz(y.bitti)}</span>${silDugme('yapilacaklar', y.id, y.is)}</li>`).join('')}</ul>${dahaDugme('is', eski)}</section>` : ''}`;
  },
};
const isListesi = (l) => (l.length ? `<ul class="liste">${l.map((y) => isSatiri(y)).join('')}</ul>` : '');
const gruplaGun = (dizi) => { const g = {}; for (const x of dizi) (g[x.gun] ||= []).push(x); return g; };
const isDegistir = (id, degisen, secenek) => kaydet('yapilacaklar', veri.yapilacaklar.map((y) => (y.id === id ? { ...y, ...degisen } : y)), secenek);

FORM.is = (al, f) => {
  const kayit = { is: al('is'), etiket: al('etiket'), gun: al('gun') };
  if (!kayit.is) return false;
  const id = duzenlenenIs;
  duzenlenenIs = null;
  acikSekme = kayit.gun > bugun() ? 'ileri' : 'bugun'; // eklenen iş görünsün
  f.reset();
  if (id) isDegistir(id, kayit, { temiz: true }); else ekle('yapilacaklar', { ...kayit, bitti: '' });
  document.querySelector('#f-is [data-ilk]').focus();
  return false;
};
// Bugün ekranındaki tek satırlık ekleme
FORM.hizliIs = (al, f) => {
  if (!al('is')) return false;
  f.reset();
  ekle('yapilacaklar', { is: al('is'), etiket: al('etiket'), gun: bugun(), bitti: '' });
  document.querySelector('#f-hizli-is [name=is]').focus();
  return false;
};
EYLEM.isIsaret = (d) => isDegistir(d.id, { bitti: veri.yapilacaklar.find((y) => y.id === d.id).bitti ? '' : bugun() });
EYLEM.isDuzenle = (d) => { duzenlenenIs = d.id; ciz({ temiz: true }); kap.scrollTop = 0; document.querySelector('#f-is [data-ilk]').focus(); };
EYLEM.isGun = (d) => { document.querySelector('#f-is [name=gun]').value = gunEkle(bugun(), Number(d.n)); };
EYLEM.isVazgec = () => { duzenlenenIs = null; ciz({ temiz: true }); };
EYLEM.isSil = () => { const id = duzenlenenIs; duzenlenenIs = null; kaydet('yapilacaklar', veri.yapilacaklar.filter((y) => y.id !== id), { temiz: true }); };
EYLEM.isBaslat = (d) => {
  if (sayac.mod === 'calisma' && sayac.durum !== 'hazir') { haber('Sayaç zaten işliyor', 'Önce onu bitir ya da Pomodoro ekranından sıfırla.'); return; }
  const y = veri.yapilacaklar.find((x) => x.id === d.id);
  if (sayac.mod !== 'calisma') kopru.sayac('molayiGec');
  kopru.sayac('etiket', { etiket: y.etiket, is: y.is, secim: y.etiket === sayac.etiket ? sayac.secim : '' });
  kopru.sayac('baslat');
  EYLEM.git({ ekran: 'pomodoro' });
};
