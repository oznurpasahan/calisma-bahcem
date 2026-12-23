// Menü, ekran değiştirme ve olayların dağıtımı.
let aktif = 'bugun';
const govde = document.getElementById('ekran'), kap = document.getElementById('kaydir'); // kap: bahçe + menü + sayfa, birlikte kayar

// Ekran yeniden çizilirken yarım kalmış yazılar kaybolmasın
const alanAdi = (e) => `${e.closest('form')?.id || ''}|${e.name}|${['radio', 'checkbox'].includes(e.type) ? e.value : ''}`;
function yazilanlariAl() {
  const m = new Map();
  for (const e of kap.querySelectorAll('[name]')) m.set(alanAdi(e), ['radio', 'checkbox'].includes(e.type) ? e.checked : e.value);
  return m;
}
function yazilanlariKoy(m) {
  for (const e of kap.querySelectorAll('[name]')) {
    if (!m.has(alanAdi(e))) continue;
    if (['radio', 'checkbox'].includes(e.type)) e.checked = m.get(alanAdi(e)); else e.value = m.get(alanAdi(e));
  }
}

// Sayfa sekmeleri: EKRANLAR.x.sekmeler() { anahtar: ad } verir, data-s="anahtar" taşıyan bölümler yalnızca o sekmede görünür.
// Gizlenen bölüm sayfada durur; yarım yazılar da kimlikle bulunan kutular da kaybolmaz.
let acikSekme = '';
function sekmeKur(e) {
  const liste = Object.entries(e.sekmeler?.() || {});
  if (!liste.length) return;
  if (!liste.some(([k]) => k === acikSekme)) acikSekme = liste[0][0];
  for (const x of govde.querySelectorAll('[data-s]')) x.hidden = !x.dataset.s.split(' ').includes(acikSekme);
  for (const x of govde.querySelectorAll('.sutunlar')) if (x.childElementCount) x.hidden ||= [...x.children].every((c) => c.hidden);
  // Sekmenin adını tekrar eden başlık gösterilmez
  const acikAd = Object.fromEntries(liste)[acikSekme].replace(/ \(.*/, '');
  for (const x of govde.querySelectorAll('.kart > h2')) if (x.textContent === acikAd) x.hidden = true;
  const cubuk = document.createElement('div');
  cubuk.className = 'sekmeler';
  cubuk.setAttribute('role', 'group');
  cubuk.setAttribute('aria-label', `${e.ad} bölümleri`);
  cubuk.innerHTML = liste.map(([k, a]) => `<button data-is="sekme" data-sekme="${k}" aria-pressed="${k === acikSekme}">${a}</button>`).join('');
  govde.querySelector('.ekran').prepend(cubuk);
}
EYLEM.sekme = (d) => { acikSekme = d.sekme; ciz(); document.querySelector('.sekmeler [aria-pressed=true]').focus({ preventScroll: true }); };

function ciz({ temiz = false } = {}) {
  const eski = temiz ? null : yazilanlariAl();
  const acikOlan = temiz ? [] : [...govde.querySelectorAll('details[open]')].map((x) => x.id);
  const odak = document.activeElement?.name && kap.contains(document.activeElement) ? alanAdi(document.activeElement) : null;
  const sus = MEVSIM_SUS[susTemasi(veri.ayar)];
  // İlk açılışta önce kurulum ekranı gelir; başka cihazda kapatılan sayfa açık kalmaz
  if (!veri.ayar.kuruldu) aktif = 'kurulum'; else if (aktif === 'kurulum' || !acikMi(aktif)) aktif = 'bugun';
  document.getElementById('menu').hidden = aktif === 'kurulum';
  const e = EKRANLAR[aktif];
  temaUygula();
  govde.className = e.sahne ? 'gazete' : '';
  govde.innerHTML = `<div class="ekran">${e.ciz()}</div>${sus ? sus.manzara() : ''}`;
  // Kendi sahnesi olmayan sayfanın başlığı bahçenin göğüne taşınır
  const ust = e.sahne ? null : govde.querySelector('header.ust'), baslik = ust?.firstElementChild;
  sahneKur(e.sahne ? e.sahne() : '', e.sahne ? `${aktif} ${e.sahneSinif?.() || ''}` : '');
  if (baslik) { document.querySelector('.sahne-yazi').append(baslik); if (!ust.childElementCount) ust.remove(); }
  for (const id of acikOlan) { const x = document.getElementById(id); if (x) x.open = true; }
  if (eski) yazilanlariKoy(eski);
  if (odak) [...kap.querySelectorAll('[name]')].find((e) => alanAdi(e) === odak)?.focus();
  sekmeKur(e);
  menuCiz();
  sahneBoya();
  e.sonra?.();
}

const icerikEni = () => { const b = getComputedStyle(govde); return Math.min(1040, govde.clientWidth - parseFloat(b.paddingLeft) - parseFloat(b.paddingRight)); };
const saatYaz = (ms) => {
  const sn = Math.ceil(ms / 1000);
  return `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;
};

// Tema: renkler ve mevsim süsleri
function temaUygula() {
  const tema = temaBul(veri.ayar);
  if (document.documentElement.dataset.tema !== tema) document.documentElement.dataset.tema = tema;
  susKur(susTemasi(veri.ayar));
  boyutUygula();
}

// Telefon ve tablette yazı ve şekil boyu (Ayarlar > Görünüm boyutu)
function boyutUygula() {
  if (BILGISAYAR) return;
  const s = document.documentElement.style;
  s.fontSize = `${16 * veri.ayar.yaziBoyu / 100}px`;
  s.setProperty('--sekil', veri.ayar.sekilBoyu / 100);
}

// Yazı yazarken klavye ekranı kısaltır; alttaki menü klavyenin üstüne çıkmasın diye o sırada gizlenir (mobil.css).
// Yalnızca odağa bakılmaz: klavye kapatılınca odak kutuda kalır ama menü geri gelmelidir.
if (!BILGISAYAR) {
  let en = innerWidth, tamBoy = innerHeight;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - en) > 40) { en = innerWidth; tamBoy = innerHeight; } // ekran döndü
    tamBoy = Math.max(tamBoy, innerHeight);
    const kok = document.documentElement, kisa = tamBoy - innerHeight > 120;
    const yaziyor = document.activeElement?.matches('input, textarea');
    const acik = kisa && (yaziyor || 'klavye' in kok.dataset);
    if (acik === 'klavye' in kok.dataset) return;
    if (acik) { kok.dataset.klavye = ''; document.activeElement.scrollIntoView({ block: 'center' }); } else delete kok.dataset.klavye;
  });
}

// Telefonda alttaki menüde duranlar; geri kalanı "Diğer" düğmesinde
const altMenu = () => ['bugun', 'pomodoro', 'bahcem', ['defterler', 'yapilacaklar', 'ogrenme', 'aliskanliklar', 'program', 'para', 'dunya'].find(acikMi) || 'ayarlar'];
// Yan menüdeki kümeler: günlük işler, öğrenme, kendi dünyan; ayarlar en altta durur
const MENU_KUME = [['bugun', 'yapilacaklar', 'pomodoro', 'aliskanliklar', 'program'], ['defterler', 'ingilizce', 'ogrenme'], ['bahcem', 'para', 'dunya'], ['ayarlar']];
const KISA_AD = { defterler: 'Kelimeler', program: 'Program', yapilacaklar: 'İşler', aliskanliklar: 'Alışkanlık' };

function menuCiz() {
  const m = document.getElementById('menu'), yer = m.scrollTop, alt = altMenu();
  m.innerHTML = MENU_KUME.flatMap((l) => l.filter(acikMi).map((k, i) => [k, !i])).map(([k, ilk]) => `<button class="${alt.includes(k) ? '' : 'ikincil'} ${ilk ? 'kume-basi' : ''}" data-is="git" data-ekran="${k}" ${k === aktif ? 'aria-current="page"' : ''}>${EKRANLAR[k].simge()}<span>${KISA_AD[k] || EKRANLAR[k].ad}</span></button>`).join('')
    + `<button class="diger" data-is="digerAc"><svg viewBox="-24 -26 48 50" aria-hidden="true"><g fill="currentColor"><circle cx="-13" r="4.500"/><circle r="4.500"/><circle cx="13" r="4.500"/></g></svg><span>Diğer</span></button>
     <p class="sayac-ozet sayi" id="menu-sayac" data-is="git" data-ekran="pomodoro"></p>`;
  m.scrollTop = yer;
  menuSayac();
  digerIsaretle();
}
// Menüye sığmayanlar "Diğer" düğmesinde; açık sayfa onlardan biriyse düğme seçili görünür
const gizliDugmeler = () => [...document.querySelectorAll('#menu .ikincil')].filter((b) => !b.getClientRects().length);
function digerIsaretle() { document.querySelector('#menu .diger').toggleAttribute('aria-current', gizliDugmeler().some((b) => b.dataset.ekran === aktif)); }
function menuSayac() {
  const ad = sayac.mod === 'calisma' ? 'Çalışma' : 'Mola';
  document.getElementById('menu-sayac').textContent =
    sayac.durum === 'hazir' ? '' : `${ad} ${saatYaz(sayac.kalan)}${sayac.durum === 'duraklatildi' ? ' (durdu)' : ''}`;
}

EYLEM.digerAc = () => {
  const p = document.getElementById('diger');
  p.innerHTML = `<div class="ic">${gizliDugmeler().map((b) => b.outerHTML).join('')}</div>`;
  p.showModal();
};
// Pencerenin dışına dokununca kapansın
for (const p of document.querySelectorAll('dialog')) p.addEventListener('click', (o) => { if (o.target === p) p.close(); });

// Widget'tan açılınca doğrudan istenen ekrana gider (MainActivity.java)
window.ekranAc = (ekran) => {
  if (!EKRANLAR[ekran] || !veri?.ayar.kuruldu) return;
  EYLEM.git({ ekran });
  if (ekran === 'yapilacaklar' && acikMi(ekran)) document.querySelector('#f-is [data-ilk]').focus();
};
EYLEM.git = (d) => { document.getElementById('diger').close(); aktif = acikMi(d.ekran) ? d.ekran : 'bugun'; acikSekme = d.sekme || ''; acikAyar = null; ciz({ temiz: true }); kap.scrollTop = 0; };

document.addEventListener('click', (o) => {
  const d = o.target.closest('[data-is]');
  if (d && !d.matches('input, select, textarea')) EYLEM[d.dataset.is](d.dataset, d);
});
document.addEventListener('change', (o) => {
  const d = o.target.closest('[data-is]');
  if (d?.matches('input, select, textarea')) EYLEM[d.dataset.is](d.dataset, d);
});
document.addEventListener('submit', (o) => {
  o.preventDefault();
  const f = o.target, bilgi = new FormData(f);
  const al = (ad) => (bilgi.get(ad) ?? '').trim();
  al.hepsi = (ad) => bilgi.getAll(ad);
  if (FORM[f.dataset.form](al, f) !== false) f.querySelector('[data-ilk]')?.focus();
});

// Yumuşak üç notalık zil
function zil() {
  if (!veri.ayar.ses || !BILGISAYAR) return; // Android'de sesi bildirimin kendisi çıkarır
  const c = new AudioContext();
  [523.25, 659.25, 783.99].forEach((f, i) => {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.28;
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 1.5);
  });
  setTimeout(() => c.close(), 2600);
}

(async () => {
  ({ veri, sayac } = await kopru.veriAl());
  kopru.dinle('veri', (v) => { veri = v; ciz(); });
  hesapDurumu = await kopru.hesap('durum');
  kopru.dinle('hesap', (h) => { hesapDurumu = h; hesapGoster(); });
  kopru.dinle('cicek', () => { yeniCicek = true; setTimeout(() => { yeniCicek = false; }, 1000); if (aktif === 'pomodoro') ciz(); });
  kopru.dinle('kazanildi', ({ koleksiyon, yeni }) => {
    veri.koleksiyon = koleksiyon;
    haber(yeni.length > 1 ? `${yeni.length} yeni parça kazandın` : `Yeni parça: ${yeni[0]}`, yeni.length > 1 ? yeni.join(', ') : 'Bahçene eklendi. Bahçem sayfasında görebilirsin.');
    ciz();
  });
  kopru.dinle('bildirim', (b) => { haber(b.baslik, b.metin); zil(); });
  kopru.dinle('sayac', (s) => {
    const degisti = s.durum !== sayac.durum || s.mod !== sayac.mod || s.toplam !== sayac.toplam || s.etiket !== sayac.etiket || s.secim !== sayac.secim || s.tur !== sayac.tur;
    sayac = s;
    menuSayac();
    if (degisti && ['bugun', 'pomodoro'].includes(aktif)) ciz(); else if (aktif === 'pomodoro') sayacGuncelle();
  });
  // Gece yarısı geçtiyse "bugün" yenilensin
  let sonGun = bugun();
  setInterval(() => { if (bugun() !== sonGun) { sonGun = bugun(); seciliGun = sonGun; ciz(); } }, 30000);
  ciz({ temiz: true });
  if (location.hash) { ekranAc(location.hash.slice(1)); history.replaceState(null, '', location.pathname); }
})();
