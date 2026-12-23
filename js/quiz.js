// Quiz: dodici domande costruite solo sui dati della pagina, in tre livelli di quattro (facile, medio, difficile),
// con i tre tipi mescolati dentro ogni livello. Funzioni pure: il turno in corso lo tiene main.js.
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
// In fondo createQuizPanel: il pannello del quiz nella colonna di destra (domanda, risposta con la fonte, card finale).
import { sourceLink } from "./cards.js";
import { EMBLEMS } from "./emblems.js";
import { yearLabel } from "./time.js";

export const KINDS = ["chi", "quando", "dove"];
export const LEVEL_NAMES = ["facile", "medio", "difficile"];
export const ROUND = 12;
export const WHERE_ASK = "in quale regione di oggi si combatté?";   // «dove»: la domanda dopo il nome della battaglia
// «dove»: la regione con la sua preposizione, per «Si combatté nel Lazio»; le chiavi sono i nomi delle regioni di
// places.json.
export const REGION_IN = {
  "Abruzzo": "in Abruzzo", "Basilicata": "in Basilicata", "Calabria": "in Calabria", "Campania": "in Campania",
  "Emilia-Romagna": "in Emilia-Romagna", "Friuli-Venezia Giulia": "in Friuli-Venezia Giulia", "Lazio": "nel Lazio",
  "Liguria": "in Liguria", "Lombardia": "in Lombardia", "Marche": "nelle Marche", "Molise": "nel Molise",
  "Piemonte": "nel Piemonte", "Puglia": "in Puglia", "Sardegna": "in Sardegna", "Sicilia": "in Sicilia",
  "Toscana": "in Toscana", "Trentino-Alto Adige/Südtirol": "nel Trentino-Alto Adige/Südtirol", "Umbria": "in Umbria",
  "Valle d'Aosta/Vallée d'Aoste": "in Valle d'Aosta/Vallée d'Aoste", "Veneto": "nel Veneto",
};
export const YEAR_GAP = [50, 25, 10];        // «quando»: anni sbagliati lontani almeno tanto dal giusto, per livello
export const YEAR_SPAN = 150;                // … e non più di tanto
export const MIN_SHARE = 0.01;               // «chi»: stati che tengono almeno l'1% dell'Italia di oggi
const CHI_TRIES = 200;                       // luoghi e anni provati per una domanda «chi»
const YEAR_TRIES = 200;
const IT_WIKI = "https://it.wikipedia.org/wiki/";
const OHM = "https://www.openhistoricalmap.org/";

// Card finale per fascia (band): titolo e messaggio, come nell'anteprima approvata.
export const RESULTS = [
  { title: "Trionfo!",
    msg: "Dodici su dodici: a Roma ti avrebbero dato la corona d\u2019alloro e un corteo fino al Campidoglio." },
  { title: "Quasi perfetto.",
    msg: "Hai perso un paio di scaramucce, ma la guerra l\u2019hai vinta tu: i cronisti parleranno di te." },
  { title: "Bella campagna.",
    msg: "Hai tenuto il campo più spesso di quanto l\u2019abbia ceduto: alla prossima ti prendi anche le province che mancano." },
  { title: "Sei a sei.",
    msg: "Una pace di compromesso, come tante nella storia d\u2019Italia. Rigioca e rompi la tregua." },
  { title: "Ritirata ordinata.",
    msg: "Più sconfitte che vittorie, ma l\u2019esercito è ancora in piedi: la rivincita è a un clic." },
  { title: "Qualche bandiera l\u2019hai piantata,",
    msg: "ma quasi tutta la mappa è ancora da conquistare. Fai un giro sulla plancia e torna all\u2019assalto." },
  { title: "Bandiera bianca, stavolta.",
    msg: "Capita anche ai grandi condottieri. Esplora la plancia e torna: la storia è piena di rivincite." },
];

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

// Fascia del messaggio finale: 0 tutte giuste, 1 al massimo due sbagliate, 2 più della metà giuste, 3 metà,
// 4 almeno un terzo, 5 almeno una, 6 nessuna (su 12: 12; 10–11; 7–9; 6; 4–5; 1–3; 0).
export function band(right, total) {
  if (right >= total) return 0;
  if (right <= 0) return 6;
  if (total - right <= 2) return 1;
  if (2 * right > total) return 2;
  if (2 * right === total) return 3;
  if (3 * right >= total) return 4;
  return 5;
}

// Giudizio della risposta: la scelta giusta.
export const judge = (question, reply) => ({ right: reply === question.answer });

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

// Pannello del quiz (#quiz in root): testa con l'avanzamento ed «Esci», domanda con le scelte, esito con la risposta
// giusta e la fonte (delle scelte restano la giusta e quella data), card finale com'è nell'anteprima approvata, con la
// × per uscire al posto della testa. handlers = {answer(reply), next(), exit(), replay(), copy()}.
export function createQuizPanel(root, handlers) {
  const el = root.querySelector("#quiz");
  const $ = sel => el.querySelector(sel);
  const kicker = $(".kicker"), status = $(".status"), ask = $(".ask"), prompt = $(".prompt"), choices = $(".choices");
  const feedback = $(".feedback"), outcome = $(".outcome"), answerEl = $(".answer");
  const source = $(".source a"), nextEl = $(".next"), result = $(".result");
  const copyEl = $(".copy"), manual = $(".manual"), manualInput = $(".manual input");
  let current = null, copyTimer = 0;
  const choiceLabel = (q, c) => (q.kind === "quando" ? yearLabel(c) : c);

  $(".exit").addEventListener("click", () => handlers.exit());
  $(".result .close").addEventListener("click", () => handlers.exit());
  nextEl.addEventListener("click", () => handlers.next());
  $(".replay").addEventListener("click", () => handlers.replay());
  copyEl.addEventListener("click", () => handlers.copy());
  choices.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b && current && !b.disabled) handlers.answer(current.choices[Number(b.dataset.k)]);
  });

  function mode(name) {
    el.dataset.mode = name;
    if (name !== "ask") el.classList.remove("answered");
    status.hidden = name !== "status";
    ask.hidden = name !== "ask";
    result.hidden = name !== "result";
  }

  function show() { el.hidden = false; }
  function hide() { el.hidden = true; current = null; }

  // Messaggio al posto della domanda: le domande in preparazione o un errore.
  function message(text) {
    show();
    kicker.textContent = "Quiz";
    status.textContent = text;
    mode("status");
  }

  function askQuestion(q, index, total) {
    show();
    current = q;
    kicker.textContent = `Quiz · domanda ${index + 1} di ${total} · ${LEVEL_NAMES[q.level]}`;
    prompt.textContent = q.prompt;
    choices.replaceChildren(...q.choices.map((c, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.k = k;
      b.textContent = choiceLabel(q, c);
      return b;
    }));
    choices.classList.toggle("years", q.kind === "quando");
    feedback.hidden = true;
    el.classList.remove("answered");
    nextEl.textContent = index + 1 < total ? "Domanda successiva" : "Vedi il risultato";
    mode("ask");
    el.scrollTop = 0;
  }

  // Esito della risposta reply alla domanda in corso, con il giudizio res = {right}.
  function reveal(q, reply, res) {
    el.classList.add("answered");
    for (const b of choices.children) {
      const c = q.choices[Number(b.dataset.k)];
      b.disabled = true;
      b.classList.toggle("right", c === q.answer);
      b.classList.toggle("wrong", c === reply && c !== q.answer);
      b.hidden = c !== q.answer && c !== reply;      // restano la risposta giusta e quella data
    }
    outcome.textContent = res.right ? "Giusto." : "Sbagliato.";
    outcome.className = `outcome ${res.right ? "right" : "wrong"}`;
    answerEl.textContent = q.kind === "chi" ? `Governava ${q.answer}.`
      : q.kind === "quando" ? `Si combatté nel ${yearLabel(q.answer)}.`
        : `Si combatté ${REGION_IN[q.answer]}.`;
    source.textContent = q.source.label;
    source.href = q.source.url;
    feedback.hidden = false;
    nextEl.focus({ preventScroll: true });
  }

  // Card finale: emblema, punteggio, titolo e messaggio della fascia, «Rigioca» e «Copia il link di questo quiz».
  function finish(right, total) {
    show();
    current = null;
    const k = band(right, total);
    kicker.textContent = "Quiz";
    $(".emblem").innerHTML = EMBLEMS[k];
    $(".score .got").textContent = right;
    $(".score .total").textContent = total;
    $(".verdict h2").textContent = RESULTS[k].title;
    $(".verdict .msg").textContent = RESULTS[k].msg;
    clearTimeout(copyTimer);
    copyEl.textContent = "Copia il link di questo quiz";
    manual.hidden = true;
    mode("result");
    el.scrollTop = 0;
  }

  // Esito della copia del link: «Link copiato» per un momento, oppure il link da copiare a mano.
  function copied(ok, link) {
    clearTimeout(copyTimer);
    if (ok) {
      copyEl.textContent = "Link copiato";
      copyTimer = setTimeout(() => { copyEl.textContent = "Copia il link di questo quiz"; }, 2500);
      return;
    }
    manual.hidden = false;
    manualInput.value = link;
    manualInput.focus();
    manualInput.select();
  }

  return { show, hide, message, ask: askQuestion, reveal, finish, copied };
}
