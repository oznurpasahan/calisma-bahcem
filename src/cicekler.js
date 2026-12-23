// Çiçek ve buket çizimleri. Her çiçek her alanda yetişir; hangilerinin açacağını mevsim belirler (mevsim.js).
// Renkler karışık dizilir; koleksiyon ve çiçek seçimi bu sırayla görünür
const CICEK_ADI = {
  lavanta: 'Lavanta', kadife: 'Kadife çiçeği', peygamber: 'Peygamber çiçeği', gelincik: 'Gelincik', papatya: 'Papatya',
  menekse: 'Menekşe', aycicegi: 'Ayçiçeği', unutmabeni: 'Unutmabeni', gul: 'Gül', zambak: 'Zambak',
  can: 'Çan çiçeği', nergis: 'Nergis', ortanca: 'Ortanca', lale: 'Lale', manolya: 'Manolya',
  siklamen: 'Siklamen', kasimpati: 'Kasımpatı', anemon: 'Anemon', kokina: 'Kokina', kardelen: 'Kardelen',
  sumbul: 'Sümbül', mimoza: 'Mimoza', susen: 'Süsen', ataturk: 'Atatürk çiçeği', noelgulu: 'Noel gülü',
  yildizpati: 'Yıldız patı', altinbasak: 'Altınbaşak', deniztopu: 'Boğa dikeni', dalya: 'Yıldız çiçeği', pamuk: 'Pamuk',
  cigdem: 'Çiğdem', altincanak: 'Altın çanak', misk: 'Arap sümbülü', karanfil: 'Karanfil', yasemin: 'Yasemin',
  morsalkim: 'Mor salkım', frezya: 'Frezya', hezaren: 'Hezaren', sakayik: 'Şakayık', orkide: 'Orkide',
  leylak: 'Leylak', cuha: 'Çuha çiçeği', corekotu: 'Çörek otu', kiraz: 'Kiraz çiçeği', gala: 'Gala',
  devedikeni: 'Deve dikeni', nilufer: 'Sarı nilüfer', haseki: 'Haseki küpesi', kupe: 'Küpe çiçeği', karahindiba: 'Karahindiba',
};

// c: { etiket, tur, id }. Eski kayıtlarda tür sayıydı ya da hiç yoktu; onlar aşağıdaki üç türden birine denk gelir.
const ESKI_TURLER = { ingilizce: ['lavanta', 'menekse', 'can'], is: ['kadife', 'aycicegi', 'nergis'], yazilim: ['peygamber', 'unutmabeni', 'ortanca'], kisisel: ['gelincik', 'gul', 'lale'], okuma: ['papatya', 'zambak', 'manolya'] };
function cicekTuru(c) {
  if (CICEK_ADI[c.tur]) return c.tur;
  const turler = ESKI_TURLER[c.etiket] || ESKI_TURLER.kisisel;
  // Yeni sürümlü bir cihazdan gelen, burada tanınmayan çiçek de bilinen birine denk gelir
  const sira = Number.isInteger(c.tur) ? c.tur : [...String(c.id)].reduce((t, h) => t * 31 + h.charCodeAt(0), 0);
  return turler[sira % turler.length];
}

const cevir = (adet, ciz, kayma = 0) =>
  Array.from({ length: adet }, (_, i) => `<g transform="rotate(${(360 / adet) * i + kayma})">${ciz(i)}</g>`).join('');

// Her çizimin ortası (0,0), yarıçapı yaklaşık 19 birim.
const CIZIMLER = {
  papatya: () =>
    cevir(12, (i) => `<ellipse cy="-12" rx="3.7" ry="7.5" fill="${i % 2 ? '#fff' : '#F6F8F1'}" stroke="#CBD8C6" stroke-width=".7"/>`) +
    '<circle r="6" fill="#EBBE4D"/><circle r="3.4" cy="1" fill="#DDA634"/>',
  gelincik: () =>
    cevir(4, (i) => `<path d="M0 1C-17 -3-15 -20 0 -19C15 -20 17 -3 0 1Z" fill="${i % 2 ? '#E58A80' : '#DB746A'}"/>`, 20) +
    '<circle r="4.6" fill="#44543F"/>' + cevir(9, () => '<circle cy="-7" r="1" fill="#44543F"/>'),
  peygamber: () =>
    cevir(9, (i) => `<path d="M0 -3L-5 -15L-2.4 -14L0 -19L2.4 -14L5 -15Z" fill="${i % 2 ? '#6C9DD3' : '#4A82BE'}" stroke-linejoin="round" stroke="${i % 2 ? '#6C9DD3' : '#4A82BE'}"/>`) +
    cevir(7, () => '<path d="M0 0L-2 -7L2 -7Z" fill="#6B62A8"/>') + '<circle r="2.6" fill="#544C8E"/>',
  kadife: () =>
    cevir(10, () => '<circle cy="-12.5" r="5.4" fill="#DB9C31"/>') + cevir(8, () => '<circle cy="-8" r="5" fill="#E8B04A"/>', 20) +
    cevir(6, () => '<circle cy="-3.6" r="4" fill="#F1C469"/>', 10) + '<circle r="2.4" fill="#DB9C31"/>',
  menekse: () =>
    '<ellipse cx="-7" cy="-9" rx="8.5" ry="10" transform="rotate(-18 -7 -9)" fill="#6E5DAE"/><ellipse cx="7" cy="-9" rx="8.5" ry="10" transform="rotate(18 7 -9)" fill="#7A69BA"/>' +
    '<ellipse cx="-10" cy="3" rx="9" ry="7.5" fill="#A698D8"/><ellipse cx="10" cy="3" rx="9" ry="7.5" fill="#A698D8"/><path d="M0 0C-13 5 -11 19 0 18C11 19 13 5 0 0Z" fill="#BDB2E6"/>' +
    '<path d="M0 3L-6 8M0 3L-2 11M0 3L2 11M0 3L6 8" stroke="#54458F" stroke-width="1.2" stroke-linecap="round"/><circle cy="1" r="3" fill="#EBBE4D"/>',
  can: () =>
    cevir(5, (i) => `<path d="M0 0C-12 -5 -9 -13 0 -20C9 -13 12 -5 0 0Z" fill="${i % 2 ? '#8E7FC8' : '#9B8DD2'}"/><path d="M0 -4V-15" stroke="#7565B2" stroke-width="1"/>`) +
    '<circle r="5" fill="#D6CEF0"/><circle r="2" fill="#F3EFC9"/>',
  unutmabeni: () =>
    [[0, -11], [-11, -2], [11, -3], [-6, 10], [7, 9], [0, 0]].map(([x, y], n) => `<g transform="translate(${x} ${y}) rotate(${n * 25})">${cevir(5, () => `<circle cy="-4.2" r="3.5" fill="${n % 2 ? '#7FB2E0' : '#97C2E8'}"/>`)}<circle r="2" fill="#F2D06B"/></g>`).join(''),
  ortanca: () =>
    [[-12, -6], [12, -6], [-13, 5], [13, 5], [0, -14], [-6, 12], [7, 12], [-6, -4], [7, -3], [0, 5]].map(([x, y], n) => `<g transform="translate(${x} ${y}) rotate(${n * 31})">${cevir(4, () => `<rect x="-3" y="-6.6" width="6" height="6.4" rx="2.4" fill="${['#5F8FCB', '#7BA5D8', '#8C9BD6'][n % 3]}"/>`)}<circle r="1.2" fill="#E8F0FA"/></g>`).join(''),
  zambak: () =>
    cevir(6, (i) => `<path d="M0 0C-8 -7 -6 -15 0 -21C6 -15 8 -7 0 0Z" fill="${i % 2 ? '#FFFFFF' : '#F3F5EA'}" stroke="#CBD8C6" stroke-width=".7"/><path d="M0 -3V-15" stroke="#BCD0AE" stroke-width="1"/>`) +
    cevir(6, () => '<path d="M0 0V-8" stroke="#A9BF8F" stroke-width=".9"/><ellipse cy="-8.6" rx="1.9" ry="1.1" fill="#C9792F"/>', 30),
  manolya: () =>
    cevir(6, () => '<path d="M0 0C-12 -5 -10 -17 0 -20C10 -17 12 -5 0 0Z" fill="#F6E3E6" stroke="#E5C5CC" stroke-width=".7"/>') +
    cevir(4, () => '<path d="M0 0C-8 -3 -7 -11 0 -13C7 -11 8 -3 0 0Z" fill="#FDF4F4" stroke="#E9CFD4" stroke-width=".7"/>', 25) + '<circle r="3.6" fill="#B9C98B"/>' + cevir(7, () => '<circle cy="-4.2" r="1.1" fill="#DDB45A"/>'),
  aycicegi: () =>
    cevir(14, (i) => `<path d="M0 -6C-5 -11 -3 -17 0 -20C3 -17 5 -11 0 -6Z" fill="${i % 2 ? '#F0C13F' : '#E3A92B'}"/>`) +
    '<circle r="8.6" fill="#6B4A2E"/>' + cevir(9, () => '<circle cy="-6" r="1" fill="#A87B4C"/>') + cevir(5, () => '<circle cy="-3" r="1" fill="#A87B4C"/>'),
  nergis: () =>
    cevir(6, () => '<path d="M0 0C-9 -6 -7 -15 0 -20C7 -15 9 -6 0 0Z" fill="#F8E69A" stroke="#E3C95F" stroke-width=".7"/>') +
    cevir(8, () => '<circle cy="-5.6" r="2.8" fill="#EDA536"/>') + '<circle r="5.4" fill="#D98A20"/><circle r="2.2" fill="#F4C860"/>',
  gul: () =>
    cevir(5, (i) => `<path d="M0 0C-16 -3 -14 -18 0 -19C14 -18 16 -3 0 0Z" fill="${i % 2 ? '#D9808D' : '#CF7281'}"/>`) +
    cevir(4, () => '<path d="M0 0C-11 -2 -10 -12 0 -13C10 -12 11 -2 0 0Z" fill="#E396A1" stroke="#CF7281" stroke-width=".8"/>', 35) +
    '<circle r="6.4" fill="#D9808D"/><path d="M-3.6 1.6C-4 -4 4 -4.6 3.8 0C3.6 3.6 -1 3 -.6 .4" fill="none" stroke="#B4576A" stroke-width="1.5" stroke-linecap="round"/>',
  lale: () =>
    '<path d="M-13 -13C-17 5 -9 17 0 17C9 17 17 5 13 -13C8 -10 6 -6 5 -3C4 -9 2 -14 0 -18C-2 -14 -4 -9 -5 -3C-6 -6 -8 -10 -13 -13Z" fill="#DB746A"/><path d="M0 -18C-9 -6 -8 10 0 17C8 10 9 -6 0 -18Z" fill="#EC9A8F"/>',
  siklamen: () =>
    '<path d="M0 18V4" stroke="#7E5A70" stroke-width="2"/>' + [-58, -28, 0, 28, 58].map((a, i) => `<path transform="translate(0 5) rotate(${a})" d="M0 0C-9 -7 -7 -18 1 -24C7 -17 8 -7 0 0Z" fill="${i % 2 ? '#C77BB5' : '#B565A7'}"/>`).join('') +
    '<ellipse cy="6" rx="6" ry="3.6" fill="#8C3F7D"/>',
  sumbul: () => {
    let s = '<path d="M0 20V-14" stroke="#7C9C74" stroke-width="3"/>';
    for (let y = 13, r = 0; y > -20; y -= 7, r++) for (const x of r % 2 ? [-8, 0, 8] : [-5, 5]) s += `<g transform="translate(${x * (y < -10 ? 0.6 : 1)} ${y})">${cevir(5, () => `<ellipse cy="-3.4" rx="1.9" ry="3.2" fill="${r % 2 ? '#8F7FD0' : '#A99BE0'}"/>`)}<circle r="1.3" fill="#EFEAFB"/></g>`;
    return s;
  },
  yildizpati: () =>
    cevir(20, (i) => `<ellipse cy="-13" rx="1.9" ry="6.6" fill="${i % 2 ? '#A48FD6' : '#8C75C4'}"/>`) + '<circle r="6.4" fill="#E9B93F"/>' + cevir(8, () => '<circle cy="-4.4" r="1.1" fill="#C98F24"/>'),
  anemon: () =>
    cevir(7, (i) => `<path d="M0 0C-10 -5 -9 -17 0 -19C9 -17 10 -5 0 0Z" fill="${i % 2 ? '#5877C7' : '#6C8AD6'}"/>`) + '<circle r="7" fill="#DDE6FA"/>' + cevir(12, () => '<circle cy="-6" r=".9" fill="#26305A"/>') + '<circle r="3.8" fill="#26305A"/>',
  susen: () =>
    [-1, 1].map((y) => `<path d="M0 0C${y * 8} -4 ${y * 20} 0 ${y * 17} 13C${y * 9} 16 ${y * 3} 8 0 0Z" fill="#4F74C2"/><path d="M${y * 3} 2L${y * 12} 8" stroke="#F0C24A" stroke-width="2.4" stroke-linecap="round"/>`).join('') +
    '<path d="M0 0C-8 6 -7 18 0 20C7 18 8 6 0 0Z" fill="#5E83CF"/><path d="M0 4V12" stroke="#F0C24A" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M0 2C-15 -3 -11 -19 -3 -20C1 -14 1 -6 0 2Z" fill="#7C9DE0"/><path d="M0 2C15 -3 11 -19 3 -20C-1 -14 -1 -6 0 2Z" fill="#8FADE8"/>',
  deniztopu: () =>
    cevir(11, (i) => `<path d="M0 -4L-3 -11L0 -20L3 -11Z" fill="${i % 2 ? '#7FA3B8' : '#5F88A6'}"/>`) + '<ellipse cy="-1" rx="7.4" ry="9" fill="#4A6FA0"/>' +
    [[-3, -5], [3, -5], [0, -1], [-4, 1], [4, 1], [0, 5], [0, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#A9C4E4"/>`).join(''),
  kardelen: () =>
    '<path d="M0 20V-14C0 -21 9 -20 9 -12" fill="none" stroke="#6D9767" stroke-width="2.4" stroke-linecap="round"/><path d="M9 -8C0 -4 -3 7 -1 12C4 11 8 3 9 -8Z" fill="#fff" stroke="#C5D3CC" stroke-width=".7"/><path d="M9 -8C18 -4 21 7 19 12C14 11 10 3 9 -8Z" fill="#fff" stroke="#C5D3CC" stroke-width=".7"/>' +
    '<path d="M9 -8C3 0 5 12 9 15C13 12 15 0 9 -8Z" fill="#F7FAF6" stroke="#C5D3CC" stroke-width=".7"/><path d="M7 9L9 12L11 9" fill="none" stroke="#6BA368" stroke-width="1.6"/><ellipse cx="9" cy="-9" rx="3.4" ry="4" fill="#7DAA6E"/>',
  noelgulu: () =>
    cevir(5, (i) => `<path d="M0 0C-14 -4 -12 -18 0 -20C12 -18 14 -4 0 0Z" fill="${i % 2 ? '#F4F1EC' : '#FFFDF9'}" stroke="#D9CFCB" stroke-width=".7"/>`) + cevir(14, () => '<path d="M0 -2V-8" stroke="#C9C36A" stroke-width="1"/><circle cy="-8.6" r="1.2" fill="#E6C84F"/>') + '<circle r="3.6" fill="#A9BE72"/>',
  pamuk: () =>
    cevir(5, () => '<path d="M0 -8L-5 -14L0 -20L5 -14Z" fill="#8A6B4F"/>', 36) + [[-7, -5], [7, -5], [-6, 6], [6, 6], [0, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.4" fill="#fff" stroke="#DDD8D0" stroke-width=".8"/>`).join('') + '<circle r="5" fill="#FBFAF7"/>',
  kasimpati: () =>
    [[18, 14, 6.5, '#D98B1F'], [16, 10.5, 6, '#E7A22F'], [13, 7, 5, '#F0B84A'], [9, 3.6, 3.6, '#F7CE74']].map(([n, y, b, r], k) => cevir(n, () => `<ellipse cy="${-y}" rx="2.1" ry="${b}" fill="${r}" stroke="#C47A18" stroke-width=".35"/>`, k * 9)).join('') + '<circle r="2.2" fill="#E7A22F"/>',
  mimoza: () =>
    '<path d="M0 20C2 8 -3 -4 0 -18M0 8L-10 0M0 2L11 -6M-1 -5L-9 -12" fill="none" stroke="#8BA872" stroke-width="1.6"/>' +
    [[0, -18, 4.4], [-9, -13, 4.6], [6, -13, 4.2], [12, -7, 4.8], [-3, -8, 4.6], [5, -3, 4.4], [-11, -1, 5], [-3, 3, 4.4], [9, 5, 4.4], [-7, 9, 4], [3, 11, 4]].map(([x, y, r], n) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${n % 2 ? '#F2CB3B' : '#F7D95E'}"/>`).join(''),
  altinbasak: () => {
    let s = '<path d="M0 20V-20" stroke="#8A9A55" stroke-width="2"/>';
    for (let i = 0; i < 6; i++) for (const yon of [-1, 1]) for (let k = 1; k < 4; k++) s += `<circle cx="${yon * k * (1.5 + i * 0.62)}" cy="${-18 + i * 5.6 - k * 1.7}" r="2.3" fill="${k % 2 ? '#E3A81E' : '#F1C34A'}"/>`;
    return s;
  },
  kokina: () =>
    [[-1, -4, 0], [-9, 6, -58], [9, 6, 58], [-10, -8, -40], [10, -8, 40]].map(([x, y, a], n) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 9L-6 5L-4 0L-7 -4L-3 -7L0 -14L3 -7L7 -4L4 0L6 5Z" fill="${n % 2 ? '#3F7D4E' : '#2F6B41'}" stroke="#2F6B41" stroke-linejoin="round"/>`).join('') +
    [[-5, -1], [5, -2], [0, 6], [-10, -11], [10, -10], [0, -13], [-9, 10], [9, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#D0303F"/><circle cx="${x - 1.3}" cy="${y - 1.4}" r="1.1" fill="#F4A3A6"/>`).join(''),
  ataturk: () =>
    cevir(6, () => '<path d="M0 0L-7 -9L-4 -14L0 -21L4 -14L7 -9Z" fill="#B92B3C" stroke="#B92B3C" stroke-linejoin="round"/><path d="M0 -2V-17" stroke="#8E1F2E" stroke-width=".9"/>') +
    cevir(5, () => '<path d="M0 0L-5 -7L0 -14L5 -7Z" fill="#DA4354" stroke="#DA4354" stroke-linejoin="round"/>', 25) + [[0, -2.6], [-2.6, 1.6], [2.6, 1.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#F0C94A" stroke="#7F9A45" stroke-width=".8"/>`).join(''),
  dalya: () =>
    [[14, 13, '#B93E57'], [12, 9.4, '#CC5268'], [10, 6, '#DD6E7F'], [7, 3, '#EC95A0']].map(([n, y, r], k) => cevir(n, () => `<path d="M0 ${-y + 6}C-4.4 ${-y + 1} -3 ${-y - 5} 0 ${-y - 7}C3 ${-y - 5} 4.4 ${-y + 1} 0 ${-y + 6}Z" fill="${r}" stroke="#A8324A" stroke-width=".35"/>`, k * 13)).join('') + '<circle r="2" fill="#F6C0C6"/>',
  lavanta: () => {
    let s = '<path d="M0 20V-18" stroke="#7C9C74" stroke-width="2"/>';
    for (let i = 0; i < 7; i++) {
      const y = 14 - i * 5.4, g = 7.4 - i * 0.75;
      s += `<ellipse cx="${-g * 0.7}" cy="${y}" rx="${g * 0.62}" ry="3.6" transform="rotate(28 ${-g * 0.7} ${y})" fill="#8577BD"/>` +
        `<ellipse cx="${g * 0.7}" cy="${y}" rx="${g * 0.62}" ry="3.6" transform="rotate(-28 ${g * 0.7} ${y})" fill="#9B8FCD"/>` +
        `<ellipse cy="${y - 1.5}" rx="2.7" ry="3.4" fill="#B3A9DC"/>`;
    }
    return s + '<ellipse cy="-22" rx="2.2" ry="3.4" fill="#B3A9DC"/>';
  },
  cigdem: () =>
    '<path d="M-3 20Q-10 4 -17 0M3 20Q10 4 17 0" stroke="#6D9767" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M0 21V8" stroke="#D9CBE8" stroke-width="5"/>' +
    '<path d="M0 12C-19 8 -19 -10 -13 -18C-7 -13 -4 -4 0 12ZM0 12C19 8 19 -10 13 -18C7 -13 4 -4 0 12Z" fill="#8462B5"/><path d="M-2 -4V-17M2 -4V-17M0 -4V-20" stroke="#EE9A2E" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M0 13C-13 8 -12 -6 -6 -14C-2 -8 0 2 0 13ZM0 13C13 8 12 -6 6 -14C2 -8 0 2 0 13Z" fill="#A98AD6"/><path d="M0 13C-8 6 -7 -4 0 -11C7 -4 8 6 0 13Z" fill="#BDA3E4"/><path d="M0 11V-5" stroke="#8462B5" stroke-width=".9"/>',
  morsalkim: () => {
    let s = '<path d="M0 -21V14" stroke="#7C9C74" stroke-width="1.6"/><path d="M0 -19C-8 -25 -17 -22 -20 -15C-12 -12 -5 -14 0 -19ZM0 -19C8 -25 17 -22 20 -15C12 -12 5 -14 0 -19Z" fill="#7DAA6E"/>';
    [[-10, 4], [-4.5, 5], [2, 4], [7.5, 4], [13, 3]].forEach(([y, n], k) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 6.4; s += `<path transform="translate(${x} ${y})" d="M0 -4.600C5 -4.6 5 1 0 4C-5 1 -5 -4.6 0 -4.600Z" fill="${['#A58BD8', '#8E72C9', '#B9A2E6'][(i + k) % 3]}"/><circle cx="${x}" cy="${y - 1.6}" r="1" fill="#F4E9B8"/>`; } });
    return s + '<circle cy="18" r="2.6" fill="#7E62BA"/><circle cx="-2.5" cy="16" r="2" fill="#8E72C9"/>';
  },
  leylak: () => {
    let s = '<path d="M0 21V8" stroke="#8A6B4F" stroke-width="2.6"/><path d="M0 18C-6 9 -16 9 -20 13C-15 20 -6 21 0 18ZM0 18C6 9 16 9 20 13C15 20 6 21 0 18Z" fill="#7DAA6E"/>';
    [[9, 4], [2.5, 4], [-4, 3], [-10, 2], [-16, 1]].forEach(([y, n], k) => { for (let i = 0; i < n; i++) s += `<g transform="translate(${(i - (n - 1) / 2) * 7.4} ${y}) rotate(${k * 20 + i * 45})">${cevir(4, () => `<ellipse cy="-2.8" rx="2.1" ry="3" fill="${['#C9A3DC', '#B589CF', '#D8BCE6'][(i + k) % 3]}"/>`)}<circle r="1" fill="#F7EFC4"/></g>`; });
    return s;
  },
  devedikeni: () =>
    '<path d="M0 20V10" stroke="#6D9767" stroke-width="3"/><path d="M-1 18L-15 20L-10 14L-18 11L-4 10ZM1 18L15 20L10 14L18 11L4 10Z" fill="#7DA777"/>' +
    [-52, -39, -26, -13, 0, 13, 26, 39, 52].map((a, i) => `<path transform="translate(0 2) rotate(${a})" d="M-2.4 0L-3 -19L0 -23L3 -19L2.4 0Z" fill="${i % 2 ? '#B45FB8' : '#9A4BA6'}"/>`).join('') +
    '<path d="M-10 0Q-12 13 0 14Q12 13 10 0Q0 -5 -10 0Z" fill="#6D9767"/><path d="M-10 3l-5 -3M-9 8l-6 1M10 3l5 -3M9 8l6 1M-6 2l4 5l4 -5l4 5M-4 8l4 4l4 -4" stroke="#4F7A55" stroke-width="1.3" fill="none"/>',
  misk: () => {
    let s = '<path d="M0 21V-14" stroke="#7C9C74" stroke-width="3"/><path d="M-2 21Q-12 12 -15 -2M2 21Q12 12 15 -2" stroke="#6D9767" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    [[10, 3], [5, 4], [0, 3], [-5, 4], [-10, 3], [-14.5, 2], [-18.5, 1]].forEach(([y, n], k) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 5.6 * (k > 3 ? 0.8 : 1); s += `<ellipse cx="${x}" cy="${y}" rx="3.3" ry="3.5" fill="${k > 4 ? '#8FA6E6' : (i + k) % 2 ? '#4A5FB4' : '#5F77CC'}"/><path d="M${x - 1.6} ${y + 2.6}h3.2" stroke="#E4EAFB" stroke-width="1.1" stroke-linecap="round"/>`; } });
    return s;
  },
  hezaren: () => {
    let s = '<path d="M0 21V-20" stroke="#7C9C74" stroke-width="2.2"/>';
    [[-7, 13, 1], [7, 10, 1], [-1, 4, 1], [-7, -4, 0.86], [7, -6, 0.82], [0, -12, 0.68]].forEach(([x, y, o], k) => { s += `<g transform="translate(${x} ${y}) scale(${o}) rotate(${k * 23})">${cevir(5, (i) => `<ellipse cy="-5" rx="4" ry="5" fill="${i % 2 ? '#3F6FC4' : '#5B8ADA'}"/>`)}<circle r="2.2" fill="#F3EBC2"/></g>`; });
    return s + '<ellipse cx="-2.5" cy="-18.5" rx="2.2" ry="3" fill="#7FA3E2"/><ellipse cx="2" cy="-22" rx="1.9" ry="2.6" fill="#9DB9EA"/>';
  },
  corekotu: () =>
    cevir(16, () => '<path d="M0 -8Q2 -15 0 -21M0 -14l-3 -4M0 -14l3 -4" stroke="#7DA777" stroke-width=".9" fill="none"/>', 11) +
    cevir(8, (i) => `<path d="M0 0C-8 -6 -6 -13 0 -19C6 -13 8 -6 0 0Z" fill="${i % 2 ? '#8DBBE8' : '#6FA3DC'}"/><path d="M0 -4V-14" stroke="#4E82BE" stroke-width=".7"/>`) +
    cevir(10, () => '<path d="M0 0V-7.5" stroke="#3E4A78" stroke-width="1"/><circle cy="-8" r="1.1" fill="#3E4A78"/>', 9) + '<circle r="4" fill="#6D9767"/>' + cevir(5, () => '<path d="M0 -2Q2 -5 0 -7" stroke="#4F7A55" stroke-width="1.4" fill="none"/>'),
  haseki: () =>
    cevir(5, () => '<path d="M0 0C-8 -7 -6 -15 0 -21C6 -15 8 -7 0 0Z" fill="#4F6FC0"/><path d="M0 -5V-17" stroke="#3C58A3" stroke-width=".8"/>') +
    cevir(5, () => '<path d="M0 0C-9 -3 -8 -12 -3 -13Q0 -14.5 3 -13C8 -12 9 -3 0 0Z" fill="#F4F6FD" stroke="#B9C6EA" stroke-width=".8"/>', 36) + cevir(10, () => '<path d="M0 0V-5.5" stroke="#E2B53C" stroke-width="1.1"/><circle cy="-6" r="1.2" fill="#E2B53C"/>') + '<circle r="2" fill="#C99A2A"/>',
  yasemin: () =>
    '<path d="M-20 14Q-2 10 18 -16" stroke="#7C9C74" stroke-width="2" fill="none"/><path d="M-6 9C-10 18 -2 22 4 20C4 13 0 9 -6 9ZM13 -8C21 -10 23 -3 21 2C15 2 12 -3 13 -8Z" fill="#7DAA6E"/>' +
    [[-8, 3, 1, 0], [8, -9, 0.94, 25], [8, 10, 0.8, 50], [-9, -14, 0.66, 10]].map(([x, y, o, a]) => `<g transform="translate(${x} ${y}) scale(${o}) rotate(${a})">${cevir(5, () => '<path d="M0 0C-5 -4 -4 -10 0 -12.500C4 -10 5 -4 0 0Z" fill="#fff" stroke="#C6D2C4" stroke-width=".8"/>')}<circle r="2.2" fill="#F0D774"/></g>`).join(''),
  orkide: () =>
    [0, 122, -122].map((a) => `<path transform="rotate(${a})" d="M0 0C-9 -7 -7 -17 0 -21C7 -17 9 -7 0 0Z" fill="#F7F1F6" stroke="#DCC8D8" stroke-width=".8"/>`).join('') +
    '<path d="M0 0C-6 -14 -20 -13 -20 -4C-20 5 -8 7 0 0ZM0 0C6 -14 20 -13 20 -4C20 5 8 7 0 0Z" fill="#FFFCFE" stroke="#DCC8D8" stroke-width=".8"/><path d="M-3 -1L-14 -5M-3 0L-14 1M3 -1L14 -5M3 0L14 1" stroke="#E7D3E2" stroke-width=".9"/>' +
    '<path d="M0 0C-8 2 -8 9 -3 10L0 15L3 10C8 9 8 2 0 0Z" fill="#C2508E"/><path d="M-2.5 4Q0 7 2.5 4" stroke="#F4D35E" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cy="-1" r="2.6" fill="#F2DDEA"/>',
  gala: () =>
    '<path d="M1 21Q2 14 0 8" stroke="#6D9767" stroke-width="4" fill="none"/><path d="M0 12C-15 6 -19 -9 -8 -17C2 -23 15 -19 19 -21C17 -7 12 7 0 12Z" fill="#FDFCF7" stroke="#CDD5C6" stroke-width=".9"/><path d="M-9 -9C-6 -16 6 -17 13 -15C11 -6 6 3 0 7C-6 3 -10 -3 -9 -9Z" fill="#EEF0E3"/>' +
    '<path d="M1 4Q3 -4 1 -12" stroke="#EDB93A" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M0 12C-10 8 -14 0 -13 -8C-7 -2 -2 4 0 12Z" fill="#fff" stroke="#CDD5C6" stroke-width=".9"/>',
  karahindiba: () =>
    '<circle r="20" fill="#E4EBE8"/><circle r="15.5" fill="#F1F5F3"/>' + cevir(26, (i) => `<path d="M0 -3V${i % 2 ? -12 : -17}" stroke="#B4C2BC" stroke-width=".6"/><circle cy="${i % 2 ? -12.5 : -18}" r="${i % 2 ? 2 : 2.3}" fill="#fff" stroke="#B4C2BC" stroke-width=".5"/>`) + cevir(11, () => '<circle cy="-7" r="1.8" fill="#fff" stroke="#B4C2BC" stroke-width=".5"/>') + '<circle r="3.6" fill="#A58A62"/>',
  altincanak: () =>
    '<g transform="scale(.9)"><path d="M-14 21Q-4 4 12 -22M-5 6Q-14 0 -17 -9M3 -7Q12 -4 18 4" stroke="#8A6B4F" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    [[-10, 14, 0.8], [-3, 3, 1], [-16, -9, 0.92], [5, -9, 1], [17, 4, 0.92], [12, -20, 0.74], [7, 9, 0.7], [-6, -17, 0.66]].map(([x, y, o], k) => `<g transform="translate(${x} ${y}) scale(${o}) rotate(${k * 33})">${cevir(4, (i) => `<ellipse cy="-5" rx="2.9" ry="5" fill="${i % 2 ? '#F6D04A' : '#EDBE2C'}"/>`)}<circle r="1.9" fill="#D89A1E"/></g>`).join('') + '</g>',
  frezya: () =>
    '<path d="M-6 21C-8 4 -6 -10 18 -14" stroke="#7C9C74" stroke-width="2.2" fill="none"/>' +
    [[-9, 6, -38, 1.05], [-6, -5, -14, 1], [3, -11, 8, 0.86], [11, -13, 26, 0.62]].map(([x, y, a, o]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${o})"><path d="M-1.5 6C-4 0 -10 -4 -9 -11C-6 -13 -4 -11 -3 -9C-3 -14 3 -14 3 -9C4 -11 6 -13 9 -11C10 -4 4 0 1.5 6Z" fill="#F4C93C"/><path d="M0 4C-3 0 -4 -4 -3 -9C-1 -7 1 -7 3 -9C4 -4 3 0 0 4Z" fill="#FBE487"/><path d="M0 2V-6" stroke="#E08B25" stroke-width="1.8" stroke-linecap="round"/></g>`).join('') + '<ellipse cx="18" cy="-15" rx="3" ry="2" fill="#B9C76B"/>',
  cuha: () =>
    cevir(6, () => '<path d="M0 -4C-9 -9 -7 -18 0 -22C7 -18 9 -9 0 -4Z" fill="#7DAA6E"/><path d="M0 -8V-19" stroke="#5F8E58" stroke-width=".9"/>', 30) +
    cevir(5, (i) => `<path d="M0 0C-9 -3 -11 -13 -5 -16Q-1 -17.5 0 -14Q1 -17.5 5 -16C11 -13 9 -3 0 0Z" fill="${i % 2 ? '#F9E68C' : '#F6DC6E'}" stroke="#E0BE45" stroke-width=".7"/>`) + cevir(5, () => '<path d="M0 0L-3.5 -7L0 -9L3.5 -7Z" fill="#EFA92F"/>') + '<circle r="2" fill="#B9C76B"/>',
  nilufer: () =>
    '<g transform="scale(.9)"><path d="M0 8L20 2A21 12 0 1 1 13 -1Z" fill="#6FA374"/><path d="M0 9L-17 13M0 9L-9 18M0 9L6 19M0 9L16 14" stroke="#578A5E" stroke-width=".9"/>' +
    [-74, -50, -25, 0, 25, 50, 74].map((a, i) => `<path transform="translate(0 8) rotate(${a})" d="M0 0C-7 -8 -5 -19 0 -25C5 -19 7 -8 0 0Z" fill="${i % 2 ? '#F7DF76' : '#EFC94A'}" stroke="#DDB134" stroke-width=".5"/>`).join('') +
    [-44, -15, 15, 44].map((a) => `<path transform="translate(0 9) rotate(${a})" d="M0 0C-6 -6 -4 -14 0 -18C4 -14 6 -6 0 0Z" fill="#FBEFA6" stroke="#E3C04D" stroke-width=".5"/>`).join('') + '<ellipse cy="6" rx="5" ry="3.4" fill="#E79A2B"/></g>',
  karanfil: () =>
    '<path d="M0 21V8" stroke="#6D9767" stroke-width="3"/><path d="M0 19Q-9 17 -14 9M0 19Q9 17 14 9" stroke="#6D9767" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    [[-19, 0, 24, '#B9303F'], [-15, -3, 20, '#CF4452'], [-10.5, -5, 15, '#DE6470'], [-6, -7, 10, '#EB8A92']].map(([x, y, b, r]) => { const g = -x, n = 7; let d = `M0 9L${x} ${y - 2}`; for (let i = 0; i < n; i++) { const a0 = Math.PI * (1 - (i + 0.5) / n), a1 = Math.PI * (1 - (i + 1) / n); d += `L${(Math.cos(a0) * g * 1.08).toFixed(1)} ${(y - Math.sin(a0) * b * 0.76 - 2.6).toFixed(1)}L${(Math.cos(a1) * g * 0.96).toFixed(1)} ${(y - Math.sin(a1) * b * 0.66).toFixed(1)}`; } return `<path d="${d}Z" fill="${r}" stroke="${r}" stroke-width="1.2" stroke-linejoin="round"/>`; }).join('') +
    '<path d="M-6 3Q-6 14 0 15Q6 14 6 3Q3 6 0 3Q-3 6 -6 3Z" fill="#7DAA6E"/>',
  sakayik: () =>
    cevir(8, (i) => `<ellipse cy="-11" rx="8" ry="9" fill="${i % 2 ? '#E99AAF' : '#DF849D'}"/>`) + cevir(7, (i) => `<ellipse cy="-7.5" rx="6.5" ry="7.5" fill="${i % 2 ? '#F3B6C5' : '#EDA5B7'}"/>`, 18) +
    cevir(6, () => '<path d="M0 0C-7 -2 -6 -9 0 -10.500C6 -9 7 -2 0 0Z" fill="#F9D3DB" stroke="#E99AAF" stroke-width=".7"/>', 8) + '<circle r="3.2" fill="#F0C24A"/>' + cevir(6, () => '<circle cy="-3.6" r="1" fill="#D99A2B"/>'),
  kiraz: () =>
    '<path d="M-21 19Q-6 14 6 4T21 -20" stroke="#7E5A4A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-9 14Q-14 8 -13 2" stroke="#7E5A4A" stroke-width="1.6" fill="none"/>' +
    [[-7, -6, 1.02, 0], [10, 7, 0.84, 30], [12, -13, 0.7, 12], [-15, 9, 0.52, 40]].map(([x, y, o, a]) => `<g transform="translate(${x} ${y}) scale(${o}) rotate(${a})">${cevir(5, () => '<path d="M0 0C-9 -3 -8 -12 -3 -14L0 -11.500L3 -14C8 -12 9 -3 0 0Z" fill="#F9CFDA" stroke="#EDAABB" stroke-width=".8"/>')}${cevir(7, () => '<path d="M0 0V-5" stroke="#D9728D" stroke-width=".8"/><circle cy="-5.6" r="1" fill="#E3A93A"/>')}<circle r="1.8" fill="#D9728D"/></g>`).join(''),
  kupe: () =>
    '<path d="M-14 -21Q0 -26 0 -14" stroke="#7C9C74" stroke-width="2" fill="none"/><path d="M-14 -21C-22 -20 -23 -12 -19 -8C-13 -11 -12 -17 -14 -21Z" fill="#7DAA6E"/><path d="M-3 5V20M0 5V22M3 5V20" stroke="#D8566E" stroke-width="1.1"/><circle cx="-3" cy="20" r="1.3" fill="#F0C24A"/><circle cy="22" r="1.3" fill="#F0C24A"/><circle cx="3" cy="20" r="1.3" fill="#F0C24A"/>' +
    '<path d="M-9 -2C-12 8 -8 13 -4 11Q0 15 4 11C8 13 12 8 9 -2Z" fill="#7A4FA3"/><path d="M-3 0C-5 6 -3 11 0 12C3 11 5 6 3 0Z" fill="#9268BC"/>' +
    '<path d="M-3.5 -14H3.500L5 -5H-5Z" fill="#C93A56"/><path d="M-3 -7C-12 -8 -19 -2 -20 7C-12 5 -6 1 -1 -3ZM3 -7C12 -8 19 -2 20 7C12 5 6 1 1 -3Z" fill="#DC5470"/><path d="M0 -8C-6 -3 -5 4 0 8C5 4 6 -3 0 -8Z" fill="#E8748B"/>',
};

// Menüdeki sayfalar mevsim listesinin ilk beş çiçeğini kullanır; çalışma alanları sırayla bütün listeyi
const SIMGE_SIRA = { ingilizce: 0, para: 1, ogrenme: 2, pomodoro: 3, program: 4 };
const mevsimCicegi = (i) => { const l = MEVSIM_CICEK[temaBul(veri.ayar)]; return l[i % l.length]; };
const alanSimge = (id) => `<svg viewBox="-24 -26 48 50" aria-hidden="true">${CIZIMLER[mevsimCicegi(Math.max(0, siraliAlanlar(veri).findIndex((a) => a.id === id)))]()}</svg>`;
const cicekSimge = (sayfa) => `<svg viewBox="-24 -26 48 50" aria-hidden="true">${CIZIMLER[mevsimCicegi(SIMGE_SIRA[sayfa])]()}</svg>`;

// Günün buketindeki yerler: önce orta, sonra kenarlar, sonra aralar.
const YERLER = [[120, 98], [86, 112], [154, 112], [103, 66], [138, 64], [56, 92], [184, 92], [70, 54], [171, 54], [120, 32], [102, 134], [139, 135],
  [95, 36], [146, 36], [42, 116], [198, 116], [44, 68], [196, 68], [88, 86], [153, 88], [120, 76], [50, 38], [190, 38], [120, 118]];

function buketCiz(cicekler, yeniVar = false) {
  const saplar = [], baslar = [];
  cicekler.forEach((c, i) => {
    // 24 çiçeği geçen günlerde yeni çiçek eskisinin biraz yanına girer
    const tur24 = Math.floor(i / YERLER.length), [x, y] = [YERLER[i % YERLER.length][0] + tur24 * 9, YERLER[i % YERLER.length][1] + tur24 * 6];
    const egim = (x - 120) * 0.42;
    saplar.push(`<path d="M120 214Q${120 + (x - 120) * 0.35} 160 ${x} ${y}" stroke="#7C9C74" stroke-width="3" fill="none"/>`);
    const tur = cicekTuru(c);
    const olcu = tur === 'lavanta' ? 1.12 : 1.05;
    baslar.push({ y, s: `<g transform="translate(${x} ${y}) rotate(${egim}) scale(${olcu})"><g class="${yeniVar && i === cicekler.length - 1 ? 'yeni-cicek' : ''}">${CIZIMLER[tur]()}</g></g>` });
  });
  baslar.sort((a, b) => a.y - b.y);
  // Boş bukette bile birkaç yaprak olsun
  const yapraklar = [[-52, 74], [-24, 92], [24, 92], [52, 74]].map(([aci, boy]) =>
    `<path transform="translate(120 200) rotate(${aci})" d="M0 0C-15 ${-boy * 0.4} -9 ${-boy * 0.8} 0 ${-boy}C9 ${-boy * 0.8} 15 ${-boy * 0.4} 0 0Z" fill="#A5C39B"/>`).join('');
  return `<svg viewBox="0 0 240 290" role="img" aria-label="${cicekler.length} çiçekli buket">
    <path d="M44 128Q120 96 196 128L132 224H108Z" fill="var(--kagit-koyu)"/>
    ${yapraklar}${saplar.join('')}
    <path d="M108 218L94 276M116 218L112 282M124 218L129 282M132 218L147 276" stroke="#7C9C74" stroke-width="4" stroke-linecap="round"/>
    ${baslar.map((b) => b.s).join('')}
    <path d="M44 128Q78 172 120 176L134 226H106Z" fill="var(--kagit)"/>
    <path d="M196 128Q160 172 106 178L106 226H134Z" fill="var(--kagit-koyu)"/>
    <path d="M102 214H138V227H102Z" fill="var(--kurdele-koyu)"/>
    <path d="M120 220C98 202 88 212 92 222C96 232 110 228 120 220C142 202 152 212 148 222C144 232 130 228 120 220Z" fill="var(--kurdele)"/>
    <path d="M118 222L104 250L112 247L116 254L121 224L126 254L130 247L138 250L122 222Z" fill="var(--kurdele-koyu)"/>
    <circle cx="120" cy="221" r="5" fill="var(--kurdele-koyu)"/>
  </svg>`;
}

// Sayaç ilerledikçe büyüyen fidan (oran 0-1)
function fidanCiz(tur, oran) {
  const boy = 24 + oran * 96, tepe = 176 - boy;
  const yaprak = (sira, yon) => {
    const b = Math.min(1, Math.max(0, (oran - sira) * 4));
    return b ? `<path transform="translate(100 ${176 - boy * (sira + 0.15)}) rotate(${yon * 58}) scale(${b})" d="M0 0C-9 -12 -6 -26 0 -34C6 -26 9 -12 0 0Z" fill="#7DA777"/>` : '';
  };
  const acilma = Math.max(0, (oran - 0.35) / 0.65);
  const bas = acilma > 0
    ? `<g transform="translate(100 ${tepe}) scale(${0.25 + acilma * 1.45})">${CIZIMLER[tur]()}</g>`
    : `<ellipse cx="100" cy="${tepe}" rx="5" ry="8" fill="#8DB585"/>`;
  return `<path d="M100 178V${tepe}" stroke="#6D9767" stroke-width="5" stroke-linecap="round"/>
    ${yaprak(0.1, -1)}${yaprak(0.3, 1)}${yaprak(0.5, -1)}${bas}
    <path d="M66 176H134L127 206Q126 210 121 210H79Q74 210 73 206Z" style="fill:var(--saksi, #D9A48F)"/><rect x="61" y="170" width="78" height="12" rx="6" style="fill:var(--saksi-ust, #E3B3A0)"/>`;
}
