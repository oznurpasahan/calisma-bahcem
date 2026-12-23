// Mevsim süsleri. Her temanın: üst şeridi, havada süzülenleri, sayfa altındaki manzarası, bahçedeki köşe resmi,
// küçük penceredeki zemini ve kart süsleri var. Yılbaşınınkiler yilbasi.js'te.

// ---------- Ortak parçalar ----------
const yerlestir = (x, y, b, ic, don = 0) => `<g transform="translate(${x} ${y})${don ? ` rotate(${don})` : ''}${b === 1 ? '' : ` scale(${b})`}">${ic}</g>`;
const cicekcik = (renk, orta = '#F2C75C') => `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5.500" rx="4.200" ry="5.500" fill="${renk}" transform="rotate(${a})"/>`).join('')}<circle r="2.600" fill="${orta}"/>`;
const YAPRAK = 'M0 0C-7 -4 -7 -13 0 -19C7 -13 7 -4 0 0Z';
const yaprak = (renk, damar = '') => `<path d="${YAPRAK}" fill="${renk}"/>${damar ? `<path d="M0 3V-14" stroke="${damar}" stroke-width="1.200" fill="none" stroke-linecap="round"/>` : ''}`;
const KRISTAL = 'M12 1V23M2.500 6.500L21.500 17.500M21.500 6.500L2.500 17.500M9 3L12 6L15 3M9 21L12 18L15 21';
const mese = '<path d="M-5 0C-5 8 -2 11 0 13C2 11 5 8 5 0Z" fill="#C98A45"/><path d="M-7 1C-7 -6 7 -6 7 1Z" fill="#7A5230"/><path d="M0 -4V-8" stroke="#7A5230" stroke-width="2" stroke-linecap="round"/>';
const kelebek = (a, b) => `<path d="M0 0C-3 -12 -16 -12 -14 -3C-13 2 -6 2 0 0C-8 2 -10 10 -5 10C-2 10 0 5 0 0Z" fill="${a}"/><path d="M0 0C3 -12 16 -12 14 -3C13 2 6 2 0 0C8 2 10 10 5 10C2 10 0 5 0 0Z" fill="${b}"/><path d="M0 -4V7" stroke="#5A4A4A" stroke-width="1.800" stroke-linecap="round"/>`;
const balkabagi = `<path d="M0 -21C0 -26 3 -28 6 -29" stroke="#66743A" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-12" cy="-9" rx="10" ry="12" fill="#D9762B"/><ellipse cx="12" cy="-9" rx="10" ry="12" fill="#D9762B"/><ellipse cy="-9" rx="10" ry="13" fill="#EA8F3C"/>`;
const mantar = '<path d="M-4 0C-3 -5 -3 -8 -3 -10H3C3 -8 3 -5 4 0Z" fill="#F6EBDA"/><path d="M-12 -9C-11 -22 11 -22 12 -9Z" fill="#BF4A3C"/><circle cx="-4" cy="-14" r="2" fill="#F9EDE0"/><circle cx="4" cy="-12" r="1.700" fill="#F9EDE0"/>';
const lale = (renk) => `<path d="M0 0V-20M0 -4C-8 -6 -9 -13 -9 -15C-3 -14 0 -9 0 -4" stroke="#5E9152" stroke-width="2" fill="#7DB36F"/><path d="M-6 -30L-3 -26L0 -32L3 -26L6 -30C8 -22 5 -18 0 -18C-5 -18 -8 -22 -6 -30Z" fill="${renk}"/>`;
const ev = (g, duvar, cati) => `<rect width="${g}" height="40" fill="${duvar}"/><path d="M-7 2L${g / 2} -26L${g + 7} 2Z" fill="${cati}"/><rect x="${g * 0.18}" y="13" width="10" height="11" fill="#FFF6D8"/><rect x="${g * 0.6}" y="16" width="11" height="24" fill="#ffffffb0"/>`;
const agac = (govde, ...renkler) => `<path d="M-3 0C-2 -14 -2 -20 -2 -30H2C2 -20 2 -14 3 0Z" fill="${govde}"/><circle cx="-12" cy="-36" r="13" fill="${renkler[0]}"/><circle cx="12" cy="-37" r="13" fill="${renkler[1]}"/><circle cy="-48" r="15" fill="${renkler[2]}"/>`;
const kardanAdam = `<circle cy="-15" r="17" fill="#fff" stroke="#C6D9E4" stroke-width="1.500"/><circle cy="-40" r="12" fill="#fff" stroke="#C6D9E4" stroke-width="1.500"/><path d="M-15 -20L-28 -31M15 -20L28 -29" stroke="#8A6B55" stroke-width="2.200" stroke-linecap="round"/>
  <path d="M-11 -31Q0 -25 11 -31L10 -26Q0 -21 -10 -26Z" fill="#8A4F7D"/><path d="M5 -27L12 -12L6 -11L2 -25Z" fill="#703E65"/><path d="M-13 -48H13V-51H8V-64H-8V-51H-13Z" fill="#703E65"/><path d="M-8 -54H8V-51H-8Z" fill="#BFE6EA"/>
  <circle cx="-4" cy="-42" r="1.500" fill="#28344A"/><circle cx="4" cy="-42" r="1.500" fill="#28344A"/><path d="M0 -39L9 -37L0 -36Z" fill="#E88A3C"/><circle cy="-17" r="1.500" fill="#28344A"/><circle cy="-10" r="1.500" fill="#28344A"/>`;

// Havada süzülenler: yön '' (düşer) ya da 'cikan' (yükselir)
const suzulen = (sekiller, yon = '') => (adet = 22) => Array.from({ length: adet }, (_, i) =>
  `<svg class="tane ${yon}" viewBox="0 0 24 24" style="left:${(i * 41 + 3) % 100}%;--boy:${11 + (i * 7) % 13}px;--sure:${19 + (i * 5) % 16}s;--gecikme:-${(i * 3.700) % 34}s">${sekiller[i % sekiller.length]}</svg>`).join('');
// Üst şerit: sarkan bir ip ve üstüne eşit aralıkla dizilen süsler
function serit(ip, kalinlik, sus, adet = 5) {
  let s = '';
  for (let i = 0; i < 11; i++) {
    const x = i * 240;
    s += `<path d="M${x} 6Q${x + 120} 52 ${x + 240} 6" fill="none" stroke="${ip}" stroke-width="${kalinlik}"/>`;
    for (let k = 1; k <= adet; k++) {
      const t = k / (adet + 1), egim = Math.atan2(92 * (1 - 2 * t), 240) * 180 / Math.PI;
      s += yerlestir(x + 240 * t, 6 + 92 * t * (1 - t), 1, sus(i * adet + k, egim));
    }
  }
  return `<svg class="isiklar" viewBox="0 0 2640 62">${s}</svg>`;
}
const manzara = (ic) => `<svg class="koy" aria-hidden="true" viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax slice">${ic}</svg>`;
const kose = (ic) => `<svg viewBox="0 0 180 214">${ic}</svg>`;
const zemin = (renk, ic) => `<svg class="zemin" viewBox="0 0 220 40" preserveAspectRatio="none"><path d="M0 20Q50 6 110 18T220 12V40H0Z" fill="${renk}"/></svg>
  <svg class="zemin" viewBox="0 0 220 40" preserveAspectRatio="xMaxYMax meet">${ic}</svg>`;
const svg = (g, b, ic) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g} ${b}" width="${g}" height="${b}">${ic}</svg>`;

// ---------- Kış: buz sarkıtları, kar, donmuş göl ----------
function buzSarkitlari() {
  let d = 'M0 0H2640V9', cizik = '';
  for (let x = 2640, i = 0; x > 0; x -= 24, i++) {
    const boy = [30, 17, 44, 22, 13, 36, 19, 50, 15, 27][i % 10];
    d += `Q${x - 7} 12 ${x - 12} ${boy + 9}Q${x - 17} 12 ${x - 24} 9`;
    if (boy > 25) cizik += `M${x - 13} 10V${boy - 4}`;
  }
  return `<svg class="isiklar" viewBox="0 0 2640 62"><path d="${d}Z" fill="#CDE4EF" stroke="#A5C9DB" stroke-width="1.500"/><path d="${cizik}" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></svg>`;
}
const kisCam = `<path d="M0 -58L15 -32H8L20 -10H-20L-8 -32H-15Z" fill="#8FB0C4"/><path d="M0 -58L9 -42Q4 -38 0 -43Q-4 -38 -9 -42Z" fill="#fff"/><path d="M-8 -32L-14 -21Q-7 -17 -1 -22Q6 -16 14 -21L8 -32Z" fill="#fff" opacity=".85"/><rect x="-3" y="-10" width="6" height="9" fill="#9A8478"/>`;
const ciplakAgac = '<path d="M0 0V-34M0 -14L-13 -30M0 -20L12 -36M0 -30L-7 -46M0 -32L6 -50M-8 -24L-17 -26M8 -31L17 -33" stroke="#8E7F86" stroke-width="2.800" fill="none" stroke-linecap="round"/>';
const kisManzara = () => manzara(`<path d="M0 88Q180 46 400 82T800 70T1200 84V150H0Z" fill="#DCE8F3"/>
  ${yerlestir(60, 100, 1.1, kisCam)}${yerlestir(110, 104, 0.8, kisCam)}${yerlestir(190, 100, 1.1, ciplakAgac)}${yerlestir(300, 100, 1.2, kisCam)}${yerlestir(352, 104, 0.85, kisCam)}
  ${yerlestir(800, 100, 1.2, ciplakAgac)}${yerlestir(880, 98, 1, kisCam)}${yerlestir(930, 100, 1.25, kisCam)}${yerlestir(1090, 100, 0.9, kisCam)}${yerlestir(1140, 102, 1.15, kisCam)}
  <path d="M0 114Q240 86 500 110T1200 102V150H0Z" fill="#fff"/><path d="M0 114Q240 86 500 110T1200 102" fill="none" stroke="#CBDCE8" stroke-width="2"/>
  <ellipse cx="590" cy="132" rx="150" ry="14" fill="#C3E2EA"/><path d="M500 131Q540 126 580 132M600 137Q650 132 690 135" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${yerlestir(430, 134, 0.9, kardanAdam)}`);
const kisKose = () => kose(`<ellipse cx="90" cy="200" rx="86" ry="12" fill="#EAF2F8"/>${yerlestir(34, 200, 1.7, kisCam)}${yerlestir(102, 200, 2, kardanAdam)}
  ${[[20, 46], [62, 26], [152, 38], [164, 92]].map(([x, y]) => yerlestir(x - 9, y - 9, 0.75, `<path d="${KRISTAL}" stroke="#E5F3F8" stroke-width="2.200" fill="none" stroke-linecap="round"/>`)).join('')}`);

// ---------- İlkbahar: çiçekli dal, taç yaprakları, lale tarlası ----------
const BAHAR = ['#F2A9BA', '#F7C9D3', '#F2A9BA', '#fff'];
const baharSerit = () => serit('#A37C62', 3, (n, e) => {
  if (n % 2) return `${yerlestir(-3, 2, 0.9, yaprak('#8DBE7C'), 150 + e)}${yerlestir(0, 7, 1.25, `<g stroke="#DE8DA1" stroke-width=".7">${cicekcik(BAHAR[n % 4])}</g>`)}`;
  return `${yerlestir(-4, 1, 0.95, yaprak('#8DBE7C'), 130 + e)}${yerlestir(5, 1, 0.95, yaprak('#A9CF95'), 215 + e)}<circle cy="5" r="4.500" fill="#EE9FB0"/>`;
}, 7);
const baharAgaci = agac('#A37C62', '#F6C3CE', '#F2AFBF', '#F9D6DD');
const baharManzara = () => manzara(`<path d="M0 90Q200 44 430 82T830 70T1200 86V150H0Z" fill="#DDEFD0"/>
  ${yerlestir(90, 102, 1.2, baharAgaci)}${yerlestir(160, 104, 0.85, baharAgaci)}${yerlestir(290, 76, 1, ev(54, '#FFF3E2', '#DE8F86'))}${yerlestir(400, 104, 1.05, baharAgaci)}
  ${yerlestir(780, 100, 1.3, baharAgaci)}${yerlestir(860, 74, 1, ev(46, '#EAF3FA', '#8FB3D4'))}${yerlestir(1010, 100, 0.9, baharAgaci)}${yerlestir(1120, 102, 1.25, baharAgaci)}
  <path d="M0 116Q260 90 560 112T1200 106V150H0Z" fill="#BFDFAE"/>
  ${Array.from({ length: 34 }, (_, i) => yerlestir(20 + i * 35.500, 140 - (i % 3) * 5, 0.75, lale(['#E8798F', '#F2C75C', '#fff', '#B58CC9'][i % 4]))).join('')}
  ${yerlestir(560, 66, 1, kelebek('#F0B347', '#F5C76F'), -14)}${yerlestir(650, 88, 0.75, kelebek('#7FAEDB', '#A5C8E8'), 16)}`);
const baharKose = () => kose(`<ellipse cx="90" cy="200" rx="84" ry="12" fill="#BFDFAE"/>
  ${[[52, '#E8798F'], [68, '#fff'], [86, '#F2C75C'], [104, '#D9657D'], [120, '#B58CC9']].map(([x, r], i) => yerlestir(x, 146 - (i % 2) * 14, 2.300, lale(r))).join('')}
  <path d="M48 142H124L117 200H55Z" fill="#5E95C4"/><path d="M44 136H128V148H44Z" fill="#7FAEDB"/><path d="M124 158C146 150 154 160 140 178C134 186 126 188 119 188" fill="none" stroke="#5E95C4" stroke-width="7" stroke-linecap="round"/>
  ${yerlestir(86, 174, 1.5, cicekcik('#fff'))}${yerlestir(30, 74, 1.3, kelebek('#F0B347', '#F5C76F'), -18)}${yerlestir(148, 50, 1.1, kelebek('#fff', '#FDE9EE'), 18)}
  ${yerlestir(22, 192, 1.1, cicekcik('#fff'))}${yerlestir(160, 194, 1.1, cicekcik('#F2A9BA', '#fff'))}`);

// ---------- Yaz: bayraklar, kabarcıklar, deniz ----------
const BAYRAK = ['#E0604F', '#FFD15C', '#3AA6B2', '#F59A6B', '#7CC4A4'];
const yazSerit = () => serit('#5B8F95', 2.400, (n, e) => `<g transform="rotate(${e * 0.8})"><path d="M-13 0H13L0 26Z" fill="${BAYRAK[n % 5]}"/>${n % 2 ? '<circle cy="8" r="3.200" fill="#fff" opacity=".8"/>' : '<path d="M-9.500 7H9.500L7.500 11H-7.500Z" fill="#fff" opacity=".65"/>'}</g>`, 6);
const semsiye = '<path d="M0 0L6 -58" stroke="#B9875A" stroke-width="3" stroke-linecap="round"/><path d="M-30 -38C-24 -66 30 -72 42 -44Q30 -48 24 -41Q14 -49 5 -40Q-4 -48 -12 -38Q-22 -45 -30 -38Z" fill="#E0604F"/><path d="M5 -40Q-4 -48 -12 -38C-10 -52 -2 -60 7 -62C16 -60 22 -52 24 -41Q14 -49 5 -40Z" fill="#FFF3D6"/>';
const palmiye = `<path d="M-3 0C2 -22 0 -40 6 -58" stroke="#B9875A" stroke-width="6" fill="none" stroke-linecap="round"/>${[-100, -62, -20, 28, 70].map((a) => `<path d="M0 0C-8 -10 -7 -26 0 -34C7 -26 8 -10 0 0Z" fill="${a % 20 ? '#5FAE7E' : '#4C9A6C'}" transform="translate(6 -58) rotate(${a})"/>`).join('')}<circle cx="4" cy="-55" r="4" fill="#8A5F3C"/><circle cx="11" cy="-53" r="4" fill="#8A5F3C"/>`;
const yelkenli = '<path d="M-24 0H26L18 13H-16Z" fill="#C5483A"/><path d="M0 -2V-48" stroke="#8A5F3C" stroke-width="2.600"/><path d="M3 -46C22 -34 25 -18 24 -6H3Z" fill="#fff" stroke="#D3E4E5"/><path d="M-3 -40C-16 -28 -19 -16 -19 -6H-3Z" fill="#FFD766"/>';
const marti = '<path d="M-12 0Q-6 -8 0 0Q6 -8 12 0" fill="none" stroke="#7FA4AA" stroke-width="2.400" stroke-linecap="round"/>';
const gunes = (r) => `<circle r="${r}" fill="#FFD15C"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r - 5}V${-r - 12}" stroke="#FFD15C" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('')}`;
const yazManzara = () => manzara(`${yerlestir(985, 62, 1, gunes(24))}${yerlestir(420, 32, 1, marti)}${yerlestir(465, 46, 0.75, marti)}${yerlestir(760, 36, 0.85, marti)}
  <path d="M0 92Q150 60 330 90V150H0Z" fill="#CDE6D3"/><path d="M0 86Q15 80 30 86T60 86T90 86H1200V150H0Z" fill="#BFE5EA"/>
  <path d="M0 ${98}${'q20 -9 40 0t40 0'.repeat(15)}V150H0Z" fill="#94D1DA"/>
  ${yerlestir(560, 96, 1, yelkenli)}${yerlestir(850, 92, 0.6, yelkenli)}
  <path d="M0 ${114}${'q25 -9 50 0t50 0'.repeat(12)}V150H0Z" fill="#6FBECB"/>
  <path d="M0 122Q190 104 380 128Q440 137 520 150H0Z" fill="#FBE3AE"/><path d="M1200 118Q1050 108 900 134L850 150H1200Z" fill="#FBE3AE"/>
  ${yerlestir(80, 126, 1.35, palmiye)}${yerlestir(210, 130, 1, semsiye)}${yerlestir(290, 136, 1, '<circle cy="-9" r="10" fill="#fff"/><path d="M0 -19A10 10 0 0 1 8.700 -4L0 -9ZM-8.700 -4A10 10 0 0 1 -8.700 -14L0 -9Z" fill="#E0604F"/>')}${yerlestir(1110, 130, 1.200, palmiye)}`);
const yazKose = () => kose(`${yerlestir(134, 48, 1, gunes(22))}<ellipse cx="90" cy="200" rx="86" ry="12" fill="#FBE3AE"/>${yerlestir(56, 198, 1.95, semsiye)}
  <path d="M112 142H156L149 198H119Z" fill="#fff" opacity=".45"/><path d="M114.500 158H153.500L149 198H119Z" fill="#FFE08A"/><path d="M138 160L150 122" stroke="#E0604F" stroke-width="4.500" stroke-linecap="round"/>
  <rect x="122" y="164" width="12" height="12" rx="2.500" fill="#fff" opacity=".8"/><rect x="133" y="178" width="11" height="11" rx="2.500" fill="#fff" opacity=".7"/>
  <g transform="translate(116 144)"><circle r="13" fill="#F2C230"/><circle r="10" fill="#FFF3BF"/><path d="M0 -9V9M-8 -4.500L8 4.500M8 -4.500L-8 4.500" stroke="#F2C230" stroke-width="1.800"/></g>
  ${yerlestir(22, 200, 1, '<path d="M0 -15L3.500 -5L14 -5L5.500 1L9 11L0 5L-9 11L-5.500 1L-14 -5L-3.500 -5Z" fill="#F59A6B"/>', 12)}`);

// ---------- Sonbahar: yaprak dizisi, dökülen yapraklar, balkabakları ----------
const GUZ = ['#C9562B', '#E0A03A', '#8A9443', '#A93F33', '#DE8A3C'];
const guzSerit = () => serit('#8B6B4E', 2.400, (n, e) => {
  if (n % 4 === 0) return yerlestir(0, 9, 1, mese);
  return `${yerlestir(0, 0, 1.15, yaprak(GUZ[n % 5], '#6E4327'), 180 + e + (n % 2 ? 24 : -24))}${n % 3 ? '' : '<circle cx="6" cy="6" r="3.600" fill="#B23A48"/><circle cx="1" cy="9" r="3.600" fill="#C9485A"/>'}`;
}, 7);
const guzAgaci = (k) => agac('#8B6B4E', ...[['#E3A551', '#D98644', '#EDBE72'], ['#D2744A', '#C4603C', '#E08F5E'], ['#B7B467', '#A3A557', '#CBC884']][k]);
const guzManzara = () => manzara(`<path d="M0 88Q190 46 410 82T820 70T1200 86V150H0Z" fill="#F0E2C0"/>
  ${yerlestir(60, 102, 1.2, guzAgaci(0))}${yerlestir(126, 104, 0.9, guzAgaci(1))}${yerlestir(196, 104, 1.05, guzAgaci(2))}
  <path d="M322 42C314 32 330 26 322 14" stroke="#D9CFC4" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="316" y="46" width="11" height="22" fill="#A5674C"/>${yerlestir(286, 76, 1, ev(56, '#F8E7CC', '#A2543C'))}
  ${yerlestir(410, 104, 1.1, guzAgaci(1))}${yerlestir(700, 100, 0.95, guzAgaci(2))}${yerlestir(770, 100, 1.3, guzAgaci(0))}${yerlestir(850, 102, 1, guzAgaci(1))}${yerlestir(1040, 102, 1.2, guzAgaci(1))}${yerlestir(1120, 104, 1, guzAgaci(0))}
  <path d="M0 116Q250 90 560 112T1200 106V150H0Z" fill="#DCCB94"/>
  ${yerlestir(470, 138, 0.9, balkabagi)}${yerlestir(515, 142, 1.150, balkabagi)}${yerlestir(562, 140, 0.8, balkabagi)}${yerlestir(620, 142, 1, mantar)}${yerlestir(642, 144, 0.7, mantar)}${yerlestir(240, 140, 0.9, mantar)}${yerlestir(960, 140, 1, balkabagi)}${yerlestir(1000, 142, 0.7, balkabagi)}
  ${Array.from({ length: 22 }, (_, i) => yerlestir(24 + i * 55, 134 + (i * 7) % 12, 0.55, yaprak(GUZ[i % 5]), (i * 67) % 180)).join('')}`);
const kirpi = `<path d="M-30 0C-34 -26 -4 -38 16 -20C22 -14 24 -6 22 0Z" fill="#7A5A48"/><path d="M-28 -8L-37 -13L-27 -16L-33 -24L-22 -23L-24 -32L-14 -28L-12 -37L-4 -30L2 -37L6 -28L14 -31L15 -21Z" fill="#7A5A48"/><path d="M10 0C8 -12 16 -20 24 -15C32 -10 38 -5 40 -3C38 0 30 1 22 0Z" fill="#EBCDA8"/><circle cx="40" cy="-4" r="2.800" fill="#3A3030"/><circle cx="26" cy="-9" r="2" fill="#3A3030"/><ellipse cx="-12" cy="1" rx="6" ry="3" fill="#EBCDA8"/><ellipse cx="14" cy="1" rx="6" ry="3" fill="#EBCDA8"/>${yerlestir(-10, -28, 0.8, yaprak('#E0A03A', '#8A5A24'), -40)}`;
const guzKose = () => kose(`<ellipse cx="90" cy="200" rx="86" ry="12" fill="#D9C48C"/>${yerlestir(58, 196, 2.300, balkabagi)}${yerlestir(136, 198, 1.4, balkabagi)}${yerlestir(66, 142, 1.350, balkabagi)}${yerlestir(104, 203, 1, kirpi)}
  ${[[24, 60, 0, 30], [70, 30, 1, -40], [120, 66, 4, 65], [156, 26, 2, 15], [150, 112, 1, -70]].map(([x, y, r, a]) => yerlestir(x, y, 1.05, yaprak(GUZ[r], '#5B3524'), a)).join('')}`);

// ---------- Kart kenarı (180x34, yan yana dizilir), köşesinde sarkanlar (74x86), başlık süsü (26x20) ----------
const kristal = (x, y, b, r) => yerlestir(x - 12 * b, y - 12 * b, b, `<path d="${KRISTAL}" stroke="${r}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`);
const KART = {
  kis: {
    kenar: '<path d="M0 0H180V14C172 14 170 25 160 25C150 25 151 15 140 15C129 15 130 32 117 32C104 32 106 17 94 17C83 17 84 24 74 24C64 24 65 14 53 14C41 14 43 29 30 29C17 29 14 14 0 14Z" fill="#fff"/><path d="M0 14C14 14 17 29 30 29C43 29 41 14 53 14C65 14 64 24 74 24C84 24 83 17 94 17C106 17 104 32 117 32C130 32 129 15 140 15C151 15 150 25 160 25C170 25 172 14 180 14" fill="none" stroke="#BCD5E3" stroke-width="2"/>',
    asili: `<path d="M16 0V26M42 0V46M62 0V18" stroke="#8FB0C4" stroke-width="1.600"/>${kristal(16, 38, 1, '#5B8FB0')}${kristal(42, 61, 1.25, '#8A4F7D')}${kristal(62, 27, 0.8, '#3E9AA8')}`,
    baslik: kristal(12, 10, 0.8, '#3E9AA8'),
  },
  ilkbahar: {
    kenar: `<path d="M0 10Q45 20 90 10T180 10" stroke="#7DB36F" stroke-width="2.600" fill="none"/>${[12, 57, 102, 147].map((x, i) => `${yerlestir(x + 14, 13, 0.75, yaprak('#8DBE7C'), 160)}${yerlestir(x + 25, 13, 0.75, yaprak('#A9CF95'), 205)}${yerlestir(x, 14, 1.100, cicekcik(['#EE9FB0', '#fff', '#F7B7A3', '#fff'][i]))}`).join('')}`,
    asili: `<path d="M18 0V26M50 0V44" stroke="#7DB36F" stroke-width="1.600"/>${yerlestir(18, 34, 1.5, cicekcik('#EE9FB0'))}${yerlestir(50, 56, 1.4, kelebek('#F0B347', '#F5C76F'), -10)}`,
    baslik: `${yerlestir(9, 14, 0.7, yaprak('#7DB36F'), 100)}${yerlestir(11, 10, 0.95, `<g stroke="#D9849A" stroke-width=".8">${cicekcik('#F2A9BA')}</g>`)}`,
  },
  yaz: {
    kenar: Array.from({ length: 6 }, (_, i) => `<path d="M${i * 30} 0H${i * 30 + 30}V16A15 13 0 0 1 ${i * 30} 16Z" fill="${i % 2 ? '#fff' : '#3AA6B2'}"/>`).join(''),
    asili: `<path d="M20 26V38M52 26V50" stroke="#5B8F95" stroke-width="1.600"/><g transform="translate(20 48)"><circle r="12" fill="#F2C230"/><circle r="9.200" fill="#FFF3BF"/><path d="M0 -8.500V8.500M-7.300 -4L7.300 4M7.300 -4L-7.300 4" stroke="#F2C230" stroke-width="1.700"/></g><g transform="translate(52 52)"><path d="M-17 0H17A17 17 0 0 1 -17 0Z" fill="#4C9A6C"/><path d="M-13.500 0H13.500A13.500 13.500 0 0 1 -13.500 0Z" fill="#E0604F"/><circle cx="-5" cy="4" r="1.300" fill="#4A2420"/><circle cx="1" cy="8" r="1.300" fill="#4A2420"/><circle cx="6" cy="4" r="1.300" fill="#4A2420"/></g>`,
    baslik: '<g transform="translate(11 10)"><circle r="9.500" fill="#E8A81F"/><circle r="7.200" fill="#FFF3BF"/><path d="M0 -7V7M-6 -3.500L6 3.500M6 -3.500L-6 3.500" stroke="#E8A81F" stroke-width="1.500"/></g>',
  },
  sonbahar: {
    kenar: `<path d="M0 8Q45 16 90 8T180 8" stroke="#8B6B4E" stroke-width="2.400" fill="none"/>${Array.from({ length: 9 }, (_, i) => (i % 4 === 2 ? yerlestir(10 + i * 20, 17, 0.8, mese) : yerlestir(10 + i * 20, 9, 0.95, yaprak(GUZ[i % 5], '#6E4327'), 180 + (i % 2 ? 28 : -28)))).join('')}`,
    asili: `<path d="M18 0V34M46 0V52" stroke="#8B6B4E" stroke-width="1.600"/>${yerlestir(18, 42, 1.350, mese)}${yerlestir(46, 50, 1.500, yaprak('#C9562B', '#6E2F1B'), 180)}${yerlestir(62, 14, 1.100, yaprak('#E0A03A', '#8A5A24'), 160)}`,
    baslik: `${yerlestir(9, 18, 0.9, yaprak('#C9562B', '#6E2F1B'), -22)}${yerlestir(14, 18, 0.8, yaprak('#E0A03A', '#8A5A24'), 34)}`,
  },
};

const tac = (r) => `<path d="M12 21C3 15 5 4 12 4C19 4 21 15 12 21Z" fill="${r}"/>`;
const kabarcik = '<circle cx="12" cy="12" r="9" fill="#DDF3F5" stroke="#9BD3DA" stroke-width="1.500"/><path d="M7 10Q8 7 11 6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>';
const guzTane = (r) => yerlestir(12, 23, 1.1, yaprak(r, '#ffffff99'));
const MEVSIM_SUS = {
  yilbasi: {
    serit: isikTeli, tane: karTaneleri, manzara: koy, kose: camAgaci,
    zemin: () => zemin('#fff', '<g transform="translate(196 34)"><path d="M0 -32L9 -18H5L12 -5H-12L-5 -18H-9Z" fill="#5FA37F"/><path d="M0 -37L1.500 -33.500L5 -33L2.500 -30.500L3 -27L0 -29L-3 -27L-2.500 -30.500L-5 -33L-1.500 -33.500Z" fill="#E9B43C"/><circle cx="-3" cy="-11" r="1.700" fill="#D0303F"/><circle cx="4" cy="-8" r="1.700" fill="#F2C75C"/><circle cx="1" cy="-19" r="1.700" fill="#D0303F"/></g>'),
  },
  kis: { serit: buzSarkitlari, tane: karTaneleri, manzara: kisManzara, kose: kisKose, zemin: () => zemin('#fff', yerlestir(198, 35, 0.52, kardanAdam)) },
  ilkbahar: {
    serit: baharSerit, tane: suzulen([tac('#F8D3DB'), tac('#FBE3E8'), tac('#F3BECA')]), manzara: baharManzara, kose: baharKose,
    zemin: () => zemin('#BFDFAE', [[182, '#E8798F'], [193, '#F2C75C'], [204, '#B58CC9']].map(([x, r]) => yerlestir(x, 34, 0.85, lale(r))).join('')),
  },
  yaz: { serit: yazSerit, tane: suzulen([kabarcik], 'cikan'), manzara: yazManzara, kose: yazKose, zemin: () => zemin('#8FD0DA', yerlestir(194, 27, 0.55, yelkenli)) },
  sonbahar: {
    serit: guzSerit, tane: suzulen([guzTane('#EBC38A'), guzTane('#E8AE8E'), guzTane('#CDD09C')]), manzara: guzManzara, kose: guzKose,
    zemin: () => zemin('#DCCB94', yerlestir(194, 34, 0.8, balkabagi)),
  },
};

// Hangi süsler gösterilecek: tema adı ya da süsler kapalıysa boş
const susTemasi = (ayar) => (ayar.susler ? temaBul(ayar) : '');

// Ana pencerenin kart süsleri. Şeridi, süzülenleri ve köşe resmini bahce-sahne.js, manzarayı ciz() ekler.
function susKur(tema) {
  const kok = document.documentElement;
  if ((kok.dataset.senlik || '') === tema) return;
  if (tema) kok.dataset.senlik = tema; else delete kok.dataset.senlik;
  const kart = KART[tema];
  // Yılbaşının kart süsleri yilbasi.css'te
  for (const [ad, g, b] of [['kenar', 180, 34], ['asili', 74, 86], ['baslik', 26, 20]]) {
    if (kart) kok.style.setProperty(`--sus-${ad}`, `url("data:image/svg+xml,${encodeURIComponent(svg(g, b, kart[ad]))}")`);
    else kok.style.removeProperty(`--sus-${ad}`);
  }
}
