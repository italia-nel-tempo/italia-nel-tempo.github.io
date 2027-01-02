// Generatore delle domande del quiz (VERSION = 2, coi link k=1. sulle opere di quiz-v6/): dodici domande in tre livelli di quattro, una per
// famiglia (territori, battaglie, personaggi, meraviglie) in ordine mescolato dal seme. Funzioni pure, senza import:
// gli ingressi stanno in data (i file pronti della pagina) e il seme decide tutto. Lo stesso seme dà lo stesso turno.
//
// Le famiglie e i loro tipi:
//   territori   chi        «A quale stato apparteneva <luogo> nel <anno>?»        quattro stati sopra l'1% dell'Italia di oggi
//   battaglie   quando     «<battaglia>: in che anno si combatté?»        quattro anni
//               dove       «<battaglia>: in quale regione di oggi si combatté?»  quattro regioni
//   personaggi  fatto      un fatto notevole della tabella (quiz-facts.json), domanda e alternative della riga
//               opera      «Quale di queste opere è di <persona>?»        opere di persone della stessa categoria
//               comandante «<battaglia>: chi fra questi comandava lo schieramento «<nome>»?»  solo livello difficile
//               premio     «In che anno <persona> vinse <premio>?»        solo livello difficile
//   meraviglie  evento     «<opera>: a che anno risale <evento>?»         quattro anni
//               comune     «<opera>: in quale comune di oggi si trova?»   quattro comuni, mai se il nome dà la risposta
//
// I livelli per terzi di notorietà (edizioni di Wikipedia): battaglie e meraviglie divise in terzi per langs; territori
// luoghi per livello (città, capoluoghi, un comune qualsiasi). I personaggi no: ai livelli 1 e 2 due volte su tre un fatto
// notevole, altrimenti l'opera più nota; al livello 3 metà fatto notevole, altrimenti altre opere, comandanti, premi.
// Dei fatti notevoli si sorteggia prima la categoria, poi la persona, poi la riga: gli attori non escono più dei papi.
// Un tipo costruito dai dati con meno di KIND_MIN casi non entra.
//
// data = {battles, cities, places, board, states, hand, doubled, people, wonders, facts, range, owners, neighbors,
//         toLonLat}:
//   battles battles.json (con langs, sides, cq); cities cities.json; places places.json; board board.json nella forma
//   letta da data.js (x, z, com, n, italy); states states.json; hand hand-sources.json; doubled doubled.json
//   ([tessera, dal, al, …] dove OHM dà due stati di livello 2 insieme); people people.json; wonders wonders.json (con
//   langs); facts il documento quiz-facts.json ({works, prizes, facts}); range [inizio, fine] dell'arco; owners(t)
//   {state, origin} per tessera all'istante t (o null); neighbors(i) le sei tessere vicine (−1 dove non c'è);
//   toLonLat(x, z) → [lon, lat].
// Domanda: {kind, family, level (0, 1, 2), key, prompt, choices, answer, source: {label, url}, reveal}. Gli anni in
// choices e answer sono numeri, il resto stringhe. reveal: per chi/quando/dove/comandante {t, x, z, card}; per le
// persone (fatto/opera/premio) solo {card: {kind: "h", id: q}}; per le opere della plancia (evento/comune) solo
// {card: {kind: "w", id}}: anno e punto li trova la pagina.

export const VERSION = 2;
export const FAMILIES = ["territori", "battaglie", "personaggi", "meraviglie"];
export const ROUND = 12;
export const YEAR_GAP = [50, 25, 10];        // anni sbagliati lontani almeno tanto dal giusto, per livello
export const YEAR_SPAN = 150;                // … e non più di tanto
export const KIND_MIN = 40;                  // un tipo costruito dai dati sotto tanti casi non entra
export const MIN_SHARE = 0.01;               // «chi»: stati che tengono almeno l'1% dell'Italia di oggi
export const WORK_YEARS = 150;               // «opera»: metà vita entro tanto dalla persona
export const PRIZE_SPAN = 40;                // «premio»: anni sbagliati non più lontani di così, e nella vita adulta della persona
const ADULT = 15;
export const COMMANDER_YEARS = 100;          // «comandante»: battaglie entro tanto
const CHI_TRIES = 200;
const YEAR_TRIES = 200;
const IT_WIKI = "https://it.wikipedia.org/wiki/";
const OHM = "https://www.openhistoricalmap.org/";
const FAMILY_KINDS = {
  territori: ["chi"],
  battaglie: ["quando", "dove"],
  personaggi: ["fatto", "opera", "comandante", "premio"],
  meraviglie: ["evento", "comune"],
};

// "1861" dal 1 d.C. in poi, "216 a.C." prima.
export function yearLabel(t) {
  const a = Math.floor(t);
  return a >= 1 ? String(a) : `${1 - a} a.C.`;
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

export const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Parole di un testo, minuscole e senza accenti (per confrontare ignorando maiuscole e accenti).
const stripAccents = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
export const norm = s => stripAccents(String(s).toLowerCase()).replace(/\s+/g, " ").trim();
const words = text => norm(text).match(/[a-z0-9]+/g) ?? [];

// Il nome senza la precisazione finale tra parentesi, se contiene cifre.
export const bareName = name => name.replace(/\s*\([^()]*\d[^()]*\)\s*$/, "");

// Vero se il nome contiene, per parole intere, il nome della regione o di una sua parte (come nella 3.3): le regioni
// dal nome doppio si dividono a «/» e «-», e di una parte con l'apostrofo conta anche ciò che lo segue.
export function namesRegion(name, region) {
  const w = words(name);
  const parts = region.split(/[/-]/).flatMap(seg => (/['’]/.test(seg) ? [seg, seg.split(/['’]/).at(-1)] : [seg]));
  return parts.map(words).some(p => p.length > 0
    && w.some((_, i) => i + p.length <= w.length && p.every((x, k) => w[i + k] === x)));
}

// Vero se una parola di almeno quattro lettere di uno dei nomi del luogo sta nel nome dell'opera: la domanda
// «in quale comune» si scarta (il nome darebbe la risposta). Conta anche la provincia e la regione.
export function leaksPlace(workName, ...placeNames) {
  const w = new Set(words(workName));
  return placeNames.some(name => words(name).some(x => x.length >= 4 && w.has(x)));
}

// Vero se il nome dell'opera contiene per intero quello del comune: parole corte (Forte di San Leo, San Leo) o un pezzo
// di parola (Abbazia di Montecassino, Cassino).
function spells(workName, comune) {
  const name = words(workName).join(" "), place = words(comune).join(" ");
  return ` ${name} `.includes(` ${place} `) || (place.length >= 5 && name.includes(place));
}

// Il nome di un'opera senza la precisazione finale tra parentesi: «Palazzo Ducale (Urbino)» → «palazzo ducale».
const plainName = name => norm(name.replace(/\s*\([^()]*\)\s*$/, ""));

// Vero se il titolo richiama il nome della persona: una parola che comincia con le stesse cinque lettere di una del nome.
export function namesPerson(title, name) {
  const stems = new Set(words(name).filter(x => x.length >= 5).map(x => x.slice(0, 5)));
  return words(title).some(x => stems.has(x.slice(0, 5)));
}

// Titoli che non bastano a dire di chi è un'opera, mai come risposta sbagliata: soggetti dipinti da molti, edifici con più
// architetti, titoli messi in musica o scritti da più autori.
const SHARED = new RegExp("^(annunciazion|pieta|san |santa |sant|santi |madonn|vergine|adorazion|crocifission|ritratto|"
  + "autoritratto|resurrezion|deposizion|battesimo|ultima cena|cena |sacra|nativita|trinita|david|giuditta|cristo|visitazion|"
  + "assunzion|maesta|cappella|chiesa|basilica|cattedrale|duomo|palazz|villa|piazza|teatro|gran teatro|torre|castello|stadio|"
  + "museo|galleria|polittico|trittico|pala |nozze|strage|martirio|trasfigurazion|apparizion|miracolo|incoronazion|natura morta|"
  + "venere|amore e psiche|canal grande|battaglia|sinfonia|concert|sonat|requiem|messa|stabat|dies irae|quintetto|quartetto|"
  + "medea|euridice|orfeo|l.orfeo|fabula di orfeo|griselda|turandot|sofonisba|saul|didone|storie di |ebbrezza|tebaide|lettere|epistol|satire|rime|poesie|odissea)");
const shared = title => SHARED.test(norm(title));

// Titolo come si legge fra le scelte: con la maiuscola.
export const titled = title => title.charAt(0).toUpperCase() + title.slice(1);

// Fonte https: la voce di Wikipedia in italiano col suo titolo, o la pagina citata col suo host.
function fonteSource(url) {
  if (typeof url !== "string" || !url.startsWith("https://")) return null;
  let u;
  try { u = new URL(url); } catch { return null; }
  if (u.host === "it.wikipedia.org" && u.pathname.startsWith("/wiki/"))
    return { label: `voce «${decodeURIComponent(u.pathname.slice(6)).replaceAll("_", " ")}» di Wikipedia in italiano`, url };
  return { label: `fonte citata (${u.host})`, url };
}

const LINKS = ["it.wikipedia.org", "www.wikidata.org"];
function sourceLink(url) {
  if (typeof url !== "string") return false;
  const host = LINKS.find(h => url.startsWith(`https://${h}/wiki/`));
  if (!host) return false;
  let u;
  try { u = new URL(url); } catch { return false; }
  return u.protocol === "https:" && u.host === host && !u.username && !u.password && u.pathname.startsWith("/wiki/");
}
function battleSource(b) {
  if (!sourceLink(b.url)) return null;
  return { label: b.url.startsWith(IT_WIKI) ? `voce «${b.name}» di Wikipedia in italiano` : `elemento ${b.q} di Wikidata`,
    url: b.url };
}

// Dati derivati una volta per data (WeakMap): terzi di notorietà, luoghi del «chi», anni buoni, regioni, personaggi,
// opere, fatti, comandanti, premi, meraviglie.
const derived = new WeakMap();
function prep(data) {
  let p = derived.get(data);
  if (p) return p;
  const { board, places, range } = data;
  const thirds = list => {
    const n = list.length, cut = [Math.round(n / 3), Math.round(2 * n / 3)];
    return [list.slice(0, cut[0]), list.slice(cut[0], cut[1]), list.slice(cut[1])];
  };
  const ranked = data.battles.slice().sort((a, b) => (b.langs ?? 0) - (a.langs ?? 0) || (a.q < b.q ? -1 : a.q > b.q ? 1 : 0));
  const yearsByName = new Map();
  for (const b of data.battles) {
    const k = bareName(b.name);
    if (!yearsByName.has(k)) yearsByName.set(k, new Set());
    yearsByName.get(k).add(Math.floor(b.t));
  }
  const italy = [];
  for (let i = 0; i < board.com.length; i++) if (board.com[i] >= 0) italy.push(i);
  // Vicini in piano (n·6), letti una volta: il «chi» li scorre senza allocare a ogni domanda.
  const adj = new Int32Array(board.n * 6);
  for (let i = 0; i < board.n; i++) {
    const nb = data.neighbors(i);
    for (let e = 0; e < 6; e++) adj[i * 6 + e] = nb[e];
  }
  const doubled = new Map();
  const spans = data.doubled ?? [];
  for (let k = 0; k + 2 < spans.length; k += 3) {
    if (!doubled.has(spans[k])) doubled.set(spans[k], []);
    doubled.get(spans[k]).push([spans[k + 1], spans[k + 2]]);
  }
  const city = c => ({ kind: "p", id: c.hex, tile: c.hex, name: c.name, from: typeof c.t0 === "number" ? c.t0 : -Infinity });
  const comunePlace = c => ({ kind: "c", id: c, tile: places.comuni[c][3], name: places.comuni[c][0], from: -Infinity });
  const regionOf = c => places.province[places.comuni[c][2]][2];
  const near = new Map();
  for (const i of italy) {
    const a = regionOf(board.com[i]);
    for (let e = 0; e < 6; e++) {
      const j = adj[i * 6 + e];
      if (j < 0 || board.com[j] < 0) continue;
      const b = regionOf(board.com[j]);
      if (b === a) continue;
      if (!near.has(a)) near.set(a, new Set());
      near.get(a).add(b);
    }
  }
  // Anni con almeno quattro stati sopra l'1%: il «chi» sceglie fra questi, così non prova anni impossibili.
  const lo = Math.ceil(range[0]), hi = Math.floor(range[1] - 0.5);
  const min = MIN_SHARE * italy.length;
  const goodYears = [], bigByYear = new Map();
  for (let year = lo; year <= hi; year++) {
    const o = data.owners(year + 0.5);
    if (!o) continue;
    const count = new Map();
    for (const i of italy) if (o.state[i]) count.set(o.state[i], (count.get(o.state[i]) ?? 0) + 1);
    const big = [...count].filter(([, k]) => k >= min).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([s]) => s);
    if (big.length >= 4) { goodYears.push(year); bigByYear.set(year, big); }
  }
  // Personaggi, opere, fatti, comandanti, premi. data.facts è il documento quiz-facts.json (works, prizes, facts).
  const qf = data.facts ?? {};
  const workRows = qf.works ?? [], prizeRows = qf.prizes ?? [], factRows = qf.facts ?? [];
  const person = new Map(data.people.map(x => [x.q, x]));
  const mid = x => (x.born.t + x.died.t) / 2;
  const worksByPerson = new Map(), worksByCat = new Map();
  for (const w of workRows) {
    if (!worksByPerson.has(w.p)) worksByPerson.set(w.p, []);
    worksByPerson.get(w.p).push(w);
    const cat = person.get(w.p)?.category;
    if (cat) {
      if (!worksByCat.has(cat)) worksByCat.set(cat, []);
      worksByCat.get(cat).push({ w, mid: mid(person.get(w.p)) });
    }
  }
  for (const ws of worksByPerson.values()) ws.sort((a, b) => (b.langs ?? 0) - (a.langs ?? 0) || (a.q < b.q ? -1 : 1));
  // Le persone in terzi secondo la notorietà della loro opera più nota.
  const fame = q => worksByPerson.get(q)[0].langs ?? 0;
  const holderTiers = thirds([...worksByPerson.keys()].filter(q => person.has(q)).sort((a, b) => fame(b) - fame(a) || (a < b ? -1 : 1)));
  // fatti[level] = categoria → persona → indici nella lista facts
  const factsAt = [new Map(), new Map(), new Map()];
  factRows.forEach((f, index) => {
    const cat = person.get(f.p)?.category;
    if (!cat || f.level < 1 || f.level > 3) return;
    const byCat = factsAt[f.level - 1];
    if (!byCat.has(cat)) byCat.set(cat, new Map());
    const byPerson = byCat.get(cat);
    if (!byPerson.has(f.p)) byPerson.set(f.p, []);
    byPerson.get(f.p).push(index);
  });
  const pairs = [], commandersByBattle = new Map(), battleSides = new Map();
  const known = new Set(person.keys());
  for (const b of data.battles) {
    const sides = (b.sides ?? []).map(s => new Set((s.cq ?? []).filter(q => known.has(q))));
    battleSides.set(b.q, sides);
    const all = new Set();
    sides.forEach((set, i) => { for (const q of set) { pairs.push({ b, side: i, p: q }); all.add(q); } });
    if (all.size) commandersByBattle.set(b.q, { t: b.t, commanders: all });
  }
  const prizesByPerson = new Map();
  for (const r of prizeRows) {
    if (!prizesByPerson.has(r.p)) prizesByPerson.set(r.p, []);
    prizesByPerson.get(r.p).push(r);
  }
  const enabled = {
    opere: workRows.length >= KIND_MIN,
    premi: prizeRows.length >= KIND_MIN,
    comandanti: pairs.length >= KIND_MIN,
  };
  // Meraviglie per terzi di notorietà; comuni candidati per le risposte sbagliate (capoluoghi e comuni delle opere).
  const wRanked = data.wonders.slice().sort((a, b) => (b.langs ?? 0) - (a.langs ?? 0) || (a.id < b.id ? -1 : 1));
  const wonderComuni = new Set(data.wonders.map(w => w.comune));
  const capoluoghi = places.capoluoghi ?? [];
  const sameName = new Map();                // nome senza precisazione → i comuni delle opere che lo portano
  for (const w of data.wonders) {
    const n = plainName(w.name);
    if (!sameName.has(n)) sameName.set(n, new Set());
    sameName.get(n).add(w.comune);
  }
  const wrongComuni = [...new Set([...capoluoghi, ...wonderComuni])];
  p = {
    tiers: thirds(ranked), yearsByName, italy, adj, bordersCache: new Map(), doubled, lo, hi,
    places: [data.cities.filter(c => c.hex >= 0 && board.com[c.hex] >= 0).map(city), capoluoghi.map(comunePlace)],
    comunePlace, names: new Map(data.states.states.map(s => [s.id, s.name])),
    bigByYear, goodYears, regions: [...new Set(places.province.map(row => row[2]))].sort(), regionOf, near,
    person, mid, worksByPerson, worksByCat, holderTiers, factsAt, factRows, pairs, commandersByBattle, battleSides, prizesByPerson,
    enabled, wonderTiers: thirds(wRanked), wrongComuni, sameName,
  };
  derived.set(data, p);
  return p;
}

// Stati che a t confinano con s sulle tessere d'Italia: almeno una tessera dell'uno vicina di una dell'altro.
// Scorre il piano dei vicini (niente allocazioni) e tiene il risultato per (anno, stato).
function borders(p, state, s, year) {
  const ck = `${year}:${s}`;
  if (p.bordersCache.has(ck)) return p.bordersCache.get(ck);
  const out = new Set(), adj = p.adj;
  for (const i of p.italy) {
    if (state[i] !== s) continue;
    const at = i * 6;
    for (let e = 0; e < 6; e++) {
      const j = adj[at + e];
      if (j >= 0 && state[j] && state[j] !== s) out.add(state[j]);
    }
  }
  p.bordersCache.set(ck, out);
  return out;
}

// Fonte dell'attribuzione del «chi»: la carta di OpenHistoricalMap (origine 1, solo dopo Cristo) o la riga «certa»
// della tabella a mano (origine 2). null se non c'è.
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

// Mai come scelta sbagliata: molti stati ne facevano parte.
const EMPIRE = "Sacro Romano Impero";

function chi(level, data, rng, used) {
  const p = prep(data), { board, places } = data;
  const pool = p.places[level];
  if (level < 2 && !pool.length) return null;
  if (!p.goodYears.length) return null;
  for (let k = 0; k < CHI_TRIES; k++) {
    const place = level < 2 ? pick(pool, rng) : p.comunePlace(Math.floor(rng() * places.comuni.length));
    const year = pick(p.goodYears, rng), t = year + 0.5;
    if (!(place.tile >= 0) || t < place.from) continue;
    if ((p.doubled.get(place.tile) ?? []).some(([a, b]) => a <= t && t < b)) continue;
    const key = `chi:${place.kind}${place.id}:${year}`;
    if (used.keys.has(key)) continue;
    const o = data.owners(t);
    if (!o) continue;
    const s = o.state[place.tile], origin = o.origin[place.tile];
    if (!s || (origin !== 1 && origin !== 2)) continue;
    const big = p.bigByYear.get(year);
    const right = p.names.get(s);
    const others = [...new Map(big.filter(x => x !== s && p.names.get(x) !== right && p.names.get(x) !== EMPIRE).map(x => [p.names.get(x), x])).values()];
    if (others.length < 3) continue;
    const near = borders(p, o.state, s, year);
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
    const x = board.x[place.tile], z = board.z[place.tile];
    return {
      kind: "chi", level, key, prompt: `A quale stato apparteneva ${place.name} nel ${yearLabel(t)}?`,
      choices: shuffle([right, ...wrong.map(x => p.names.get(x))], rng), answer: right, source,
      reveal: { t, x, z, card: place.kind === "c" ? { kind: "c", id: place.id } : { kind: "t", id: [x, z] } },
    };
  }
  return null;
}

const usable = (b, kind, used) => !used.keys.has(`${kind}:${b.q}`) && !used.battles.has(b.q) && battleSource(b);
const battleReveal = b => ({ t: b.t, x: b.x, z: b.z, card: { kind: "b", id: b.q } });

// Tre anni sbagliati a distanza YEAR_GAP[level]…YEAR_SPAN dal giusto, dentro l'arco e fuori da `avoid`.
function wrongYears(answer, level, lo, hi, avoid, rng) {
  const gap = YEAR_GAP[level], years = new Set();
  for (let k = 0; k < YEAR_TRIES && years.size < 3; k++) {
    const d = gap + Math.floor(rng() * (YEAR_SPAN - gap + 1)), y = rng() < 0.5 ? answer - d : answer + d;
    if (y >= lo && y <= hi && y !== answer && !avoid.has(y)) years.add(y);
  }
  return years.size === 3 ? [...years] : null;
}

function quando(level, data, rng, used) {
  const p = prep(data);
  const list = p.tiers[level].filter(b => b.url.startsWith(IT_WIKI) && !/\d/.test(bareName(b.name)));
  for (const b of shuffle(list, rng)) {
    if (!usable(b, "quando", used)) continue;
    const a = Math.floor(b.t), twins = p.yearsByName.get(bareName(b.name));
    const wrong = wrongYears(a, level, p.lo, p.hi, twins, rng);
    if (!wrong) continue;
    return { kind: "quando", level, key: `quando:${b.q}`, battle: b.q, prompt: `${bareName(b.name)}: in che anno si combatté?`,
      choices: [a, ...wrong].sort((x, y) => x - y), answer: a, source: battleSource(b), reveal: battleReveal(b) };
  }
  return null;
}

// Il nome della battaglia con il suo anno: molte hanno lo stesso nome.
const datedName = b => `${bareName(b.name)} (${yearLabel(b.t)})`;

function dove(level, data, rng, used) {
  const p = prep(data);
  const list = p.tiers[level].filter(b => !b.naval && b.comune >= 0 && !p.regions.some(r => namesRegion(bareName(b.name), r)));
  for (const b of shuffle(list, rng)) {
    if (!usable(b, "dove", used)) continue;
    const right = p.regionOf(b.comune), near = p.near.get(right) ?? new Set();
    const others = p.regions.filter(r => r !== right);
    let wrong;
    if (level === 0) wrong = shuffle(others.filter(r => !near.has(r)), rng).slice(0, 3);
    else if (level === 1) wrong = shuffle(others, rng).slice(0, 3);
    else wrong = [...shuffle(others.filter(r => near.has(r)), rng), ...shuffle(others.filter(r => !near.has(r)), rng)].slice(0, 3);
    if (wrong.length < 3) continue;
    return { kind: "dove", level, key: `dove:${b.q}`, battle: b.q, prompt: `${datedName(b)}: in quale regione di oggi si combatté?`,
      choices: shuffle([right, ...wrong], rng), answer: right, source: battleSource(b), reveal: battleReveal(b) };
  }
  return null;
}

// La scheda del personaggio: anno e punto li trova la pagina con le regole dei pannelli.
const personReveal = person => ({ card: { kind: "h", id: person.q } });

function fatto(level, data, rng, used) {
  const p = prep(data), byCat = p.factsAt[level];
  if (!byCat.size) return null;
  const cats = [...byCat.keys()];
  for (let k = 0; k < CHI_TRIES; k++) {
    const cat = pick(cats, rng), byPerson = byCat.get(cat);
    const persons = [...byPerson.keys()].filter(q => !used.persons.has(q));
    if (!persons.length) continue;
    const q = pick(persons, rng), indices = byPerson.get(q).filter(i => !used.keys.has(`fatto:${q}:${i}`));
    if (!indices.length) continue;
    const index = pick(indices, rng), f = p.factRows[index], person = p.person.get(q);
    const others = shuffle(f.others, rng).slice(0, 3);
    const choices = shuffle([f.answer, ...others], rng);
    if (new Set(choices.map(norm)).size !== 4) continue;
    const source = fonteSource(f.url);
    if (!source) continue;
    return { kind: "fatto", level, key: `fatto:${q}:${index}`, person: q, prompt: f.prompt, choices, answer: f.answer,
      source, reveal: personReveal(person), after: f.after };
  }
  return null;
}

function opera(level, data, rng, used) {
  const p = prep(data);
  if (!p.enabled.opere) return null;
  const holders = (level < 2 ? p.holderTiers[level] : p.holderTiers.flat()).filter(q => !used.persons.has(q));
  if (!holders.length) return null;
  for (let k = 0; k < CHI_TRIES; k++) {
    const q = pick(holders, rng), person = p.person.get(q), ws = p.worksByPerson.get(q);
    const work = level < 2 ? ws[0] : pick(ws, rng);
    if (used.works.has(work.q) || namesPerson(work.title, person.name)) continue;
    const key = `opera:${q}:${work.q}`;
    if (used.keys.has(key)) continue;
    const myWorks = new Set(ws.map(w => w.q)), myTitles = new Set(ws.map(w => norm(w.title)));
    const pool = (p.worksByCat.get(person.category) ?? []).filter(({ w, mid }) =>
      w.p !== q && !myWorks.has(w.q) && !(w.authors ?? []).includes(q) && Math.abs(mid - p.mid(person)) <= WORK_YEARS
      && !used.works.has(w.q) && !shared(w.title) && !namesPerson(w.title, p.person.get(w.p).name));
    const byTitle = new Map();
    for (const { w } of shuffle(pool, rng)) {
      const t = norm(w.title);
      if (t && !myTitles.has(t) && !byTitle.has(t)) byTitle.set(t, titled(w.title));
      if (byTitle.size === 3) break;
    }
    if (byTitle.size < 3) continue;
    const source = fonteSource(work.url);
    if (!source) continue;
    return { kind: "opera", level, key, person: q, work: work.q, prompt: `Quale di queste opere è di ${person.name}?`,
      choices: shuffle([titled(work.title), ...byTitle.values()], rng), answer: titled(work.title), source,
      reveal: personReveal(person) };
  }
  return null;
}

// Nomi che la voce mette fra i comandanti ma che non comandavano allo scontro (battaglia:schieramento:persona).
const ABSENT = new Set([
  "Q2632506:1:Q36456",     // Taranto 209 a.C.: Annibale accorse a città già presa
  "Q63468:0:Q203534",     // Pavia 1525: Pedro de Valdivia era un soldato
  "Q63468:0:Q80847",     // Pavia 1525: il futuro duca d'Alba aveva diciassette anni
]);

function comandante(level, data, rng, used) {
  const p = prep(data);
  if (level !== 2 || !p.enabled.comandanti) return null;
  const candidates = p.pairs.filter(({ b, p: q }) => !used.battles.has(b.q) && !used.persons.has(q));
  for (const { b, side, p: q } of shuffle(candidates, rng)) {
    const key = `comandante:${b.q}:${side}:${q}`;
    if (used.keys.has(key) || ABSENT.has(`${b.q}:${side}:${q}`)) continue;
    if (b.sides[0].names.join() === b.sides[1]?.names.join()) continue;          // due parti con lo stesso nome
    const person = p.person.get(q), sides = p.battleSides.get(b.q);
    const sameSide = sides[side] ?? new Set();
    const both = new Set([...(sides[0] ?? [])].filter(x => (sides[1] ?? new Set()).has(x)));
    if (both.has(q)) continue;
    // un comandante senza voce collegata si riconosce dal nome scritto nel riquadro
    const written = new Set(words((b.sides[side].commanders ?? []).join(" ")));
    const wrong = new Map();
    for (const { t, commanders } of p.commandersByBattle.values()) {
      if (Math.abs(t - b.t) > COMMANDER_YEARS) continue;
      for (const c of commanders) {
        if (c === q || sameSide.has(c) || both.has(c) || used.persons.has(c)) continue;
        const name = p.person.get(c)?.name;
        if (name && norm(name) !== norm(person.name) && !words(name).some(x => x.length >= 5 && written.has(x))) wrong.set(norm(name), name);
      }
    }
    if (wrong.size < 3) continue;
    const source = battleSource(b);
    if (!source) continue;
    const sideName = b.sides[side].names.join(", ");
    return { kind: "comandante", level, key, person: q, battle: b.q,
      prompt: `${datedName(b)}: chi fra questi comandava lo schieramento «${sideName}»?`,
      choices: shuffle([person.name, ...shuffle([...wrong.values()], rng).slice(0, 3)], rng), answer: person.name,
      source, reveal: battleReveal(b) };
  }
  return null;
}

function premio(level, data, rng, used) {
  const p = prep(data);
  if (level !== 2 || !p.enabled.premi) return null;
  const holders = [...p.prizesByPerson.keys()].filter(q => !used.persons.has(q));
  if (!holders.length) return null;
  for (let k = 0; k < CHI_TRIES; k++) {
    const q = pick(holders, rng), person = p.person.get(q);
    const rows = p.prizesByPerson.get(q).filter(r => !used.keys.has(`premio:${q}:${r.prize}`));
    if (!rows.length) continue;
    const r = pick(rows, rng);
    const from = Math.max(p.lo, Math.floor(person.born.t) + ADULT, r.year - PRIZE_SPAN, r.since), to = Math.min(p.hi, r.year + PRIZE_SPAN, Math.max(r.year, Math.floor(person.died.t)));
    const wrong = wrongYears(r.year, level, from, to, new Set([r.year]), rng);
    if (!wrong) continue;
    const source = fonteSource(r.url);
    if (!source) continue;
    return { kind: "premio", level, key: `premio:${q}:${r.prize}`, person: q,
      prompt: `In che anno ${person.name} vinse ${r.name}?`,
      choices: [r.year, ...wrong].sort((x, y) => x - y), answer: r.year, source,
      reveal: personReveal(person) };
  }
  return null;
}

// Meraviglie di cui le fonti danno una data incerta: non se ne chiede l'anno. VAGUE è per le 57 opere congelate del
// quiz-v6 (senza il campo circa); per le altre la regola legge il campo circa di wonders.json (V7.3).
const VAGUE = new Set(["tempio-di-nettuno-a-paestum", "tempio-della-concordia-ad-agrigento", "grotta-di-cocceio", "arena-di-verona", "porto-di-civitavecchia", "pantheon", "ponte-dell-ammiraglio", "castel-del-monte", "torre-di-pisa"]);

const EVENT_ARTICLE = event => (/^[aeiou]/i.test(event) ? "l'" : "la ");

function evento(level, data, rng, used) {
  const p = prep(data);
  for (const w of shuffle(p.wonderTiers[level], rng)) {
    if (VAGUE.has(w.id) || w.circa || used.wonders.has(w.id) || used.keys.has(`evento:${w.id}`)) continue;
    const a = Math.floor(w.t);
    const avoid = new Set([a]);
    for (const l of w.lost ?? []) { avoid.add(Math.floor(l.from)); if (l.to != null) avoid.add(Math.floor(l.to)); }
    const wrong = wrongYears(a, level, p.lo, p.hi, avoid, rng);
    if (!wrong) continue;
    const source = fonteSource(w.source);
    if (!source) continue;
    return { kind: "evento", level, key: `evento:${w.id}`, wonder: w.id, prompt: `${w.name}: a che anno risale ${EVENT_ARTICLE(w.event)}${w.event}?`,
      choices: [a, ...wrong].sort((x, y) => x - y), answer: a, source,
      reveal: { card: { kind: "w", id: w.id } } };
  }
  return null;
}

// Opere lunghe o di confine, che possono toccare più comuni: non si chiede in quale si trovano.
const LONG = new Set(["strada", "ferrovia", "canale", "acquedotto", "galleria", "ponte", "diga"]);

function comune(level, data, rng, used) {
  const p = prep(data), { places } = data;      // mai fra le scelte sbagliate un comune con un'opera dallo stesso nome
  for (const w of shuffle(p.wonderTiers[level], rng)) {
    if (LONG.has(w.kind) || used.wonders.has(w.id) || used.keys.has(`comune:${w.id}`)) continue;
    const c = w.comune, prov = places.comuni[c][2], right = places.comuni[c][0];
    const region = places.province[prov][2], provName = places.province[prov][1];
    if (leaksPlace(w.name, right, provName, region) || spells(w.name, right)) continue;
    const wrong = new Map(), twins = p.sameName.get(plainName(w.name));
    for (const cc of shuffle(p.wrongComuni, rng)) {
      if (twins.has(cc) || places.comuni[cc][2] === prov) continue;
      const name = places.comuni[cc][0];
      if (leaksPlace(w.name, name, places.province[places.comuni[cc][2]][1], places.province[places.comuni[cc][2]][2])) continue;
      const n = norm(name);
      if (n !== norm(right) && !wrong.has(n)) wrong.set(n, name);
      if (wrong.size === 3) break;
    }
    if (wrong.size < 3) continue;
    const source = fonteSource(w.point || w.url);
    if (!source) continue;
    return { kind: "comune", level, key: `comune:${w.id}`, wonder: w.id,
      prompt: `${w.name}: in quale comune di oggi si trova?`,
      choices: shuffle([right, ...wrong.values()], rng), answer: right, source,
      reveal: { card: { kind: "w", id: w.id } } };
  }
  return null;
}

const MAKERS = { chi, quando, dove, fatto, opera, comandante, premio, evento, comune };
// La famiglia di ogni tipo, per il campo family della domanda.
const KIND_FAMILY = { chi: "territori", quando: "battaglie", dove: "battaglie", fatto: "personaggi",
  opera: "personaggi", comandante: "personaggi", premio: "personaggi", evento: "meraviglie", comune: "meraviglie" };

// Il tipo dei personaggi al livello: due volte su tre un fatto (livelli 1-2), metà (livello 3); il resto come da piano.
function personKind(level, rng, avail) {
  const r = rng();
  if (level < 2) {
    if (r < 2 / 3 && avail.fatto) return "fatto";
    if (avail.opera) return "opera";
    return avail.fatto ? "fatto" : null;
  }
  if (r < 0.5 && avail.fatto) return "fatto";
  const rest = ["opera", "comandante", "premio"].filter(k => avail[k]);
  return rest.length ? pick(rest, rng) : (avail.fatto ? "fatto" : null);
}

// Una domanda del tipo kind al livello level, o null.
export function makeQuestion(kind, level, data, rng, used) {
  const q = MAKERS[kind](level, data, rng, used);
  if (q) q.family = KIND_FAMILY[kind];
  return q;
}

function availableKinds(family, level, data, used) {
  const p = prep(data);
  const avail = {};
  for (const kind of FAMILY_KINDS[family]) {
    if (kind === "chi") avail[kind] = p.goodYears.length > 0 && (level === 2 || p.places[level].length > 0);
    else if (kind === "quando" || kind === "dove") avail[kind] = p.tiers[level].length > 0;
    else if (kind === "fatto") avail[kind] = p.factsAt[level].size > 0;
    else if (kind === "opera") avail[kind] = p.enabled.opere && p.worksByPerson.size > 0;
    else if (kind === "comandante") avail[kind] = level === 2 && p.enabled.comandanti && p.pairs.length > 0;
    else if (kind === "premio") avail[kind] = level === 2 && p.enabled.premi && p.prizesByPerson.size > 0;
    else if (kind === "evento" || kind === "comune") avail[kind] = p.wonderTiers[level].length > 0;
  }
  return avail;
}

// Un turno di dodici domande: tre livelli di quattro, una domanda per famiglia in ordine mescolato; nella famiglia il
// tipo si sorteggia fra quelli con casi a quel livello (i personaggi con le quote del piano). Nessuna battaglia, persona,
// opera o meraviglia due volte nel turno come soggetto. Un tipo impossibile lo sostituisce un altro della famiglia, o
// un'altra famiglia, così il turno resta di dodici.
export function makeRound(data, seed) {
  const rng = makeRng(seed);
  const used = { keys: new Set(), battles: new Set(), persons: new Set(), works: new Set(), wonders: new Set() };
  const out = [];
  const note = q => {
    q.family = KIND_FAMILY[q.kind];
    used.keys.add(q.key);
    if (q.battle) used.battles.add(q.battle);
    if (q.person) used.persons.add(q.person);
    if (q.work) used.works.add(q.work);
    if (q.wonder) used.wonders.add(q.wonder);
    out.push(q);
  };
  const tryFamily = (family, level) => {
    const avail = availableKinds(family, level, data, used);
    let order;
    if (family === "personaggi") {
      const first = personKind(level, rng, avail);
      order = first ? [first, ...shuffle(FAMILY_KINDS[family].filter(k => k !== first && avail[k]), rng)] : [];
    } else {
      order = shuffle(FAMILY_KINDS[family].filter(k => avail[k]), rng);
    }
    for (const kind of order) {
      const q = MAKERS[kind](level, data, rng, used);
      if (q) { note(q); return true; }
    }
    return false;
  };
  for (let level = 0; level < 3; level++) {
    const families = shuffle(FAMILIES, rng), done = new Set();
    for (const family of families) if (tryFamily(family, level)) done.add(family);
    for (const family of families) {
      if (done.has(family)) continue;
      for (const other of shuffle(FAMILIES.filter(f => f !== family), rng)) {
        if (tryFamily(other, level)) { done.add(family); break; }
      }
    }
  }
  return out;
}