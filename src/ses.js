// Kelimeyi cihazın İngilizce sesiyle okur: bilgisayarda Windows'un, Android'de telefonun sesi.
function seslendir(metin, sesYok) {
  if (kopru.soyle) { kopru.soyle(metin).then((oldu) => { if (!oldu) sesYok(); }); return; }
  const oku = () => {
    const ses = speechSynthesis.getVoices().filter((s) => s.lang.startsWith('en'));
    if (!ses.length) { sesYok(); return; }
    const o = new SpeechSynthesisUtterance(metin);
    o.voice = ses.find((s) => s.lang === 'en-US') || ses[0];
    o.lang = o.voice.lang;
    o.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(o);
  };
  if (speechSynthesis.getVoices().length) { oku(); return; }
  // Ses listesi ilk istekte geç gelebilir
  let bitti = false;
  const bir = () => { if (!bitti) { bitti = true; oku(); } };
  speechSynthesis.addEventListener('voiceschanged', bir, { once: true });
  setTimeout(bir, 1200);
}
