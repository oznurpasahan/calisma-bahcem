// Küçük pencere: kalan süre, dakika ve saniye. Düğmeler fareyle üzerine gelince çıkar.
let calisiyor = false;
const oynat = document.getElementById('oynat');

function goster(s) {
  calisiyor = s.durum === 'calisiyor';
  const sn = Math.ceil(s.kalan / 1000), yazi = `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;
  const e = document.getElementById('dakika');
  e.textContent = yazi;
  e.style.setProperty('--hane', yazi.length); // 100 dakikayı geçince yazı sığacak kadar küçülür
  document.body.className = `${s.mod === 'calisma' ? '' : 'mola'} ${calisiyor ? '' : 'durdu'}`;
  oynat.textContent = calisiyor ? '❚❚' : '▶';
  oynat.title = calisiyor ? 'Duraklat' : 'Başlat';
  oynat.setAttribute('aria-label', oynat.title);
}

oynat.onclick = () => kopru.sayac(calisiyor ? 'duraklat' : 'baslat');
document.getElementById('ac').onclick = () => kopru.anaAc();
document.getElementById('kelime').onclick = () => kopru.hizliAc();
document.getElementById('gizle').onclick = () => kopru.miniGizle();
document.body.ondblclick = (o) => { if (!o.target.closest('button')) kopru.anaAc(); };

document.body.onpointerdown = (o) => {
  if (o.button !== 0 || o.target.closest('button')) return;
  document.body.setPointerCapture(o.pointerId);
  kopru.miniSurukle(true);
};
document.body.onpointerup = document.body.onpointercancel = document.body.onlostpointercapture = () => kopru.miniSurukle(false);

// Tablette fare yok: dokununca düğmeler çıkar, dört saniye sonra gizlenir
if (kopru.cihaz === 'android') {
  const d = document.getElementById('dugmeler');
  let gizle;
  document.documentElement.dataset.dokunmatik = '';
  document.body.onclick = (o) => {
    clearTimeout(gizle);
    if ('acik' in d.dataset && !o.target.closest('button')) { delete d.dataset.acik; return; }
    d.dataset.acik = '';
    gizle = setTimeout(() => delete d.dataset.acik, 4000);
  };
}

kopru.dinle('sayac', goster);
function temaKoy(v) {
  document.getElementById('kelime').hidden = v.ayar.kapali.includes('ingilizce');
  const tema = susTemasi(v.ayar), sus = document.getElementById('sus'), m = MEVSIM_SUS[tema];
  document.documentElement.dataset.tema = temaBul(v.ayar);
  if ((sus.dataset.tema || '') === tema) return;
  sus.dataset.tema = tema;
  sus.innerHTML = m ? m.tane(12) + m.zemin() + m.serit() : '';
}
kopru.dinle('veri', temaKoy);
kopru.veriAl().then((v) => { temaKoy(v.veri); goster(v.sayac); });
