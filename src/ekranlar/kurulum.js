// İlk açılış: kişi alanlarını, kullanacağı bölümleri ve para birimini seçer. Hepsi sonradan Ayarlar'dan değişir.
const ILK_KAPALI = ['ingilizce', 'dunya']; // herkese uymayanlar kapalı başlar

EKRANLAR.kurulum = {
  ad: 'Hoş geldin',
  simge: () => '',
  sahne: () => '<div><h1>Bahçene hoş geldin</h1><p>Biten her çalışma burada bir çiçek açar</p></div>',
  ciz: () => `<form id="f-kurulum" data-form="kurulum" class="kurulum">
      <div class="sutunlar">
        <section class="kart"><div><h2>Ne çalışacaksın?</h2><p class="soluk">Birkaçını seç ya da kendin yaz.</p></div>
          <div class="haplar" role="group" aria-label="Çalışma alanları">${HAZIR_ALANLAR.map((a) => `<label class="hap"><input type="checkbox" name="alan" value="${a.id}"><span><i class="nokta" style="background:${ALAN_RENK[a.renk]}"></i>${a.ad}</span></label>`).join('')}</div>
          <label class="alan">Listede olmayanlar (virgülle ayır)<input name="ozel" maxlength="160" placeholder="Gitar, Biyoloji, Tez" autocomplete="off"></label>
          <label class="alan">Para birimi${paraSecimi('TRY')}</label>
        </section>
        <section class="kart"><div><h2>Neleri kullanacaksın?</h2><p class="soluk">Pomodoro ve Bahçem hep açık.</p></div>${bolumKutulari(ILK_KAPALI)}</section>
      </div>
      <div class="satir"><button class="dugme">Bahçeme gir</button><span class="kucuk soluk">Hepsini sonra Ayarlar'dan değiştirebilirsin.</span></div>
    </form>`,
};
FORM.kurulum = (al, f) => {
  const kapali = Object.keys(BOLUMLER).filter((k) => !f.elements[`bolum-${k}`].checked);
  let l = [];
  for (const id of al.hepsi('alan')) l = alanEkle(l, HAZIR_ALANLAR.find((a) => a.id === id));
  if (!kapali.includes('ingilizce')) l = alanEkle(l, HAZIR_ALANLAR[0]);
  for (const ad of al('ozel').split(',')) l = adlaAlanEkle(l, ad);
  alanlariKaydet(l);
  ayarla({ kuruldu: true, kapali, paraBirimi: al('paraBirimi') }, { temiz: true });
  kap.scrollTop = 0;
  return false;
};
