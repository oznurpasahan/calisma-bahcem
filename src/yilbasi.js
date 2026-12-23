// Yılbaşı süsleri: ışık telleri, kar, karlı köy, çam ağacı ve geri sayım.
const AMPUL = ['#E04B57', '#F2C24B', '#3F9C74', '#5A9BD6', '#E88A3C'];

function isikTeli() {
  let s = '';
  for (let i = 0; i < 11; i++) {
    const x = i * 240;
    s += `<path d="M${x} 6Q${x + 120} 58 ${x + 240} 6" fill="none" stroke="#2F5D4C" stroke-width="2.4"/>`;
    for (let k = 1; k < 6; k++) {
      const t = k / 6, bx = x + 240 * t, by = 6 * (1 - t) ** 2 + 116 * t * (1 - t) + 6 * t * t, renk = AMPUL[(i * 5 + k) % 5];
      s += `<g transform="translate(${bx} ${by})"><rect x="-3" y="-1" width="6" height="6" rx="1.500" fill="#2F5D4C"/>
        <g class="ampul" style="animation-delay:-${((i * 5 + k) % 7) * 0.5}s"><circle cy="12" r="13" fill="${renk}" opacity=".2"/><path d="M-5 9C-5 3 5 3 5 9C5 15 1.500 19 0 21C-1.500 19 -5 15 -5 9Z" fill="${renk}"/></g></g>`;
    }
  }
  return `<svg class="isiklar" viewBox="0 0 2640 62">${s}</svg>`;
}

function karTaneleri(adet = 34) {
  const tane = '<path d="M12 1V23M2.500 6.500L21.500 17.500M21.500 6.500L2.500 17.500M9 3L12 6L15 3M9 21L12 18L15 21" stroke="#B4D3E0" stroke-width="1.800" fill="none" stroke-linecap="round"/>';
  return Array.from({ length: adet }, (_, i) => `<svg class="tane" viewBox="0 0 24 24" style="left:${(i * 41 + 3) % 100}%;--boy:${9 + (i * 7) % 15}px;--sure:${15 + (i * 5) % 16}s;--gecikme:-${(i * 3.700) % 30}s">${i % 3 ? '<circle cx="12" cy="12" r="6" fill="#CFE3EC"/>' : tane}</svg>`).join('');
}

function koy() {
  const ev = (x, y, g, renk) => `<g transform="translate(${x} ${y})"><rect width="${g}" height="40" fill="${renk}"/><path d="M-7 2L${g / 2} -26L${g + 7} 2Z" fill="#fff" stroke="#D3E1E4" stroke-width="1.500"/><rect x="${g * 0.18}" y="13" width="10" height="11" fill="#F7D777"/><rect x="${g * 0.62}" y="13" width="10" height="11" fill="#F7D777"/></g>`;
  const cam = (x, y, b) => `<g transform="translate(${x} ${y}) scale(${b})"><path d="M0 -56L15 -30H8L20 -10H-20L-8 -30H-15Z" fill="#A9C9BA"/><path d="M0 -56L8 -42Q3 -38 0 -43Q-4 -38 -8 -42Z" fill="#fff"/><rect x="-3" y="-10" width="6" height="9" fill="#BCA58F"/></g>`;
  return `<svg class="koy" aria-hidden="true" viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax slice">
    <path d="M0 92Q200 52 420 84T820 76T1200 88V150H0Z" fill="#E4EEF1"/>
    ${cam(70, 100, 1)}${cam(118, 108, 0.75)}${ev(180, 76, 52, '#EFC9C4')}${ev(258, 82, 44, '#D5E3DA')}${cam(340, 104, 1.1)}${cam(560, 98, 0.9)}${cam(600, 104, 1.2)}
    ${ev(690, 72, 56, '#F2DFB6')}${ev(774, 80, 46, '#EFC9C4')}${cam(862, 104, 0.9)}${cam(1010, 102, 1.200)}${ev(1070, 78, 50, '#D5E3DA')}${cam(1160, 106, 0.85)}
    <path d="M0 118Q260 88 560 114T1200 108V150H0Z" fill="#fff"/><path d="M0 118Q260 88 560 114T1200 108" fill="none" stroke="#DCE8EB" stroke-width="2"/></svg>`;
}

function camAgaci() {
  const isik = [[90, 52], [74, 78], [104, 84], [62, 112], [92, 116], [120, 122], [48, 150], [80, 156], [112, 152], [134, 160]];
  const hediye = (x, y, g, b, r, k) => `<g transform="translate(${x} ${y})"><rect width="${g}" height="${b}" rx="2" fill="${r}"/><path d="M${g / 2} 0V${b}M0 ${b / 2}H${g}" stroke="${k}" stroke-width="4"/><path d="M${g / 2} 0C${g / 2 - 13} -13 ${g / 2 - 13} 2 ${g / 2} 0C${g / 2 + 13} -13 ${g / 2 + 13} 2 ${g / 2} 0" fill="none" stroke="${k}" stroke-width="3"/></g>`;
  return `<svg viewBox="0 0 180 214">
    <ellipse cx="90" cy="200" rx="86" ry="12" fill="#F0F6F2"/><rect x="82" y="168" width="16" height="26" fill="#8C6A4C"/>
    <path d="M90 28L122 78H108L138 124H122L154 174H26L58 124H42L72 78H58Z" fill="#5FA37F" stroke="#5FA37F" stroke-width="5" stroke-linejoin="round"/>
    <path d="M64 80Q92 94 116 76M50 126Q90 146 130 120M36 172Q92 178 146 160" fill="none" stroke="#F2C75C" stroke-width="3" stroke-linecap="round"/>
    <path d="M90 8L95 20L108 21L98 29L101 42L90 35L79 42L82 29L72 21L85 20Z" fill="#F7CF5E"/>
    ${isik.map(([x, y], i) => `<circle class="ampul" style="animation-delay:-${i * 0.45}s" cx="${x}" cy="${y}" r="5" fill="${AMPUL[i % 5]}"/>`).join('')}
    ${hediye(14, 172, 36, 28, '#B23A48', '#F2C75C')}${hediye(118, 168, 44, 32, '#F2C75C', '#B23A48')}${hediye(56, 182, 28, 20, '#F6F0E4', '#4A82BE')}</svg>`;
}

// "Bugün" ekranının üstündeki geri sayım
function geriSayim() {
  if (temaBul(veri.ayar) !== 'yilbasi') return '';
  const t = new Date(), yil = t.getFullYear();
  const kalan = Math.round((new Date(yil + 1, 0, 1) - new Date(yil, t.getMonth(), t.getDate())) / 86400000);
  const yazi = t.getMonth() === 0 && t.getDate() <= 5 ? ['Mutlu yıllar', `${yil} sana güzel çiçekler getirsin.`]
    : kalan === 1 ? [`Yarın ${yil + 1}`, 'Yılın son çiçeğini bugün büyütebilirsin.'] : [`${yil + 1} yılına ${kalan} gün kaldı`, 'Yıl bitmeden buketine birkaç çiçek daha ekle.'];
  return `<section class="sayim" data-s="plan"><svg viewBox="-24 -26 48 50" aria-hidden="true">${CIZIMLER.kokina()}</svg><div><strong>${yazi[0]}</strong>${yazi[1]}</div></section>`;
}
