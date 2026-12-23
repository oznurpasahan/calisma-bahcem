// Ekran dosyalarını Android uygulamasının içine kopyalar ve sürüm numarası verir.
const fs = require('fs');
const path = require('path');
const KOK = path.join(__dirname, '..');
const HEDEF = path.join(KOK, 'android', 'app', 'src', 'main', 'assets', 'www');
// Node paketlerinden yalnızca sayfaların kullandıkları
const PAKETLER = [
  '@fontsource-variable/nunito/index.css', '@fontsource-variable/nunito/files', '@fontsource-variable/nunito/LICENSE',
  'd3-array/dist/d3-array.min.js', 'd3-array/LICENSE', 'd3-geo/dist/d3-geo.min.js', 'd3-geo/LICENSE',
  'topojson-client/dist/topojson-client.min.js', 'topojson-client/LICENSE', 'flag-icons/flags/4x3', 'flag-icons/LICENSE',
];
// Bilgisayara özel dosyalar
const HARIC = ['ikon.ico', 'ikon.png', 'cikti.html', 'cikti.js'];

function paketle() {
  fs.rmSync(HEDEF, { recursive: true, force: true });
  fs.cpSync(path.join(KOK, 'src'), path.join(HEDEF, 'src'), { recursive: true, filter: (y) => !HARIC.includes(path.basename(y)) });
  for (const p of PAKETLER) fs.cpSync(path.join(KOK, 'node_modules', p), path.join(HEDEF, 'node_modules', p), { recursive: true });
  // 2026 başından beri geçen dakika: her yeni paketin numarası öncekinden büyük olur
  const surum = Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 60000);
  return surum;
}

module.exports = { paketle, HEDEF };
if (require.main === module) console.log('Paket hazır, sürüm', paketle());
