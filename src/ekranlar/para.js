// Para: günlük harcama, nereye gittiği ve kenara ayrılan para.
const KATEGORILER = ['Market', 'Yemek', 'Ulaşım', 'Fatura', 'Ev', 'Giyim', 'Sağlık', 'Eğitim', 'Eğlence', 'Diğer'];
let seciliAy = null; // boşsa içinde bulunduğumuz ay

let seyahatSecili = ''; // Dünya ekranından gelince birikim formunda seçili ülke
const hedefBirikeni = (id) => topla(veri.birikimler.filter((b) => b.hedef === id), 'tutar');
const hedefAdi = (id) => { const h = veri.dunya.hedefler.find((x) => x.id === id); return h ? `${h.ad} seyahati` : ''; };

const buAy = () => bugun().slice(0, 7);
const ayEkle = (ay, n) => { const [y, a] = ay.split('-').map(Number); return anahtar(new Date(y, a - 1 + n, 1)).slice(0, 7); };
const ayYaz = (ay, secenek = { month: 'long', year: 'numeric' }) => gunYaz(`${ay}-01`, secenek);
const aydaki = (alan, ay) => veri[alan].filter((x) => x.gun.startsWith(ay));

EKRANLAR.para = {
  ad: 'Param',
  simge: () => cicekSimge('para'),
  sahne() {
    const bugunku = veri.harcamalar.filter((h) => h.gun === bugun());
    return `<div><h1>Param</h1><p>${bugunku.length ? `Bugün ${para(topla(bugunku, 'tutar'))} harcadın.`
      : veri.harcamasiz[bugun()] ? 'Bugün hiç harcamadın, aferin sana.' : 'Bugün para harcadın mı?'}</p></div>`;
  },
  sekmeler: () => ({ harcama: 'Harcama', birikim: 'Birikim', dokum: 'Ayın dökümü' }),
  ciz() {
    const ay = seciliAy || buAy(), renk = ALAN_RENK.sari;
    const harcama = aydaki('harcamalar', ay), birikim = aydaki('birikimler', ay);
    const bugunku = veri.harcamalar.filter((h) => h.gun === bugun());
    const kategoriler = KATEGORILER.map((ad) => ({ ad, deger: topla(harcama.filter((h) => h.kategori === ad), 'tutar') }))
      .filter((k) => k.deger).sort((a, b) => b.deger - a.deger).map((k) => ({ ...k, yazi: para(k.deger) }));
    const aylar = Array.from({ length: 6 }, (_, i) => ayEkle(ay, i - 5));
    const harcamasiz = Object.keys(veri.harcamasiz).filter((g) => g.startsWith(ay)).length;
    return `
      <div class="sutunlar uc">
        <section class="kart uzun ay-ozeti" data-s="harcama dokum"><h2>${ayYaz(ay)}</h2>
          <div class="ozet">
            <div class="buyuk"><strong>${para(topla(harcama, 'tutar'))}</strong><span>harcadın</span></div>
            <div><strong>${para(topla(birikim, 'tutar'))}</strong><span>kenara ayırdın</span></div>
            <div><strong>${harcamasiz} gün</strong><span>hiç harcamadın</span></div>
          </div>
          <div class="satir"><button class="dugme sade kucuk" data-is="ayDegis" data-n="-1">Önceki ay</button>
            ${ay < buAy() ? '<button class="dugme sade kucuk" data-is="ayDegis" data-n="1">Sonraki ay</button>' : ''}</div>
          ${veri.dunya.hedefler.length ? `<h3>Seyahat hedeflerin</h3>${veri.dunya.hedefler.map((h) => `<div>${guvenli(h.ad)}${hedefOlcegi(hedefBirikeni(h.id), h.tutar, 'var(--vurgu)', para)}</div>`).join('')}` : ''}
        </section>
        <section class="kart harcama-ekle" data-s="harcama"><h2>Harcama ekle</h2>
          <form id="f-harcama" data-form="harcama">
            <div class="satir">
              <label class="alan">Tutar (${paraSimgesi(veri)})<input type="number" name="tutar" data-ilk min="0.01" step="0.01" required></label>
              <label class="alan">Gün<input type="date" name="gun" value="${bugun()}" max="${bugun()}" required></label>
            </div>
            <div class="haplar" role="radiogroup" aria-label="Nereye">${KATEGORILER.map((k, i) => `<label class="hap"><input type="radio" name="kategori" value="${k}" ${i ? '' : 'checked'}><span>${k}</span></label>`).join('')}</div>
            <label class="alan">Not<input name="not" maxlength="160" placeholder="Nerede, ne için?"></label>
            <div class="satir"><button class="dugme">Harcamayı ekle</button>
              ${bugunku.length ? '' : `<button type="button" class="dugme sade" data-is="harcamadim">${veri.harcamasiz[bugun()] ? '“Harcamadım”ı geri al' : 'Bugün harcamadım'}</button>`}</div>
          </form>
        </section>
        <section class="kart" data-s="birikim"><h2>Kenara para ayır</h2>
          <form id="f-birikim" data-form="birikim">
            <div class="satir">
              <label class="alan">Tutar (${paraSimgesi(veri)})<input type="number" name="tutar" min="0.01" step="0.01" required></label>
              <label class="alan">Gün<input type="date" name="gun" value="${bugun()}" max="${bugun()}" required></label>
            </div>
            ${veri.dunya.hedefler.length ? `<label class="alan">Ne için?<select name="hedef"><option value="">Genel birikim</option>${veri.dunya.hedefler.map((h) => `<option value="${h.id}" ${h.id === seyahatSecili ? 'selected' : ''}>${guvenli(h.ad)} seyahati</option>`).join('')}</select></label>` : ''}
            <label class="alan">Not<input name="not" maxlength="160" placeholder="Ne için biriktiriyorsun?"></label>
            <div><button class="dugme">Birikime ekle</button></div>
          </form>
          <p>Bugüne kadar toplam <strong>${para(topla(veri.birikimler, 'tutar'))}</strong> ayırdın.</p>
        </section>
        <div class="sutun" data-s="dokum">${paraListesi('Harcamalar', 'harcamalar', harcama, renk)}${paraListesi('Kenara ayrılanlar', 'birikimler', birikim, 'var(--dugme)')}</div>
        <section class="kart" data-s="dokum"><h2>Nereye gitti?</h2>${kategoriler.length ? yatayGrafik(kategoriler, renk) : bos('Bu ay harcama yok.')}</section>
        <section class="kart" data-s="birikim"><h2>Aylara göre birikim (${paraSimgesi(veri)})</h2>
          ${cubukGrafik(aylar.map((a) => { const t = topla(aydaki('birikimler', a), 'tutar'); return { ad: ayYaz(a, { month: 'short' }), deger: t, ipucu: `${ayYaz(a)}: ${para(t)}`, bugun: a === ay }; }),
            'var(--dugme)', (t) => t.toLocaleString('tr-TR', { notation: 'compact', maximumFractionDigits: 1 }))}
          ${hedefOlcegi(topla(birikim, 'tutar'), veri.ayar.hedefBirikim, 'var(--dugme)', para) || '<p class="kucuk soluk">Aylık birikim hedefini Ayarlar\'dan koyabilirsin.</p>'}
        </section>
      </div>`;
  },
};
function paraListesi(baslik, alan, liste, renk) {
  const sirali = [...liste].reverse().sort((a, b) => b.gun.localeCompare(a.gun));
  return `<section class="kart ${alan === 'harcamalar' ? 'uzun' : ''}"><h2>${baslik}</h2>${sirali.length ? `<ul class="liste para-liste" style="--renk:${renk}">${sirali.map((h) => `<li><span class="nokta"></span>
    <div class="esnek">${guvenli(h.kategori || h.not || hedefAdi(h.hedef) || 'Birikim')}${h.kategori && h.not ? `<div class="kucuk soluk">${guvenli(h.not)}</div>` : ''}</div>
    <strong class="sayi">${para(h.tutar)}</strong><span class="kucuk soluk">${gunKisaYaz(h.gun)}</span>${silDugme(alan, h.id, para(h.tutar))}</li>`).join('')}</ul>` : bos('Bu ay kayıt yok.')}</section>`;
}

FORM.harcama = (al, f) => {
  const kayit = { gun: al('gun'), tutar: Number(al('tutar')), kategori: al('kategori'), not: al('not') };
  f.reset();
  if (veri.harcamasiz[kayit.gun]) { const h = { ...veri.harcamasiz }; delete h[kayit.gun]; kaydet('harcamasiz', h); }
  ekle('harcamalar', kayit);
  haber('Harcama eklendi', `${para(kayit.tutar)}, ${kayit.kategori}`);
};
FORM.birikim = (al, f) => {
  const kayit = { gun: al('gun'), tutar: Number(al('tutar')), not: al('not'), hedef: al('hedef') };
  seyahatSecili = '';
  f.reset();
  ekle('birikimler', kayit);
  haber('Kenara ayırdın', para(kayit.tutar));
};
EYLEM.harcamadim = () => {
  const h = { ...veri.harcamasiz };
  if (h[bugun()]) delete h[bugun()]; else h[bugun()] = true;
  kaydet('harcamasiz', h);
};
EYLEM.ayDegis = (d) => { seciliAy = ayEkle(seciliAy || buAy(), Number(d.n)); ciz(); };
