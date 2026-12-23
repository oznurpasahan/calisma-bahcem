// Kelime defterleri: istediğin kadar defter, her birinde kelimeler, test ve toplu ekleme.
const KAPAK_CICEK = ['menekse', 'papatya', 'lale', 'kokina', 'kasimpati', 'gul', 'aycicegi', 'unutmabeni', 'siklamen', 'kardelen'];
const OGRENILDI = 4; // bu kadar üst üste bilince "öğrenildi" sayılır

let acikDefter = null;   // ekranda açık olan defter
let defterSuz = 'hepsi', defterAra = '', duzenlenenKelime = null;
let pdfSecim = null;     // PDF için seçilen kelimeler (Set) ya da kapalıysa null
let test = null;         // { sira, cevap, sonuc, bilinen, toplam, serbest }

const defterBul = (id) => veri.defterler.find((d) => d.id === id) || veri.defterler[0];
const aktifDefter = () => defterBul(veri.ayar.aktifDefter);
const defterKelimeleri = (id) => veri.kelimeler.filter((k) => defterBul(k.defter).id === id);
const SES = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500V14.500H8L13 19V5L8 9.500ZM16.500 9A4 4 0 0 1 16.500 15M19 6.500A8 8 0 0 1 19 17.500"/></svg>';
const YILDIZ = (dolu) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="${dolu ? 'var(--vurgu)' : 'none'}" stroke="${dolu ? 'var(--vurgu)' : 'currentColor'}" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.500L14.600 9L20.500 9.700L16.100 13.700L17.300 19.600L12 16.700L6.700 19.600L7.900 13.700L3.500 9.700L9.400 9Z"/></svg>`;
const KALEM = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20L5 15.500L16 4.500L19.500 8L8.500 19Z"/></svg>';

// Bütün ekranlar kelimeyi buradan ekler; kayıt arka planda yapılır
async function kelimeEkle(bilgi) {
  const s = await kopru.kelimeEkle({ defter: aktifDefter().id, ...bilgi });
  const ad = defterBul(bilgi.defter || aktifDefter().id).ad;
  if (s.durum === 'eklendi') haber(`${ad} defterine eklendi`, `${bilgi.kelime}: ${bilgi.anlam}`);
  if (s.durum === 'var') haber(`Bu kelime ${ad} defterinde zaten var`, bilgi.kelime);
  return s.durum === 'eklendi';
}

EKRANLAR.defterler = {
  ad: 'Kelime defterim',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><path d="M-15 -18H12Q16 -18 16 -14V18H-11Q-15 18 -15 14Z" fill="#E58A80"/><path d="M-15 -18H-9V18H-11Q-15 18 -15 14Z" fill="#B8506A"/><path d="M-3 -8H10V3H-3Z" fill="#FFF7EC"/><path d="M0 -4H7M0 -1H5" stroke="#B8506A" stroke-width="1.500"/></svg>',
  sahneCicek: () => [], // burada çamaşır ipi durur
  sahne() {
    const d = acikDefter && veri.defterler.find((x) => x.id === acikDefter);
    if (!d) return `<div><h1>Kelime defterim</h1><p>${veri.defterler.length} defter, ${veri.kelimeler.length} kelime</p></div>`;
    return `<div class="defter-baslik"><span class="kapak-mini" style="--kapak:${KAPAKLAR[d.renk]}"><svg viewBox="-24 -26 48 50" aria-hidden="true">${CIZIMLER[d.cicek]()}</svg></span>
      <div><h1>${guvenli(d.ad)}</h1><p>Yeni kelimeler buraya yazılır</p></div></div>`;
  },
  ciz() {
    if (acikDefter && !veri.defterler.some((d) => d.id === acikDefter)) acikDefter = null;
    return acikDefter ? this.defter(defterBul(acikDefter)) : this.raf();
  },

  sekmeler: () => (acikDefter ? { kelimeler: 'Kelimeler', sinav: 'Kendini sına', ayar: 'Ayarları' } : { raf: 'Defterlerin', yeni: 'Yeni defter' }),

  raf() {
    const secim = (ad, liste, ciz) => `<div class="haplar" role="radiogroup" aria-label="${ad === 'renk' ? 'Kapak rengi' : 'Kapak çiçeği'}">${liste.map((x, i) => `<label class="cicek-sec" title="${ad === 'cicek' ? CICEK_ADI[x] : ''}"><input type="radio" name="${ad}" value="${x}" aria-label="${ad === 'cicek' ? CICEK_ADI[x] : x}" ${i ? '' : 'checked'}><span>${ciz(x)}</span></label>`).join('')}</div>`;
    return `
      <div class="sutunlar">
      <section class="kart" data-s="raf"><h2>Defterlerin</h2><p class="soluk">Bir defteri aç, kelimeler ona kaydedilsin.</p>
        <div class="satir"><button class="dugme" data-is="hizliAc">${BILGISAYAR ? 'Küçük kelime penceresini aç' : 'Hızlı kelime ekle'}</button>
        ${TABLET_PENCERESI ? '<button class="dugme sade" data-is="hizliPencere">Küçük pencere</button>' : ''}</div>
      <ul class="defter-raf">${veri.defterler.map((d) => {
        const l = defterKelimeleri(d.id), bilinen = l.filter((k) => k.kutu >= OGRENILDI).length;
        return `<li><button class="kapak" style="--kapak:${KAPAKLAR[d.renk]}" data-is="defterAc" data-id="${d.id}">
          <svg viewBox="-24 -26 48 50" aria-hidden="true"><circle r="23" fill="#ffffffe0"/><g transform="scale(.86)">${CIZIMLER[d.cicek]()}</g></svg>
          <b>${guvenli(d.ad)}</b><span>${l.length} kelime${l.length ? `, ${bilinen} öğrenildi` : ''}</span></button>
          ${d.id === aktifDefter().id ? '<p class="kucuk">Açık defter</p>' : ''}</li>`;
      }).join('')}</ul>${siradakiSatir('agac')}</section>
      <section class="kart" data-s="yeni"><h2>Yeni defter</h2>
        <form id="f-defter" data-form="defter">
          <label class="alan">Defterin adı<input name="ad" required maxlength="40" placeholder="Dizi kelimeleri, yazılım terimleri, fiiller..."></label>
          ${secim('renk', Object.keys(KAPAKLAR), (r) => `<i style="width:30px;height:30px;border-radius:6px;background:${KAPAKLAR[r]}"></i>`)}
          ${secim('cicek', KAPAK_CICEK, (c) => `<svg viewBox="-24 -26 48 50">${CIZIMLER[c]()}</svg>`)}
          <div><button class="dugme">Defteri oluştur</button></div>
        </form>
      ${BILGISAYAR ? '<p class="soluk kucuk">Çalışırken <b>Ctrl + Alt + K</b> tuşlarına basınca küçük kelime penceresi her yerden açılır.</p>' : ''}</section></div>`;
  },

  defter(d) {
    const l = defterKelimeleri(d.id), bilinen = l.filter((k) => k.kutu >= OGRENILDI).length, bekleyen = l.filter((k) => k.sonraki <= bugun()).length;
    return `
      <div class="sutunlar defter-acik">
      <section class="kart defter-yan" data-s="ayar"><h2>Defterlerin</h2><ul>${veri.defterler.map((x) => `<li><button data-is="defterAc" data-id="${x.id}" style="--kapak:${KAPAKLAR[x.renk]}" ${x.id === d.id ? 'aria-current="true"' : ''}><i></i><b>${guvenli(x.ad)}</b><small>${defterKelimeleri(x.id).length}</small></button></li>`).join('')}</ul></section>
      <div class="sutun" data-s="kelimeler">
        <section class="kart"><h2>Bu defterde</h2>      <div class="ozet"><div><strong>${l.length}</strong><span>kelime</span></div><div><strong>${bilinen}</strong><span>öğrenildi</span></div><div><strong>${bekleyen}</strong><span>bugün tekrar edilecek</span></div></div>
          <div class="satir"><button class="dugme" data-is="hizliAc">${BILGISAYAR ? 'Küçük pencereyi aç' : 'Hızlı ekle'}</button>${TABLET_PENCERESI ? '<button class="dugme sade" data-is="hizliPencere">Küçük pencere</button>' : ''}<button class="dugme sade" data-is="defterKapat">Bütün defterler</button></div></section>
        <section class="kart"><h2>Kelime ekle</h2>
          <form id="f-defter-kelime" data-form="defterKelime">
            <div class="satir"><label class="alan">İngilizce<input name="kelime" data-ilk data-sozluk required maxlength="80" lang="en" autocomplete="off" spellcheck="false"></label>
              <label class="alan">Anlamı<input name="anlam" required maxlength="120" autocomplete="off"></label></div>
            <div class="oneriler" id="defter-oneri"></div>
            <label class="alan">Örnek cümle (istersen)<input name="ornek" maxlength="240" lang="en" autocomplete="off"></label>
            <div><button class="dugme">Bu deftere kaydet</button></div></form></section>
          <details id="toplu"><summary>Bir listeyi topluca ekle</summary><form id="f-toplu" data-form="toplu">
            <label class="alan">Her satıra bir kelime, araya = koy<textarea name="liste" required placeholder="apple = elma&#10;give up = pes etmek"></textarea></label><div><button class="dugme">Hepsini ekle</button></div></form></details>
        </div>
        <section class="kart sinav" id="test-kutu" data-s="sinav">${testKutusu(l)}</section>
        <section class="kart" data-s="ayar"><h2>Adı ve kapağı</h2><form id="f-defter-ayar" data-form="defterAyar">
            <label class="alan">Ad<input name="ad" required maxlength="40" value="${guvenli(d.ad)}"></label>
            <div class="haplar" role="radiogroup" aria-label="Kapak rengi">${Object.entries(KAPAKLAR).map(([k, r]) => `<label class="cicek-sec"><input type="radio" name="renk" value="${k}" aria-label="${k}" ${k === d.renk ? 'checked' : ''}><span><i style="width:30px;height:30px;border-radius:6px;background:${r}"></i></span></label>`).join('')}</div>
            <div class="satir"><button class="dugme">Değişikliği kaydet</button>${d.id === 'genel' ? '' : '<button type="button" class="dugme sade" data-is="defterSil">Defteri kaldır</button>'}</div>
            ${d.id === 'genel' ? '' : `<p class="kucuk soluk">Kaldırırsan kelimeleri silinmez, ${guvenli(defterBul('genel').ad)} defterine taşınır.</p>`}</form></section>
      <section class="kart" data-s="kelimeler"><div class="satir arada"><h2>Kelimeler</h2><div class="satir">
          ${l.length && !pdfSecim ? '<button class="dugme sade" data-is="pdfAc">PDF yap</button>' : ''}
          <input style="flex:1 1 150px;width:auto" type="search" name="defter-ara" data-defter-ara value="${guvenli(defterAra)}" placeholder="Defterde ara" aria-label="Defterde ara">
          <select style="width:auto" data-is="defterSuz" aria-label="Göster">${[['hepsi', 'Hepsi'], ['yildiz', 'Yıldızlılar'], ['ogren', 'Öğreniyorum'], ['bilinen', 'Öğrendiklerim']].map(([k, y]) => `<option value="${k}" ${k === defterSuz ? 'selected' : ''}>${y}</option>`).join('')}</select></div></div>
        <div id="defter-liste">${defterListesi(d.id)}</div></section>
      </div>`;
  },
};

function suzulenler(id) {
  const ara = defterAra.toLocaleLowerCase('tr');
  const suz = { hepsi: () => true, yildiz: (k) => k.yildiz, ogren: (k) => k.kutu < OGRENILDI, bilinen: (k) => k.kutu >= OGRENILDI }[defterSuz];
  const l = defterKelimeleri(id).filter(suz).filter((k) => !ara || k.kelime.toLowerCase().includes(defterAra.toLowerCase()) || k.anlam.toLocaleLowerCase('tr').includes(ara)).reverse();
  return l;
}
function defterListesi(id) {
  const l = suzulenler(id);
  if (pdfSecim) return pdfListesi(l);
  if (!l.length) return bos(defterAra || defterSuz !== 'hepsi' ? 'Buna uyan kelime yok.' : 'Bu defter boş. İlk kelimeni “Kelime ekle” bölümünden yaz.');
  return `<ul class="liste">${listeBasi(`d-${id}`, l).map((k) => (k.id === duzenlenenKelime ? `<li><form id="f-duzenle" data-form="kelimeDuzenle" class="satir esnek" style="align-items:end">
      <label class="alan">İngilizce<input name="kelime" required maxlength="80" lang="en" value="${guvenli(k.kelime)}"></label><label class="alan">Anlamı<input name="anlam" required maxlength="120" value="${guvenli(k.anlam)}"></label>
      <label class="alan" style="flex:2">Örnek cümle<input name="ornek" maxlength="240" lang="en" value="${guvenli(k.ornek)}"></label>
      <label class="alan">Defter<select name="defter">${veri.defterler.map((d) => `<option value="${d.id}" ${d.id === id ? 'selected' : ''}>${guvenli(d.ad)}</option>`).join('')}</select></label>
      <button class="dugme">Kaydet</button><button type="button" class="dugme sade" data-is="kelimeVazgec">Vazgeç</button></form></li>`
    : `<li><button class="simge" data-is="kelimeYildiz" data-id="${k.id}" aria-pressed="${!!k.yildiz}" aria-label="${guvenli(k.kelime)} için yıldız" title="Yıldızla">${YILDIZ(k.yildiz)}</button>
      <button class="simge" data-is="seslendir" data-k="${guvenli(k.kelime)}" aria-label="${guvenli(k.kelime)} kelimesini dinle" title="Dinle">${SES}</button>
      <div class="esnek"><strong lang="en">${guvenli(k.kelime)}</strong> · ${guvenli(k.anlam)}${k.ornek ? `<div class="kucuk soluk" lang="en">${guvenli(k.ornek)}</div>` : ''}</div>
      <span class="kucuk soluk">${k.kutu >= OGRENILDI ? 'Öğrenildi' : gunKisaYaz(k.gun)}</span>
      <button class="simge" data-is="kelimeDuzenle" data-id="${k.id}" aria-label="${guvenli(k.kelime)} kelimesini düzenle" title="Düzenle">${KALEM}</button>${silDugme('kelimeler', k.id, k.kelime)}</li>`)).join('')}</ul>${dahaDugme(`d-${id}`, l)}`;
}

// ---------- Seçilen kelimelerden PDF ----------
function pdfListesi(l) {
  return `<form id="f-pdf" data-form="pdf" class="pdf-kutu">
      <p><strong id="pdf-sayi">${pdfSecim.size} kelime seçili</strong></p>
      <div class="satir"><button type="button" class="dugme sade kucuk" data-is="pdfHepsi">${defterAra || defterSuz !== 'hepsi' ? 'Görünenleri seç' : 'Hepsini seç'}</button><button type="button" class="dugme sade kucuk" data-is="pdfYildiz">Yıldızlıları seç</button><button type="button" class="dugme sade kucuk" data-is="pdfTemizle">Seçimi temizle</button></div>
      <label class="satir"><input type="checkbox" name="ornekler" checked>Örnek cümleler de olsun</label>
      <label class="satir"><input type="checkbox" name="bosAnlam">Anlamların yerini boş bırak, kalemle ben yazayım</label>
      <div class="satir"><button class="dugme" id="pdf-yap" ${pdfSecim.size ? '' : 'disabled'}>${BILGISAYAR ? 'PDF\'i kaydet' : 'PDF\'i paylaş'}</button><button type="button" class="dugme sade" data-is="pdfKapat">Vazgeç</button></div></form>
    ${l.length ? `<ul class="liste">${l.map((k) => `<li><label class="satir esnek"><input type="checkbox" data-is="pdfSec" data-id="${k.id}" ${pdfSecim.has(k.id) ? 'checked' : ''}><span><strong lang="en">${guvenli(k.kelime)}</strong> · ${guvenli(k.anlam)}</span></label></li>`).join('')}</ul>` : bos('Buna uyan kelime yok.')}`;
}
function pdfYenile() {
  document.querySelectorAll('[data-is=pdfSec]').forEach((e) => { e.checked = pdfSecim.has(e.dataset.id); });
  document.getElementById('pdf-sayi').textContent = `${pdfSecim.size} kelime seçili`;
  document.getElementById('pdf-yap').disabled = !pdfSecim.size;
}
EYLEM.pdfAc = () => { pdfSecim = new Set(); ciz(); document.getElementById('f-pdf').scrollIntoView({ block: 'center' }); };
EYLEM.pdfKapat = () => { pdfSecim = null; ciz(); };
EYLEM.pdfSec = (d, e) => { if (e.checked) pdfSecim.add(d.id); else pdfSecim.delete(d.id); pdfYenile(); };
EYLEM.pdfHepsi = () => { suzulenler(acikDefter).forEach((k) => pdfSecim.add(k.id)); pdfYenile(); };
EYLEM.pdfYildiz = () => { defterKelimeleri(acikDefter).filter((k) => k.yildiz).forEach((k) => pdfSecim.add(k.id)); pdfYenile(); };
EYLEM.pdfTemizle = () => { pdfSecim.clear(); pdfYenile(); };
FORM.pdf = async (_al, f) => {
  const d = defterBul(acikDefter), dugme = document.getElementById('pdf-yap');
  const kelimeler = defterKelimeleri(d.id).filter((k) => pdfSecim.has(k.id)).map(({ kelime, anlam, ornek }) => ({ kelime, anlam, ornek }));
  if (!kelimeler.length) return;
  dugme.disabled = true;
  const s = await kopru.kelimePdf({ ad: d.ad, cicek: d.cicek, renk: KAPAKLAR[d.renk], tarih: gunYaz(bugun(), { day: 'numeric', month: 'long', year: 'numeric' }), kelimeler, ornekler: f.ornekler.checked, bosAnlam: f.bosAnlam.checked });
  if (s.durum === 'paylasildi') { pdfSecim = null; ciz(); return; }
  if (s.durum === 'tamam') { pdfSecim = null; ciz(); haber('PDF kaydedildi', s.dosya); return; }
  dugme.disabled = false;
  if (s.durum === 'hata') haber('PDF kaydedilemedi', s.mesaj);
};

// ---------- Yazarak test ----------
function testKutusu(l) {
  if (!l.length) return `<h2>Kendini sına</h2>${bos('Kelime ekledikçe burada Türkçesini gösterip İngilizcesini soracağım.')}`;
  const bekleyen = l.filter((k) => k.sonraki <= bugun()).length;
  if (!test) return `<h2>Kendini sına</h2><p>Türkçesini görürsün, İngilizcesini yazarsın. Bildiklerin daha seyrek sorulur.</p>
    <div class="satir">${bekleyen ? `<button class="dugme" data-is="testBasla">Bugünün ${bekleyen} kelimesi</button>` : ''}<button class="dugme ${bekleyen ? 'sade' : ''}" data-is="testBasla" data-serbest="1">Karışık 10 kelime</button></div>`;
  const k = veri.kelimeler.find((x) => x.id === test.sira[0]);
  if (!k) return `<h2>Test bitti</h2><p>${test.toplam} kelimenin <strong>${test.bilinen}</strong> tanesini bildin.</p><div><button class="dugme" data-is="testKapat">Tamam</button></div>`;
  return `<div class="satir"><h2>Kendini sına</h2><span class="kucuk">${test.toplam - test.sira.length + 1} / ${test.toplam}</span></div>
    <div class="kelime-kart"><span class="kelime">${guvenli(k.anlam)}</span>
    ${test.sonuc === null ? `<form id="f-test" data-form="test" style="width:100%"><input name="cevap" lang="en" autocomplete="off" spellcheck="false" placeholder="İngilizcesi" aria-label="İngilizcesi" style="text-align:center">
        <div class="satir" style="justify-content:center"><button class="dugme">Kontrol et</button><button type="button" class="dugme sade" data-is="testBilmiyorum">Bilmiyorum</button></div></form>`
      : `<p><strong>${test.sonuc ? 'Doğru' : 'Doğrusu'}: <span lang="en">${guvenli(k.kelime)}</span></strong>${!test.sonuc && test.cevap ? `<br><span class="kucuk">Sen "${guvenli(test.cevap)}" yazdın</span>` : ''}</p>${k.ornek ? `<p class="kucuk" lang="en">${guvenli(k.ornek)}</p>` : ''}
        <div class="satir"><button class="simge" data-is="seslendir" data-k="${guvenli(k.kelime)}" aria-label="Dinle" title="Dinle">${SES}</button><button class="dugme" id="test-ileri" data-is="testIleri">Sıradaki</button></div>`}</div>
    <div><button class="dugme sade kucuk" data-is="testKapat">Testi bitir</button></div>`;
}
EYLEM.testBasla = (d) => {
  let l = defterKelimeleri(acikDefter);
  l = d.serbest ? l.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 10) : l.filter((k) => k.sonraki <= bugun());
  test = { sira: l.map((k) => k.id), toplam: l.length, bilinen: 0, sonuc: null, cevap: '', serbest: !!d.serbest };
  ciz();
  document.querySelector('#f-test input')?.focus();
};
const sade = (s) => s.toLowerCase().trim().replace(/^to /, '').replace(/[^a-z0-9]+/g, ' ').trim();
function testSonuc(cevap) {
  const k = veri.kelimeler.find((x) => x.id === test.sira[0]);
  test.cevap = cevap;
  test.sonuc = !!sade(cevap) && sade(cevap) === sade(k.kelime);
  if (test.sonuc) test.bilinen += 1;
  // Karışık testte bilmek tekrar gününü değiştirmez; unutmak her durumda yarına alır
  if (!test.serbest || !test.sonuc) kaydet('kelimeler', veri.kelimeler.map((x) => (x.id === k.id ? tekrarla(x, test.sonuc) : x)));
  else ciz();
  document.getElementById('test-ileri')?.focus();
}
FORM.test = (al) => { testSonuc(al('cevap')); return false; };
EYLEM.testBilmiyorum = () => testSonuc('');
EYLEM.testIleri = () => { test.sira.shift(); test.sonuc = null; ciz(); document.querySelector('#f-test input')?.focus(); };
EYLEM.testKapat = () => { test = null; ciz(); };

// ---------- Defter işlemleri ----------
function defteriAc(id) {
  acikDefter = id; test = null; pdfSecim = null; duzenlenenKelime = null; defterAra = ''; defterSuz = 'hepsi';
  ayarla({ aktifDefter: id }, { temiz: true });
  kap.scrollTop = 0;
}
EYLEM.defterAc = (d) => defteriAc(d.id);
EYLEM.defterKapat = () => { acikDefter = null; test = null; pdfSecim = null; ciz({ temiz: true }); };
// Bilgisayarda ayrı küçük pencere, telefonda ve tablette alttan açılan form
// Küçük pencerenin diğer uygulamaların üstünde durması için Android bir kez izin ister
let istenenPencere = '';
function pencereIste(tur) {
  if (kopru.pencereDurumu() === 'hazir') { pencereAc(tur); return; }
  istenenPencere = tur;
  const p = document.getElementById('hizli-kelime');
  p.innerHTML = `<div class="ic"><h2 id="hizli-baslik">Bir kez izin gerekiyor</h2>
    <p>Küçük pencerenin diğer uygulamaların üstünde durabilmesi için, açılacak listeden <b>Çalışma Bahçem</b>'i bul, izni aç ve geri dön.</p>
    <div class="satir"><button type="button" class="dugme" data-is="pencereIzin">İzin ekranını aç</button><button type="button" class="dugme sade" data-is="hizliKapat">Vazgeç</button></div></div>`;
  p.showModal();
}
const pencereAc = (tur) => (tur === 'mini' ? kopru.miniGoster() : kopru.hizliAc());
EYLEM.pencereIzin = () => { document.getElementById('hizli-kelime').close(); pencereAc(istenenPencere); };
EYLEM.hizliPencere = () => pencereIste('hizli');
EYLEM.hizliAc = () => {
  if (BILGISAYAR) { kopru.hizliAc(); return; }
  const p = document.getElementById('hizli-kelime');
  p.innerHTML = `<form class="ic" data-form="hizliKelime">
    <div class="satir arada"><h2 id="hizli-baslik">Kelime ekle</h2><button type="button" class="simge" data-is="hizliKapat" aria-label="Kapat">✕</button></div>
    <label class="alan">Defter<select name="defter">${veri.defterler.map((d) => `<option value="${d.id}" ${d.id === aktifDefter().id ? 'selected' : ''}>${guvenli(d.ad)}</option>`).join('')}</select></label>
    <div class="satir"><label class="alan">İngilizce<input name="kelime" data-ilk data-sozluk required maxlength="80" lang="en" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
      <label class="alan">Anlamı<input name="anlam" required maxlength="120" autocomplete="off" autocapitalize="none"></label></div>
    <div class="oneriler"></div><input type="hidden" name="ornek">
    <button class="dugme">Deftere kaydet</button><p class="kucuk" role="status"></p></form>`;
  p.showModal();
  p.querySelector('[data-ilk]').focus();
};
EYLEM.hizliKapat = () => document.getElementById('hizli-kelime').close();
FORM.hizliKelime = async (al, f) => {
  const b = { kelime: al('kelime'), anlam: al('anlam'), ornek: al('ornek'), defter: al('defter') };
  const s = await kopru.kelimeEkle(b), ad = defterBul(b.defter).ad;
  f.querySelector('[role=status]').textContent = s.durum === 'eklendi' ? `Kaydedildi: ${b.kelime}` : `${ad} defterinde zaten var: ${b.kelime}`;
  if (s.durum !== 'eklendi') return;
  f.kelime.value = f.anlam.value = f.elements.ornek.value = '';
  f.querySelector('.oneriler').innerHTML = '';
  f.kelime.focus();
};
FORM.defter = (al) => {
  const ad = al('ad');
  if (!ad) return false;
  const id = yeniId();
  veri.defterler = [...veri.defterler, { id, ad, renk: al('renk'), cicek: al('cicek'), gun: bugun() }];
  kopru.degistir('defterler', veri.defterler);
  defteriAc(id);
};
FORM.defterAyar = (al) => {
  if (!al('ad')) return false;
  kaydet('defterler', veri.defterler.map((d) => (d.id === acikDefter ? { ...d, ad: al('ad'), renk: al('renk') } : d)), { temiz: true });
};
EYLEM.defterSil = () => {
  const id = acikDefter, d = defterBul(id), adet = defterKelimeleri(id).length;
  veri.kelimeler = veri.kelimeler.map((k) => (k.defter === id ? { ...k, defter: 'genel' } : k));
  kopru.degistir('kelimeler', veri.kelimeler);
  veri.defterler = veri.defterler.filter((x) => x.id !== id);
  kopru.degistir('defterler', veri.defterler);
  acikDefter = null;
  ayarla({ aktifDefter: 'genel' }, { temiz: true });
  haber(`${d.ad} kaldırıldı`, adet ? `${adet} kelime ${defterBul('genel').ad} defterine taşındı` : '');
};

FORM.defterKelime = async (al, f) => {
  const b = { kelime: al('kelime'), anlam: al('anlam'), ornek: al('ornek'), defter: acikDefter };
  f.reset();
  document.getElementById('defter-oneri').innerHTML = '';
  await kelimeEkle(b);
  document.querySelector('#f-defter-kelime [data-ilk]')?.focus();
};
FORM.toplu = async (al, f) => {
  const satirlar = al('liste').split('\n').map((s) => s.split(/\s*(?:=|\t|:| - | – )\s*/)).map(([k, ...a]) => [k?.trim(), a.join(', ').trim()]);
  const gecerli = satirlar.filter(([k, a]) => k && a), eksik = satirlar.filter(([k, a]) => k && !a).length;
  f.reset();
  let eklenen = 0;
  for (const [kelime, anlam] of gecerli) if ((await kopru.kelimeEkle({ kelime, anlam, ornek: '', defter: acikDefter })).durum === 'eklendi') eklenen += 1;
  haber(`${eklenen} kelime eklendi`, [gecerli.length - eklenen && `${gecerli.length - eklenen} kelime zaten vardı`, eksik && `${eksik} satırda anlam yoktu`].filter(Boolean).join(', '));
};
EYLEM.kelimeYildiz = (d) => kaydet('kelimeler', veri.kelimeler.map((k) => (k.id === d.id ? { ...k, yildiz: !k.yildiz } : k)));
EYLEM.kelimeDuzenle = (d) => { duzenlenenKelime = d.id; ciz(); document.querySelector('#f-duzenle input').focus(); };
EYLEM.kelimeVazgec = () => { duzenlenenKelime = null; ciz(); };
FORM.kelimeDuzenle = (al) => {
  const id = duzenlenenKelime;
  if (!al('kelime') || !al('anlam')) return false;
  duzenlenenKelime = null;
  kaydet('kelimeler', veri.kelimeler.map((k) => (k.id === id ? { ...k, kelime: al('kelime'), anlam: al('anlam'), ornek: al('ornek'), defter: al('defter') } : k)));
};
EYLEM.defterSuz = (_d, e) => { defterSuz = e.value; document.getElementById('defter-liste').innerHTML = defterListesi(acikDefter); };
EYLEM.seslendir = (d) => seslendir(d.k, () => haber('İngilizce ses bulunamadı', BILGISAYAR ? 'Windows ayarlarından İngilizce konuşma paketi eklenebilir.' : 'Telefon ayarlarındaki "Metin okuma" bölümünden İngilizce ses eklenebilir.'));

let sozlukZaman;
document.addEventListener('input', (o) => {
  if (o.target.matches('[data-defter-ara]')) { defterAra = o.target.value.trim(); document.getElementById('defter-liste').innerHTML = defterListesi(acikDefter); }
  if (!o.target.matches('[data-sozluk]')) return;
  clearTimeout(sozlukZaman);
  const kelime = o.target.value.trim(), f = o.target.form, kutu = f.querySelector('.oneriler');
  kutu.innerHTML = '';
  if (kelime.length < 2) return;
  sozlukZaman = setTimeout(async () => {
    const y = await kopru.dunya('sozluk', { kelime, yon: 'en-tr' });
    if (!f.isConnected || f.kelime.value.trim() !== kelime) return;
    const s = y.sonuc;
    kutu.innerHTML = sozlukMaddesi(y);
    if (!f.anlam.value && s?.anlamlar.length) f.anlam.value = s.anlamlar[0];
    if (!f.ornek.value && s?.ornek) f.ornek.value = s.ornek;
  }, 600);
});
// Sözlük maddesi: anlamlar isim, fiil… diye ayrı; açıklama ve örnek yer kaplamasın diye kapalı durur
function sozlukMaddesi({ hata, sonuc: s }) {
  if (hata) return '<span class="kucuk soluk">Anlam önerisi için internet gerekiyor.</span>';
  const dugmeler = (l, ornek = '') => l.map((a) => `<button type="button" data-is="anlamSec" data-a="${guvenli(a)}" data-o="${guvenli(ornek)}">${guvenli(a)}</button>`).join('');
  const turler = s?.turler || [];
  if (!turler.length) return s?.anlamlar.length ? dugmeler(s.anlamlar) : '<span class="kucuk soluk">Öneri bulamadım, anlamını sen yaz.</span>';
  const ayrinti = turler.filter((t) => t.tanim || t.ornek);
  return `<div class="madde"><div class="madde-anlam">${turler.map((t) => `<span>${t.tur ? `<i>${t.tur}</i>` : ''}${t.anlamlar.length ? dugmeler(t.anlamlar, t.ornek) : '<span class="kucuk soluk">Türkçesini bulamadım, sen yaz.</span>'}</span>`).join('')}</div>
    ${ayrinti.length ? `<details><summary>Açıklama ve örnek</summary>${s.okunus ? `<p>${guvenli(s.okunus)}</p>` : ''}${ayrinti.map((t) => `<p lang="en">${t.tur ? `<i lang="tr">${t.tur}</i> ` : ''}${guvenli(t.tanim)}${t.ornek ? ` <em>${guvenli(t.ornek)}</em>` : ''}</p>`).join('')}<p class="soluk">Kaynak: Vikisözlük (CC BY-SA)</p></details>` : ''}</div>`;
}
EYLEM.anlamSec = (d, e) => {
  const f = e.closest('form'), o = f.elements.ornek;
  f.anlam.value = d.a;
  // Örneği elle değiştirmediyse seçilen anlamınkiyle değiştir
  if (o && d.o && (!o.value || [...f.querySelectorAll('[data-o]')].some((b) => b.dataset.o === o.value))) o.value = d.o;
};
