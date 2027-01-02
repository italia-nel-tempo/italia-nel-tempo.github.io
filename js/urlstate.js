// Vista ↔ indirizzo della pagina: #t=1861.21&c=x,z,dist,az,pol&s=tipo:id&l=lente&g=campagna&k=2.seme
// Tipi di scheda: b battaglia (id = q, lettere, cifre e _), w meraviglia (id di wonders.json, minuscole,
// cifre e -), h personaggio (id = q di people.json, Q seguito da cifre), t luogo (id = [x, z], km della plancia, con due
// decimali), c comune (id = indice ≥ 0).
// Si legge ancora anche p, il luogo dei link della 3.3: id è il numero della tessera nella plancia a 5 km, e oldTile ne
// ridà il centro con la tabella tiles-v3.json. La pagina non lo scrive.
// Lente: contese o rilievo; assente (o non valida) = potenze.
// Campagna: q della guerra (lettere, cifre e _); assente (o non valida) = nessuna.
// Quiz: k=2.<seme> è un turno di oggi, k=1.<seme> uno della versione 6, q=<seme> uno della 3.3; il seme è un intero da 1
// a 2^32 − 1. Nella vista quiz è "<versione>.<seme>", il numero del seme per la 3.3, NEW_ROUND per un k= rovinato o di una versione che non c'è (si apre un turno
// nuovo), null senza quiz o con un q= non valido.
import { DEFAULT_LENS, lensName } from "./lenses.js";

export const QUIZ_VERSION = 2, NEW_ROUND = "nuovo";
const QUIZ_VERSIONS = ["1", String(QUIZ_VERSION)];

const NUMBER = /^-?\d+(\.\d+)?$/;
const FAR_KM = 10000;     // un luogo più lontano di così dal centro della plancia è un indirizzo rovinato
const round = (v, digits) => String(Number(v.toFixed(digits)));

const cardId = card => (card.kind === "t" ? card.id.map(v => round(v, 2)).join(",") : card.id);

export function encode(view) {
  const { t, cam, card, lens, campaign, quiz } = view;
  const parts = [
    `t=${round(t, 4)}`,
    `c=${[round(cam.x, 2), round(cam.z, 2), round(cam.dist, 2), round(cam.az, 4), round(cam.pol, 4)].join(",")}`,
  ];
  if (card) parts.push(`s=${card.kind}:${cardId(card)}`);
  if (lens && lens !== DEFAULT_LENS) parts.push(`l=${lens}`);
  if (campaign) parts.push(`g=${campaign}`);
  if (quiz) parts.push(quizPart(quiz));
  return `#${parts.join("&")}`;
}

// Il pezzo dell'indirizzo che apre il turno quiz della vista.
export const quizPart = quiz => (typeof quiz === "number" ? `q=${quiz}` : `k=${quiz}`);

// Indirizzo della pagina href con il solo turno: «…#k=2.<seme>».
export const roundLink = (href, quiz) => `${String(href).split("#")[0]}#${quizPart(quiz)}`;

const seedOf = s => (s != null && /^[1-9]\d{0,9}$/.test(s) && Number(s) < 2 ** 32 ? Number(s) : null);
function parseQuiz(fields) {
  if (!fields.has("k")) return seedOf(fields.get("q"));
  const [version, seed, ...rest] = String(fields.get("k")).split(".");
  return QUIZ_VERSIONS.includes(version) && !rest.length && seedOf(seed) ? `${version}.${seed}` : NEW_ROUND;
}

// Un numero scritto con cifre che resta finito: una cifra lunghissima diventa infinita.
const finite = s => NUMBER.test(s) && Number.isFinite(Number(s));

function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return null;
  }
}

function parseCard(value) {
  if (value === null) return null;
  const m = /^([bwhtpc]):(.+)$/.exec(value);
  if (!m) return null;
  const [, kind, id] = m;
  if (kind === "b") return /^[A-Za-z0-9_]+$/.test(id) ? { kind, id } : null;
  if (kind === "w") return /^[a-z0-9-]+$/.test(id) ? { kind, id } : null;
  if (kind === "h") return /^Q\d+$/.test(id) ? { kind, id } : null;
  if (kind === "t") {
    const at = id.split(",");
    return at.length === 2 && at.every(v => NUMBER.test(v) && Math.abs(Number(v)) <= FAR_KM) ? { kind, id: at.map(Number) } : null;
  }
  return /^\d+$/.test(id) ? { kind, id: Number(id) } : null;
}

function parseCam(value) {
  const v = value.split(",");
  if (v.length !== 5 || !v.every(finite)) return null;
  const [x, z, dist, az, pol] = v.map(Number);
  return dist > 0 ? { x, z, dist, az, pol } : null;
}

const fieldsOf = hash => {
  const fields = new Map();
  for (const piece of String(hash).replace(/^#/, "").split("&")) {
    const eq = piece.indexOf("=");
    if (eq < 0) continue;
    const key = safeDecode(piece.slice(0, eq));
    if (key !== null) fields.set(key, safeDecode(piece.slice(eq + 1)));   // valore rotto = null, non valido
  }
  return fields;
};
const dateOf = fields => { const tv = fields.get("t"); return tv != null && finite(tv) ? Number(tv) : null; };

// L'indirizzo porta una data valida.
export const hasDate = hash => dateOf(fieldsOf(hash)) !== null;

// Sempre una vista valida: un pezzo mancante o non valido prende il valore di defaults, t si
// riporta in range = [inizio, fine], una scheda malformata diventa null; la lente assente o non
// valida è potenze, qualunque sia quella di defaults; la campagna assente o malformata è null.
export function decode(hash, range, defaults) {
  const fields = fieldsOf(hash), t = dateOf(fields) ?? defaults.t;
  const cam = (fields.get("c") != null && parseCam(fields.get("c"))) || { ...defaults.cam };
  const card = fields.has("s") ? parseCard(fields.get("s")) : defaults.card && { ...defaults.card };
  const lens = lensName(fields.get("l"));
  const g = fields.get("g");
  const campaign = g != null && /^[A-Za-z0-9_]+$/.test(g) ? g : null;
  return { t: Math.min(range[1], Math.max(range[0], t)), cam, card, lens, campaign, quiz: parseQuiz(fields) };
}

// Centro [x, z] della tessera index della plancia a 5 km, null se non c'è. table = tiles-v3.json {d, rows}: d = lato
// della tessera in km; rows = corse [riga, prima colonna, quante, …] di tessere contigue, nell'ordine dei loro numeri.
export function oldTile(index, { d, rows }) {
  let left = index;
  for (let r = 0; r < rows.length; r += 3) {
    const [k, j0, count] = [rows[r], rows[r + 1], rows[r + 2]];
    if (left >= 0 && left < count) {
      const x = (j0 + left) * d + (k % 2 ? d / 2 : 0), z = k * d * Math.sqrt(3) / 2;
      return [x, z].map(v => Number(v.toFixed(2)));
    }
    left -= count;
  }
  return null;
}
