// Uygulamanın "arka planı": pencereler, sayaç, bildirimler ve kayıt dosyası burada.
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, screen, shell, dialog, powerMonitor, globalShortcut, net } = require('electron');
const fs = require('fs');
const path = require('path');
// Kayıtlar, oturum ve ayarlar bu klasörde durur; depo.js yüklenmeden önce belirlenir
app.setPath('userData', process.env.BAHCE_VERI ? path.join(process.env.BAHCE_VERI, 'tarayici') : path.join(app.getPath('appData'), 'calisma-bahcem-acik'));
const depo = require('./depo');
const { kaynakKur } = require('./src/kaynak');
const hesapKur = require('./hesap');
const { kelimePdf } = require('./pdf');
const { gunAnahtari, siradakiHatirlatmalar, cekirdekKur } = require('./src/cekirdek');
const { bolumAcik } = require('./src/alanlar');

const AD = 'Çalışma Bahçem';
const KIMLIK = 'io.github.calismabahcem';
const IKON = path.join(__dirname, 'src', 'ikon.ico');
const TEST = !!process.env.BAHCE_VERI; // deneme verisiyle açıldıysa bilgisayara kısayol ekleme

let ana, mini, hizli, tepsi;
let cikiyor = false;
let veri, hesap, cekirdek;
const dunya = kaynakKur((a, s) => net.fetch(a, { ...s, credentials: 'omit' }));

// ---------- Yardımcılar ----------
function yolla(kanal, icerik) {
  for (const p of [ana, mini, hizli]) if (p && !p.isDestroyed()) p.webContents.send(kanal, icerik);
}

function bildir(baslik, metin) {
  const b = new Notification({ title: baslik, body: metin, icon: path.join(__dirname, 'src', 'ikon.png') });
  b.on('click', anaGoster);
  for (const ms of [1500, 6000]) setTimeout(bosKisayoluSil, ms); // Electron kısayolu bildirimden biraz sonra yazar
  b.on('failed', (_o, hata) => console.error('Bildirim gösterilemedi:', hata));
  b.show();
  yolla('bildirim', { baslik, metin });
}

// Her değişiklik önce bu bilgisayara yazılır, sonra (giriş yapıldıysa) öbür cihazlara gider
function kaydet() {
  depo.kaydet(veri);
  hesap.degisti();
}

// Uygulama yenilenirken sayaç kaldığı yerden sürsün
const SAYAC_DOSYA = path.join(depo.KLASOR, 'sayac-gecici.json');
function sayacSakla() {
  fs.writeFileSync(SAYAC_DOSYA, JSON.stringify(cekirdek.sayacSakla()), 'utf8');
}
function sayacGeriAl() {
  if (!fs.existsSync(SAYAC_DOSYA)) return;
  try {
    const k = JSON.parse(fs.readFileSync(SAYAC_DOSYA, 'utf8'));
    if (Date.now() - k.zaman < 120000) cekirdek.sayacGeriAl(k);
  } catch (hata) {
    console.error('Sayaç geri alınamadı:', hata.message);
  }
  fs.unlinkSync(SAYAC_DOSYA);
}

// ---------- Haftalık program hatırlatmaları ----------
let sonBakis = Date.now() - 60000;
function programKontrol() {
  // Son bakıştan beri zamanı gelenler; bilgisayar uykudaysa en çok 10 dakika öncesine kadar haber verilir
  const simdi = Date.now(), bas = Math.max(sonBakis, simdi - 600000);
  sonBakis = simdi;
  for (const h of siradakiHatirlatmalar(veri, new Date(bas), 2)) if (h.zaman <= simdi) bildir(h.baslik, h.metin);
}

// ---------- Pencereler ----------
const ortakTercih = { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required',
  additionalArguments: TEST && process.env.BAHCE_CIHAZ ? [`--cihaz=${process.env.BAHCE_CIHAZ}`] : [] };

function anaOlustur(gizli) {
  ana = new BrowserWindow({
    width: 1180, height: 800, minWidth: 820, minHeight: 600, show: false,
    title: AD, icon: IKON, backgroundColor: '#EDF2E9', autoHideMenuBar: true, webPreferences: ortakTercih,
  });
  ana.setMenu(null);
  ana.loadFile(path.join('src', 'index.html'));
  if (!gizli) ana.once('ready-to-show', () => ana.show());

  ana.on('minimize', miniGerekirseGoster);
  ana.on('restore', miniGizle);
  ana.on('show', miniGizle);
  // Çarpıya basınca uygulama kapanmaz, saatin yanındaki simgeye çekilir; bildirimler böyle çalışır.
  ana.on('close', (o) => {
    if (cikiyor) return;
    o.preventDefault();
    ana.hide();
    miniGerekirseGoster();
    if (!veri.ayar.tepsiAnlatildi) {
      veri.ayar.tepsiAnlatildi = true;
      kaydet();
      yolla('veri', veri);
      bildir('Arka planda buradayım', 'Tamamen kapatmak için saatin yanındaki çiçeğe sağ tıklayıp Çık de.');
    }
  });
  ana.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function anaGoster() {
  if (ana.isMinimized()) ana.restore();
  ana.show();
  ana.focus();
  miniGizle();
}

function sinirBul(alanAdi, varsayilan) {
  const k = veri.ayar[alanAdi];
  if (!k) return varsayilan;
  // Kayıtlı yer artık ekranda değilse (ör. ikinci ekran çıkarıldıysa) köşeye dön
  const gorunur = screen.getAllDisplays().some(({ workArea: a }) =>
    k.x + k.width / 2 > a.x && k.x + k.width / 2 < a.x + a.width && k.y + k.height / 2 > a.y && k.y + k.height / 2 < a.y + a.height);
  if (!gorunur) return varsayilan;
  // Kelime penceresi küçüldü: eski sürümde saklanan büyük boy bir kez bırakılır, yeri korunur
  return alanAdi === 'hizliSinir' && !k.kucuk ? { ...k, width: varsayilan.width, height: varsayilan.height } : k;
}

// Taşınan ya da boyutu değişen küçük pencerenin yeri hatırlansın
function sinirSakla(pencere, alanAdi) {
  let bekle;
  const sakla = () => {
    clearTimeout(bekle);
    bekle = setTimeout(() => {
      if (pencere.isDestroyed()) return;
      veri.ayar[alanAdi] = { ...pencere.getBounds(), kucuk: true };
      kaydet();
      yolla('veri', veri);
    }, 500);
  };
  pencere.on('resized', sakla);
  pencere.on('moved', sakla);
}

function miniOlustur() {
  const alan = screen.getPrimaryDisplay().workArea;
  mini = new BrowserWindow({
    ...sinirBul('miniSinir', { width: 170, height: 120, x: alan.x + alan.width - 194, y: alan.y + alan.height - 144 }), minWidth: 90, minHeight: 70, show: false, frame: false, resizable: true,
    maximizable: false, minimizable: false, fullscreenable: false, alwaysOnTop: true, skipTaskbar: true,
    backgroundColor: '#E1EBDB', title: 'Kalan dakika', icon: IKON, webPreferences: ortakTercih,
  });
  mini.setAlwaysOnTop(true, 'floating');
  mini.loadFile(path.join('src', 'mini.html'));
  sinirSakla(mini, 'miniSinir');
  mini.on('close', (o) => { if (!cikiyor) { o.preventDefault(); mini.hide(); } });
}
// Küçük kelime penceresi: sayaç gibi üstte durur
function hizliOlustur() {
  const alan = screen.getPrimaryDisplay().workArea;
  hizli = new BrowserWindow({
    ...sinirBul('hizliSinir', { width: 350, height: 192, x: alan.x + alan.width - 374, y: alan.y + alan.height - 360 }), minWidth: 300, minHeight: 176,
    show: false, frame: false, resizable: true, maximizable: false, minimizable: false, fullscreenable: false, alwaysOnTop: true, skipTaskbar: true,
    backgroundColor: '#F6F8F6', title: 'Hızlı kelime', icon: IKON, webPreferences: ortakTercih,
  });
  hizli.setAlwaysOnTop(true, 'floating');
  hizli.loadFile(path.join('src', 'hizli.html'));
  sinirSakla(hizli, 'hizliSinir');
  hizli.on('close', (o) => { if (!cikiyor) { o.preventDefault(); hizli.hide(); } });
}
function hizliGoster() { hizli.show(); hizli.focus(); }

function miniGerekirseGoster() {
  if (cekirdek.sayac.durum !== 'hazir') mini.showInactive();
}
function miniGizle() {
  if (mini && !mini.isDestroyed()) mini.hide();
}

function tepsiOlustur() {
  tepsi = new Tray(IKON);
  tepsi.setToolTip(AD);
  tepsiMenusu();
  tepsi.on('click', anaGoster);
}
function tepsiMenusu() {
  tepsi.setContextMenu(Menu.buildFromTemplate([
    { label: 'Aç', click: anaGoster },
    { label: 'Küçük sayacı göster', click: () => mini.showInactive() },
    ...(bolumAcik(veri, 'ingilizce') ? [{ label: 'Kelime ekle (Ctrl+Alt+K)', click: hizliGoster }] : []),
    { type: 'separator' },
    { label: 'Çık', click: () => app.quit() },
  ]));
}
// Ctrl+Alt+K yalnızca İngilizce bölümü açıkken bu uygulamanındır. Pencere öndeyse gizler, değilse açar.
function kisayolKur() {
  const acik = bolumAcik(veri, 'ingilizce'), tus = 'Control+Alt+K';
  if (acik === globalShortcut.isRegistered(tus)) return;
  if (!acik) { globalShortcut.unregister(tus); hizli.hide(); return; }
  if (!globalShortcut.register(tus, () => (hizli.isVisible() && hizli.isFocused() ? hizli.hide() : hizliGoster()))) console.error('Ctrl+Alt+K başka bir programda kullanılıyor');
}

const baslatMenusu = (ad) => path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', `${ad}.lnk`);

// Electron ilk bildirimde Başlat menüsüne "Electron" adlı, uygulamasız bir kısayol koyar; Windows da bizimkinin yerine onu açar.
// Yalnızca bizim kimliğimizi taşıyan boş kısayol silinir.
function bosKisayoluSil() {
  const yol = baslatMenusu('Electron');
  try {
    const k = shell.readShortcutLink(yol);
    if (k.appUserModelId === KIMLIK && !k.args) fs.unlinkSync(yol);
  } catch { /* kısayol yok */ }
}

function acilistaBaslat(acik) {
  if (TEST) return;
  app.setLoginItemSettings({ openAtLogin: acik, path: process.execPath, args: [...(app.isPackaged ? [] : [`"${__dirname}"`]), '--gizli'] });
}

// ---------- Ekranlardan gelen istekler ----------
ipcMain.handle('veri-al', () => ({ veri, sayac: cekirdek.durum() }));

ipcMain.handle('degistir', (_o, alan, deger) => {
  const acilis = veri.ayar.acilistaBaslat;
  if (!cekirdek.degistir(alan, deger)) return;
  if (acilis !== veri.ayar.acilistaBaslat) acilistaBaslat(veri.ayar.acilistaBaslat);
  if (alan === 'ayar') { tepsiMenusu(); kisayolKur(); }
  // Küçük pencereler de yeni temayı, defterleri ve kelimeleri bilsin
  if (['ayar', 'defterler', 'kelimeler'].includes(alan)) for (const p of [mini, hizli]) p.webContents.send('veri', veri);
});
ipcMain.handle('kelime-ekle', (_o, bilgi) => cekirdek.kelimeEkle(bilgi));
ipcMain.on('defter-sec', (_o, id) => cekirdek.defterSec(id));
ipcMain.on('hizli-ac', hizliGoster);
ipcMain.on('hizli-kapat', () => hizli.hide());

ipcMain.handle('kelime-pdf', async (_o, bilgi) => {
  const dosyaAdi = `${bilgi.ad.replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ').trim() || 'Kelimeler'} - ${gunAnahtari()}.pdf`;
  try {
    const icerik = await kelimePdf(bilgi);
    let dosya = path.join(depo.KLASOR, 'deneme.pdf');
    if (!TEST) {
      const s = await dialog.showSaveDialog(ana, { title: 'PDF nereye kaydedilsin?', defaultPath: path.join(app.getPath('documents'), dosyaAdi), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
      if (s.canceled) return { durum: 'vazgecti' };
      dosya = s.filePath;
    }
    fs.writeFileSync(dosya, icerik);
    if (!TEST) shell.showItemInFolder(dosya);
    return { durum: 'tamam', dosya: path.basename(dosya) };
  } catch (h) {
    console.error('PDF yapılamadı:', h);
    return { durum: 'hata', mesaj: h.code === 'EBUSY' || h.code === 'EPERM' ? 'Aynı adlı PDF açık olabilir. Kapatıp yeniden dene.' : 'Beklenmeyen bir sorun oldu.' };
  }
});

ipcMain.handle('hesap', (_o, komut, bilgi = {}) => {
  if (komut === 'giris') return hesap.giris(bilgi.eposta, bilgi.parola);
  if (komut === 'cikis') return hesap.cikis();
  if (komut === 'baglan') return hesap.baglan(bilgi);
  if (komut === 'ayir') return hesap.ayir();
  if (komut === 'simdi') { hesap.simdi(); return undefined; }
  return hesap.durum();
});

ipcMain.handle('dunya', (_o, tur, bilgi) => dunya.getir(tur, bilgi));

ipcMain.on('sayac', (_o, komut, bilgi) => cekirdek.sayacKomut(komut, bilgi));

ipcMain.on('ana-ac', anaGoster);
ipcMain.on('mini-gizle', miniGizle);
ipcMain.on('mini-goster', () => mini.showInactive());
ipcMain.on('klasor-ac', () => shell.openPath(depo.KLASOR));
ipcMain.on('dene-bildirim', () => bildir('Bildirimler çalışıyor', 'Program saatlerin geldiğinde böyle haber vereceğim.'));

let surukle;
ipcMain.on('mini-surukle', (_o, basladi) => {
  clearInterval(surukle);
  if (!basladi) return;
  const ilk = screen.getCursorScreenPoint();
  const b = mini.getBounds();
  surukle = setInterval(() => {
    const s = screen.getCursorScreenPoint();
    mini.setBounds({ x: b.x + s.x - ilk.x, y: b.y + s.y - ilk.y, width: b.width, height: b.height });
  }, 16);
});

// ---------- Başlangıç ----------
const acilis = Date.now();
function kodDegisti() {
  const dosyalar = [__dirname, path.join(__dirname, 'src'), path.join(__dirname, 'src', 'ekranlar')]
    .flatMap((k) => fs.readdirSync(k).filter((d) => /\.(js|css|html)$/.test(d)).map((d) => path.join(k, d)));
  return dosyalar.some((d) => fs.statSync(d).mtimeMs > acilis);
}

app.setAppUserModelId(KIMLIK);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!ana) return;
    // Kodlar değiştiyse ikona tıklayınca yeni sürümle aç; sayaç kaldığı yerden sürer
    if (!app.isPackaged && kodDegisti()) {
      sayacSakla();
      app.relaunch({ args: [__dirname] });
      app.exit(0);
    } else anaGoster();
  });
  app.on('before-quit', () => { cikiyor = true; });
  app.on('window-all-closed', () => app.quit());

  app.whenReady().then(() => {
    veri = depo.yukle(gunAnahtari());
    cekirdek = cekirdekKur({ veri, kaydet, yolla, bildir });
    hesap = hesapKur.kur({
      veriAl: () => veri,
      kaydet: (alinan) => { depo.kaydet(veri); cekirdek.esitlendi(alinan); if (alinan && tepsi) { tepsiMenusu(); kisayolKur(); } },
      bildir: (d) => yolla('hesap', d),
    });
    sayacGeriAl();
    bosKisayoluSil();
    anaOlustur(process.argv.includes('--gizli'));
    miniOlustur();
    hizliOlustur();
    kisayolKur();
    tepsiOlustur();
    hesap.basla();
    ana.on('focus', () => hesap.simdi());
    setInterval(cekirdek.tik, 500);
    setInterval(programKontrol, 10000);
    ana.webContents.once('did-finish-load', () => setTimeout(programKontrol, 1500));
    // Bilgisayar uykuya geçerse çiçek boşuna büyümesin
    powerMonitor.on('suspend', () => { if (cekirdek.sayac.mod === 'calisma') { cekirdek.duraklat(); cekirdek.sayacYolla(); } });
  });
}
