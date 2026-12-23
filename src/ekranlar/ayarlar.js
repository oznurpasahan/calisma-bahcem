// Ayarlar: tema, eşitleme, bildirimler, hedefler ve kayıt dosyası.
let hesapDurumu = { kurulu: false, eposta: '', hal: 'kapali', zaman: 0, mesaj: '' };
let girisHatasi = '', girisSuruyor = false;
let acikAyar = null; // açık konu; boşsa geniş ekranda ilk konu, telefonda yalnızca başlıklar görünür
// [kimlik, ad, yanında yazan kısa durum]
const ayarKonulari = () => [
  ['tema', 'Tema', (a) => (a.tema === 'otomatik' ? 'Mevsime göre' : TEMALAR[a.tema].ad)],
  ...(BILGISAYAR ? [] : [['boyut', 'Görünüm boyutu', (a) => (a.yaziBoyu === a.sekilBoyu ? `%${a.yaziBoyu}` : '')]]),
  ['alan', 'Çalışma alanlarım', () => `${acikAlanlar(veri).length} alan`], ['sayfa', 'Sayfalar'],
  ['bildirim', 'Bildirimler'], ['para', 'Para', () => paraSimgesi(veri)],
  ['hesap', BILGISAYAR ? 'Telefon ve tabletle eşitleme' : 'Cihazlar arasında eşitleme'],
  ...(BILGISAYAR ? [] : [['widget', 'Ana ekran widget\'ları']]),
  ['bilgi', 'Bilgilerim nerede?'],
].filter(([k]) => k !== 'para' || acikMi('para'));

EKRANLAR.ayarlar = {
  ad: 'Ayarlar',
  simge: () => '<svg viewBox="-24 -26 48 50" aria-hidden="true"><path d="M0 20C-16 8 -14 -10 0 -22C14 -10 16 8 0 20Z" fill="#7DA777"/><path d="M0 22V-10" stroke="#DCE9D5" stroke-width="2"/></svg>',
  sahne: () => '<div><h1>Ayarlar</h1></div>',
  ciz() {
    const a = veri.ayar;
    const kutu = (alan, yazi) => `<label class="satir"><input type="checkbox" data-is="ayarKutu" data-alan="${alan}" ${a[alan] ? 'checked' : ''}>${yazi}</label>`;
    const sayi = (alan, yazi, enCok) => `<label class="alan">${yazi}<input type="number" min="0" max="${enCok}" name="${alan}" value="${a[alan]}" data-is="ayarSayi" data-alan="${alan}" data-en-cok="${enCok}"></label>`;
    hesapGorunum = hesapKutusu();
    const icerik = {
      tema: () => `<section class="kart"><div><h2>Tema</h2><p class="soluk">Renkler ve açan çiçekler temaya göre değişir. Eski çiçeklerin olduğu gibi kalır.</p></div>
        <div class="satir"><button class="dugme ${a.tema === 'otomatik' ? '' : 'sade'}" data-is="temaSec" data-tema-adi="otomatik" aria-pressed="${a.tema === 'otomatik'}">Mevsime göre kendisi değişsin</button>${kutu('susler', 'Tema süsleri olsun')}</div>
        <div class="temalar">${Object.entries(TEMALAR).map(([k, t]) => `<button class="tema" data-tema="${k}" data-is="temaSec" data-tema-adi="${k}" aria-pressed="${temaBul(a) === k}">
          ${temaResmi(k)}<span class="renkler">${['yan', 'yan-secili', 'dugme', 'vurgu', 'sahne'].map((r) => `<i style="background:var(--${r})"></i>`).join('')}</span>
          <span class="cicekler">${MEVSIM_CICEK[k].slice(0, 5).map((t) => `<svg viewBox="-24 -26 48 50">${CIZIMLER[t]()}</svg>`).join('')}</span>
          <span class="yazi"><b>${t.ad}</b><small>${t.ne}</small></span></button>`).join('')}</div>
      </section>`,
      boyut: () => boyutKutusu(a),
      hesap: () => `<section class="kart" id="hesap-kutu">${hesapKutusu()}</section>`,
      bildirim: () => `<section class="kart"><h2>Bildirimler</h2>
          ${!acikMi('program') ? '' : sayi('onceHatirlat', 'Program saatinden kaç dakika önce hatırlatayım? (0: hatırlatma)', 120)}
          ${BILGISAYAR ? kutu('ses', 'Bildirimlerde yumuşak zil çal') : ''}
          ${TABLET_PENCERESI ? kutu('miniKendi', 'Sayaç işlerken uygulamadan çıkınca küçük sayaç açılsın') : ''}
          ${kutu('aksam', acikMi('para') ? 'Akşam notumu ve harcamamı yazmayı hatırlat' : 'Akşam notumu yazmayı hatırlat')}
          ${a.aksam ? `<label class="alan">Akşam hatırlatma saati<input type="time" name="aksamSaat" value="${a.aksamSaat}" data-is="aksamSaat"></label>` : ''}
          ${acikMi('ingilizce') ? kutu('gunKelimesi', 'Günün İngilizce kelimesini bildir') : ''}
          ${a.gunKelimesi && acikMi('ingilizce') ? `<div class="satir"><label class="alan">Saati<input type="time" name="gunKelimeSaat" value="${a.gunKelimeSaat}" data-is="gunKelimeSaat"></label>
            <label class="alan">Kelime nereden gelsin?<select name="gunKelimeKaynak" data-is="gunKelimeKaynak"><option value="defter" ${a.gunKelimeKaynak === 'defter' ? 'selected' : ''}>Defterimden</option><option value="yeni" ${a.gunKelimeKaynak === 'yeni' ? 'selected' : ''}>Yeni kelime öğret</option></select></label></div>` : ''}
          ${kutu('haftaOzet', 'Pazar akşamı haftalık özetimi haber ver')}
          ${BILGISAYAR ? `${kutu('acilistaBaslat', 'Bilgisayar açılınca arka planda başla')}
          <p class="kucuk soluk">Bildirimlerin gelmesi için uygulamanın en azından arka planda açık olması gerekir.</p>` : ''}
          <div><button class="dugme sade" data-is="deneBildirim">Bildirimi dene</button></div>
        </section>`,
      alan: () => alanKutusu(),
      sayfa: () => `<section class="kart"><div><h2>Sayfalar</h2><p class="soluk">Kullanmadığın bölümü kapat; menüden, bildirimlerden ve özetlerden çıkar. Kayıtların silinmez, açınca geri gelir.</p></div>
          ${bolumKutulari(a.kapali)}</section>`,
      para: () => `<section class="kart"><h2>Para</h2>
          <label class="alan">Para birimi${paraSecimi(a.paraBirimi)}</label>
          <p class="kucuk soluk">Yalnızca simge değişir, eski tutarlar çevrilmez.</p>
          ${sayi('hedefBirikim', `Aylık birikim hedefi (${paraSimgesi(veri)}). İstemiyorsan 0 yaz`, 100000000)}
        </section>`,
      widget: () => `<section class="kart"><div><h2>Ana ekran widget'ları</h2><p class="soluk">Dokun, Android'in sorusunu onayla; widget ana ekranına eklenir. Boyutunu üstüne basılı tutarak değiştirebilirsin.</p></div>
        <div class="satir">${[['bugun', 'Bugün', 'bugun'], ['isler', 'Yapılacaklar', 'yapilacaklar'], ['aliskanlik', 'Alışkanlıklar', 'aliskanliklar']].filter(([, , s]) => acikMi(s)).map(([k, y]) => `<button class="dugme sade" data-is="widgetEkle" data-tur="${k}">${y}</button>`).join('')}</div></section>`,
      bilgi: () => `<section class="kart"><h2>Bilgilerim nerede?</h2>
        <p><strong>Kayıtların süresiz saklanır, uygulama hiçbirini kendiliğinden silmez.</strong> ${hesapDurumu.eposta ? 'Yazdıkların bu cihazda ve kendi Firebase hesabında durur.' : 'Yazdığın her şey yalnızca bu cihazda durur.'}${acikMi('dunya') || acikMi('ingilizce') ? ' Dünya bölümünde aradığın yerin adı ve konumu, anlamına baktığın kelime de bilgi almak için internete gönderilir.' : ''}</p>
        ${acikMi('dunya') || acikMi('ingilizce') ? '<p class="kucuk soluk">Kaynaklar: Open-Meteo, Simple English Wikipedia, Wiktionary, Free Dictionary API, MyMemory. Ülke bilgileri: world-countries (ODbL) ve Dünya Bankası.</p>' : ''}
        ${BILGISAYAR ? `<label class="alan" style="max-width:420px">Yedekler, dosya bozulursa diye alınan günlük kopyalardır. Kaç tanesi dursun?
          <select name="yedekGun" data-is="yedekGun">${[[7, 'Son 7 yedek'], [30, 'Son 30 yedek'], [90, 'Son 90 yedek'], [365, 'Son 365 yedek']].map(([g, y]) => `<option value="${g}" ${a.yedekGun === g ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
        <div><button class="dugme sade" data-is="klasorAc">Kayıt klasörünü aç</button></div>` : ''}
      </section>`,
    };
    const acik = acikAyar || 'tema';
    return `<div class="sutunlar ayar-duzen ${acikAyar ? 'secildi' : ''}">
      <div class="sutun ayar-liste" role="group" aria-label="Ayar konuları">${ayarKonulari().map(([k, ad, durum]) => `<button data-is="ayarAc" data-k="${k}" ${k === acik ? 'aria-current="true"' : ''}><b>${ad}</b><small>${durum ? durum(a) : ''}</small></button>`).join('')}</div>
      <div class="sutun ayar-konu"><button class="dugme sade kucuk ayar-geri" data-is="ayarKapat">‹ Bütün ayarlar</button>${icerik[acik]()}</div>
    </div>`;
  },
};
// Kapatılabilen bölümler; ilk açılış ekranı da kullanır
const bolumKutulari = (kapali) => `<ul class="liste">${Object.entries(BOLUMLER).map(([k, b]) => `<li><label class="satir esnek" style="flex-wrap:nowrap"><input type="checkbox" name="bolum-${k}" value="${k}" data-is="bolumSec" ${kapali.includes(k) ? '' : 'checked'}><span><b>${b.ad}</b><span class="kucuk soluk blok">${b.ne}</span></span></label></li>`).join('')}</ul>`;
const paraSecimi = (secili) => `<select name="paraBirimi" data-is="paraBirimi">${Object.entries(PARA_BIRIMI).map(([k, [simge, ad]]) => `<option value="${k}" ${k === secili ? 'selected' : ''}>${ad} (${simge})</option>`).join('')}</select>`;
EYLEM.paraBirimi = (_d, e) => { if (veri.ayar.kuruldu) ayarla({ paraBirimi: e.value }); };
EYLEM.bolumSec = (_d, e) => {
  if (!veri.ayar.kuruldu) return; // ilk açılışta form gönderilince kaydedilir
  if (e.value === 'ingilizce' && e.checked) alanlariKaydet(alanEkle(veri.alanlar, HAZIR_ALANLAR[0]));
  ayarla({ kapali: e.checked ? veri.ayar.kapali.filter((k) => k !== e.value) : [...veri.ayar.kapali, e.value] });
};

// ---------- Çalışma alanları ----------
const alanlariKaydet = (l) => { veri.alanlar = l; kopru.degistir('alanlar', l); };
const alanKullaniliyor = (id) => veri.konular.some((k) => k.alan === id) || veri.calismalar.some((c) => c.alan === id)
  || [veri.pomodorolar, veri.program, veri.yapilacaklar].some((d) => d.some((x) => x.etiket === id));
function alanKutusu() {
  const acik = siraliAlanlar(veri).filter((a) => !a.arsiv), arsiv = siraliAlanlar(veri).filter((a) => a.arsiv);
  return `<section class="kart"><div><h2>Çalışma alanlarım</h2><p class="soluk">Pomodoro, program ve yapılacaklarda bunlardan birini seçersin. Haftalık hedef istemiyorsan 0 yaz.</p></div>
    ${acik.length ? `<ul class="liste alan-liste">${acik.map((a) => { const id = guvenli(a.id), ad = guvenli(a.ad); return `<li style="--renk:${alanim(a.id).renk}"><span class="nokta"></span>
      <input class="esnek" name="alan-ad-${id}" value="${ad}" maxlength="30" data-is="alanAlani" data-id="${id}" data-alan="ad" aria-label="${ad}: adı">
      <select name="alan-renk-${id}" data-is="alanAlani" data-id="${id}" data-alan="renk" aria-label="${ad}: rengi">${Object.entries(RENK_ADI).map(([k, r]) => `<option value="${k}" ${k === a.renk ? 'selected' : ''}>${r}</option>`).join('')}</select>
      <label class="kucuk soluk alan-hedef"><input type="number" name="alan-hedef-${id}" min="0" max="10000" value="${a.hedef}" data-is="alanAlani" data-id="${id}" data-alan="hedef" aria-label="${ad}: haftalık hedef, dakika"> dk/hafta</label>
      ${a.id === 'ingilizce' && acikMi('ingilizce') ? '<span class="simge" aria-hidden="true"></span>' : `<button class="simge" data-is="alanSil" data-id="${id}" aria-label="${ad} alanını kaldır" title="Kaldır">✕</button>`}</li>`; }).join('')}</ul>` : bos('Henüz alanın yok. İlkini aşağıdan ekle.')}
    <form id="f-alan" data-form="alan" class="satir"><input class="esnek" name="ad" data-ilk required maxlength="30" placeholder="Yeni alan: Gitar, Biyoloji, Tez..." aria-label="Yeni alanın adı" autocomplete="off"><button class="dugme">Alan ekle</button></form>
    ${arsiv.length ? `<div><h3>Kaldırdıkların</h3><p class="kucuk soluk">Eski kayıtları olduğu için adları saklanıyor. Dokununca geri gelir.</p></div><div class="satir">${arsiv.map((a) => `<button class="dugme sade kucuk" data-is="alanGeri" data-id="${guvenli(a.id)}">${guvenli(a.ad)}</button>`).join('')}</div>` : ''}</section>`;
}
// Yazılan addan alan yapar; aynı adlısı varsa (arşivde olsa da) onu açar
function adlaAlanEkle(l, ham) {
  const ad = ham.trim().slice(0, 30), kucuk = (s) => s.toLocaleLowerCase('tr');
  if (!ad) return l;
  const ayni = [...l, ...HAZIR_ALANLAR].find((a) => kucuk(a.ad) === kucuk(ad));
  const kullanilan = l.map((a) => a.renk);
  return alanEkle(l, ayni || { id: yeniId(), ad, renk: Object.keys(ALAN_RENK).find((r) => !kullanilan.includes(r)) || Object.keys(ALAN_RENK)[l.length % 8] });
}
FORM.alan = (al, f) => {
  const ad = al('ad');
  if (!ad) return false;
  f.reset();
  kaydet('alanlar', adlaAlanEkle(veri.alanlar, ad));
};
EYLEM.alanAlani = (d, e) => {
  const deger = d.alan === 'hedef' ? Math.min(10000, Math.max(0, Math.round(Number(e.value) || 0))) : e.value.trim().slice(0, 30);
  kaydet('alanlar', deger === '' ? veri.alanlar : veri.alanlar.map((a) => (a.id === d.id ? { ...a, [d.alan]: deger } : a)), { temiz: true });
};
EYLEM.alanSil = (d) => {
  const kullanilan = alanKullaniliyor(d.id), ad = alanim(d.id).ad;
  kaydet('alanlar', kullanilan ? veri.alanlar.map((a) => (a.id === d.id ? { ...a, arsiv: true } : a)) : veri.alanlar.filter((a) => a.id !== d.id), { temiz: true });
  haber(`${ad} kaldırıldı`, kullanilan ? 'Eski kayıtların duruyor, istersen geri getirebilirsin.' : '');
};
EYLEM.alanGeri = (d) => kaydet('alanlar', alanEkle(veri.alanlar, { id: d.id }), { temiz: true });
EYLEM.ayaraGit = (d) => { EYLEM.git({ ekran: 'ayarlar' }); EYLEM.ayarAc(d); };

EYLEM.ayarAc = (d) => {
  acikAyar = d.k;
  ciz({ temiz: true });
  if (innerWidth <= 640) kap.scrollTop = 0; else document.querySelector('.ayar-liste [aria-current]').focus({ preventScroll: true });
};
EYLEM.ayarKapat = () => { acikAyar = null; ciz({ temiz: true }); };
// Temanın bahçesinden küçük bir görünüm
function temaResmi(k) {
  const R = SAHNE_RENK[k];
  return `<svg class="manzara" viewBox="0 0 150 74" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="150" height="74" fill="${R.gok}"/><circle cx="112" cy="20" r="9" fill="#F9E6AE"/><path d="M0 42Q40 24 84 40T150 32V74H0Z" fill="${R.tepe}"/><g transform="translate(24 54) scale(.34)">${SAHNE_AGAC[k]}</g><path d="M0 52Q50 46 150 52V74H0Z" fill="${R.yer}"/>${[0, 1].map((i) => `<path d="M${74 + i * 34} 64v-18" stroke="#4A7355" stroke-width="2"/><g transform="translate(${74 + i * 34} 42) scale(.44)">${CIZIMLER[MEVSIM_CICEK[k][i]]()}</g>`).join('')}</svg>`;
}
// ---------- Yazı ve şekil boyutu (telefon ve tablet) ----------
const BOYUT = { enAz: 80, enCok: 140, adim: 10 };
function boyutKutusu(a) {
  const satir = (alan, ad) => `<div class="satir arada" role="group" aria-label="${ad}"><strong>${ad}</strong><div class="satir boyut">
      <button class="dugme sade" data-is="boyut" data-alan="${alan}" data-yon="-1" aria-label="${ad}: küçült" ${a[alan] <= BOYUT.enAz ? 'disabled' : ''}>−</button>
      <span class="sayi" role="status">%${a[alan]}</span>
      <button class="dugme sade" data-is="boyut" data-alan="${alan}" data-yon="1" aria-label="${ad}: büyüt" ${a[alan] >= BOYUT.enCok ? 'disabled' : ''}>+</button></div></div>`;
  return `<section class="kart" id="boyut-kutu"><div><h2>Görünüm boyutu</h2><p class="soluk">Yalnızca bu cihazda değişir.</p></div>
    ${satir('yaziBoyu', 'Yazılar')}${satir('sekilBoyu', 'Şekiller')}
    <div class="satir boyut-ornek" aria-hidden="true">${MEVSIM_CICEK[temaBul(a)].slice(0, 5).map((t) => `<svg viewBox="-24 -26 48 50">${CIZIMLER[t]()}</svg>`).join('')}</div>
    ${a.yaziBoyu === 100 && a.sekilBoyu === 100 ? '' : '<div><button class="dugme sade" data-is="boyutSifirla">Normal boyuta dön</button></div>'}</section>`;
}
EYLEM.boyut = (d) => ayarla({ [d.alan]: Math.min(BOYUT.enCok, Math.max(BOYUT.enAz, veri.ayar[d.alan] + Number(d.yon) * BOYUT.adim)) });
EYLEM.boyutSifirla = () => ayarla({ yaziBoyu: 100, sekilBoyu: 100 });

// ---------- Telefon ve tabletle eşitleme ----------
const ESITLEME_BASLIGI = BILGISAYAR ? 'Telefon ve tabletle eşitleme' : 'Cihazlar arasında eşitleme';
function hesapKutusu() {
  const h = hesapDurumu;
  if (!h.kurulu) return `<div><h2>${ESITLEME_BASLIGI}</h2>
      <p class="soluk">Uygulama hesapsız da tam çalışır. Kayıtların bütün cihazlarında görünsün istersen kendi ücretsiz Firebase projeni bağlayabilirsin; kayıtların yalnızca senin projende durur. Adımlar ESITLEME-KURULUM.md dosyasında.</p></div>
    <form id="f-baglan" data-form="hesapBaglan">
      <label class="alan">apiKey<input name="apiKey" required maxlength="120" autocomplete="off" spellcheck="false"></label>
      <label class="alan">databaseURL<input name="databaseURL" required maxlength="200" autocomplete="off" spellcheck="false" placeholder="https://...firebasedatabase.app"></label>
      <div><button class="dugme">Projemi bağla</button></div><p role="alert">${guvenli(girisHatasi)}</p></form>`;
  if (!h.eposta || h.hal === 'giris') return `<div><h2>${ESITLEME_BASLIGI}</h2>
      <p class="soluk">Firebase'de oluşturduğun e-posta ve parolayla gir. Harcamaların ve notların dahil bütün kayıtların kendi hesabına da kaydedilir, öbür cihazlarında görünür.</p></div>
    <form id="f-hesap" data-form="hesapGiris">
      <div class="satir" style="align-items:end"><label class="alan">E-posta<input type="email" name="eposta" required autocomplete="username" value="${guvenli(h.eposta)}"></label>
        <label class="alan">Parola<input type="password" name="parola" required autocomplete="current-password"></label>
        <button class="dugme" ${girisSuruyor ? 'disabled' : ''}>${girisSuruyor ? 'Giriliyor' : 'Giriş yap'}</button></div>
      <p role="alert">${guvenli(girisHatasi || h.mesaj)}</p></form>
    <div><button class="dugme sade kucuk" data-is="hesapAyir">Firebase bağlantısını kaldır</button></div>`;
  const saat = h.zaman ? new Date(h.zaman).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '';
  const yazi = h.hal === 'hata' ? `${guvenli(h.mesaj)} Yazdıkların bu cihazda güvende, bağlanınca gönderilecek.` : saat ? `Kayıtların eşit. Son kontrol: ${saat}` : 'Kayıtların eşitleniyor';
  return `<h2>${ESITLEME_BASLIGI}</h2><p><strong>${guvenli(h.eposta)}</strong><br><span role="status">${yazi}</span></p>
    <div class="satir"><button class="dugme sade" data-is="hesapSimdi">Şimdi eşitle</button><button class="dugme sade" data-is="hesapCikis">Hesaptan çık</button></div>`;
}
// Durum değişince yalnızca bu kutu yenilenir; yazılmakta olan form bozulmaz
let hesapGorunum = '';
function hesapGoster() {
  const kutu = document.getElementById('hesap-kutu'), form = document.getElementById('f-hesap');
  if (!kutu) return;
  const yeni = hesapKutusu();
  if (yeni === hesapGorunum && kutu.firstChild) return;
  if (document.getElementById('f-baglan') && !hesapDurumu.kurulu) { document.querySelector('#f-baglan [role=alert]').textContent = girisHatasi; return; } // yazılanlar kalsın
  const eposta = form?.eposta.value, parola = form?.parola.value;
  kutu.innerHTML = hesapGorunum = yeni;
  const f = document.getElementById('f-hesap');
  if (f && form) { f.eposta.value = eposta; f.parola.value = parola; }
}
FORM.hesapGiris = (_al, f) => {
  const bilgi = { eposta: f.eposta.value, parola: f.parola.value };
  girisSuruyor = true; girisHatasi = '';
  hesapGoster();
  kopru.hesap('giris', bilgi).then((s) => {
    girisSuruyor = false;
    girisHatasi = s.hata || '';
    hesapGoster();
    if (!s.hata) haber('Hesabına bağlandın', 'Kayıtların eşitleniyor.');
  });
  return false;
};
FORM.hesapBaglan = (al) => {
  kopru.hesap('baglan', { apiKey: al('apiKey'), databaseURL: al('databaseURL') }).then((s) => {
    girisHatasi = s.hata || '';
    hesapGoster();
    if (!s.hata) haber('Projen bağlandı', 'Şimdi hesabınla giriş yap.');
  });
  return false;
};
EYLEM.hesapAyir = async () => { girisHatasi = ''; await kopru.hesap('ayir'); haber('Bağlantı kaldırıldı', 'Kayıtların bu cihazda duruyor.'); };
EYLEM.hesapSimdi = () => kopru.hesap('simdi');
EYLEM.hesapCikis = async () => { await kopru.hesap('cikis'); haber('Hesaptan çıktın', 'Kayıtların bu cihazda duruyor.'); };

EYLEM.ayarSayi = (d, e) => ayarla({ [d.alan]: Math.min(Number(d.enCok), Math.max(0, Math.round(Number(e.value) || 0))) }, { temiz: true });
EYLEM.yedekGun = (_d, e) => ayarla({ yedekGun: Number(e.value) });
EYLEM.temaSec = (d) => ayarla({ tema: d.temaAdi });
EYLEM.aksamSaat = (_d, e) => { if (e.value) ayarla({ aksamSaat: e.value }); };
EYLEM.gunKelimeSaat = (_d, e) => { if (e.value) ayarla({ gunKelimeSaat: e.value }); };
EYLEM.gunKelimeKaynak = (_d, e) => ayarla({ gunKelimeKaynak: e.value });
EYLEM.widgetEkle = (d) => { if (!kopru.widgetEkle(d.tur)) haber('Buradan eklenemedi', 'Ana ekranda boş bir yere basılı tut, Widget’lar bölümünden Çalışma Bahçem’i seç.'); };
EYLEM.deneBildirim = () => kopru.deneBildirim();
EYLEM.klasorAc = () => kopru.klasorAc();
