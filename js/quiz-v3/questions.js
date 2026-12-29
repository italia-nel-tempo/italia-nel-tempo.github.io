// Generatore delle domande del quiz della versione 3.3, congelato coi suoi dati (docs/quiz-v3/): lo stesso seme dà sempre
// lo stesso turno, qualunque sia la plancia della pagina. Dodici domande in tre livelli di quattro (facile, medio,
// difficile), con i tre tipi mescolati dentro ogni livello. Funzioni pure; importa solo da questa cartella.
//
// I testi delle domande sono tre modelli fissi:
//   chi     «Chi governava <luogo> nel <anno>?»                       quattro stati sopra l'1% dell'Italia di oggi
//   quando  «<battaglia>: in che anno si combatté?»                    quattro anni
//   dove    «<battaglia>: in quale regione di oggi si combatté?»       quattro regioni; solo battaglie di terra con un
//           comune, mai col nome di una regione o di una sua parte, che darebbe la risposta
// Il nome della battaglia perde la precisazione finale tra parentesi se contiene cifre («Battaglia di Nola
// (216 a.C.)» → «Battaglia di Nola»): è il titolo della voce, e la precisazione darebbe la risposta.
//
// data = {battles, cities, places, board, states, range, owners, neighbors, toLonLat, hand, overlaps}:
//   battles   le battaglie dell'arco (battles.json, con langs); cities = cities.json; places = places.json
//             (capoluoghi: indici dei comuni capoluogo di provincia, se ci sono; regioni dalle province);
//             board = board.json (com, x, z);
//             states = states.json; range = [inizio, fine] dell'arco;
//   owners(t) {state, origin} per tessera all'istante t (gli array della linea del tempo, letti subito), o null;
//   neighbors(i) le sei tessere vicine (−1 dove non c'è tessera); toLonLat(x, z) → [lon, lat];
//   hand      hand-sources.json: [dal, al (null = fino a oggi), unità (indice della provincia o indici dei comuni),
//             stato, fonte] per le righe «certe» della tabella dell'autore;
//   overlaps  overlaps.json: tessera, dal, al, di seguito, dove OpenHistoricalMap dà alla tessera due stati di livello 2
//             diversi nello stesso istante: lì il «chi» non si pone (manca = nessun tratto).
// seen: chiavi delle domande da non porre; dentro un turno contiene anche «b:<q>» delle battaglie già usate.

export const KINDS = ["chi", "quando", "dove"];
export const ROUND = 12;
export const WHERE_ASK = "in quale regione di oggi si combatté?";   // «dove»: la domanda dopo il nome della battaglia
export const YEAR_GAP = [50, 25, 10];        // «quando»: anni sbagliati lontani almeno tanto dal giusto, per livello
export const YEAR_SPAN = 150;                // … e non più di tanto
export const MIN_SHARE = 0.01;               // «chi»: stati che tengono almeno l'1% dell'Italia di oggi
const CHI_TRIES = 200;                       // luoghi e anni provati per una domanda «chi»
const YEAR_TRIES = 200;
const IT_WIKI = "https://it.wikipedia.org/wiki/";
const OHM = "https://www.openhistoricalmap.org/";

// "1861" dal 1 d.C. in poi, "216 a.C." prima.
function yearLabel(t) {
  const a = Math.floor(t);
  return a >= 1 ? String(a) : `${1 - a} a.C.`;
}

// Vero se l'indirizzo della battaglia è una voce di Wikipedia in italiano o un elemento di Wikidata.
const LINKS = ["it.wikipedia.org", "www.wikidata.org"];
function sourceLink(url) {
  if (typeof url !== "string") return false;
  const host = LINKS.find(h => url.startsWith(`https://${h}/wiki/`));
  if (!host) return false;
  let u;
  try { u = new URL(url); } catch { return false; }
  return u.protocol === "https:" && u.host === host && !u.username && !u.password && u.pathname.startsWith("/wiki/");
}

// Generatore di numeri in [0, 1) ripetibile dal seme (mulberry32).
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Seme nuovo per un turno aperto dal pulsante: un intero da 1 a 2^31 − 1.
export const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);

// Indirizzo della pagina href con il solo turno del seme: «…#q=<seme>».
export const linkTo = (href, seed) => `${String(href).split("#")[0]}#q=${seed}`;

// Il nome senza la precisazione finale tra parentesi, se contiene cifre.
export const bareName = name => name.replace(/\s*\([^()]*\d[^()]*\)\s*$/, "");

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Le parole di un nome: le sequenze di lettere, in minuscolo.
const words = text => text.toLowerCase().match(/\p{L}+/gu) ?? [];

// Vero se il nome contiene, per parole intere, il nome della regione o di una sua parte: le regioni dal nome doppio si
// dividono a «/» e a «-» (Trentino-Alto Adige/Südtirol: Trentino, Alto Adige, Südtirol), e di una parte con
// l'apostrofo conta anche ciò che lo segue (Valle d'Aosta: anche Aosta).
export function namesRegion(name, region) {
  const w = words(name);
  const parts = region.split(/[/-]/).flatMap(seg => (/['’]/.test(seg) ? [seg, seg.split(/['’]/).at(-1)] : [seg]));
  return parts.map(words).some(p => p.length > 0
    && w.some((_, i) => i + p.length <= w.length && p.every((x, k) => w[i + k] === x)));
}

// Dati derivati una volta per data: battaglie per notorietà (terzi per langs decrescente), anni delle battaglie per
// nome senza la precisazione, tessere d'Italia, luoghi del «chi» per livello, tratti senza «chi» per tessera, stati
// sopra l'1% per istante, regioni di oggi con quelle che confinano (una tessera dell'una vicina di una dell'altra).
const derived = new WeakMap();
function prep(data) {
  let p = derived.get(data);
  if (p) return p;
  const ranked = data.battles.slice().sort((a, b) => (b.langs ?? 0) - (a.langs ?? 0) || (a.q < b.q ? -1 : a.q > b.q ? 1 : 0));
  const n = ranked.length, cut = [Math.round(n / 3), Math.round(2 * n / 3)];
  const yearsByName = new Map();
  for (const b of data.battles) {
    const k = bareName(b.name);
    if (!yearsByName.has(k)) yearsByName.set(k, new Set());
    yearsByName.get(k).add(Math.floor(b.t));
  }
  const { board, places } = data;
  const italy = [];
  for (let i = 0; i < board.com.length; i++) if (board.com[i] >= 0) italy.push(i);
  const doubled = new Map();
  const spans = data.overlaps ?? [];
  for (let k = 0; k + 2 < spans.length; k += 3) {
    if (!doubled.has(spans[k])) doubled.set(spans[k], []);
    doubled.get(spans[k]).push([spans[k + 1], spans[k + 2]]);
  }
  const city = c => ({ kind: "p", id: c.hex, tile: c.hex, name: c.name, from: typeof c.t0 === "number" ? c.t0 : -Infinity });
  const regionOf = c => places.province[places.comuni[c][2]][2];
  const near = new Map();
  for (const i of italy) {
    const a = regionOf(board.com[i]);
    for (const j of data.neighbors(i)) {
      if (j < 0 || board.com[j] < 0) continue;
      const b = regionOf(board.com[j]);
      if (b === a) continue;
      if (!near.has(a)) near.set(a, new Set());
      near.get(a).add(b);
    }
  }
  p = {
    tiers: [ranked.slice(0, cut[0]), ranked.slice(cut[0], cut[1]), ranked.slice(cut[1])],
    yearsByName,
    italy,
    places: [data.cities.filter(c => c.hex >= 0 && board.com[c.hex] >= 0).map(city),
      (places.capoluoghi ?? []).map(c => comunePlace(places, c))],
    names: new Map(data.states.states.map(s => [s.id, s.name])),
    doubled,
    big: new Map(),
    regions: [...new Set(places.province.map(row => row[2]))].sort(),
    regionOf,
    near,
  };
  derived.set(data, p);
  return p;
}

const comunePlace = (places, c) => ({ kind: "c", id: c, tile: places.comuni[c][3], name: places.comuni[c][0], from: -Infinity });

// Stati che a t tengono almeno MIN_SHARE delle tessere d'Italia, dal più esteso.
function bigStates(p, state, t) {
  if (p.big.has(t)) return p.big.get(t);
  const count = new Map();
  for (const i of p.italy) if (state[i]) count.set(state[i], (count.get(state[i]) ?? 0) + 1);
  const min = MIN_SHARE * p.italy.length;
  const out = [...count].filter(([, k]) => k >= min).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([s]) => s);
  p.big.set(t, out);
  return out;
}

// Stati che a t confinano con s: almeno una tessera dell'uno vicina di una dell'altro.
function borders(data, state, s) {
  const out = new Set();
  for (let i = 0; i < state.length; i++) {
    if (state[i] !== s) continue;
    for (const j of data.neighbors(i)) if (j >= 0 && state[j] && state[j] !== s) out.add(state[j]);
  }
  return out;
}

// Fonte dell'attribuzione: la carta di OpenHistoricalMap di quel luogo e di quell'anno (origine 1, solo dopo Cristo:
// la carta non si apre su un anno avanti Cristo), oppure la riga «certa» della tabella dell'autore che dà lo stato s a
// quella tessera in quell'istante (origine 2). null se non c'è.
function attribution(data, place, s, origin, t, year) {
  const { board, places } = data;
  if (origin === 1) {
    if (year < 1) return null;
    const [lon, lat] = data.toLonLat(board.x[place.tile], board.z[place.tile]);
    return { label: `OpenHistoricalMap, carta del ${yearLabel(t)}`,
      url: `${OHM}#map=9/${lat.toFixed(4)}/${lon.toFixed(4)}&date=${String(year).padStart(4, "0")}-07-01` };
  }
  const c = board.com[place.tile], prov = places.comuni[c]?.[2];
  const row = (data.hand ?? []).find(([from, to, unit, state]) => state === s && from <= t && (to === null || t < to)
    && (unit === prov || (Array.isArray(unit) && (unit.includes(c) || (place.kind === "c" && unit.includes(place.id))))));
  if (!row) return null;
  let u;
  try { u = new URL(row[4]); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const label = u.host === "it.wikipedia.org" && u.pathname.startsWith("/wiki/")
    ? `tabella dell'autore, dalla voce «${decodeURIComponent(u.pathname.slice(6)).replaceAll("_", " ")}» di Wikipedia in italiano`
    : `tabella dell'autore, dalla fonte citata (${u.host})`;
  return { label, url: u.href };
}

function chi(level, data, rng, seen) {
  const p = prep(data), { board, places, range } = data;
  const pool = p.places[level];
  if (level < 2 && !pool.length) return null;
  const lo = Math.ceil(range[0]), hi = Math.floor(range[1] - 0.5);
  for (let k = 0; k < CHI_TRIES; k++) {
    const place = level < 2 ? pick(pool, rng) : comunePlace(places, Math.floor(rng() * places.comuni.length));
    const year = lo + Math.floor(rng() * (hi - lo + 1)), t = year + 0.5;
    if (!(place.tile >= 0) || t < place.from) continue;
    if ((p.doubled.get(place.tile) ?? []).some(([a, b]) => a <= t && t < b)) continue;
    const key = `chi:${place.kind}${place.id}:${year}`;
    if (seen.has(key)) continue;
    const o = data.owners(t);
    if (!o) continue;
    const s = o.state[place.tile], origin = o.origin[place.tile];
    if (!s || (origin !== 1 && origin !== 2)) continue;
    const big = bigStates(p, o.state, t);
    if (big.length < 4) continue;
    const right = p.names.get(s);
    const others = [...new Map(big.filter(x => x !== s && p.names.get(x) !== right).map(x => [p.names.get(x), x])).values()];
    if (others.length < 3) continue;
    const near = borders(data, o.state, s);
    let wrong;
    if (level === 0) {
      const far = others.filter(x => !near.has(x));
      if (far.length < 3) continue;
      wrong = shuffle(far, rng).slice(0, 3);
    } else if (level === 1) {
      wrong = shuffle(others, rng).slice(0, 3);
    } else {
      wrong = [...shuffle(others.filter(x => near.has(x)), rng), ...shuffle(others.filter(x => !near.has(x)), rng)].slice(0, 3);
    }
    const source = attribution(data, place, s, origin, t, year);
    if (!source) continue;
    return {
      kind: "chi", level, key, prompt: `Chi governava ${place.name} nel ${yearLabel(t)}?`,
      choices: shuffle([right, ...wrong.map(x => p.names.get(x))], rng), answer: right, source,
      reveal: { t, x: board.x[place.tile], z: board.z[place.tile], card: { kind: place.kind, id: place.id } },
    };
  }
  return null;
}

// Fonte di una battaglia: la sua voce in italiano o il suo elemento di Wikidata.
function battleSource(b) {
  if (!sourceLink(b.url)) return null;
  return { label: b.url.startsWith(IT_WIKI) ? `voce «${b.name}» di Wikipedia in italiano` : `elemento ${b.q} di Wikidata`,
    url: b.url };
}

const usable = (b, kind, seen) => !seen.has(`${kind}:${b.q}`) && !seen.has(`b:${b.q}`) && battleSource(b);
const battleReveal = b => ({ t: b.t, x: b.x, z: b.z, card: { kind: "b", id: b.q } });

// Gli anni sbagliati non sono mai l'anno di un'omonima (stesso nome senza la precisazione), che sarebbe anch'esso giusto.
function quando(level, data, rng, seen) {
  const p = prep(data), lo = Math.floor(data.range[0]), hi = Math.floor(data.range[1]), gap = YEAR_GAP[level];
  const list = p.tiers[level].filter(b => b.url.startsWith(IT_WIKI) && !/\d/.test(bareName(b.name)));
  for (const b of shuffle(list, rng)) {
    if (!usable(b, "quando", seen)) continue;
    const a = Math.floor(b.t), years = new Set([a]), twins = p.yearsByName.get(bareName(b.name));
    for (let k = 0; k < YEAR_TRIES && years.size < 4; k++) {
      const d = gap + Math.floor(rng() * (YEAR_SPAN - gap + 1)), y = rng() < 0.5 ? a - d : a + d;
      if (y >= lo && y <= hi && !twins.has(y)) years.add(y);
    }
    if (years.size < 4) continue;
    return { kind: "quando", level, key: `quando:${b.q}`, battle: b.q, prompt: `${bareName(b.name)}: in che anno si combatté?`,
      choices: [...years].sort((x, y) => x - y), answer: a, source: battleSource(b), reveal: battleReveal(b) };
  }
  return null;
}

// La regione giusta è quella del comune della battaglia; le sbagliate come nel «chi»: non confinanti (facile),
// qualsiasi (medio), prima le confinanti (difficile).
function dove(level, data, rng, seen) {
  const p = prep(data);
  const list = p.tiers[level].filter(b => !b.naval && b.comune >= 0 && !p.regions.some(r => namesRegion(bareName(b.name), r)));
  for (const b of shuffle(list, rng)) {
    if (!usable(b, "dove", seen)) continue;
    const right = p.regionOf(b.comune), near = p.near.get(right) ?? new Set();
    const others = p.regions.filter(r => r !== right);
    let wrong;
    if (level === 0) wrong = shuffle(others.filter(r => !near.has(r)), rng).slice(0, 3);
    else if (level === 1) wrong = shuffle(others, rng).slice(0, 3);
    else wrong = [...shuffle(others.filter(r => near.has(r)), rng), ...shuffle(others.filter(r => !near.has(r)), rng)].slice(0, 3);
    if (wrong.length < 3) continue;
    return { kind: "dove", level, key: `dove:${b.q}`, battle: b.q, prompt: `${bareName(b.name)}: ${WHERE_ASK}`,
      choices: shuffle([right, ...wrong], rng), answer: right, source: battleSource(b), reveal: battleReveal(b) };
  }
  return null;
}

const MAKERS = { chi, quando, dove };

// Una domanda del tipo kind al livello level, o null se i dati non ne permettono una che non sia in seen.
export function makeQuestion(kind, level, data, rng, seen) {
  return MAKERS[kind](level, data, rng, seen);
}

// Un turno di n domande (12): tre livelli di n/3, nell'ordine facile, medio, difficile; in ogni livello un tipo per
// ciascuno più un tipo in più, diverso per livello, così ogni tipo ha n/3 domande; i tipi mescolati. Un tipo
// impossibile a un livello lo sostituisce un altro tipo dello stesso livello. Una battaglia compare una volta sola
// nel turno, finché i dati lo permettono. Nessuna domanda di seen.
export function makeRound(data, rng, n = ROUND, seen = new Set()) {
  const extra = shuffle(KINDS, rng);
  const used = new Set(seen), out = [];
  for (let level = 0; level < 3; level++) {
    const size = Math.floor(n / 3) + (level < n % 3 ? 1 : 0);
    const kinds = shuffle(Array.from({ length: size }, (_, k) => (k < 3 ? KINDS[k] : extra[(level + k - 3) % 3])), rng);
    for (const kind of kinds) {
      const order = [kind, ...shuffle(KINDS.filter(k => k !== kind), rng)];
      const loose = new Set([...used].filter(k => !k.startsWith("b:")));
      let q = null;
      for (const set of [used, loose]) {
        for (const k of order) if ((q = makeQuestion(k, level, data, rng, set))) break;
        if (q) break;
      }
      if (!q) continue;
      used.add(q.key);
      if (q.battle) used.add(`b:${q.battle}`);
      out.push(q);
    }
  }
  return out;
}

// Turno del pulsante: il primo dei semi dati da nextSeed() (al massimo tries) il cui turno non ha domande in seen;
// se nessuno, quello che ne ripete meno (il primo, a parità). Il turno si costruisce senza seen, così il link q=<seme>
// lo rifà uguale in un'altra visita. → {seed, round}
export function freshRound(data, seen, nextSeed = newSeed, tries = 40) {
  let best = null;
  for (let k = 0; k < tries; k++) {
    const seed = nextSeed(), round = makeRound(data, makeRng(seed));
    const repeated = round.filter(q => seen.has(q.key)).length;
    if (!best || repeated < best.repeated) best = { seed, round, repeated };
    if (!repeated) break;
  }
  return { seed: best.seed, round: best.round };
}
