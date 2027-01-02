// Schede, riquadro e ricerca (solo DOM): la scheda della battaglia, con le frecce per scorrere le
// battaglie della stessa tessera, i contendenti con i comandanti e l'esito del riquadro della voce, e
// in fondo le meraviglie che sorgono sulla stessa tessera; la scheda della meraviglia, con i periodi in cui l'opera
// non c'era e, su una tessera con più opere, i loro nomi e le frecce per scorrerle; la scheda del luogo, con chi l'ha
// governato e le battaglie vicine; il riquadro della tessera sotto il puntatore; la casella della ricerca di comuni e
// opere con i candidati; la scheda del personaggio, con l'emblema della categoria, nascita e morte, le battaglie
// comandate sulla plancia. Nomi di battaglie, guerre, persone, comuni e stati e i testi vengono da fonti esterne: entrano
// solo come testo, e il link si mostra solo verso la voce di Wikipedia in italiano o l'elemento
// di Wikidata.
import { NO_OUTCOME } from "./battle/script.js";
import { formatDate, yearLabel } from "./time.js";
import { lostAt, wonderYear } from "./marvels.js";
import { CATEGORIES, LIFE_COLORS, dateLabel, displayName } from "./people.js";
import { normalize } from "./search.js";
import { CATEGORY_EMBLEMS } from "./emblems.js";

const WONDER_TEXT = "Testo: Wikipedia in italiano, CC BY-SA 4.0 · ", WONDER_YEAR = " · Anno: tabella dell'autore";

export const SOURCES = {
  withText: "Dati: Wikidata, CC0 · Testo: Wikipedia in italiano, CC BY-SA 4.0",
  dataOnly: "Dati: Wikidata, CC0",
  // la meraviglia senza punto rappresentativo: le coordinate sono quelle dell'elemento di Wikidata della voce
  wonder: `${WONDER_TEXT}Coordinate: Wikidata, CC0${WONDER_YEAR}`,
  // il personaggio con categoria, luoghi e date tutti da Wikidata (personSources)
  person: "Testo: Wikipedia in italiano, CC BY-SA 4.0 · Date, luoghi, occupazioni e cariche: Wikidata, CC0 · Categoria: tabella dell'autore",
};

// Elenco in italiano: «a», «a e b», «a, b e c».
const listing = parts => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} e ${parts.at(-1)}`);
const upper = s => s.charAt(0).toUpperCase() + s.slice(1);

// Riga delle fonti della scheda del personaggio p di people.json: date sempre da Wikidata; i luoghi da Wikidata, salvo
// quello con src "bio" (dal {{Bio}} della voce: «Luogo di nascita», «Luogo di morte»); occupazioni e cariche da Wikidata, o
// l'«Attività» del {{Bio}} quando la categoria viene da lì (cat_src "bio"). Tutto da Wikidata: SOURCES.person.
export function personSources(p) {
  const bornBio = p.born?.src === "bio", diedBio = p.died?.src === "bio", catBio = p.cat_src === "bio";
  const places = !bornBio && !diedBio ? ["luoghi"] : [...(bornBio ? [] : ["luogo di nascita"]), ...(diedBio ? [] : ["luogo di morte"])];
  const wikidata = ["Date", ...places, ...(catBio ? [] : ["occupazioni", "cariche"])];
  const bio = [...(catBio ? ["attività"] : []), ...(bornBio ? ["luogo di nascita"] : []), ...(diedBio ? ["luogo di morte"] : [])];
  return ["Testo: Wikipedia in italiano, CC BY-SA 4.0", `${listing(wikidata)}: Wikidata, CC0`,
    ...(bio.length ? [`${upper(listing(bio))}: Wikipedia in italiano`] : []), "Categoria: tabella dell'autore"].join(" · ");
}

// Data di una nascita o di una morte alla precisione che si sa: giorno, mese o anno con formatDate; decennio e secolo
// con dateLabel di people.js («anni 1170», «XII secolo»). Con «circa» in coda («1240 circa») se Wikidata dice
// approssimata la data (ev.circa).
const lifeDate = ev => (ev.prec === "decade" || ev.prec === "century" ? dateLabel(ev) : formatDate(ev.ymd, ev.prec))
  + (ev.circa ? " circa" : "");

// Righe della scheda del personaggio p di people.json, nell'ordine: categoria, nome (displayName fra le persone di
// all: gli omonimi con gli anni), «Nascita: <luogo>, <data>», «Morte: <luogo>, <data>» (senza luogo solo la data),
// testo della voce. Nessuna riga vuota.
export function personRows(p, all = []) {
  const event = (what, ev) => {
    const place = typeof ev.place === "string" ? ev.place.trim() : "";
    return `${what}: ${place ? `${place}, ` : ""}${lifeDate(ev)}`;
  };
  const rows = [
    ["category", CATEGORIES[p.category]],
    ["name", displayName(p, all)],
    ["born", event("Nascita", p.born)],
    ["died", event("Morte", p.died)],
    ["text", p.text],
  ];
  return rows.filter(([, text]) => typeof text === "string" && text.trim() !== "").map(([cls, text]) => ({ cls, text }));
}

// Indirizzi che battles.json può contenere: la voce in italiano, oppure l'elemento di Wikidata
// per le battaglie che la voce non ce l'hanno.
const LINKS = [
  { host: "it.wikipedia.org", path: "/wiki/", label: "Leggi la voce su Wikipedia" },
  { host: "www.wikidata.org", path: "/wiki/", label: "Leggi l'elemento su Wikidata" },
];

// {href, label} del link della scheda, null se l'indirizzo non è uno di quelli ammessi.
export function sourceLink(url) {
  if (typeof url !== "string") return null;
  for (const l of LINKS) {
    if (!url.startsWith(`https://${l.host}${l.path}`)) continue;
    let u;
    try { u = new URL(url); } catch { return null; }
    if (u.protocol !== "https:" || u.host !== l.host || u.username || u.password || !u.pathname.startsWith(l.path)) return null;
    return { href: u.href, label: l.label };
  }
  return null;
}

// Salerno: la voce si contraddice sulla colonia romana, e l'anno viene da Livio (XXXIV, 45) nell'edizione di The Latin
// Library. È la sola fonte di una fondazione fuori da Wikipedia in italiano.
const LIVY_FOUNDING = new Map([["Salerno", "https://www.thelatinlibrary.com/livy/liv.34.shtml"]]);
const LIVY = /^https:\/\/www\.thelatinlibrary\.com\/livy\/liv\.(\d+)\.shtml$/;

// Il libro di Livio, in numeri romani, se url è la fonte della fondazione della città name in LIVY_FOUNDING; se no null.
export function livyBook(name, url) {
  return LIVY_FOUNDING.get(name) === url ? roman(Number(LIVY.exec(url)[1])) : null;
}

// Numero romano di n (1–3999).
function roman(n) {
  const marks = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of marks) while (n >= v) { out += s; n -= v; }
  return out;
}

// {href, label} del link alla pagina che dà l'anno di una meraviglia (what = "dell'anno") o la data di
// fondazione della città city: una voce di Wikipedia in italiano o in inglese, o per Salerno il libro di Livio
// (livyBook); null per ogni altro indirizzo.
export function yearSource(url, what = "dell'anno", city = null) {
  if (typeof url !== "string") return null;
  const book = livyBook(city, url);
  if (book) return { href: url, label: `Fonte ${what}: Livio, libro ${book} (The Latin Library)` };
  let u;
  try { u = new URL(url); } catch { return null; }
  const lang = { "it.wikipedia.org": "in italiano", "en.wikipedia.org": "in inglese" }[u.host];
  if (u.protocol !== "https:" || !lang || u.username || u.password || !u.pathname.startsWith("/wiki/")) return null;
  return { href: u.href, label: `Fonte ${what}: Wikipedia ${lang}` };
}

// L'indirizzo https di una pagina citata (la fonte di una perdita), null per ogni altro indirizzo.
export function httpsLink(url) {
  if (typeof url !== "string") return null;
  let u;
  try { u = new URL(url); } catch { return null; }
  return u.protocol === "https:" && !u.username && !u.password ? u.href : null;
}

// Licenza delle pagine che possono situare il punto rappresentativo di una meraviglia, per host.
const POINT_LICENSES = {
  "www.wikidata.org": "Wikidata, CC0",
  "it.wikipedia.org": "Wikipedia in italiano, CC BY-SA 4.0",
  "en.wikipedia.org": "Wikipedia in inglese, CC BY-SA 4.0",
};

// La riga delle fonti della scheda dell'opera w di wonders.json, in pezzi: testo, oppure {text, href} per un link.
// Senza punto rappresentativo SOURCES.wonder; con il punto, al posto delle coordinate di Wikidata «Punto: fonte», col
// link alla pagina che lo situa (w.point) e la licenza di quella pagina se è Wikidata o Wikipedia; un indirizzo che
// non è https resta senza link.
export function wonderSources(w) {
  if (w.point === null || w.point === undefined) return [SOURCES.wonder];
  const href = httpsLink(w.point);
  if (!href) return [`${WONDER_TEXT}Punto: pagina citata nella tabella dell'autore${WONDER_YEAR}`];
  const license = POINT_LICENSES[new URL(href).host];
  return [`${WONDER_TEXT}Punto: `, { text: "fonte", href }, `${license ? ` (${license})` : ""}${WONDER_YEAR}`];
}

// Righe della perdita dell'opera w di wonders.json, una per periodo di w.lost, in ordine: {text, url}, con url la
// pagina che scrive gli anni. Senza ricostruzione «Non esiste più dal 2019: demolizione»; con la ricostruzione
// «Crollo nel 1902, ricostruzione nel 1912».
export function lossRows(w) {
  return w.lost.map(p => ({
    text: p.to === null
      ? `Non esiste più dal ${yearLabel(p.from)}: ${p.event}`
      : `${p.event.charAt(0).toUpperCase()}${p.event.slice(1)} nel ${yearLabel(p.from)}, ricostruzione nel ${yearLabel(p.to)}`,
    url: p.source,
  }));
}

// Chi dà l'anno di una fondazione, per la scheda: «Livio» per il libro di Livio della città city (livyBook), «la voce
// di Wikipedia» per una voce di Wikipedia in italiano; null per ogni altro indirizzo.
export function whoSays(url, city) {
  if (livyBook(city, url)) return "Livio";
  return yearSource(url)?.label.endsWith("Wikipedia in italiano") ? "la voce di Wikipedia" : null;
}

// La nota di una data di fondazione leggendaria comincia così (tables/citta.csv).
export const TRADITIONAL = "data tradizionale";

// Dopo l'eventuale «data tradizionale», «circa:» o «forse:» dicono che la voce dà l'anno come approssimato.
const APPROX = /^(circa|forse)\s*:\s*/;

// Fondazione della città c di cities.json: null senza t0; altrimenti {t0, label (l'anno), legend (data
// tradizionale), approx ("circa", "forse" o null), when («circa 590 a.C.», «forse 29 a.C.»: per le notizie,
// che finiscono con l'era come le altre), what (quale
// fondazione: la nota senza i due segni in testa), source, name (la città), other (dove le fonti sono discordanti,
// {label, source} dell'anno che dà l'altra fonte; se no null)}.
export function founding(c) {
  if (!c || typeof c.t0 !== "number") return null;
  let rest = (typeof c.note === "string" ? c.note : "").trim();
  const legend = rest.startsWith(TRADITIONAL);
  if (legend) rest = rest.slice(TRADITIONAL.length).replace(/^\s*[:;,.]?\s*/, "");
  const m = rest.match(APPROX);
  const approx = m ? m[1] : null;
  if (m) rest = rest.slice(m[0].length);
  const label = c.foundedLabel ?? yearLabel(c.t0);
  const when = approx ? `${approx} ${label}` : label;
  const other = c.other ? { label: c.other.label, source: c.other.source } : null;
  return { t0: c.t0, label, legend, approx, when, what: rest.trim(), source: c.source ?? null, name: c.name ?? null, other };
}

// «Fondata nel 753 a.C., secondo la tradizione», «Fondata nel 590 a.C. circa», «Fondata forse nel 29 a.C.»
// per la scheda del luogo, f = founding(città); con fonti discordanti, in coda l'altro anno e chi lo dà:
// «Fondata nel 194 a.C. · fonti discordanti: 199 a.C. secondo la voce di Wikipedia».
export function foundedLine(f) {
  const when = f.approx === "forse" ? `forse nel ${f.label}` : `nel ${f.label}${f.approx === "circa" ? " circa" : ""}`;
  const line = `Fondata ${when}${f.legend ? ", secondo la tradizione" : ""}`;
  if (!f.other) return line;
  const who = whoSays(f.other.source, f.name);
  return `${line} · fonti discordanti: ${f.other.label}${who ? ` secondo ${who}` : ""}`;
}

// «Fondazione di Roma, secondo la tradizione» per le notizie.
export const foundingNews = (name, f) => `Fondazione di ${name}${f.legend ? ", secondo la tradizione" : ""}`;

// Riga del luogo: «In mare» per una battaglia navale, il comune di oggi con la sigla della
// provincia per le altre; null se il comune manca. places = places.json.
export function placeLine(b, places) {
  if (b.naval) return "In mare";
  const c = b.comune >= 0 ? places.comuni[b.comune] : undefined;
  if (!c) return null;
  const p = places.province[c[2]];
  return p ? `Oggi nel comune di ${c[0]} (${p[0]})` : `Oggi nel comune di ${c[0]}`;
}

// #rrggbb (sRGB) → CIELAB col bianco D65, come i colori delle potenze nella preparazione dei dati.
export function lab(hex) {
  const linear = c => (c /= 255, c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [1, 3, 5].map(i => linear(parseInt(hex.slice(i, i + 2), 16)));
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b;
  const z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883;
  const f = t => (t > (6 / 29) ** 3 ? Math.cbrt(t) : t / (3 * (6 / 29) ** 2) + 4 / 29);
  const [fx, fy, fz] = [f(x), f(y), f(z)];
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

// Distanza CIE76 (ΔE) tra due colori #rrggbb.
export function deltaE(a, b) {
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// Colori "#rrggbb" dei due gruppi di soldatini della battaglia b. Ogni schieramento ha il colore della
// sua potenza in states.json; il secondo gruppo, se ha la stessa potenza del primo (guerra civile), è
// senza potenza. neutral = i due colori neutri, uno per gruppo: senza nessuna potenza ognuno ha il suo;
// con una potenza sola il gruppo senza potenza prende quello dei due più lontano (ΔE) dal colore della
// potenza. Se di quella potenza si conosce la divisa (b.uniforms), scheda e campo dicono la stessa cosa:
// contro una divisa chiara l'altro gruppo ha il neutro scuro, contro una scura il chiaro; e se quel neutro
// si confonde col colore della potenza (l'ardesia dell'Austria), i due gruppi usano i due neutri, il chiaro
// a chi ha la divisa chiara. Senza i due schieramenti i due gruppi sono neutri.
const APART = 20;                                          // ΔE sotto cui due colori della scheda si confondono
export function sideColors(b, states, neutral) {
  const sides = Array.isArray(b?.sides) && b.sides.length === 2 ? b.sides : [];
  const powers = sides.map(s => (Number.isInteger(s?.power) && s.power >= 0 ? s.power : -1));
  const [c0, c1] = [0, 1].map(g => {
    const id = powers[g] ?? -1;
    if (id < 0 || (g === 1 && id === powers[0])) return null;
    const color = states.powers.find(p => p.id === id)?.color;
    return typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : null;
  });
  if (c0 && c1) return [c0, c1];
  if (!c0 && !c1) return [neutral[0], neutral[1]];
  const light = c => lab(c)[0], [pale, dark] = [...neutral].sort((p, q) => light(q) - light(p)), coat = b.uniforms?.[c0 ? 0 : 1]?.coat;
  let power = c0 ?? c1, other = deltaE(power, neutral[0]) >= deltaE(power, neutral[1]) ? neutral[0] : neutral[1];
  if (coat) {
    const bright = light(coat) > (light(pale) + light(dark)) / 2;
    other = bright ? dark : pale;
    if (deltaE(power, other) < APART) power = bright ? pale : dark;
  }
  return c0 ? [power, other] : [other, power];
}

// Righe della scheda della battaglia b, nell'ordine in cui si mostrano; quelle senza dato mancano.
// place = riga del luogo (placeLine) o null. Contendenti ed esito vengono dal riquadro della voce di
// Wikipedia: con loro le fonti citano anche Wikipedia.
export function battleRows(b, place) {
  const infobox = (Array.isArray(b.sides) && b.sides.length > 0) || (typeof b.outcome === "string" && b.outcome.trim() !== "");
  const rows = [
    ["date", formatDate(b.ymd, b.prec)],
    ["name", b.name],
    ["war", b.war],
    ["place", place],
    ["text", b.text],
    ["sources", b.text || infobox ? SOURCES.withText : SOURCES.dataOnly],
  ];
  return rows.filter(([, text]) => typeof text === "string" && text.trim() !== "").map(([cls, text]) => ({ cls, text }));
}

export const CLASSES = ["pianura", "collina", "montagna"];
export const COVERS = ["prato", "campi", "latifoglie", "conifere", "macchia", "roccia"];
export const NEAR_KM = 30;
export const ABROAD = "Fuori dall'Italia di oggi";
export const NODATA = "Dato mancante nella fonte";
export const PLACE_SOURCES = "Territori: OpenHistoricalMap e tabella dell'autore · Comuni: ISTAT via openpolis, CC BY 4.0";
export const FOUNDED_SOURCE = "Data di fondazione: tabella dell'autore dalla voce di Wikipedia in italiano";

// Fonte dell'attribuzione per origine: 1 OpenHistoricalMap, 2 tabella «certa»,
// 3 tabella «approssimata», 4 continuità, 5 la riga della tabella che vale per un comune vicino.
const ORIGINS = {
  1: "fonte: OpenHistoricalMap",
  2: "fonte: tabella dell'autore",
  3: "fonte: tabella dell'autore, attribuzione approssimata",
  4: "stato precedente: la fonte ha un vuoto di meno di un anno",
  5: "fonte: tabella dell'autore, come il comune vicino",
};

// «Nome (SIGLA), Regione» del comune c di places.json, null se il comune non c'è.
export function comuneLine(c, places) {
  const com = c >= 0 ? places.comuni[c] : undefined;
  const p = com && places.province[com[2]];
  return p ? `${com[0]} (${p[0]}), ${p[2]}` : null;
}

// Righe del riquadro della tessera i, una per voce: comune (solo per l'Italia di oggi), chi la
// governa a t con la fonte, terreno, battaglie, meraviglie. ctx = {board, places, states, t, owner, missing,
// battles, contested, wonders}: wonders = le opere della tessera già costruite a t, in ordine di anno, una riga
// ciascuna, con «, non esiste più» negli anni in cui l'opera non c'era (lostAt); owner = {state, origin} a t, null se il tratto dei territori non è arrivato;
// missing = la sua richiesta è fallita; battles = battaglie sulla tessera; contested = {km, n} con
// la lente «Terre contese» (n battaglie entro km in tutta la storia), altrimenti null. Nessuna riga
// per una tessera che non c'è.
export function tileLines(i, { board, places, states, t, owner, missing = false, battles, contested = null, wonders = [] }) {
  if (!(i >= 0 && i < board.com.length)) return [];
  const lines = [];
  const head = comuneLine(board.com[i], places);
  if (head) lines.push(head);
  const year = `Nel ${yearLabel(t)}: `;
  if (!owner) lines.push(year + (missing ? "territori non disponibili per questo periodo" : "carico i territori…"));
  else if (owner.state === 0) lines.push(year + NODATA);
  else {
    const name = states.states.find(s => s.id === owner.state)?.name ?? "";
    const note = ORIGINS[owner.origin];
    lines.push(year + name + (note ? ` · ${note}` : ""));
  }
  const cover = board.lake[i] ? "lago" : COVERS[board.cov[i]];
  lines.push(`${CLASSES[board.cls[i]]} · ${cover} · ${Math.round(board.h[i])} m`);
  if (battles > 0) lines.push(`Battaglie qui: ${battles}`);
  if (contested) lines.push(`Battaglie entro ${contested.km} km: ${contested.n}`);
  for (const w of wonders) lines.push(`Meraviglia: ${w.name} (${wonderYear(w)})${lostAt(w, t) ? ", non esiste più" : ""}`);
  return lines;
}

// Periodi della storia di una tessera (Timeline.historyOf) pronti per la scheda: anni scritti con
// yearLabel («1000–1100», o un anno solo se inizio e fine lo condividono), nome dello stato o
// «Dato mancante nella fonte», colore della potenza (null senza stato).
export function periodRows(history, states) {
  const byId = new Map(states.states.map(s => [s.id, s]));
  return history.map(({ from, to, state }) => {
    const a = yearLabel(from), b = yearLabel(to);
    const st = state === 0 ? null : byId.get(state);
    const power = st ? states.powers.find(p => p.id === st.power) : null;
    return {
      from, to, state, years: a === b ? a : `${a}–${b}`,
      name: st ? st.name : NODATA, color: power ? power.color : null,
    };
  });
}

const TAGS = { name: "h2" };
export const OUTCOME_SOURCE = "dal riquadro della voce di Wikipedia";

// Testi non vuoti di una lista della voce (i nomi degli schieramenti).
const texts = list => (Array.isArray(list) ? list : []).filter(v => typeof v === "string" && v.trim() !== "");

// Comandanti dello schieramento side di battles.json, coi nomi non vuoti: {text, q}, con text il nome scritto nel riquadro
// della voce e q = cq[k] dello stesso posto k di commanders[k] se linkable(q) è vero (la persona è fra i personaggi e il
// tasto può aprirne la scheda), altrimenti null. Un cq assente, nullo, più corto o con valori che non sono stringhe lascia
// il comandante come testo.
export function commanderItems(side, linkable) {
  const names = Array.isArray(side?.commanders) ? side.commanders : [];
  const cq = Array.isArray(side?.cq) ? side.cq : [];
  const out = [];
  names.forEach((text, k) => {
    if (typeof text !== "string" || text.trim() === "") return;
    const q = cq[k];
    out.push({ text, q: typeof q === "string" && q !== "" && linkable(q) ? q : null });
  });
  return out;
}

// Nome accessibile del tasto di un comandante: text = nome scritto nel riquadro della battaglia, name = displayName del
// personaggio. Se i due coincidono (senza badare a maiuscole, accenti, apostrofi e trattini, come la ricerca) «Scheda di
// <name>», altrimenti «<text>, scheda di <name>»: il testo visibile resta sempre nel nome accessibile.
export function commanderLabel(text, name) {
  return normalize(text) === normalize(name) ? `Scheda di ${name}` : `${text}, scheda di ${name}`;
}

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

// root = #card (con .close e .body). handlers.place(b) dà la riga del luogo della battaglia b
// (o null); handlers.wonder(id) apre la meraviglia id da un tasto della riga «Qui sorge anche»; handlers.colors(b) i colori "#rrggbb" dei suoi due gruppi di soldatini; handlers.battle(q) apre la battaglia q scelta fra quelle vicine a un luogo;
// handlers.goBattle(q) porta tempo, camera e scheda alla battaglia q scelta fra quelle comandate da un personaggio;
// handlers.scene = la scena della battaglia (battle/stage.js): state() ne dà lo stato, still() è vero se non c'è movimento da
// rivedere, replay() e leave() sono i tasti «Rivedi» e «Torna alla plancia»; quando lo stato cambia si chiama setScene(stato);
// handlers.people = l'elenco delle persone (people.json), per il nome mostrato degli omonimi; handlers.person(q) apre la
// scheda del personaggio q dal tasto di un comandante della scheda della battaglia; handlers.locked() è vero mentre quei
// tasti non devono esserci (il quiz): i comandanti restano testo, e refresh() ridisegna la scheda della battaglia aperta
// quando cambia;
// handlers.change(card, byVisitor, redrawn) riceve la scheda mostrata a ogni cambiamento: {kind: "b", id} per
// una battaglia, {kind: "w", id} per una meraviglia, {kind: "h", id} per un personaggio (id = q),
// {kind: "t" | "c", id, x, z, history} per un luogo (id = [x, z] o indice del comune; history null finché la storia non
// è arrivata), oppure null; byVisitor è vero se l'ha aperta un gesto del visitatore (focus vero, o
// le pagine della scheda); redrawn se è la scheda di prima ridisegnata da refresh().
// Una scheda aperta da un gesto del visitatore (focus vero, il predefinito) porta il fuoco sul
// titolo; una scheda che si ridisegna lo tiene sul titolo se era nella scheda.
export function createCards(root, handlers) {
  const body = root.querySelector(".body");
  // list e pos: battaglie della scheda e quella mostrata; also: le opere di «Qui sorge anche»; items e at: opere della
  // scheda della meraviglia ({w, place}) e quella mostrata.
  let list = [], pos = 0, card = null, also = [], items = [], at = 0;
  const personByQ = new Map((handlers.people ?? []).map(p => [p.q, p]));
  const linkable = q => personByQ.has(q) && !handlers.locked?.();

  function fill(parts, focus) {
    const inside = root.contains(document.activeElement);
    body.replaceChildren(...parts);
    root.hidden = false;
    root.scrollTop = 0;
    if (focus || inside) focusTitle();
  }
  function focusTitle() {
    const title = body.querySelector("h2");
    if (!title) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }

  function set(value, byVisitor, redrawn = false) {
    card = value;
    handlers.change(card, byVisitor, redrawn);
  }

  // Due colonne «Contendenti», una per schieramento: il segno del colore dei suoi soldatini, i nomi
  // e sotto i «Comandanti»; null senza i due schieramenti. colors = colori dei due gruppi. Un comandante fra i personaggi
  // (commanderItems) è un tasto col nome del riquadro che apre la sua scheda; gli altri restano testo.
  function sidesPart(b, colors) {
    if (!Array.isArray(b.sides) || b.sides.length !== 2) return null;
    const box = el("section", "sides");
    const title = el("h3", "row section", "Contendenti");
    title.id = "card-sides-title";
    box.setAttribute("aria-labelledby", title.id);
    box.append(title);
    b.sides.forEach((s, g) => {
      const col = el("div", "side");
      const head = el("div", "names-row");
      const chip = el("span", "chip");
      chip.style.setProperty("--c", colors[g]);
      chip.setAttribute("aria-hidden", "true");
      const names = el("ul", "names");
      for (const n of texts(s?.names)) names.append(el("li", null, n));
      head.append(chip, names);
      col.append(head);
      const commanders = commanderItems(s, linkable);
      if (commanders.length) {
        const ul = el("ul", "commanders");
        for (const { text, q } of commanders) {
          const li = el("li", null, q ? undefined : text);
          if (q) {
            const btn = el("button", null, text);
            btn.type = "button";
            btn.dataset.h = q;
            btn.setAttribute("aria-label", commanderLabel(text, displayName(personByQ.get(q), handlers.people)));
            btn.addEventListener("click", () => handlers.person(q));
            li.append(btn);
          }
          ul.append(li);
        }
        col.append(el("p", "label", "Comandanti"), ul);
      }
      box.append(col);
    });
    return box;
  }

  // «Esito», col testo del riquadro e da dove viene, o la frase che dice che manca.
  function outcomePart(b) {
    const box = el("div", "outcome"), given = typeof b.outcome === "string" && b.outcome.trim() !== "";
    box.append(el("h3", "row section", "Esito"), el("p", "value", given ? b.outcome : NO_OUTCOME));
    if (given) box.append(el("p", "note", OUTCOME_SOURCE));
    return box;
  }

  // La scena della battaglia: la riga che dice che cosa è ricostruito, finché è in corso, e i suoi tasti quando è ferma.
  const FICTION = "Ricostruzione di fantasia: luogo, data, schieramenti ed esito dalla fonte";
  function scenePart() {
    const box = el("div", "scene");
    dressScene(box, handlers.scene.state());
    return box;
  }
  function dressScene(box, state) {
    const button = (label, act) => { const b = el("button", null, label); b.type = "button"; b.addEventListener("click", act); return b; };
    const parts = state === "chiusa" ? [] : [el("p", "fiction", FICTION)];
    if ((state === "ferma" || state === "chiusa") && !handlers.scene.still()) parts.push(button("Rivedi", handlers.scene.replay));
    if (state === "ferma") parts.push(button("Torna alla plancia", handlers.scene.leave));
    box.replaceChildren(...parts);
  }
  // La scena è passata allo stato state: la scheda della battaglia aggiorna riga e tasti.
  function setScene(state) {
    const box = body.querySelector(".scene");
    if (!box) return;
    const inside = box.contains(document.activeElement);
    dressScene(box, state);
    if (inside) focusTitle();
  }

  // Tasti «‹ ›» col contatore «2 di 3»; what e where fanno i nomi dei tasti: «Battaglia … sulla tessera», «Opera … fra le vicine».
  function pagerPart(k, n, what, where, go) {
    const pager = el("div", "pager");
    const prev = el("button", "prev", "‹"), next = el("button", "next", "›");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", `${what} precedente ${where}`);
    next.setAttribute("aria-label", `${what} successiva ${where}`);
    prev.disabled = k === 0;
    next.disabled = k === n - 1;
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(+1));
    pager.append(prev, el("span", "count", `${k + 1} di ${n}`), next);
    return pager;
  }

  // Riga di link aperti in una scheda nuova.
  function linkRow(href, label, cls = "row link") {
    const a = el("a", null, label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    const row = el("p", cls);
    row.append(a);
    return row;
  }

  function render(focus, redrawn = false) {
    const b = list[pos];
    const parts = battleRows(b, handlers.place(b)).map(r => el(TAGS[r.cls] ?? "p", `row ${r.cls}`, r.text));
    // scena, contendenti ed esito sotto la guerra e il luogo, prima del testo della voce
    const extra = [handlers.locked?.() ? null : scenePart(), sidesPart(b, handlers.colors(b)), outcomePart(b)].filter(Boolean);
    const after = parts.findLastIndex(e => ["date", "name", "war", "place"].some(c => e.classList.contains(c)));
    parts.splice(after + 1, 0, ...extra);
    const link = sourceLink(b.url);
    if (link) parts.splice(parts.findIndex(e => e.classList.contains("sources")), 0, linkRow(link.href, link.label));
    if (also.length) {
      const row = el("p", "row also", "Qui sorge anche: ");
      also.forEach(({ id, name }, k) => {
        const btn = el("button", null, name);
        btn.type = "button";
        btn.addEventListener("click", () => handlers.wonder(id));
        if (k) row.append(", ");
        row.append(btn);
      });
      parts.push(row);
    }
    if (list.length > 1) parts.unshift(pagerPart(pos, list.length, "Battaglia", "sulla tessera", page));
    fill(parts, focus);
    set({ kind: "b", id: b.q }, focus, redrawn);
  }

  function page(d) {
    const to = pos + d;
    if (to < 0 || to >= list.length) return;
    pos = to;
    render(true);
  }

  // Battaglie della stessa tessera in ordine di data (una sola per una navale); si mostra quella
  // in posizione at. wonders = le opere della tessera già costruite alla data mostrata, in ordine di anno:
  // in fondo alla scheda, «Qui sorge anche» ha un tasto per opera, che la apre.
  function showBattle(battles, at = 0, focus = true, wonders = []) {
    list = battles;
    also = wonders;
    items = [];
    pos = Math.min(Math.max(0, at), battles.length - 1);
    render(focus);
  }

  // Scheda dell'opera items[at].w di wonders.json: anno, nome, luogo di oggi (items[at].place, o null), le righe della
  // perdita col link alla loro fonte, testo della voce (handlers.wonderText(id), una promessa), link alla voce e alla pagina che dà l'anno, fonti (wonderSources,
  // col link alla pagina del punto rappresentativo). Con più
  // opere, in cima le frecce col contatore e i nomi di tutte come tasti, quello mostrato con aria-current.
  function renderWonder(focus) {
    const { w, place } = items[at];
    const parts = [];
    if (items.length > 1) {
      parts.push(pagerPart(at, items.length, "Opera", "fra le vicine", d => showAt(at + d)));
      const tabs = el("div", "wonder-tabs");
      tabs.setAttribute("role", "group");
      tabs.setAttribute("aria-label", "Opere vicine");
      for (const it of items) {
        const btn = el("button", null, it.w.name);
        btn.type = "button";
        btn.dataset.w = it.w.id;
        if (it.w.id === w.id) btn.setAttribute("aria-current", "true");
        btn.addEventListener("click", () => showAt(items.findIndex(x => x.w.id === it.w.id)));
        tabs.append(btn);
      }
      parts.push(tabs);
    }
    parts.push(el("p", "row date", `${wonderYear(w)}, ${w.event}`), el("h2", "row name", w.name));
    if (place) parts.push(el("p", "row place", place));
    for (const r of lossRows(w)) {
      const row = el("p", "row loss");
      row.append(el("span", "what", r.text));
      const href = httpsLink(r.url);
      if (href) {
        const a = el("a", null, "fonte");
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        row.append(" · ", a);
      }
      parts.push(row);
    }
    // il testo arriva a richiesta: la sua riga aspetta nascosta al suo posto
    const text = el("p", "row text");
    text.hidden = true;
    const write = value => { text.textContent = value; text.hidden = !value; };
    handlers.wonderText(w.id).then(value => write((value ?? "").trim()), () => write("Il testo di questa scheda non è arrivato: riaprila per riprovare."));
    parts.push(text);
    for (const link of [sourceLink(w.url), yearSource(w.source)]) if (link) parts.push(linkRow(link.href, link.label));
    const sources = el("p", "row sources");
    for (const piece of wonderSources(w)) {
      if (typeof piece === "string") { sources.append(piece); continue; }
      const a = el("a", null, piece.text);
      a.href = piece.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      sources.append(a);
    }
    parts.push(sources);
    fill(parts, focus);
    set({ kind: "w", id: w.id }, focus);
  }

  // Mostra l'opera in posizione k della scheda aperta (un gesto del visitatore); fuori dall'elenco non fa nulla.
  function showAt(k) {
    if (card?.kind !== "w" || k < 0 || k >= items.length) return;
    at = k;
    renderWonder(true);
  }

  // Scheda della meraviglia: wonders = [{w, place}] in ordine di anno, le opere vicine già costruite alla data
  // mostrata (place = riga del luogo di oggi, o null); si mostra quella in posizione k.
  function showWonders(wonders, k = 0, focus = true) {
    list = [];
    also = [];
    items = wonders;
    at = Math.min(Math.max(0, k), wonders.length - 1);
    renderWonder(focus);
  }

  // Scheda del luogo. model = {kind, id, x, z, head, history, error, nearby, founded}: head = intestazione;
  // history = periodi di periodRows, null mentre la storia si carica; error vero se un tratto non
  // è arrivato; nearby = battaglie entro NEAR_KM in ordine di data; founded = founding() della città del
  // luogo, o null: la scheda apre con «Fondata nel …», quale fondazione e il link alla voce.
  function showPlace(model, focus = true) {
    list = [];
    also = [];
    items = [];
    const f = model.founded ?? null;
    const parts = [];
    if (f) parts.push(el("p", "row founded", foundedLine(f)));
    parts.push(el("h2", "row name", model.head));
    if (f?.what) parts.push(el("p", "row founded-what", f.what));
    // un link alla fonte della data; con fonti discordanti uno per anno, ciascuno con il suo anno
    const links = !f ? [] : f.other
      ? [yearSource(f.source, `del ${f.label}`, f.name), yearSource(f.other.source, `del ${f.other.label}`, f.name)]
      : [yearSource(f.source, "della data di fondazione", f.name)];
    for (const link of links.filter(Boolean)) parts.push(linkRow(link.href, link.label));
    parts.push(el("h3", "row section", "Chi ha governato qui"));
    if (model.history) {
      const ol = el("ol", "history");
      for (const r of model.history) {
        const li = el("li", "period");
        const chip = el("span", r.color ? "chip" : "chip nodata");
        if (r.color) chip.style.setProperty("--c", r.color);
        li.append(el("span", "years", r.years), chip, el("span", "state", r.name));
        ol.append(li);
      }
      parts.push(ol);
    } else {
      parts.push(el("p", "row loading", model.error ? "La storia non si è caricata: riprova riaprendo la scheda." : "carico la storia…"));
    }
    parts.push(el("h3", "row section", `Battaglie entro ${NEAR_KM} km`));
    if (model.nearby.length) {
      const ol = el("ol", "nearby");
      for (const b of model.nearby) {
        const btn = el("button", "battle");
        btn.type = "button";
        btn.append(el("time", null, formatDate(b.ymd, b.prec)), el("span", "title", b.name));
        btn.addEventListener("click", () => handlers.battle(b.q));
        const li = el("li");
        li.append(btn);
        ol.append(li);
      }
      parts.push(ol);
    } else {
      parts.push(el("p", "row none nearby", `Nessuna battaglia entro ${NEAR_KM} km`));
    }
    parts.push(el("p", "row sources", f ? `${PLACE_SOURCES} · ${FOUNDED_SOURCE}` : PLACE_SOURCES));
    fill(parts, focus);
    const history = model.history && model.history.map(({ from, to, state, name }) => ({ from, to, state, name }));
    set({ kind: model.kind, id: model.id, x: model.x, z: model.z, history }, focus);
  }

  // Scheda del personaggio p di people.json: l'emblema della categoria, le righe di personRows (nascita e morte col
  // segno del colore che hanno sulla plancia e sulla linea del tempo), «Battaglie comandate sulla plancia» con un tasto
  // per battaglia (data e nome; battles = le battaglie di p.battles in ordine di data), il link alla voce e all'elemento
  // di Wikidata, la riga delle fonti (personSources).
  function showPerson(p, battles = [], focus = true) {
    list = [];
    also = [];
    items = [];
    const head = el("div", "person-head");
    const emblem = el("div", "emblem");
    emblem.setAttribute("aria-hidden", "true");
    emblem.innerHTML = CATEGORY_EMBLEMS[p.category] ?? "";   // disegni della pagina, nessun testo delle fonti
    const titles = el("div", "titles");
    head.append(emblem, titles);
    const parts = [head];
    for (const r of personRows(p, handlers.people ?? [])) {
      if (r.cls === "category" || r.cls === "name") { titles.append(el(TAGS[r.cls] ?? "p", `row ${r.cls}`, r.text)); continue; }
      const row = el("p", `row ${r.cls}`);
      if (r.cls === "born" || r.cls === "died") {
        const chip = el("span", "chip");
        chip.style.setProperty("--c", LIFE_COLORS[r.cls]);
        chip.setAttribute("aria-hidden", "true");
        row.append(chip);
      }
      row.append(r.text);
      parts.push(row);
    }
    if (battles.length) {
      const box = el("section", "commanded");
      const title = el("h3", "row section", "Battaglie comandate sulla plancia");
      title.id = "card-commanded-title";
      box.setAttribute("aria-labelledby", title.id);
      const ol = el("ol", "nearby");
      for (const b of battles) {
        const btn = el("button", "battle");
        btn.type = "button";
        btn.append(el("time", null, formatDate(b.ymd, b.prec)), el("span", "title", b.name));
        btn.addEventListener("click", () => handlers.goBattle(b.q));
        const li = el("li");
        li.append(btn);
        ol.append(li);
      }
      box.append(title, ol);
      parts.push(box);
    }
    for (const link of [sourceLink(p.url), sourceLink(`https://www.wikidata.org/wiki/${p.q}`)]) {
      if (link) parts.push(linkRow(link.href, link.label));
    }
    parts.push(el("p", "row sources", personSources(p)));
    fill(parts, focus);
    set({ kind: "h", id: p.q }, focus);
  }

  // Il tempo è tornato prima dell'anno di qualche opera (built(w) falso): dalla scheda della battaglia aperta spariscono
  // i loro tasti in «Qui sorge anche», e la riga se resta vuota; dalla scheda della meraviglia spariscono dall'elenco, e
  // la scheda si chiude se fra loro c'è l'opera mostrata. La scheda si ridisegna senza prendere il fuoco.
  function dropWonder(built) {
    if (card?.kind === "b") {
      const kept = also.filter(built);
      if (kept.length === also.length) return;
      also = kept;
      render(false);
    } else if (card?.kind === "w") {
      const kept = items.filter(it => built(it.w));
      if (kept.length === items.length) return;
      const shown = items[at].w;
      if (!built(shown)) return hide();
      items = kept;
      at = kept.findIndex(it => it.w === shown);
      renderWonder(false);
    }
  }

  function hide() {
    if (root.hidden && card === null) return;
    root.hidden = true;
    body.replaceChildren();
    list = [];
    also = [];
    items = [];
    set(null, false);
  }

  root.querySelector(".close").addEventListener("click", hide);

  // Ridisegna senza fuoco la scheda della battaglia aperta (i comandanti tornano tasti o testo secondo handlers.locked);
  // le altre schede restano come sono.
  function refresh() {
    if (card?.kind === "b" && list.length) render(false, true);
  }

  return { showBattle, showWonders, showPlace, showPerson, dropWonder, hide, refresh, setScene, current: () => card };
}

// Riquadro della tessera sotto il puntatore: root = #tip. show(lines, x, y) lo mette accanto al
// punto (x, y) in pixel della finestra, dentro la finestra; la prima riga di una tessera
// d'Italia (il comune) è in evidenza.
export function createTip(root) {
  const GAP = 16;
  let shown = null;
  function show(lines, x, y, strong = false) {
    if (!lines.length) return hide();
    const key = `${strong}\n${lines.join("\n")}`;
    if (key !== shown) {
      root.replaceChildren(...lines.map((text, k) => el("p", k === 0 && strong ? "head" : null, text)));
      shown = key;
    }
    root.hidden = false;
    const w = root.offsetWidth, h = root.offsetHeight;
    const left = x + GAP + w > innerWidth ? x - GAP - w : x + GAP;
    const top = Math.min(innerHeight - h - 4, Math.max(4, y + GAP));
    root.style.transform = `translate(${Math.max(4, left)}px, ${top}px)`;
  }
  function hide() {
    root.hidden = true;
  }
  return { show, hide };
}

// Casella della ricerca di comuni e opere: root = #find, con input#search e ol#search-list. Mentre si scrive
// compaiono i candidati di handlers.query(testo) → [{kind, label, …}]; Invio sceglie quello evidenziato
// con le frecce, o il primo; un clic sceglie quello cliccato; Esc chiude l'elenco.
// handlers.choose(risultato) riceve l'intero risultato scelto.
export function createSearch(root, handlers) {
  const input = root.querySelector("#search");
  const listEl = root.querySelector("#search-list");
  let found = [], active = -1;

  function close() {
    listEl.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function render() {
    listEl.replaceChildren();
    if (!input.value.trim()) return close();
    if (!found.length) listEl.append(el("li", "none", "Nessun risultato con questo nome"));
    found.forEach((c, k) => {
      const li = el("li", "option", c.label);
      li.id = `search-option-${k}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(k === active));
      li.addEventListener("mousedown", e => e.preventDefault());   // il fuoco resta nella casella
      li.addEventListener("click", () => choose(k));
      listEl.append(li);
    });
    listEl.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (active >= 0) input.setAttribute("aria-activedescendant", `search-option-${active}`);
    else input.removeAttribute("aria-activedescendant");
  }

  function type(text) {
    if (text !== undefined) input.value = text;
    found = handlers.query(input.value);
    active = -1;
    render();
    return found;
  }

  function choose(k) {
    const c = found[k];
    if (!c) return;
    input.value = c.label;
    close();
    input.blur();
    handlers.choose(c);
  }

  input.addEventListener("input", () => type());
  input.addEventListener("focus", () => { if (input.value.trim()) type(); });
  input.addEventListener("blur", close);
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (listEl.hidden) type();
      choose(active >= 0 ? active : 0);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!found.length) return;
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      const n = found.length + 1;   // i candidati più la casella stessa (-1)
      active = (active + 1 + d + n) % n - 1;
      render();
    } else if (e.key === "Escape") {
      close();
    }
  });

  close();
  return { type };
}
