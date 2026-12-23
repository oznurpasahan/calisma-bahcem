// Android uygulamasını (APK) derler: npm run apk
// Araçlar JAVA_HOME, ANDROID_HOME ve GRADLE_HOME ile bulunur. Tanımlı olmayan, ANDROID_ARACLAR klasöründeki jdk, sdk ve gradle içinde aranır.
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { paketle } = require('./android-paket');

const PROJE = path.join(__dirname, '..', 'android');
const ARACLAR = process.env.ANDROID_ARACLAR || path.join(__dirname, '..', '..', 'android-araclar');
function bul(degisken, ad, icinde) {
  if (process.env[degisken]) return process.env[degisken];
  const k = path.join(ARACLAR, ad);
  if (!fs.existsSync(k)) { console.error(`${ad} bulunamadı. ${degisken} değişkenini tanımla (README, "Kurulum dosyalarını derleme").`); process.exit(1); }
  return icinde ? path.join(k, fs.readdirSync(k)[0]) : k;
}
const JAVA = bul('JAVA_HOME', 'jdk', true), GRADLE = bul('GRADLE_HOME', 'gradle', true), SDK = bul('ANDROID_HOME', 'sdk', false);
const EXE = process.platform === 'win32' ? '.exe' : '';
const calistir = (komut, ayar, ek = {}) => {
  const s = spawnSync(komut, ayar, { cwd: PROJE, stdio: 'inherit', ...ek, env: { ...process.env, JAVA_HOME: JAVA, ANDROID_HOME: SDK, ...ek.env } });
  if (s.error) throw s.error;
  if (s.status) process.exit(s.status);
};

// İmza ilk derlemede bir kez oluşur. Kaybolursa yeni sürüm eskisinin üstüne kurulamaz, bu yüzden iki dosya da saklanmalı.
const anahtar = path.join(PROJE, 'imza.jks'), bilgi = path.join(PROJE, 'imza.properties');
if (!fs.existsSync(anahtar) && !fs.existsSync(bilgi)) {
  const parola = crypto.randomBytes(24).toString('hex');
  calistir(path.join(JAVA, 'bin', `keytool${EXE}`), ['-genkeypair', '-keystore', anahtar, '-alias', 'bahce', '-keyalg', 'RSA', '-keysize', '3072',
    '-validity', '20000', '-dname', 'CN=Calisma Bahcem', '-storepass:env', 'IMZA', '-keypass:env', 'IMZA'], { env: { IMZA: parola } });
  fs.writeFileSync(bilgi, `parola=${parola}\n`);
}

const surum = paketle();
// Gradle'ın Java ile doğrudan başlatılması, .bat dosyalarının Türkçe karakter ve boşluk sorunlarını önler
const baslatici = fs.readdirSync(path.join(GRADLE, 'lib')).find((d) => d.startsWith('gradle-gradle-cli-main') || d.startsWith('gradle-launcher'));
calistir(path.join(JAVA, 'bin', `java${EXE}`), ['-jar', path.join(GRADLE, 'lib', baslatici),
  '--console=plain', `-Psurum=${surum}`, ...(process.argv.slice(2).length ? process.argv.slice(2) : ['assembleRelease'])]);
const cikti = path.join(PROJE, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
fs.copyFileSync(cikti, path.join(__dirname, '..', 'Calisma-Bahcem.apk'));
console.log(`\nHazır: Calisma-Bahcem.apk (sürüm ${surum})`);
