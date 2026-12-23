// Bilgisayarda eşitleme: kişinin kendi Firebase projesinin bağlantısını ve oturumunu saklar.
const { app, net, safeStorage } = require('electron');
const fs = require('fs');
const path = require('path');
const { esitlemeKur } = require('./src/esitleme');

function kur(gerisi) {
  const yer = (ad) => path.join(app.getPath('userData'), ad), dosya = yer('oturum.bin'), baglanti = yer('baglanti.json');
  let ayar = {};
  if (fs.existsSync(baglanti)) try { ayar = JSON.parse(fs.readFileSync(baglanti, 'utf8')); } catch (h) { console.error('Eşitleme bağlantısı okunamadı:', h.message); }
  return esitlemeKur({
    ...gerisi, ayar,
    async ayarYaz(a) { if (a) fs.writeFileSync(baglanti, JSON.stringify(a)); else fs.rmSync(baglanti, { force: true }); },
    istek: (a, s) => net.fetch(a, { ...s, credentials: 'omit' }),
    // Parola hiçbir yere yazılmaz. Oturum anahtarı da yalnızca bu Windows hesabının açabileceği biçimde şifrelenir.
    async oturumOku() {
      return fs.existsSync(dosya) ? JSON.parse((await safeStorage.decryptStringAsync(fs.readFileSync(dosya))).result) : null;
    },
    async oturumYaz(o) {
      if (o) fs.writeFileSync(dosya, await safeStorage.encryptStringAsync(JSON.stringify(o)));
      else fs.rmSync(dosya, { force: true });
    },
  });
}

module.exports = { kur };
