// Bütün ekranların kullandığı küçük yardımcılar.
let veri;            // kayıtlı her şey
let sayac;           // pomodoronun anlık durumu
const EKRANLAR = {}; // ekran adı -> { ad, cicek, ciz() }
const EYLEM = {};    // data-is="..." düğmeleri
const FORM = {};     // data-form="..." formları

// ---------- Tarih ----------
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const HAFTA = [1, 2, 3, 4, 5, 6, 0]; // hafta pazartesi başlar

const anahtar = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const tarih = (gun) => new Date(`${gun}T12:00:00`);
const bugun = () => anahtar(new Date());
const gunEkle = (gun, n) => { const t = tarih(gun); t.setDate(t.getDate() + n); return anahtar(t); };
const haftaBasi = () => gunEkle(bugun(), -((new Date().getDay() + 6) % 7));
const gunYaz = (gun, secenek = { day: 'numeric', month: 'long' }) => tarih(gun).toLocaleDateString('tr-TR', secenek);
const gunKisaYaz = (gun) => (gun === bugun() ? 'Bugün' : gun === gunEkle(bugun(), -1) ? 'Dün' : gunYaz(gun, { day: 'numeric', month: 'short' }));

// ---------- Yazı ve sayı ----------
const guvenli = (s) => String(s ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);
const sureYaz = (dk) => (dk < 60 ? `${dk} dk` : `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}`);
const para = (n) => `${n.toLocaleString('tr-TR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} ${paraSimgesi(veri)}`;
const topla = (dizi, alan) => dizi.reduce((t, x) => t + x[alan], 0);
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const TABLET_PENCERESI = !!kopru.pencereDurumu && kopru.pencereDurumu() !== 'yok'; // üstte duran küçük pencereler açılabilir
const BILGISAYAR = kopru.cihaz === 'bilgisayar'; // küçük pencere, klasör gibi şeyler yalnızca burada var

// ---------- Kayıt ----------
function kaydet(alan, deger, secenek) {
  veri[alan] = deger;
  kopru.degistir(alan, deger);
  ciz(secenek);
}
const ekle = (alan, kayit) => kaydet(alan, [...veri[alan], { id: yeniId(), ...kayit }]);
const sil = (alan, id) => kaydet(alan, veri[alan].filter((x) => x.id !== id));
const ayarla = (degisen, secenek) => kaydet('ayar', { ...veri.ayar, ...degisen }, secenek);

// Elle yazılan çalışmalar + o konuda biten pomodorolar
function calismalar(alan) {
  const pomo = veri.pomodorolar.filter((p) => p.etiket === alan)
    .map((p) => ({ id: p.id, gun: p.gun, dk: p.dk, baslik: p.is || 'Pomodoro', not: '', pomodoro: true }));
  return [...veri.calismalar.filter((c) => c.alan === alan), ...pomo];
}
const haftaninki = (dizi) => dizi.filter((x) => x.gun >= haftaBasi() && x.gun <= bugun());

// Arka arkaya kaç gün çalışıldı (bugün henüz çalışılmadıysa seri bozulmaz)
function seriHesapla(dizi) {
  const gunler = new Set(dizi.map((x) => x.gun));
  let g = gunler.has(bugun()) ? bugun() : gunEkle(bugun(), -1), n = 0;
  while (gunler.has(g)) { n += 1; g = gunEkle(g, -1); }
  return n;
}

// ---------- Tekrar kullanılan parçalar ----------
const bos = (metin) => `<p class="bos">${metin}</p>`;
const silDugme = (alan, id, ne) => `<button class="simge" data-is="sil" data-alan="${alan}" data-id="${id}" aria-label="${guvenli(ne)} kaydını sil" title="Sil">✕</button>`;
EYLEM.sil = (d) => sil(d.alan, d.id);

// ---------- Çalışma alanları ve açık sayfalar (alanlar.js) ----------
const alanim = (id) => alanBul(veri, id); // { ad, renk }; adı kullanıcı yazdığı için sayfaya guvenli() ile konur
const acikMi = (sayfa) => sayfaAcik(veri, sayfa);
// İstenen alan listede yoksa ilki seçilir. Düzenlenen kaydın alanı arşivdeyse o da listeye eklenir, kayıt sessizce alan değiştirmez.
function alanSecenekleri(secili, duzenleme) {
  const l = acikAlanlar(veri), var_ = l.some((a) => a.id === secili);
  if (duzenleme && !var_) l.push(alanBul(veri, secili));
  return { l, secili: var_ || duzenleme ? secili : l[0].id };
}
function etiketHaplari(ad, istenen, duzenleme = false) {
  const { l, secili } = alanSecenekleri(istenen, duzenleme);
  return `<div class="haplar" role="radiogroup" aria-label="Alan">${l.map((a) =>
    `<label class="hap"><input type="radio" name="${ad}" value="${guvenli(a.id)}" ${a.id === secili ? 'checked' : ''}><span>${alanSimge(a.id)}${guvenli(a.ad)}</span></label>`).join('')}</div>`;
}

// Tek renkli dikey çubuk grafik: [{ ad, deger, ipucu, bugun }]
function cubukGrafik(satirlar, renk, etiketYaz) {
  const enCok = Math.max(...satirlar.map((s) => s.deger), 1);
  return `<div class="cubuklar" style="--renk:${renk}">${satirlar.map((s) => `
    <div class="cubuk ${s.bugun ? 'bugun' : ''}" tabindex="0" data-ipucu="${guvenli(s.ipucu)}" aria-label="${guvenli(s.ipucu)}">
      <span class="deger sayi">${s.deger ? etiketYaz(s.deger) : ''}</span>
      <span class="kol" style="height:${(s.deger / enCok) * 100}%"></span>
      <span class="taban">${s.ad}</span>
    </div>`).join('')}</div>`;
}
function haftaGrafik(dizi, renk) {
  const ilk = haftaBasi();
  return cubukGrafik(HAFTA.map((g, i) => {
    const gun = gunEkle(ilk, i), dk = topla(dizi.filter((x) => x.gun === gun), 'dk');
    return { ad: GUN_KISA[g], deger: dk, ipucu: `${gunYaz(gun)}: ${sureYaz(dk)}`, bugun: gun === bugun() };
  }), renk, (d) => d);
}
// Yatay çubuklar: [{ ad, deger, yazi }]
function yatayGrafik(satirlar, renk) {
  const enCok = Math.max(...satirlar.map((s) => s.deger), 1);
  return `<div class="yatay" style="--renk:${renk}">${satirlar.map((s) => `
    <div><div class="satir arada"><span>${guvenli(s.ad)}</span><span class="sayi soluk">${s.yazi}</span></div>
    <div class="kol" style="width:${(s.deger / enCok) * 100}%"></div></div>`).join('')}</div>`;
}
function hedefOlcegi(deger, hedef, renk, yaz) {
  if (!hedef) return '';
  return `<div><div class="satir arada kucuk"><span>${yaz(deger)} / ${yaz(hedef)}</span><span class="soluk">%${Math.round((deger / hedef) * 100)}</span></div>
    <div class="olcek" style="--renk:${renk}"><i style="width:${Math.min(100, (deger / hedef) * 100)}%"></i></div></div>`;
}

// Uzun listeler: ilk 10 kayıt görünür, düğmeyle geçmişin tamamına inilir
const listeBoy = {};
const listeBasi = (ad, dizi) => dizi.slice(0, listeBoy[ad] || 10);
const dahaDugme = (ad, dizi) => (dizi.length > (listeBoy[ad] || 10)
  ? `<div><button class="dugme sade kucuk" data-is="dahaGoster" data-ad="${ad}">Daha eskileri göster (${dizi.length - (listeBoy[ad] || 10)})</button></div>` : '');
EYLEM.dahaGoster = (d) => { listeBoy[d.ad] = (listeBoy[d.ad] || 10) + 30; ciz(); };

let haberZaman;
function haber(baslik, metin = '') {
  const h = document.getElementById('haber');
  h.innerHTML = `<b>${guvenli(baslik)}</b>${guvenli(metin)}`;
  h.classList.add('acik');
  clearTimeout(haberZaman);
  haberZaman = setTimeout(() => h.classList.remove('acik'), 4500);
}
