// Seçilen yerin gökyüzü: gündüz, gece, bulut, yağmur, kar, sis ve şimşek.
function havaCoz(kod) {
  if (kod <= 1) return { ad: kod ? 'Az bulutlu' : 'Açık', bulut: kod };
  if (kod === 2) return { ad: 'Parçalı bulutlu', bulut: 3 };
  if (kod === 3) return { ad: 'Kapalı', bulut: 6, kapali: true };
  if (kod <= 48) return { ad: 'Sisli', bulut: 4, kapali: true, sis: true };
  if (kod <= 57) return { ad: 'Çisenti', bulut: 5, kapali: true, yagmur: 45 };
  if (kod <= 67) return { ad: 'Yağmurlu', bulut: 6, kapali: true, yagmur: 120 };
  if (kod <= 77) return { ad: 'Karlı', bulut: 6, kapali: true, kar: 90 };
  if (kod <= 82) return { ad: 'Sağanak yağışlı', bulut: 6, kapali: true, yagmur: 180 };
  if (kod <= 86) return { ad: 'Kar sağanağı', bulut: 6, kapali: true, kar: 150 };
  return { ad: 'Gök gürültülü', bulut: 7, kapali: true, yagmur: 170, simsek: true };
}

function gokyuzuBaslat(tuval, { kod, gunduz, ruzgar }) {
  const h = havaCoz(kod), c = tuval.getContext('2d');
  const durgun = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const oran = devicePixelRatio || 1, G = tuval.clientWidth, Y = tuval.clientHeight;
  tuval.width = G * oran; tuval.height = Y * oran;
  c.scale(oran, oran);
  const r = (a, b) => a + Math.random() * (b - a);
  const gok = c.createLinearGradient(0, 0, 0, Y);
  const [ust, alt] = gunduz ? (h.kapali ? ['#A9BCCB', '#DCE5EA'] : ['#7DC3EA', '#E3F4FA']) : h.kapali ? ['#2B3548', '#4E5B70'] : ['#16213F', '#45578A'];
  gok.addColorStop(0, ust); gok.addColorStop(1, alt);
  const yildiz = Array.from({ length: gunduz ? 0 : h.kapali ? 8 : 70 }, () => [r(0, G), r(0, Y * 0.7), r(0.5, 1.7), r(0, 6)]);
  const bulut = Array.from({ length: h.bulut }, (_, i) => ({ x: r(0, G), y: r(20, Y * 0.42), b: r(0.7, 1.4), v: (0.05 + ruzgar / 220) * r(0.6, 1.2), i }));
  const egim = Math.min(ruzgar / 12, 4);
  const damla = Array.from({ length: h.yagmur || h.kar || 0 }, () => ({ x: r(-40, G), y: r(0, Y), v: r(0.8, 1.3), f: r(0, 6) }));
  const tepe = (y, a, renk, k) => { c.fillStyle = renk; c.beginPath(); c.moveTo(0, Y); for (let x = 0; x <= G; x += 8) c.lineTo(x, y + Math.sin(x / a + k) * 11 + Math.sin(x / (a * 2.3)) * 8); c.lineTo(G, Y); c.fill(); };
  let isik = 0, onceki = 0;

  function kare(t) {
    if (!tuval.isConnected) return;
    if (!durgun) requestAnimationFrame(kare);
    if (t - onceki < 30) return; // saniyede ~30 kare yeter
    onceki = t;
    c.fillStyle = gok; c.fillRect(0, 0, G, Y);
    for (const [x, y, b, f] of yildiz) { c.globalAlpha = 0.55 + 0.45 * Math.sin(t / 700 + f); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, b, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    if (!h.kapali) {
      const x = G - 74, y = 62;
      if (gunduz) {
        c.fillStyle = 'rgba(255,220,110,.35)'; c.beginPath(); c.arc(x, y, 38 + Math.sin(t / 900) * 4, 0, 7); c.fill();
        c.fillStyle = '#FFD35C'; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill();
      } else {
        c.fillStyle = '#F6EFCF'; c.beginPath(); c.arc(x, y, 22, 0, 7); c.fill();
        c.fillStyle = '#DDD3A8'; for (const [a, b, d] of [[-7, -5, 4], [6, 4, 5], [-3, 9, 3]]) { c.beginPath(); c.arc(x + a, y + b, d, 0, 7); c.fill(); }
      }
    }
    for (const b of bulut) {
      b.x = (b.x + b.v) > G + 80 ? -90 : b.x + b.v;
      c.fillStyle = gunduz ? (h.kapali ? 'rgba(244,247,249,.75)' : 'rgba(255,255,255,.88)') : 'rgba(150,163,188,.5)';
      c.beginPath();
      for (const [a, d, e] of [[-28, 5, 17], [-8, -5, 23], [17, 0, 20], [36, 7, 13]]) { c.moveTo(b.x + a * b.b, b.y + d * b.b); c.arc(b.x + a * b.b, b.y + d * b.b, e * b.b, 0, 7); }
      c.fill('nonzero');
    }
    const kar = h.kar;
    tepe(Y - 44, 58, kar ? '#DCE7F0' : gunduz ? '#8FBF8A' : '#2F4A4B', 0);
    tepe(Y - 24, 41, kar ? '#F4F8FB' : gunduz ? '#6BA56F' : '#233B3D', 2);
    if (h.yagmur) {
      c.strokeStyle = gunduz ? 'rgba(62,102,140,.6)' : 'rgba(190,212,240,.6)'; c.lineWidth = 1.3; c.beginPath();
      for (const d of damla) { d.y += 11 * d.v; d.x += egim; if (d.y > Y) { d.y = -12; d.x = r(-60, G); } c.moveTo(d.x, d.y); c.lineTo(d.x + egim, d.y + 11); }
      c.stroke();
    }
    if (kar) {
      c.fillStyle = '#fff'; c.beginPath();
      for (const d of damla) { d.y += 1.5 * d.v; d.x += Math.sin(t / 800 + d.f) * 0.7 + egim / 5; if (d.y > Y) { d.y = -6; d.x = r(-20, G); } c.moveTo(d.x, d.y); c.arc(d.x, d.y, 1.3 + d.v, 0, 7); }
      c.fill();
    }
    if (h.sis) for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(240,243,246,.34)'; c.fillRect(0, Y * 0.36 + i * 30 + Math.sin(t / 1500 + i) * 9, G, 24); }
    if (h.simsek) { // yavaş ve yumuşak parlar, göz yormaz
      if (isik <= 0 && Math.random() < 0.004) isik = 0.4;
      if (isik > 0) { c.fillStyle = `rgba(255,255,240,${isik})`; c.fillRect(0, 0, G, Y); isik -= 0.02; }
    }
  }
  requestAnimationFrame(kare);
  return { ad: h.ad, aydinlik: gunduz };
}
