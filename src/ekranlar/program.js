// Haftalık program. Saati gelince bildirimi main.js gönderir.
let duzenlenen = null;
let programGunu = null, butunHafta = false; // telefonda açık olan gün; diğer ekranlarda yedi gün yan yana durur

const gununProgrami = (gun) => {
  const g = tarih(gun).getDay();
  return veri.program.filter((p) => p.gunler.includes(g)).sort((a, b) => a.saat.localeCompare(b.saat));
};
const programBittiMi = (gun, id) => (veri.programBitti[gun] || []).includes(id);
EYLEM.programIsaret = (d) => {
  const liste = veri.programBitti[d.gun] || [];
  kaydet('programBitti', { ...veri.programBitti, [d.gun]: liste.includes(d.id) ? liste.filter((x) => x !== d.id) : [...liste, d.id] });
};

EKRANLAR.program = {
  ad: 'Haftalık program',
  simge: () => cicekSimge('program'),
  sahneCicek: () => [], // burada fenerler durur
  sahne() {
    const l = gununProgrami(bugun()), n = l.filter((d) => programBittiMi(bugun(), d.id)).length;
    return `<div><h1>Haftalık program</h1><p>${l.length ? `Bugün ${l.length} program var${n ? `, ${n} tamam` : ''}` : 'Bugün için program yok'}</p></div>`;
  },
  sekmeler: () => ({ hafta: 'Haftam', ekle: duzenlenen ? 'Programı değiştir' : 'Programa ekle' }),
  ciz() {
    const secili = programGunu ?? HAFTA.indexOf(new Date().getDay());
    const p = veri.program.find((x) => x.id === duzenlenen);
    const ilk = haftaBasi(), once = veri.ayar.onceHatirlat;
    return `
      <div class="gun-sekme" data-s="hafta" role="group" aria-label="Gün seç">${HAFTA.map((g, i) => `<button data-is="programGun" data-n="${i}" aria-label="${GUNLER[g]}" aria-pressed="${!butunHafta && i === secili}" class="${gunEkle(ilk, i) === bugun() ? 'bugun' : ''}">${GUN_KISA[g]}</button>`).join('')}</div>
      <div data-s="hafta" class="hafta ${butunHafta ? 'hepsi' : ''}">${HAFTA.map((g, i) => {
        const gun = gunEkle(ilk, i), dersler = gununProgrami(gun);
        return `<section class="gun ${gun === bugun() ? 'bugun' : ''} ${i === secili ? 'secili' : i === (secili + 1) % 7 ? 'sonraki' : ''}"><h3>${GUNLER[g]}</h3>
          ${dersler.map((d) => `<button class="ders" style="--renk:${alanim(d.etiket).renk}" data-is="programDuzenle" data-id="${d.id}">
            <b>${d.saat}${d.bitis ? `–${d.bitis}` : ''}</b><span class="${programBittiMi(gun, d.id) ? 'bitti' : ''}">${guvenli(d.baslik)}</span><small>${guvenli(alanim(d.etiket).ad)}${programBittiMi(gun, d.id) ? ', tamam ✓' : ''}</small></button>`).join('') || '<span class="kucuk soluk" style="padding:0 4px">Boş</span>'}
        </section>`;
      }).join('')}</div>
      <button data-s="hafta" class="dugme sade butun-hafta" data-is="programHepsi">${butunHafta ? 'Gün gün göster' : 'Bütün haftayı göster'}</button>
      <p class="kucuk soluk" data-s="hafta">Saati gelince bildirim gelir${once ? `, ${once} dakika önce de hatırlatırım` : ''}. Değiştirmek için satıra tıkla.</p>
      <section class="kart" id="program-form" data-s="ekle"><h2>${p ? 'Programı değiştir' : 'Programa ekle'}</h2>
        <form id="f-program" data-form="program">
          <label class="alan">Ne yapacaksın?<input name="baslik" data-ilk required maxlength="80" value="${guvenli(p?.baslik)}" placeholder="Örneğin: Kitap okuma"></label>
          ${etiketHaplari('etiket', p?.etiket, !!p)}
          <div class="haplar" role="group" aria-label="Günler">${HAFTA.map((g) => `<label class="hap"><input type="checkbox" name="gunler" value="${g}" ${(p ? p.gunler.includes(g) : g === new Date().getDay()) ? 'checked' : ''}><span>${GUNLER[g]}</span></label>`).join('')}</div>
          <div class="satir">
            <label class="alan">Başlangıç<input type="time" name="saat" required value="${p?.saat || ''}"></label>
            <label class="alan">Bitiş (istersen)<input type="time" name="bitis" value="${p?.bitis || ''}"></label>
          </div>
          <div class="satir"><button class="dugme">${p ? 'Değişikliği kaydet' : 'Programa ekle'}</button>
            ${p ? '<button type="button" class="dugme sade" data-is="programVazgec">Vazgeç</button><button type="button" class="dugme sade" data-is="programSil">Programdan sil</button>' : ''}</div>
        </form>
      </section>`;
  },
};

FORM.program = (al) => {
  const gunler = al.hepsi('gunler').map(Number);
  if (!gunler.length) { haber('En az bir gün seç'); return false; }
  if (al('bitis') && al('bitis') <= al('saat')) { haber('Bitiş saati başlangıçtan sonra olmalı'); return false; }
  const kayit = { baslik: al('baslik'), etiket: al('etiket'), gunler, saat: al('saat'), bitis: al('bitis') };
  if (!kayit.baslik) return false;
  const yeni = duzenlenen
    ? veri.program.map((x) => (x.id === duzenlenen ? { ...x, ...kayit } : x))
    : [...veri.program, { id: yeniId(), ...kayit }];
  duzenlenen = null;
  acikSekme = 'hafta';
  kaydet('program', yeni, { temiz: true });
  haber('Program güncellendi', `${kayit.saat} ${kayit.baslik}`);
};
EYLEM.programDuzenle = (d) => {
  duzenlenen = d.id;
  acikSekme = 'ekle';
  ciz({ temiz: true });
  document.querySelector('#f-program [data-ilk]').focus();
};
EYLEM.programGun = (d) => { programGunu = Number(d.n); butunHafta = false; ciz(); };
EYLEM.programHepsi = () => { butunHafta = !butunHafta; ciz(); };
EYLEM.programVazgec = () => { duzenlenen = null; acikSekme = 'hafta'; ciz({ temiz: true }); };
EYLEM.programSil = () => {
  const id = duzenlenen;
  duzenlenen = null;
  acikSekme = 'hafta';
  kaydet('program', veri.program.filter((x) => x.id !== id), { temiz: true });
};
