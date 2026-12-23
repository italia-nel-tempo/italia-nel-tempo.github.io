// Vista ↔ indirizzo della pagina: #t=1861.21&c=x,z,dist,az,pol&s=tipo:id&l=lente&g=campagna&q=seme
// Tipi di scheda: b battaglia (id = q, lettere, cifre e _), w meraviglia (id di wonders.json, minuscole,
// cifre e -), h personaggio (id = q di people.json, Q seguito da cifre), p luogo e c comune (id = indice ≥ 0).
// Lente: contese o rilievo; assente (o non valida) = potenze.
// Campagna: q della guerra (lettere, cifre e _); assente (o non valida) = nessuna.
// Quiz: seme del turno, un intero da 1 a 2^32 − 1; assente (o non valido) = nessun quiz.
import { DEFAULT_LENS, lensName } from "./lenses.js";

const NUMBER = /^-?\d+(\.\d+)?$/;
const round = (v, digits) => String(Number(v.toFixed(digits)));

export function encode(view) {
  const { t, cam, card, lens, campaign, quiz } = view;
  const parts = [
    `t=${round(t, 4)}`,
    `c=${[round(cam.x, 2), round(cam.z, 2), round(cam.dist, 2), round(cam.az, 4), round(cam.pol, 4)].join(",")}`,
  ];
  if (card) parts.push(`s=${card.kind}:${card.id}`);
  if (lens && lens !== DEFAULT_LENS) parts.push(`l=${lens}`);
  if (campaign) parts.push(`g=${campaign}`);
  if (quiz) parts.push(`q=${quiz}`);
  return `#${parts.join("&")}`;
}

function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return null;
  }
}

function parseCard(value) {
  if (value === null) return null;
  const m = /^([bwhpc]):(.+)$/.exec(value);
  if (!m) return null;
  const [, kind, id] = m;
  if (kind === "b") return /^[A-Za-z0-9_]+$/.test(id) ? { kind, id } : null;
  if (kind === "w") return /^[a-z0-9-]+$/.test(id) ? { kind, id } : null;
  if (kind === "h") return /^Q\d+$/.test(id) ? { kind, id } : null;
  return /^\d+$/.test(id) ? { kind, id: Number(id) } : null;
}

// Un numero scritto con cifre che resta finito: una cifra lunghissima diventa infinita.
const finite = s => NUMBER.test(s) && Number.isFinite(Number(s));

function parseCam(value) {
  const v = value.split(",");
  if (v.length !== 5 || !v.every(finite)) return null;
  const [x, z, dist, az, pol] = v.map(Number);
  return dist > 0 ? { x, z, dist, az, pol } : null;
}

// Sempre una vista valida: un pezzo mancante o non valido prende il valore di defaults, t si
// riporta in range = [inizio, fine], una scheda malformata diventa null; la lente assente o non
// valida è potenze, qualunque sia quella di defaults; la campagna e il quiz assenti o malformati sono null.
export function decode(hash, range, defaults) {
  const fields = new Map();
  for (const piece of String(hash).replace(/^#/, "").split("&")) {
    const eq = piece.indexOf("=");
    if (eq < 0) continue;
    const key = safeDecode(piece.slice(0, eq));
    if (key !== null) fields.set(key, safeDecode(piece.slice(eq + 1)));   // valore rotto = null, non valido
  }
  const tv = fields.get("t");
  const t = tv != null && finite(tv) ? Number(tv) : defaults.t;
  const cam = (fields.get("c") != null && parseCam(fields.get("c"))) || { ...defaults.cam };
  const card = fields.has("s") ? parseCard(fields.get("s")) : defaults.card && { ...defaults.card };
  const lens = lensName(fields.get("l"));
  const g = fields.get("g");
  const campaign = g != null && /^[A-Za-z0-9_]+$/.test(g) ? g : null;
  const qv = fields.get("q");
  const quiz = qv != null && /^[1-9]\d{0,9}$/.test(qv) && Number(qv) < 2 ** 32 ? Number(qv) : null;
  return { t: Math.min(range[1], Math.max(range[0], t)), cam, card, lens, campaign, quiz };
}
