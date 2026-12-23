// Koleksiyon kuralları: hangi parça ne kadar emekle kazanılır. Hem arka plan (cekirdek.js) hem ekranlar kullanır.
// Kazanılan parça veri.koleksiyon'a tarihiyle yazılır ve bir daha silinmez; kelimeyi ya da işi silmek onu götürmez.
// Çiçekler burada yoktur: onlar biten pomodorolardan sayılır (cicekler.js).
const KOLEKSIYON = {
  hayvan: { ad: 'Hayvanlar', tek: 'hayvan', birim: 'alışkanlık', nasil: 'Bir alışkanlığını o gün tamamladıkça bahçene yeni hayvanlar gelir.', ekran: 'aliskanliklar', parcalar: [
    ['ugurbocegi', 'Uğur böceği', 1], ['serce', 'Serçe', 3], ['kelebek', 'Kelebek', 6], ['salyangoz', 'Salyangoz', 10], ['kurbaga', 'Kurbağa', 15],
    ['tavsan', 'Tavşan', 20], ['ordek', 'Ördek', 30], ['sincap', 'Sincap', 40], ['kirpi', 'Kirpi', 55], ['kaplumbaga', 'Kaplumbağa', 70],
    ['kedi', 'Kedi', 90], ['ari', 'Bal arısı', 115], ['tavuk', 'Tavuk', 140], ['kopek', 'Köpek', 170], ['kuzu', 'Kuzu', 200],
    ['baykus', 'Baykuş', 240], ['tilki', 'Tilki', 280], ['kaz', 'Kaz', 330], ['geyik', 'Geyik', 380], ['tavus', 'Tavus kuşu', 450]] },
  esya: { ad: 'Bahçe eşyaları', tek: 'bahçe eşyası', birim: 'iş', nasil: 'Yapılacaklar listenden iş bitirdikçe bahçene yeni eşyalar konur.', ekran: 'yapilacaklar', parcalar: [
    ['saksi', 'Çiçek saksısı', 1], ['sulamakabi', 'Sulama kabı', 3], ['mantar', 'Mantarlar', 6], ['postakutusu', 'Posta kutusu', 10], ['fener', 'Fener', 15],
    ['yemlik', 'Kuş yemliği', 20], ['ruzgargulu', 'Rüzgâr gülü', 28], ['bank', 'Bank', 36], ['elarabasi', 'El arabası', 45], ['kovan', 'Arı kovanı', 55],
    ['ates', 'Kamp ateşi', 70], ['semsiye', 'Şemsiyeli masa', 85], ['hamak', 'Hamak', 100], ['kemer', 'Güllü kemer', 120], ['salincak', 'Salıncak', 140],
    ['kuyu', 'Kuyu', 165], ['havuz', 'Nilüfer havuzu', 190], ['kopru', 'Köprü', 220], ['cesme', 'Fıskiye', 250], ['degirmen', 'Yel değirmeni', 300]] },
  agac: { ad: 'Ağaçlar', tek: 'ağaç', birim: 'kelime', nasil: 'Defterlerine kelime ekledikçe ağaçların büyür.', ekran: 'defterler', parcalar: [
    ['elma', 'Elma ağacı', 5], ['cam', 'Çam', 15], ['limon', 'Limon ağacı', 30], ['hus', 'Huş ağacı', 50], ['nar', 'Nar ağacı', 80],
    ['zeytin', 'Zeytin ağacı', 120], ['erguvan', 'Erguvan', 170], ['sogut', 'Salkım söğüt', 240], ['cinar', 'Çınar', 320], ['ginkgo', 'Ginkgo', 420]] },
};

// Bugüne kadar kaç alışkanlık tamamlandı, kaç iş bitti, kaç kelime eklendi
function koleksiyonSay(veri) {
  const hedef = Object.fromEntries(veri.aliskanliklar.map((a) => [a.id, a.hedef]));
  let hayvan = 0;
  // Silinmiş alışkanlığın hedefi bilinmez, onda bir işaret yeter
  for (const gun of Object.values(veri.aliskanlikIsaret)) for (const [id, n] of Object.entries(gun)) if (n >= (hedef[id] || 1)) hayvan += 1;
  return { hayvan, esya: veri.yapilacaklar.filter((y) => y.bitti).length, agac: veri.kelimeler.length };
}
// Yeni hak edilenleri veri.koleksiyon'a ekler ve adlarını döndürür
function koleksiyonIsle(veri, gun) {
  const sayi = koleksiyonSay(veri), yeni = [];
  for (const [tur, t] of Object.entries(KOLEKSIYON)) for (const [id, ad, esik] of t.parcalar) {
    if (sayi[tur] < esik || veri.koleksiyon[id]) continue;
    veri.koleksiyon[id] = gun;
    yeni.push(ad);
  }
  return yeni;
}

if (typeof module !== 'undefined') module.exports = { KOLEKSIYON, koleksiyonSay, koleksiyonIsle };
