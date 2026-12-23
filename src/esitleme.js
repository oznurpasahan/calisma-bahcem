// Eşitleme yöneticisi: ne zaman eşitleneceğine karar verir, durumu ekrana bildirir. Bilgisayar ve Android ortak kullanır.
const ESITLEME_ARALIGI = 45000; // öbür cihazlarda değişiklik var mı diye bakma sıklığı
const ESITLEME_BEKLE = 3000;    // son değişiklikten sonra göndermeden önce

// Kişinin kendi Firebase projesi. Konsoldan tırnak ve virgülle kopyalanmış olabilir; yalnızca Firebase adresi kabul edilir.
function baglantiAyikla({ apiKey, databaseURL }) {
  const temiz = (s) => String(s || '').trim().replace(/^[\w]+\s*:\s*(?=["'])/, '').replace(/^["']|["',;]+$/g, '').trim();
  const anahtar = temiz(apiKey), ham = temiz(databaseURL);
  if (!/^[\w-]{20,}$/.test(anahtar)) return { hata: 'apiKey eksik ya da yanlış görünüyor.' };
  let u;
  try { u = new URL(ham); } catch { return { hata: 'databaseURL https:// ile başlayan tam adres olmalı.' }; }
  if (u.protocol !== 'https:' || !/\.(firebasedatabase\.app|firebaseio\.com)$/.test(u.hostname)) return { hata: 'databaseURL bir Firebase Realtime Database adresi değil.' };
  return { apiKey: anahtar, databaseURL: u.origin };
}

// ayarYaz(ayar | null): proje bağlantısını cihaza yazar
// oturumOku() / oturumYaz(oturum | null): oturumu cihazda güvenli saklayan işlevler
function esitlemeKur({ ayar, ayarYaz, istek, oturumOku, oturumYaz, veriAl, kaydet, bildir }) {
  const uzak = firebaseKur({ ayar, istek, oturumYaz });
  let durum = { kurulu: !!(ayar.apiKey && ayar.databaseURL), eposta: '', hal: 'kapali', zaman: 0, mesaj: '' };
  let calisan = null, yeniden = false, bekle, tekrar;
  const tekrarKur = () => { clearInterval(tekrar); tekrar = setInterval(() => { if (durum.hal !== 'giris') simdi(); }, ESITLEME_ARALIGI); };
  const durumKoy = (yeni) => { durum = { ...durum, ...yeni }; bildir(durum); };

  async function birKez() {
    durumKoy({ hal: 'calisiyor' });
    try {
      const { alinan } = await esitle(veriAl(), uzak.oturum().hesap, uzak);
      kaydet(alinan);
      durumKoy({ hal: 'tamam', zaman: Date.now(), mesaj: '' });
    } catch (h) {
      if (!uzak.oturum()) return; // eşitlenirken çıkış yapıldı
      kaydet(0); // alınanlar gönderme başarısız olsa da kalsın
      if (!h.tur) console.error('Eşitleme hatası:', h);
      durumKoy({ hal: h.tur === 'giris' ? 'giris' : 'hata', mesaj: h.tur ? h.message : 'Beklenmeyen bir sorun oldu, birazdan yeniden denenecek.' });
    }
  }
  // Aynı anda tek eşitleme; bu sırada istenirse bitince bir kez daha
  function simdi() {
    clearTimeout(bekle);
    if (!uzak.oturum()) return Promise.resolve();
    if (calisan) { yeniden = true; return calisan; }
    calisan = birKez().finally(() => {
      calisan = null;
      if (yeniden) { yeniden = false; simdi(); }
    });
    return calisan;
  }

  return {
    durum: () => durum,
    simdi,
    degisti() {
      if (!uzak.oturum()) return;
      clearTimeout(bekle);
      bekle = setTimeout(simdi, ESITLEME_BEKLE);
    },
    async basla() {
      if (!durum.kurulu) return;
      tekrarKur();
      let oturum;
      try {
        oturum = await oturumOku();
      } catch (h) {
        console.error('Oturum açılamadı:', h.message);
        durumKoy({ hal: 'kapali', mesaj: 'Oturum açılamadı, yeniden giriş yap.' });
        return;
      }
      if (!oturum) return;
      uzak.oturumKoy(oturum);
      durumKoy({ eposta: uzak.oturum().eposta });
      simdi();
    },
    async baglan(bilgi) {
      const b = baglantiAyikla(bilgi);
      if (b.hata) return b;
      Object.assign(ayar, b);
      await ayarYaz(b);
      tekrarKur();
      durumKoy({ kurulu: true, mesaj: '' });
      return {};
    },
    async ayir() {
      clearTimeout(bekle); clearInterval(tekrar);
      await uzak.cikis();
      delete ayar.apiKey; delete ayar.databaseURL;
      await ayarYaz(null);
      durumKoy({ kurulu: false, eposta: '', hal: 'kapali', zaman: 0, mesaj: '' });
    },
    async giris(eposta, parola) {
      try {
        await uzak.giris(String(eposta).trim(), String(parola));
      } catch (h) {
        return { hata: h.tur ? h.message : 'Giriş yapılamadı.' };
      }
      durumKoy({ eposta: uzak.oturum().eposta, mesaj: '' });
      simdi();
      return {};
    },
    async cikis() {
      clearTimeout(bekle);
      await uzak.cikis();
      durumKoy({ eposta: '', hal: 'kapali', zaman: 0, mesaj: '' });
    },
  };
}

if (typeof module !== 'undefined') {
  Object.assign(globalThis, require('./firebase'), require('./esitle'));
  module.exports = { esitlemeKur, baglantiAyikla };
}
