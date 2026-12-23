// Ekranlar ile arka plan arasındaki güvenli köprü.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kopru', {
  cihaz: process.argv.includes('--cihaz=android') ? 'android' : 'bilgisayar',
  veriAl: () => ipcRenderer.invoke('veri-al'),
  degistir: (alan, deger) => ipcRenderer.invoke('degistir', alan, deger),
  dunya: (tur, bilgi) => ipcRenderer.invoke('dunya', tur, bilgi),
  kelimePdf: (bilgi) => ipcRenderer.invoke('kelime-pdf', bilgi),
  hesap: (komut, bilgi) => ipcRenderer.invoke('hesap', komut, bilgi),
  kelimeEkle: (bilgi) => ipcRenderer.invoke('kelime-ekle', bilgi),
  defterSec: (id) => ipcRenderer.send('defter-sec', id),
  hizliAc: () => ipcRenderer.send('hizli-ac'),
  hizliKapat: () => ipcRenderer.send('hizli-kapat'),
  sayac: (komut, bilgi) => ipcRenderer.send('sayac', komut, bilgi),
  anaAc: () => ipcRenderer.send('ana-ac'),
  miniGizle: () => ipcRenderer.send('mini-gizle'),
  miniGoster: () => ipcRenderer.send('mini-goster'),
  miniSurukle: (basladi) => ipcRenderer.send('mini-surukle', basladi),
  klasorAc: () => ipcRenderer.send('klasor-ac'),
  deneBildirim: () => ipcRenderer.send('dene-bildirim'),
  dinle: (kanal, islev) => {
    if (['veri', 'sayac', 'cicek', 'bildirim', 'hesap', 'kazanildi'].includes(kanal)) ipcRenderer.on(kanal, (_o, icerik) => islev(icerik));
  },
});
