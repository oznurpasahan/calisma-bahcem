// Uygulamanın çekirdeği: sayaç, kayıt değişiklikleri ve program hatırlatmaları.
// Bilgisayarda main.js, Android'de beyin.js kullanır; bir özelliği burada değiştirince ikisinde de değişir.
const gunAnahtari = (t = new Date()) =>
  `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

// Yeni kurulan uygulamanın boş hali; eski kayıtlarda eksik olan alanlar da buradan tamamlanır
const BOS_VERI = {
  ayar: {
    calisma: 25, mola: 5, uzunMola: 15, otomatikMola: true, ses: true,
    onceHatirlat: 5, aksam: false, aksamSaat: '21:00', acilistaBaslat: false,
    kuruldu: false, kapali: [], paraBirimi: 'TRY', hedefBirikim: 0, // kapali: kullanılmayan bölümler (alanlar.js)
    yedekGun: 30, tema: 'otomatik', susler: true, miniSinir: null, hizliSinir: null, aktifDefter: 'genel', tepsiAnlatildi: false,
    gunKelimesi: true, gunKelimeSaat: '10:00', gunKelimeKaynak: 'defter', // günün kelimesi bildirimi; kaynak: 'defter' ya da 'yeni'
    haftaOzet: true, // pazar akşamı haftalık özet haberi
    miniKendi: true, // tablette uygulamadan çıkınca küçük sayaç açılsın
    yaziBoyu: 100, sekilBoyu: 100, // yüzde; yalnızca telefon ve tablette, her cihazda ayrı
  },
  pomodorolar: [],   // biten her çalışma = bir çiçek
  notlar: {},        // gün -> "bugün neler yaptım"
  alanlar: [],       // çalışma alanları; ilk açılışta seçilir (alanlar.js)
  calismalar: [],    // elle yazılan çalışmalar, her biri bir alana ait
  kelimeler: [],     // her kelime bir deftere ait (defter: id)
  defterler: [{ id: 'genel', ad: 'Genel', renk: 'lavanta', cicek: 'menekse', gun: '' }],
  program: [],
  programBitti: {},  // gün -> tamamlanan program satırları
  harcamalar: [],
  harcamasiz: {},    // gün -> "bugün harcamadım"
  birikimler: [],
  konular: [],       // öğrenme hedefleri ve adımları, her biri bir alana ait
  yapilacaklar: [],
  aliskanliklar: [],
  aliskanlikIsaret: {}, // gün -> { alışkanlık kimliği: kaç kez }
  koleksiyon: {}, // kazanılan hayvan, eşya ve ağaçlar: kimlik -> kazanıldığı gün (koleksiyon.js)
  dunya: { hedefler: [], kesifler: [] }, // seyahat hedefleri ve çiçek dikilen ülkeler
};
function veriTamamla(eski = {}) {
  const v = eskidenGecir(eski);
  return { ...structuredClone(BOS_VERI), ...v, ayar: { ...structuredClone(BOS_VERI.ayar), ...v.ayar } };
}

// Önümüzdeki günlerin hatırlatmaları, zaman sırasıyla. Android bunları alarm olarak kurar.
function siradakiHatirlatmalar(veri, simdi = new Date(), gunSayisi = 8) {
  const liste = [];
  for (let i = 0; i < gunSayisi; i++) {
    const gun = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i), anahtar = gunAnahtari(gun);
    const ekle = (saat, eksi, baslik, metin) => {
      const [s, d] = saat.split(':').map(Number);
      const zaman = new Date(gun.getFullYear(), gun.getMonth(), gun.getDate(), s, d - eksi).getTime();
      if (zaman > simdi.getTime()) liste.push({ zaman, baslik, metin });
    };
    if (bolumAcik(veri, 'program')) for (const p of veri.program) {
      if (!p.gunler.includes(gun.getDay()) || (veri.programBitti[anahtar] || []).includes(p.id)) continue;
      const once = veri.ayar.onceHatirlat;
      if (once > 0) ekle(p.saat, once, `${once} dakika sonra: ${p.baslik}`, `Saat ${p.saat} için hazırlan.`);
      ekle(p.saat, 0, `Zamanı geldi: ${p.baslik}`, `Saat ${p.saat}. Hadi başlayalım.`);
    }
    if (bolumAcik(veri, 'aliskanliklar')) for (const a of veri.aliskanliklar) {
      if (a.saat && a.gunler.includes(gun.getDay()) && (veri.aliskanlikIsaret[anahtar]?.[a.id] || 0) < a.hedef) ekle(a.saat, 0, a.ad, 'Yapınca işaretlemeyi unutma.');
    }
    if (veri.ayar.gunKelimesi && bolumAcik(veri, 'ingilizce')) {
      const k = gununKelimesi(veri, anahtar);
      ekle(veri.ayar.gunKelimeSaat, 0, `Günün kelimesi: ${k.kelime}`, k.ornek ? `${k.anlam}. ${k.ornek}` : k.anlam);
    }
    if (veri.ayar.haftaOzet && gun.getDay() === 0) ekle('20:00', 0, 'Haftalık özetin hazır', 'Bu hafta neler yaptığını Bahçem ekranında görebilirsin.');
    if (veri.ayar.aksam) ekle(veri.ayar.aksamSaat, 0, 'Günün nasıl geçti?', bolumAcik(veri, 'para') ? 'Notunu ve bugünkü harcamalarını yazmayı unutma.' : 'Bugünün notunu yazmayı unutma.');
  }
  return liste.sort((a, b) => a.zaman - b.zaman);
}

// kaydet(): veriyi diske yazar. yolla(kanal, içerik): açık ekranlara haber verir. bildir(başlık, metin): bildirim gösterir.
function cekirdekKur({ veri, kaydet, yolla, bildir }) {
  // ---------- Sayaç ----------
  // Bitiş zamanı saklanır; böylece cihaz yavaşlasa bile süre kaymaz. secim boşsa çiçek sürpriz.
  const sayac = { mod: 'calisma', durum: 'hazir', kalan: 0, toplam: 0, bitis: 0, etiket: acikAlanlar(veri)[0].id, is: '', tur: '', secim: '' };
  let seri = 0; // uzun mola için üst üste biten çalışma sayısı

  function hazirla(mod) {
    sayac.mod = mod;
    sayac.durum = 'hazir';
    sayac.toplam = sayac.kalan = veri.ayar[mod] * 60000;
  }
  function baslat() {
    if (sayac.durum === 'calisiyor') return;
    // Yeni çiçek başlarken, o mevsimde açanlar arasından seçilir
    if (sayac.durum === 'hazir' && sayac.mod === 'calisma') sayac.tur = sayac.secim || cicekSec(temaBul(veri.ayar), [...veri.pomodorolar.filter((p) => p.gun === gunAnahtari()).map((p) => p.tur), sayac.tur]);
    sayac.bitis = Date.now() + sayac.kalan;
    sayac.durum = 'calisiyor';
  }
  function duraklat() {
    if (sayac.durum !== 'calisiyor') return;
    sayac.kalan = Math.max(0, sayac.bitis - Date.now());
    sayac.durum = 'duraklatildi';
  }
  function bitti() {
    const zaman = Math.min(Date.now(), sayac.bitis), gecikti = Date.now() - sayac.bitis > 300000;
    if (sayac.mod === 'calisma') {
      const gun = gunAnahtari(new Date(zaman));
      veri.pomodorolar.push({ id: zaman.toString(36), zaman, gun, dk: Math.round(sayac.toplam / 60000), etiket: sayac.etiket, is: sayac.is, tur: sayac.tur });
      kaydet();
      yolla('veri', veri);
      yolla('cicek');
      seri += 1;
      hazirla(seri % 4 === 0 ? 'uzunMola' : 'mola');
      bildir(`Bugünün buketinde ${veri.pomodorolar.filter((p) => p.gun === gun).length} çiçek oldu 🌸`, `Eline sağlık. Şimdi ${veri.ayar[sayac.mod]} dakika mola.`);
      if (veri.ayar.otomatikMola && !gecikti) baslat();
    } else {
      hazirla('calisma');
      bildir('Mola bitti', 'Hazır olduğunda yeni çiçeğini başlatabilirsin.');
    }
  }
  function durum() {
    const kalan = sayac.durum === 'calisiyor' ? Math.max(0, sayac.bitis - Date.now()) : sayac.kalan;
    return { mod: sayac.mod, durum: sayac.durum, kalan, toplam: sayac.toplam, bitis: sayac.bitis, etiket: sayac.etiket, is: sayac.is, tur: sayac.tur, secim: sayac.secim };
  }
  const sayacYolla = () => yolla('sayac', durum());
  hazirla('calisma');

  // Koleksiyona yeni parça girdiyse ekranlara haber verir. Bütün veri değil yalnızca koleksiyon yollanır; ekranda o anda yapılan değişiklik ezilmesin.
  function kazan() {
    const yeni = koleksiyonIsle(veri, gunAnahtari());
    if (yeni.length) yolla('kazanildi', { koleksiyon: veri.koleksiyon, yeni });
    return yeni.length > 0;
  }
  koleksiyonIsle(veri, gunAnahtari()); // eski kayıtlarla hak edilmiş olanlar

  const c = {
    sayac, durum, duraklat, sayacYolla,
    sayacSakla: () => ({ zaman: Date.now(), sayac: { ...sayac }, seri }),
    sayacGeriAl(k) { Object.assign(sayac, k.sayac); seri = k.seri; },
    tik() {
      if (sayac.durum !== 'calisiyor') return;
      if (Date.now() >= sayac.bitis) bitti();
      sayacYolla();
    },
    sayacKomut(komut, bilgi = {}) {
      if (komut === 'baslat') baslat();
      if (komut === 'duraklat') duraklat();
      if (komut === 'sifirla') hazirla(sayac.mod);
      if (komut === 'molayiGec') hazirla('calisma');
      if (komut === 'etiket') {
        sayac.etiket = bilgi.etiket;
        sayac.is = bilgi.is;
        sayac.secim = CICEK_TURLERI.includes(bilgi.secim) ? bilgi.secim : '';
      }
      // Büyüyen çiçek çalışırken de değiştirilebilir
      if (komut === 'tur' && sayac.mod === 'calisma' && sayac.durum !== 'hazir' && CICEK_TURLERI.includes(bilgi.tur)) sayac.tur = bilgi.tur;
      sayacYolla();
    },
    // Ayarlar değiştiyse, başlamamış sayaç yeni süreye geçer
    ayarYenile() {
      if (sayac.durum === 'hazir') hazirla(sayac.mod);
      sayacYolla();
    },

    // ---------- Kayıtlar ----------
    degistir(alan, deger) {
      // Biten pomodorolar yalnızca sayaç, koleksiyon parçaları yalnızca kazan() tarafından eklenir
      if (!Object.hasOwn(veri, alan) || ['pomodorolar', 'esitleme', 'koleksiyon'].includes(alan)) return false;
      veri[alan] = deger;
      if (alan === 'ayar') c.ayarYenile();
      kazan();
      kaydet();
      return true;
    },
    kelimeEkle(bilgi) {
      const kelime = String(bilgi.kelime || '').trim().slice(0, 80), anlam = String(bilgi.anlam || '').trim().slice(0, 120);
      if (!kelime || !anlam) return { durum: 'eksik' };
      const defter = veri.defterler.some((d) => d.id === bilgi.defter) ? bilgi.defter : 'genel';
      if (veri.kelimeler.some((k) => (k.defter || 'genel') === defter && k.kelime.toLowerCase() === kelime.toLowerCase())) return { durum: 'var' };
      veri.kelimeler.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), gun: gunAnahtari(), defter,
        kelime, anlam, ornek: String(bilgi.ornek || '').trim().slice(0, 240), kutu: 0, sonraki: gunAnahtari(),
      });
      kazan();
      kaydet();
      yolla('veri', veri);
      return { durum: 'eklendi' };
    },
    defterSec(id) {
      if (!veri.defterler.some((d) => d.id === id)) return;
      veri.ayar.aktifDefter = id;
      kaydet();
      yolla('veri', veri);
    },
    // Eşitleme bittiğinde: diske yaz, yeni kayıt geldiyse ekranları yenile
    esitlendi(alinan) {
      if (!alinan) return;
      if (kazan()) kaydet();
      yolla('veri', veri);
      c.ayarYenile();
    },
  };
  return c;
}

if (typeof module !== 'undefined') {
  Object.assign(globalThis, require('./alanlar'), require('./mevsim'), require('./gun-kelimesi'), require('./koleksiyon'));
  module.exports = { gunAnahtari, BOS_VERI, veriTamamla, siradakiHatirlatmalar, cekirdekKur };
}
