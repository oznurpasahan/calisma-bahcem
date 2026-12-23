// Alışkanlıklar: günde bir dokunuşla işaretlenen küçük şeyler. Adı, simgesi, rengi, günleri ve hedefi değiştirilebilir.
// Kayıt: { id, ad, simge, renk, gunler: [0-6], hedef: günde kaç kez, saat: '' ya da '20:00' }
// İşaretler: veri.aliskanlikIsaret[gün] = { alışkanlık kimliği: kaç kez }
const HER_GUN = [0, 1, 2, 3, 4, 5, 6];
// Bir dokunuşla eklenen hazırlar
const HAZIR_ALISKANLIK = [
  { ad: 'Su iç', simge: 'damla', renk: 'deniz', hedef: 8 }, { ad: 'Kitap oku', simge: 'kitap', renk: 'gul', hedef: 1 },
  { ad: 'Spor yap', simge: 'agirlik', renk: 'bal', hedef: 1, gunler: [1, 3, 5] }, { ad: 'Yürüyüş', simge: 'ayak', renk: 'yaprak', hedef: 1 },
  { ad: 'Erken yat', simge: 'ay', renk: 'gece', hedef: 1 }, { ad: 'Telefonsuz bir saat', simge: 'telefon', renk: 'lavanta', hedef: 1 },
];
let duzenlenenAliskanlik = null; // kimlik ya da 'yeni'

const aliskanlikSimge = (a) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${(SIMGELER[a.simge] || SIMGELER.yildiz)[1]}</svg>`;
const aliskanlikSayisi = (a, g) => veri.aliskanlikIsaret[g]?.[a.id] || 0;
const aliskanlikTamam = (a, g) => aliskanlikSayisi(a, g) >= a.hedef;
const aliskanlikGunu = (a, g) => a.gunler.includes(tarih(g).getDay());
const gununAliskanliklari = (g) => veri.aliskanliklar.filter((a) => aliskanlikGunu(a, g));

// Seçili günlerde üst üste kaç kez yapıldı; bugün henüz yapılmadıysa seri bozulmaz
function aliskanlikSerisi(a) {
  let g = bugun(), n = 0;
  if (!aliskanlikTamam(a, g)) g = gunEkle(g, -1);
  for (let i = 0; i < 3660; i++, g = gunEkle(g, -1)) {
    if (aliskanlikTamam(a, g)) n += 1; else if (aliskanlikGunu(a, g)) break;
  }
  return n;
}
// Dokundukça sayar; hedef dolduktan sonraki dokunuş sıfırlar
EYLEM.aliskanlikIsaret = (d) => {
  const a = veri.aliskanliklar.find((x) => x.id === d.id), n = aliskanlikSayisi(a, d.gun), gun = { ...veri.aliskanlikIsaret[d.gun] };
  gun[a.id] = n >= a.hedef ? 0 : n + 1;
  kaydet('aliskanlikIsaret', { ...veri.aliskanlikIsaret, [d.gun]: gun });
};
const aliskanlikDugme = (a, g) => {
  const n = aliskanlikSayisi(a, g), tamam = n >= a.hedef;
  return `<button class="aliskanlik ${tamam ? 'tamam' : ''}" style="--renk:${KAPAKLAR[a.renk]};--dolu:${Math.min(100, (n / a.hedef) * 100)}%" data-is="aliskanlikIsaret" data-id="${a.id}" data-gun="${g}" aria-label="${guvenli(a.ad)}, ${n} / ${a.hedef}${tamam ? ', tamam' : ''}">
    <i>${aliskanlikSimge(a)}</i><span>${guvenli(a.ad)}</span><small>${tamam ? '✓' : a.hedef > 1 ? `${n}/${a.hedef}` : ''}</small></button>`;
};

function aliskanlikFormu() {
  const a = veri.aliskanliklar.find((x) => x.id === duzenlenenAliskanlik) || { ad: '', simge: 'yildiz', renk: 'yaprak', gunler: HER_GUN, hedef: 1, saat: '' };
  const yeni = duzenlenenAliskanlik === 'yeni';
  return `<section class="kart" id="aliskanlik-form"><h2>${yeni ? 'Yeni alışkanlık' : 'Alışkanlığı değiştir'}</h2>
    <form id="f-aliskanlik" data-form="aliskanlik">
      <label class="alan">Adı<input name="ad" data-ilk required maxlength="40" value="${guvenli(a.ad)}" placeholder="Örneğin: 10 sayfa kitap" autocomplete="off"></label>
      <div><h3>Simgesi</h3><div class="cicek-secenek sola" role="radiogroup" aria-label="Simge">${Object.entries(SIMGELER).map(([k, s]) => `<label class="cicek-sec" title="${s[0]}"><input type="radio" name="simge" value="${k}" aria-label="${s[0]}" ${k === a.simge ? 'checked' : ''}><span>${aliskanlikSimge({ simge: k })}</span></label>`).join('')}</div></div>
      <div><h3>Rengi</h3><div class="cicek-secenek sola" role="radiogroup" aria-label="Renk">${Object.entries(KAPAKLAR).map(([k, r]) => `<label class="cicek-sec"><input type="radio" name="renk" value="${k}" aria-label="${k}" ${k === a.renk ? 'checked' : ''}><span><i style="width:28px;height:28px;border-radius:7px;background:${r}"></i></span></label>`).join('')}</div></div>
      <div><h3>Günleri</h3><div class="haplar" role="group" aria-label="Günler" style="margin-top:8px">${HAFTA.map((g) => `<label class="hap"><input type="checkbox" name="gunler" value="${g}" ${a.gunler.includes(g) ? 'checked' : ''}><span>${GUN_KISA[g]}</span></label>`).join('')}</div></div>
      <div class="satir"><label class="alan">Günde kaç kez?<input type="number" name="hedef" min="1" max="50" required value="${a.hedef}"></label>
        <label class="alan">Hatırlatma saati (istersen)<input type="time" name="saat" value="${a.saat}"></label></div>
      <div class="satir"><button class="dugme">Kaydet</button><button type="button" class="dugme sade" data-is="aliskanlikVazgec">Vazgeç</button>
        ${yeni ? '' : '<button type="button" class="dugme sade" data-is="aliskanlikSil">Sil</button>'}</div>
    </form></section>`;
}

EKRANLAR.aliskanliklar = {
  ad: 'Alışkanlıklar',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><path d="M8 -6L20 -14L22 -10L10 6Z" fill="#8FC3CF"/><path d="M-12 -8A8 8 0 0 0 -18 10" stroke="#5E9FB0" stroke-width="4" fill="none"/><rect x="-14" y="-10" width="25" height="28" rx="5" fill="#74B3C2"/><path d="M-14 -1H11" stroke="#CBE6EB" stroke-width="3"/><path d="M-10 -14A8 6 0 0 1 7 -14" stroke="#5E9FB0" stroke-width="4" fill="none"/></svg>',
  sahneCicek: () => [], // burada kuş evleri durur
  sahne() {
    const l = gununAliskanliklari(bugun()), n = l.filter((a) => aliskanlikTamam(a, bugun())).length;
    return `<div><h1>Alışkanlıklar</h1><p>${!l.length ? 'Yaptıkça kuş evlerine kuşlar gelir' : n === l.length ? 'Bugünkülerin hepsi tamam' : `Bugün ${n} / ${l.length} tamam`}</p></div>`;
  },
  ciz() {
    const g = bugun(), ilk = haftaBasi(), ayin = g.slice(0, 7), bugunku = gununAliskanliklari(g);
    const yeni = '<button class="dugme" data-is="aliskanlikYeni">Yeni alışkanlık</button>';
    const eklenecek = HAZIR_ALISKANLIK.filter((h) => !veri.aliskanliklar.some((a) => a.ad === h.ad));
    return `
      ${duzenlenenAliskanlik ? aliskanlikFormu() : ''}
      <div class="sutunlar genis alis"><div class="sutun">
      ${bugunku.length ? `<section class="kart"><h2>Bugün</h2><div class="aliskanliklar">${bugunku.map((a) => aliskanlikDugme(a, g)).join('')}</div></section>` : ''}
      ${veri.aliskanliklar.length ? `<section class="kart"><div class="satir arada"><h2>Bu hafta</h2>${yeni}</div><p class="kucuk soluk">Yaptıkça dokun. Değiştirmek için alışkanlığın adına dokun.</p><ul class="liste">${veri.aliskanliklar.map((a) => {
        let gereken = 0, yapilan = 0;
        for (let d = `${ayin}-01`; d <= g; d = gunEkle(d, 1)) { const t = aliskanlikTamam(a, d); if (aliskanlikGunu(a, d) || t) gereken += 1; if (t) yapilan += 1; }
        const seri = aliskanlikSerisi(a);
        return `<li class="aliskanlik-satir" style="--renk:${KAPAKLAR[a.renk]}"><button class="ad" data-is="aliskanlikDuzenle" data-id="${a.id}"><i>${aliskanlikSimge(a)}</i><span><b>${guvenli(a.ad)}</b><small>${seri > 1 ? `üst üste ${seri} kez · ` : ''}bu ay ${yapilan}/${gereken}</small></span></button>
          <div class="hafta-isaret">${HAFTA.map((h, i) => { const d = gunEkle(ilk, i), var_ = aliskanlikGunu(a, d), n = aliskanlikSayisi(a, d);
            return `<button data-is="aliskanlikIsaret" data-id="${a.id}" data-gun="${d}" class="${n >= a.hedef ? 'tamam' : n ? 'yarim' : ''} ${var_ ? '' : 'bos-gun'} ${d === g ? 'bugun' : ''}" ${d > g ? 'disabled' : ''} aria-label="${GUNLER[h]}, ${n} / ${a.hedef}"><span>${GUN_KISA[h]}</span><i>${n >= a.hedef ? '✓' : n || ''}</i></button>`; }).join('')}</div></li>`;
      }).join('')}</ul></section>` : `<section class="kart"><h2>İlk alışkanlığın</h2>${bos('Hazırlardan birine dokunarak hemen başlayabilir ya da kendi alışkanlığını yazabilirsin.')}<div>${yeni}</div></section>`}
      ${siradakiSatir('hayvan')}
      </div>
      ${eklenecek.length ? `<section class="kart"><h2>Hazır alışkanlıklar</h2><p class="soluk kucuk">Dokununca eklenir, sonra istediğin gibi değiştirirsin.</p>
        <div class="aliskanliklar">${eklenecek.map((h) => `<button class="aliskanlik" style="--renk:${KAPAKLAR[h.renk]};--dolu:0%" data-is="aliskanlikHazir" data-ad="${h.ad}"><i>${aliskanlikSimge(h)}</i><span>${h.ad}</span><small>+</small></button>`).join('')}</div></section>` : ''}</div>`;
  },
};
EYLEM.aliskanlikYeni = () => { duzenlenenAliskanlik = 'yeni'; aliskanlikFormAc(); };
EYLEM.aliskanlikDuzenle = (d) => { duzenlenenAliskanlik = d.id; aliskanlikFormAc(); };
function aliskanlikFormAc() { ciz({ temiz: true }); kap.scrollTop = 0; document.querySelector('#f-aliskanlik [data-ilk]').focus({ preventScroll: true }); }
EYLEM.aliskanlikVazgec = () => { duzenlenenAliskanlik = null; ciz({ temiz: true }); };
EYLEM.aliskanlikSil = () => { const id = duzenlenenAliskanlik; duzenlenenAliskanlik = null; kaydet('aliskanliklar', veri.aliskanliklar.filter((a) => a.id !== id), { temiz: true }); };
EYLEM.aliskanlikHazir = (d) => ekle('aliskanliklar', { gunler: HER_GUN, saat: '', ...HAZIR_ALISKANLIK.find((h) => h.ad === d.ad) });
FORM.aliskanlik = (al) => {
  const gunler = al.hepsi('gunler').map(Number);
  if (!gunler.length) { haber('En az bir gün seç'); return false; }
  const kayit = { ad: al('ad'), simge: al('simge'), renk: al('renk'), gunler, hedef: Math.min(50, Math.max(1, Math.round(Number(al('hedef'))) || 1)), saat: al('saat') };
  if (!kayit.ad) return false;
  const id = duzenlenenAliskanlik;
  duzenlenenAliskanlik = null;
  kaydet('aliskanliklar', id === 'yeni' ? [...veri.aliskanliklar, { id: yeniId(), ...kayit }] : veri.aliskanliklar.map((a) => (a.id === id ? { ...a, ...kayit } : a)), { temiz: true });
  haber('Alışkanlık kaydedildi', kayit.ad);
  return false;
};
