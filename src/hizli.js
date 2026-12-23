// Küçük kelime penceresi: kelimeyi yaz, anlamı yanında çıksın, tek tuşla açık deftere kaydet.
const $ = (id) => document.getElementById(id);
let veri, yon = 'en-tr', ornek = '', bekle, elle = false; // elle: anlamı kullanıcı yazdı, üstüne yazma

function yonGoster() {
  const en = yon === 'en-tr';
  for (const [id, ingilizce] of [['kelime', en], ['anlam', !en]]) {
    $(id).placeholder = ingilizce ? 'İngilizcesi' : 'Türkçesi';
    $(id).lang = ingilizce ? 'en' : 'tr';
    $(id).setAttribute('aria-label', $(id).placeholder);
  }
}
function veriKoy(v) {
  veri = v;
  const tema = susTemasi(v.ayar), kok = document.documentElement;
  kok.dataset.tema = temaBul(v.ayar);
  if ((kok.dataset.senlik || '') !== tema) {
    if (tema) kok.dataset.senlik = tema; else delete kok.dataset.senlik;
    $('sus').innerHTML = tema ? MEVSIM_SUS[tema].serit() : '';
  }
  $('defter').replaceChildren(...v.defterler.map((d) => new Option(d.ad, d.id, false, d.id === v.ayar.aktifDefter)));
}
const ingilizcesi = () => (yon === 'en-tr' ? $('kelime') : $('anlam')).value.trim();
const turkcesi = () => (yon === 'en-tr' ? $('anlam') : $('kelime')).value.trim();

function oneriYaz(metin, liste = [], turler = []) {
  const dugme = (a, o, tanim) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = a;
    if (tanim) b.title = tanim;
    b.onclick = () => { $('anlam').value = a; if (o) ornek = o; elle = true; $('kaydet').focus(); };
    return b;
  };
  const yazi = (etiket, icerik) => Object.assign(document.createElement(etiket), { textContent: icerik });
  // İsim, fiil… ayrı; İngilizce açıklama yer kaplamasın diye düğmenin üstüne gelince çıkar
  const satirlar = turler.filter((t) => t.anlamlar.length).map((t) => {
    const s = document.createElement('div');
    s.append(...(t.tur ? [yazi('i', t.tur)] : []), ...t.anlamlar.map((a) => dugme(a, t.ornek, t.tanim)));
    return s;
  });
  $('oneriler').replaceChildren(...(satirlar.length ? satirlar : liste.map((a) => dugme(a))), satirlar.length ? '' : metin);
  $('oneriler').scrollTop = 0;
}

function ara() {
  clearTimeout(bekle);
  const kelime = $('kelime').value.trim();
  ornek = '';
  $('durum').textContent = '';
  if (!elle) $('anlam').value = '';
  if (kelime.length < 2) { oneriYaz(''); return; }
  const kayitli = yon === 'en-tr' && veri.kelimeler.find((k) => k.kelime.toLowerCase() === kelime.toLowerCase());
  oneriYaz('Anlamı aranıyor');
  bekle = setTimeout(async () => {
    const buYon = yon, y = await kopru.dunya('sozluk', { kelime, yon });
    if ($('kelime').value.trim() !== kelime || yon !== buYon) return; // bu arada başka kelime yazıldı
    const s = y.sonuc || { anlamlar: [] };
    ornek = s.ornek || '';
    const ilk = kayitli ? kayitli.anlam : s.anlamlar[0];
    if (!elle && ilk) $('anlam').value = ilk;
    oneriYaz(y.hata ? 'İnternet yok, anlamını sen yazabilirsin.' : s.anlamlar.length ? s.okunus || '' : 'Öneri bulamadım, anlamını sen yaz.', s.anlamlar, s.turler);
    if (kayitli) $('durum').textContent = 'Bu kelime defterlerinde var';
  }, 500);
}

$('kelime').oninput = ara;
$('anlam').oninput = () => { elle = !!$('anlam').value.trim(); };
$('yon').onclick = () => { yon = yon === 'en-tr' ? 'tr-en' : 'en-tr'; elle = false; yonGoster(); ara(); $('kelime').focus(); };
$('defter').onchange = () => { kopru.defterSec($('defter').value); $('kelime').focus(); };
$('kapat').onclick = () => kopru.hizliKapat();
$('dinle').onclick = () => { if (ingilizcesi()) seslendir(ingilizcesi(), () => { $('durum').textContent = 'İngilizce ses paketi yok'; }); };
document.onkeydown = (o) => { if (o.key === 'Escape') kopru.hizliKapat(); };
window.onfocus = () => { if (!document.activeElement || document.activeElement === document.body) $('kelime').focus(); };

$('f').onsubmit = async (o) => {
  o.preventDefault();
  const kelime = ingilizcesi(), anlam = turkcesi(), d = $('defter').selectedOptions[0];
  if (!kelime || !anlam) { $('durum').textContent = !kelime && !anlam ? 'Önce bir kelime yaz' : 'Karşılığını da yaz'; (($('kelime').value.trim() ? $('anlam') : $('kelime'))).focus(); return; }
  const s = await kopru.kelimeEkle({ kelime, anlam, ornek, defter: d.value });
  if (s.durum !== 'eklendi') { $('durum').textContent = `${d.text} defterinde zaten var`; return; }
  clearTimeout(bekle);
  $('kelime').value = $('anlam').value = ornek = '';
  elle = false;
  oneriYaz('');
  $('durum').textContent = `Kaydedildi: ${kelime}`;
  $('kelime').focus();
};

// Android'de üstte duran pencerede açılır liste çalışmaz; defterler sayfanın içinde listelenir
if (kopru.cihaz === 'android') {
  document.documentElement.dataset.dokunmatik = '';
  document.querySelector('header').onclick = (o) => {
    if (o.target.closest('#kapat')) return;
    const liste = $('defterler');
    liste.replaceChildren(...[...$('defter').options].map((s) => {
      const b = document.createElement('button');
      b.textContent = s.text;
      if (s.selected) b.setAttribute('aria-current', 'true');
      b.onclick = () => { liste.hidden = true; $('defter').value = s.value; $('defter').onchange(); };
      return b;
    }));
    liste.hidden = false;
  };
}

yonGoster();
kopru.dinle('veri', veriKoy);
kopru.veriAl().then((v) => { veriKoy(v.veri); $('kelime').focus(); });
