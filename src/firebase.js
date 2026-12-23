// Firebase hesabıyla konuşan bölüm: giriş, oturumu yenileme, kayıtları alma ve gönderme.
// Bilgisayarda da Android'de de aynı kod çalışır; internet isteği ve oturum saklama dışarıdan verilir.
const GIRIS = 'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword';
const JETON = 'https://securetoken.googleapis.com/v1/token';

const HATALAR = {
  INVALID_LOGIN_CREDENTIALS: 'E-posta ya da parola yanlış.',
  INVALID_PASSWORD: 'E-posta ya da parola yanlış.',
  EMAIL_NOT_FOUND: 'E-posta ya da parola yanlış.',
  INVALID_EMAIL: 'E-posta adresi eksik ya da yanlış yazılmış.',
  USER_DISABLED: 'Bu hesap Firebase tarafında kapatılmış.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Çok fazla deneme oldu. Birkaç dakika sonra yeniden dene.',
};
const OTURUM_BITTI = ['TOKEN_EXPIRED', 'INVALID_REFRESH_TOKEN', 'USER_NOT_FOUND', 'USER_DISABLED'];

// tur: 'giris' (yeniden giriş gerek), 'baglanti' (sonra yine denenir), 'izin' (güvenlik kuralı)
class EsitlemeHatasi extends Error {
  constructor(tur, mesaj) { super(mesaj); this.tur = tur; }
}

function firebaseKur({ ayar, istek, oturumYaz }) {
  let oturum = null; // { hesap, eposta, yenileme }
  let jeton = '', jetonBitis = 0;

  async function iste(adres, secenek) {
    let y;
    try {
      y = await istek(adres, { ...secenek, signal: AbortSignal.timeout(20000) });
    } catch {
      throw new EsitlemeHatasi('baglanti', 'İnternete ulaşılamadı.');
    }
    const govde = await y.json().catch(() => null);
    if (y.ok) return govde;
    const kod = String(govde?.error?.message || govde?.error || '').split(' ')[0];
    if (OTURUM_BITTI.includes(kod)) throw new EsitlemeHatasi('giris', 'Oturumun süresi doldu, yeniden giriş yap.');
    if (HATALAR[kod]) throw new EsitlemeHatasi('giris', HATALAR[kod]);
    if (y.status === 401 || y.status === 403) throw new EsitlemeHatasi('izin', 'Hesap bu kayıtlara izin vermedi. Firebase güvenlik kuralını kontrol et.');
    throw new EsitlemeHatasi('baglanti', `Firebase yanıt vermedi (${y.status}).`);
  }
  const gonder = (adres, method, veri) => iste(adres, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) });

  async function gecerliJeton() {
    if (jeton && Date.now() < jetonBitis) return jeton;
    const y = await gonder(`${ayar.jetonAdresi || JETON}?key=${ayar.apiKey}`, 'POST', { grant_type: 'refresh_token', refresh_token: oturum.yenileme });
    jeton = y.id_token;
    jetonBitis = Date.now() + (Number(y.expires_in) - 120) * 1000;
    if (y.refresh_token !== oturum.yenileme) {
      oturum = { ...oturum, yenileme: y.refresh_token };
      await oturumYaz(oturum);
    }
    return jeton;
  }
  const adres = async (ek = '') => `${ayar.databaseURL.replace(/\/$/, '')}/kisiler/${oturum.hesap}/kayit.json?auth=${await gecerliJeton()}${ek}`;

  return {
    oturum: () => oturum,
    oturumKoy(o) { oturum = o; },
    async giris(eposta, parola) {
      const y = await gonder(`${ayar.girisAdresi || GIRIS}?key=${ayar.apiKey}`, 'POST', { email: eposta, password: parola, returnSecureToken: true });
      jeton = y.idToken;
      jetonBitis = Date.now() + (Number(y.expiresIn) - 120) * 1000;
      oturum = { hesap: y.localId, eposta: y.email, yenileme: y.refreshToken };
      await oturumYaz(oturum);
    },
    async cikis() {
      oturum = null; jeton = ''; jetonBitis = 0;
      await oturumYaz(null);
    },
    // Son bakıştan beri değişen kayıtlar
    async al(imlec) {
      const kayitlar = (await iste(await adres(`&orderBy=${encodeURIComponent('"t"')}&startAt=${imlec}`))) || {};
      let son = imlec;
      for (const k of Object.values(kayitlar)) if (k.t > son) son = k.t;
      return { kayitlar, imlec: son };
    },
    // Saati sunucu yazar; cihazların saati yanlış olsa da sıra bozulmaz
    async yolla(degisen) {
      const govde = Object.fromEntries(Object.entries(degisen).map(([a, k]) => [a, { ...k, t: { '.sv': 'timestamp' } }]));
      await gonder(await adres('&print=silent'), 'PATCH', govde);
    },
  };
}

if (typeof module !== 'undefined') module.exports = { firebaseKur };
