// Seçilen kelimeleri PDF dosyasına çevirir.
const { BrowserWindow } = require('electron');
const path = require('path');

async function kelimePdf(bilgi) {
  const p = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  try {
    await p.loadFile(path.join(__dirname, 'src', 'cikti.html'));
    // JSON.stringify sayesinde kelimeler yalnızca yazı olarak geçer
    await p.webContents.executeJavaScript(`sayfayiKur(${JSON.stringify(bilgi)})`);
    return await p.webContents.printToPDF({
      pageSize: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;text-align:center;font:8pt sans-serif;color:#56635d"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
      margins: { top: 0.6, bottom: 0.7, left: 0.65, right: 0.65 },
    });
  } finally {
    p.destroy();
  }
}
module.exports = { kelimePdf };
