// Vapid.gs: Unterschrift für Web-Push (ES256 auf der Kurve P-256, RFC 8292).
// Google-Skripte bringen dafür keine eigene Funktion mit. Der Schlüssel wird nur
// für Push benutzt, nicht für Fotos oder Ausweise.
const P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
const N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const G = [
  BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
  BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'),
];
const NULL = BigInt(0);
const EINS = BigInt(1);

function mod_(a, m) {
  const r = a % m;
  return r < NULL ? r + m : r;
}
function invers_(a, m) {
  let [alt, r] = [mod_(a, m), m];
  let [x0, x1] = [EINS, NULL];
  while (r !== NULL) {
    const q = alt / r;
    [alt, r] = [r, alt - q * r];
    [x0, x1] = [x1, x0 - q * x1];
  }
  return mod_(x0, m);
}
function addiere_(a, b) {
  if (!a) return b;
  if (!b) return a;
  let s;
  if (a[0] === b[0]) {
    if (a[1] !== b[1]) return null;
    s = mod_((BigInt(3) * a[0] * a[0] - BigInt(3)) * invers_(BigInt(2) * a[1], P), P);
  } else {
    s = mod_((b[1] - a[1]) * invers_(b[0] - a[0], P), P);
  }
  const x = mod_(s * s - a[0] - b[0], P);
  return [x, mod_(s * (a[0] - x) - a[1], P)];
}
function mal_(k, punkt) {
  let summe = null;
  for (; k > NULL; k >>= EINS) {
    if (k & EINS) summe = addiere_(summe, punkt);
    punkt = addiere_(punkt, punkt);
  }
  return summe;
}
function zahl_(bytes) {
  return BigInt('0x' + bytes.map((b) => ('0' + (b & 255).toString(16)).slice(-2)).join(''));
}
function bytes32_(z) {
  const h = z.toString(16).padStart(64, '0');
  return h.match(/../g).map((x) => parseInt(x, 16));
}
function signiert_(bytes) {
  return bytes.map((b) => (b > 127 ? b - 256 : b)); // Google-Skripte rechnen mit -128..127
}
function b64url_(daten) {
  return Utilities.base64EncodeWebSafe(daten).replace(/=+$/, '');
}
function sha256_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
}
function zufall_() {
  let z;
  do {
    z = zahl_(sha256_(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()));
  } while (z === NULL || z >= N);
  return z;
}

function vapidErzeugen_() {
  const d = zufall_();
  const q = mal_(d, G);
  return { privat: d.toString(16), oeffentlich: b64url_(signiert_([4].concat(bytes32_(q[0]), bytes32_(q[1])))) };
}
function es256_(text, privatHex) {
  const d = BigInt('0x' + privatHex);
  const z = zahl_(sha256_(text));
  let r, s;
  do {
    const k = zufall_();
    r = mod_(mal_(k, G)[0], N);
    s = mod_(invers_(k, N) * (z + r * d), N);
  } while (r === NULL || s === NULL);
  return b64url_(signiert_(bytes32_(r).concat(bytes32_(s))));
}
function vapidKopf_(endpunkt, privatHex, oeffentlich, kontakt) {
  const ziel = /^https:\/\/[^/]+/.exec(endpunkt)[0];
  const teil =
    b64url_(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) +
    '.' +
    b64url_(JSON.stringify({ aud: ziel, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:' + kontakt }));
  return 'vapid t=' + teil + '.' + es256_(teil, privatHex) + ', k=' + oeffentlich;
}
