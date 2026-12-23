// Bütün bilgiler bu bilgisayarda, kullanıcı klasöründeki tek bir dosyada durur (Ayarlar > Bilgilerim nerede?).
const fs = require('fs');
const path = require('path');
const { app } = require('electron');
const { veriTamamla } = require('./src/cekirdek');

const KLASOR = process.env.BAHCE_VERI || path.join(app.getPath('userData'), 'veriler');
const DOSYA = path.join(KLASOR, 'veriler.json');

const yedekler = () =>
  fs.readdirSync(KLASOR).filter((d) => /^yedek-\d{4}-\d\d-\d\d\.json$/.test(d)).sort();

function oku(dosya) {
  return veriTamamla(JSON.parse(fs.readFileSync(dosya, 'utf8')));
}

function yukle(bugun) {
  fs.mkdirSync(KLASOR, { recursive: true });
  if (!fs.existsSync(DOSYA)) return veriTamamla();
  try {
    const v = oku(DOSYA);
    // Günde bir yedek al; kaç günlük yedek duracağı Ayarlar'dan seçilir
    fs.copyFileSync(DOSYA, path.join(KLASOR, `yedek-${bugun}.json`));
    for (const eski of yedekler().slice(0, -v.ayar.yedekGun)) fs.unlinkSync(path.join(KLASOR, eski));
    return v;
  } catch (hata) {
    // Dosya bozulduysa silme: kenara koy ve okunabilen en yeni yedeğe dön
    console.error('Kayıt dosyası okunamadı:', hata);
    fs.renameSync(DOSYA, path.join(KLASOR, `bozuk-${Date.now()}.json`));
    for (const y of yedekler().reverse()) {
      try { return oku(path.join(KLASOR, y)); } catch { /* bir öncekini dene */ }
    }
    return veriTamamla();
  }
}

function kaydet(veri) {
  // Önce geçici dosyaya yaz: elektrik kesilse bile asıl dosya yarım kalmaz
  const gecici = `${DOSYA}.gecici`;
  fs.writeFileSync(gecici, JSON.stringify(veri, null, 2), 'utf8');
  fs.renameSync(gecici, DOSYA);
}

module.exports = { yukle, kaydet, KLASOR };
