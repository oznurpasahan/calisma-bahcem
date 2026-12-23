// Uygulama simgesini çizer: npx electron araclar/ikon-uret.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.setPath('userData', path.join(app.getPath('temp'), 'bahce-ikon'));
app.whenReady().then(async () => {
  const p = new BrowserWindow({ width: 300, height: 300, show: false, webPreferences: { offscreen: true } });
  await p.loadURL('data:text/html,<canvas id=c width=256 height=256></canvas>');
  const cicekler = fs.readFileSync(path.join(__dirname, '../src/cicekler.js'), 'utf8');
  const veri = await p.webContents.executeJavaScript(`${cicekler}
    new Promise((tamam, hata) => {
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64"><rect width="64" height="64" rx="17" fill="#CFE1C8"/><g transform="translate(32 32) scale(1.35)">' + CIZIMLER.gelincik() + '</g></svg>';
      const r = new Image();
      r.onload = () => { const c = document.getElementById('c'); c.getContext('2d').drawImage(r, 0, 0); tamam(c.toDataURL('image/png')); };
      r.onerror = () => hata(new Error('simge çizilemedi'));
      r.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
    })`);
  const png = Buffer.from(veri.split(',')[1], 'base64');
  // .ico: 22 baytlık başlık + 256x256 PNG
  const b = Buffer.alloc(22);
  b.writeUInt16LE(1, 2); b.writeUInt16LE(1, 4);
  b.writeUInt16LE(1, 10); b.writeUInt16LE(32, 12);
  b.writeUInt32LE(png.length, 14); b.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(__dirname, '../src/ikon.png'), png);
  fs.writeFileSync(path.join(__dirname, '../src/ikon.ico'), Buffer.concat([b, png]));
  // Android simgesinin ön yüzü: zemin ayrı katman olduğu için yalnızca çiçek
  const on = await p.webContents.executeJavaScript(`new Promise((tamam, hata) => {
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 108 108"><g transform="translate(54 54) scale(1.55)">' + CIZIMLER.gelincik() + '</g></svg>';
      const r = new Image();
      r.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 432; c.getContext('2d').drawImage(r, 0, 0); tamam(c.toDataURL('image/png')); };
      r.onerror = () => hata(new Error('simge çizilemedi'));
      r.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
    })`);
  fs.writeFileSync(path.join(__dirname, '../android/app/src/main/res/mipmap-xxxhdpi/ikon_on.png'), Buffer.from(on.split(',')[1], 'base64'));
  app.exit(0);
}).catch((h) => { console.error(h); app.exit(1); });
