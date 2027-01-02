// Pagina «Come è fatto»: legge data/report.json e scrive ogni numero negli elementi con
// data-report="percorso.della.chiave" (data-format: "cifre", "decimi", "misura", "anno", "quota", "data" o
// nessuno), solo come testo. Costruisce le righe delle tabelle e degli elenchi (fonti, date di
// riferimento con le loro carte, righe della tabella a mano per periodo, scarti delle battaglie,
// licenze, verdetti, meraviglie per tipo, meraviglie con la voce che dà l'anno, le perdite e il punto, misure dei modelli, fondazioni delle
// città con la voce che dà l'anno,
// livelli del quiz, regole delle categorie dei personaggi, personaggi scelti per era e categoria, scarti dei
// personaggi) e il grafico della copertura nel tempo in SVG. Gli indirizzi
// di scarico delle fonti sono testo. Le attribuzioni dei suoni delle battaglie vengono da
// audio/sources.json, con un link alla pagina di ogni registrazione su Wikimedia Commons.
import { httpsLink, livyBook } from "./cards.js";
import { KINDS, KIND_LABELS } from "./marvels.js";
import { CATEGORIES } from "./people.js";
import { yearLabel, formatDate } from "./time.js";

const SVG = "http://www.w3.org/2000/svg";

// Valore del rapporto al percorso "a.b.0.c"; undefined se manca. Una chiave che contiene un
// punto ("CC0-1.0") si trova unendo i pezzi del percorso finché la chiave esiste.
export function get(obj, path) {
  const walk = (o, parts) => {
    if (!parts.length) return o;
    if (o === null || typeof o !== "object") return undefined;
    for (let k = 1; k <= parts.length; k++) {
      const key = parts.slice(0, k).join(".");
      if (Object.hasOwn(o, key)) {
        const found = walk(o[key], parts.slice(k));
        if (found !== undefined) return found;
      }
    }
    return undefined;
  };
  return walk(obj, path.split("."));
}

const group = n => {
  const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return n < 0 ? "−" + s : s;
};

// Testo di un valore del rapporto: interi col punto delle migliaia (i decimali si arrotondano),
// "cifre" senza separatori (un seme, un numero di riga), "misura" con tutti i suoi decimali, "anno" come l'etichetta dell'anno della
// plancia, "quota" in percento con un decimale, "data" da AAAA-MM-GG, liste separate da virgole.
// Un valore che manca o del tipo sbagliato è un errore.
export function fmt(value, format) {
  if (Array.isArray(value)) return value.map(v => fmt(v, format)).join(", ");
  const number = typeof value === "number";
  if ((number && !Number.isFinite(value)) || (!number && typeof value !== "string")) {
    throw new Error(`valore mancante o non scrivibile: ${String(value)}`);
  }
  if (format === "data") {
    const m = number ? null : /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) throw new Error(`data non nella forma AAAA-MM-GG: ${value}`);
    return formatDate([+m[1], +m[2], +m[3]], "day");
  }
  if (format === undefined) return number ? group(Math.round(value)) : value;
  if (!["cifre", "decimi", "misura", "anno", "quota"].includes(format)) throw new Error(`formato sconosciuto: ${format}`);
  if (!number) throw new Error(`formato ${format} senza un numero: ${value}`);
  if (format === "cifre") return String(value);
  if (format === "decimi") return value.toFixed(1).replace(".", ",");
  if (format === "misura") {
    const [whole, decimals] = String(value).split(".");
    return group(Number(whole)) + (decimals ? `,${decimals}` : "");
  }
  if (format === "anno") return yearLabel(value);
  return (value * 100).toFixed(1).replace(".", ",") + "%";
}

const num = v => String(+v.toFixed(1));

// Percorso SVG a gradini della copertura: ogni quota vale dal suo istante al successivo, l'ultima
// fino a `end`. scale = {x(t), y(quota)} in pixel.
export function stepPath(instants, end, scale) {
  let d = `M${num(scale.x(instants[0][0]))},${num(scale.y(instants[0][1]))}`;
  instants.forEach(([, q], k) => {
    const next = k + 1 < instants.length ? instants[k + 1] : null;
    d += `H${num(scale.x(next ? next[0] : end))}`;
    if (next && next[1] !== q) d += `V${num(scale.y(next[1]))}`;
  });
  return d;
}

// Scala verticale della copertura: tacche di un punto percentuale se il grafico scende al più dieci
// punti sotto il 100%, altrimenti di cinque; il fondo è la tacca sotto la minima e la soglia.
export function shareTicks(minShare, threshold) {
  const lowest = Math.min(minShare, threshold) * 100;
  const step = 100 - lowest > 10 ? 5 : 1;
  const low = Math.floor(lowest / step + 1e-9) * step;
  const ticks = [];
  for (let p = low; p <= 100; p += step) ticks.push(p);
  return { low: low / 100, ticks };
}

// Passo in anni delle tacche orizzontali: il più piccolo che lascia almeno 50 px fra due tacche.
const YEAR_STEPS = [50, 100, 250, 500, 1000];
export function yearStep(span, px) {
  return YEAR_STEPS.find(s => px * s / span >= 50) ?? YEAR_STEPS.at(-1);
}

// Tacche sugli anni tondi della storia fra dal e al (anni astronomici): il 500 a.C. è −499, l'anno zero
// non esiste e non ha tacca.
export function yearTicks(dal, al, step) {
  const out = [];
  for (let y = Math.floor((1 - dal) / step) * step; y >= step; y -= step) if (1 - y >= dal) out.push(1 - y);
  for (let y = Math.max(step, Math.ceil(dal / step) * step); y <= al; y += step) out.push(y);
  return out;
}

// Indirizzo di una carta citata: solo le pagine dei file di Wikimedia Commons e le carte della
// University of Texas; altro è un errore.
const MAPS = /^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|maps\.lib\.utexas\.edu\/maps\/)/;
export function mapLink(url) {
  if (!MAPS.test(url)) throw new Error(`carta fuori da Wikimedia Commons e dalla University of Texas: ${url}`);
  return url;
}

// Link alla voce che dà l'anno di una meraviglia: solo voci di Wikipedia in italiano o in inglese, altro è un
// errore. label = titolo della voce; lang = "it" | "en".
const WIKI = /^https:\/\/(it|en)\.wikipedia\.org\/wiki\/([^#?]+)$/;
export function wikiLink(url) {
  const m = WIKI.exec(url);
  if (!m) throw new Error(`voce fuori da Wikipedia in italiano e in inglese: ${url}`);
  return { href: url, label: decodeURIComponent(m[2]).replaceAll("_", " "), lang: m[1] };
}

// Righe della perdita di una meraviglia di report.json (w, al percorso path), come le scrive la scheda (cards.lossRows):
// «Crollo nel 1902, ricostruzione nel 1912» o «Non esiste più dal 2019: demolizione», una per periodo, in ordine;
// [{parts, href}], parts = pezzi di testo e {path, format} per gli anni, da scrivere negli elementi data-report;
// href = la pagina che scrive gli anni. Una pagina che non è un indirizzo https è un errore.
export function lossParts(w, path) {
  return w.perdite.map((p, k) => {
    const href = httpsLink(p.fonte);
    if (!href) throw new Error(`fonte della perdita di ${w.nome} non è un indirizzo https: ${p.fonte}`);
    const at = `${path}.perdite.${k}`, year = key => ({ path: `${at}.${key}`, format: "anno" });
    const parts = p.al === null
      ? ["Non esiste più dal ", year("dal"), `: ${p.evento}`]
      : [`${p.evento.charAt(0).toUpperCase()}${p.evento.slice(1)} nel `, year("dal"), ", ricostruzione nel ", year("al")];
    return { parts, href };
  });
}

// Testo dei pezzi di lossParts con i valori del rapporto rep.
export function partsText(parts, rep) {
  return parts.map(x => (typeof x === "string" ? x : fmt(get(rep, x.path), x.format))).join("");
}

// Link alla pagina che situa il punto rappresentativo di una meraviglia: un elemento di Wikidata (label «Wikidata, Q…»)
// o una voce di Wikipedia in italiano o in inglese (label = titolo della voce); null senza punto rappresentativo (le
// coordinate sono quelle di Wikidata); altro è un errore.
const ITEM = /^https:\/\/www\.wikidata\.org\/wiki\/(Q\d+)$/;
export function pointLink(url) {
  if (url === null) return null;
  const item = ITEM.exec(url);
  if (item) return { href: url, label: `Wikidata, ${item[1]}` };
  const m = WIKI.exec(url);
  if (!m) throw new Error(`pagina del punto rappresentativo fuori da Wikidata e da Wikipedia: ${url}`);
  return { href: url, label: decodeURIComponent(m[2]).replaceAll("_", " ") };
}

// Nome leggibile e unità di una misura di forme.csv: «altezza_colonne_m» → altezza colonne, m; senza unità è un conteggio.
const UNITS = { _m: "m", _gradi: "gradi", _percento: "%" };
export function measureName(key) {
  const end = Object.keys(UNITS).find(u => key.endsWith(u));
  return { name: (end ? key.slice(0, -end.length) : key).replaceAll("_", " "), unit: end ? UNITS[end] : "" };
}

// Link alla pagina da cui viene una misura; label = il sito, per Wikipedia con la lingua. Un indirizzo che non è https è
// un errore.
const LANGUAGES = { it: "italiano", en: "inglese", de: "tedesco", fr: "francese", es: "spagnolo", pl: "polacco" };
const SITES = { "commons.wikimedia.org": "Wikimedia Commons", "www.openstreetmap.org": "OpenStreetMap" };
export function measureLink(url) {
  const href = httpsLink(url);
  if (!href) throw new Error(`fonte di una misura che non è un indirizzo https: ${url}`);
  const host = new URL(href).host, lang = /^([a-z]{2,3})\.wikipedia\.org$/.exec(host)?.[1];
  if (lang) return { href, label: LANGUAGES[lang] ? `Wikipedia in ${LANGUAGES[lang]}` : `Wikipedia (${lang})` };
  return { href, label: SITES[host] ?? host.replace(/^www\./, "") };
}

// Etichette dei tipi delle meraviglie, quelle del pannello: {tipo: etichetta plurale}, nell'ordine di KINDS.
export const KIND_NAMES = Object.fromEntries(KINDS.map((k, i) => [k, KIND_LABELS[i]]));

// Link alla fonte dell'anno di fondazione della città name: la voce di Wikipedia in italiano (label = titolo della
// voce) o, per Salerno, il libro di Livio nell'edizione di The Latin Library (livyBook); altro è un errore.
export function foundingLink(name, url) {
  const book = livyBook(name, url);
  if (book) return { href: url, label: `Livio, libro ${book}` };
  const m = WIKI.exec(url);
  if (!m || m[1] !== "it") throw new Error(`fonte della fondazione di ${name} fuori da Wikipedia in italiano e da Livio: ${url}`);
  return { href: url, label: decodeURIComponent(m[2]).replaceAll("_", " ") };
}

// Fonte di una riga della tabella delle categorie dei personaggi, secondo la sua proprietà: un'attività del riquadro
// {{Bio}} della voce italiana, o una carica, uno stato di canonizzazione o un'occupazione di Wikidata.
export const RULE_SOURCES = Object.freeze({
  Bio: "{{Bio}}, attività",
  P39: "Wikidata, carica (P39)",
  P411: "Wikidata, stato di canonizzazione (P411)",
  P106: "Wikidata, occupazione (P106)",
});

// Righe della tabella delle categorie dei personaggi (report.json → people.categorie), nell'ordine della tabella:
// [{path, source, href, category}], path = percorso della riga nel rapporto (valore ed etichetta si scrivono da lì),
// source = RULE_SOURCES, href = l'elemento di Wikidata del valore (null per un'attività del {{Bio}}), category =
// etichetta della categoria di people.js. Una proprietà, un valore di Wikidata o una categoria fuori dal contratto è
// un errore.
const ITEM_ID = /^Q\d+$/;
export function ruleRows(rules) {
  return rules.map((r, i) => {
    const source = RULE_SOURCES[r.proprieta];
    if (!source) throw new Error(`regola ${i} dei personaggi: proprietà sconosciuta ${r.proprieta}`);
    const wikidata = r.proprieta !== "Bio";
    if (wikidata && !ITEM_ID.test(r.valore)) throw new Error(`regola ${i} dei personaggi: valore non di Wikidata ${r.valore}`);
    const category = CATEGORIES[r.categoria];
    if (!category) throw new Error(`regola ${i} dei personaggi: categoria sconosciuta ${r.categoria}`);
    return { path: `people.categorie.${i}`, source, href: wikidata ? `https://www.wikidata.org/wiki/${r.valore}` : null, category };
  });
}

// Tabella dei personaggi scelti per era e categoria (report.json → people): columns = etichette delle categorie di
// people.js, nel loro ordine; rows = una riga per era ({era: percorso del nome, cells: percorsi dei numeri}) e in fondo
// il totale per categoria ({era: null, cells}). Un'era o il totale con categorie diverse da quelle di people.js è un
// errore.
export function cellRows(people) {
  const keys = Object.keys(CATEGORIES), same = o => JSON.stringify(Object.keys(o)) === JSON.stringify(keys);
  people.per_era.forEach((e, i) => {
    if (!same(e.scelti)) throw new Error(`report.json: le categorie dei personaggi dell'era ${i} non sono quelle di people.js`);
  });
  if (!same(people.per_categoria)) throw new Error("report.json: le categorie dei personaggi in per_categoria non sono quelle di people.js");
  return {
    columns: Object.values(CATEGORIES),
    rows: [...people.per_era.map((_, i) => ({ era: `people.per_era.${i}.era`, cells: keys.map(c => `people.per_era.${i}.scelti.${c}`) })),
      { era: null, cells: keys.map(c => `people.per_categoria.${c}`) }],
  };
}

// Righe delle attribuzioni dei suoni: per ogni suono il nome (con la maiuscola) e, per ogni
// registrazione, titolo, pagina su Commons e «di autore, licenza». Una pagina fuori da Commons è
// un errore: i link della pagina portano solo lì.
const COMMONS = "https://commons.wikimedia.org/wiki/";
export function soundRows(src) {
  return src.suoni.map(s => ({
    name: s.nome[0].toUpperCase() + s.nome.slice(1),
    credits: s.fonti.map(f => {
      if (!f.pagina.startsWith(COMMONS)) throw new Error(`pagina fuori da Wikimedia Commons: ${f.pagina}`);
      const who = f.autore === "autore sconosciuto" ? f.autore : `di ${f.autore}`;
      return { title: f.titolo, href: f.pagina, by: `${who}, ${f.licenza}` };
    }),
  }));
}

// --- DOM ---------------------------------------------------------------------------------

function el(doc, tag, attrs = {}, text) {
  const e = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

const slot = (doc, path, format, tag = "span") =>
  el(doc, tag, format ? { "data-report": path, "data-format": format } : { "data-report": path });

function sourceRows(doc, sources) {
  const body = doc.querySelector("#sources tbody");
  sources.forEach((s, i) => {
    const tr = el(doc, "tr");
    const cell = label => tr.appendChild(el(doc, "td", { "data-label": label })).appendChild(el(doc, "div"));
    cell("Dato").append(slot(doc, `sources.${i}.dato`, undefined, "strong"));
    cell("Fonte").append(slot(doc, `sources.${i}.fonte`));
    cell("Licenza").append(slot(doc, `sources.${i}.licenza`));
    const when = cell("Scarico");
    when.append(slot(doc, `sources.${i}.scarico_dal`, "data"));
    if (s.scarico_al !== s.scarico_dal) when.append(" – ", slot(doc, `sources.${i}.scarico_al`, "data"));
    cell("File").append(slot(doc, `sources.${i}.file`));
    const where = cell("Dove");
    // l'indirizzo di scarico (un servizio, un file, una cartella) è testo, non un link: le pagine
    // da leggere delle fonti sono nelle attribuzioni della pagina
    if (s.indirizzo) where.append(slot(doc, `sources.${i}.indirizzo`, undefined, "code"));
    if (s.tabella) where.append(...(s.indirizzo ? [doc.createElement("br")] : []), "tabella dell'autore");
    body.append(tr);
  });
}

// Righe "nome: numero" di un oggetto del rapporto in una lista: in coda, o prima della riga `before` (selettore).
function countList(doc, selector, rep, path, names = {}, before = null) {
  const list = doc.querySelector(selector), next = before && list.querySelector(before);
  for (const key of Object.keys(get(rep, path))) {
    const li = el(doc, "li");
    li.append(el(doc, "span", { class: "what" }, names[key] ?? key), " ", slot(doc, `${path}.${key}`, undefined, "span"));
    list.insertBefore(li, next);
  }
}

// Le opere per era: «nome: numero», nell'ordine delle ere.
function eraCounts(doc, eras) {
  eras.forEach((e, i) => {
    const li = el(doc, "li");
    li.append(slot(doc, `wonders.per_era.${i}.era`, undefined, "span"), " ", slot(doc, `wonders.per_era.${i}.opere`, undefined, "span"));
    li.firstChild.setAttribute("class", "what");
    doc.querySelector("#wonder-eras").append(li);
  });
}

function verdictRows(doc, rep) {
  const body = doc.querySelector("#verdicts tbody");
  for (const v of Object.keys(rep.verification.per_verdetto)) {
    const tr = el(doc, "tr");
    tr.append(el(doc, "th", { scope: "row" }, v));
    tr.appendChild(el(doc, "td")).append(slot(doc, `verification.per_verdetto.${v}`));
    tr.appendChild(el(doc, "td")).append(slot(doc, `verification.corrette_per_verdetto.${v}`));
    body.append(tr);
  }
}

// Date di riferimento: data, che cosa cambia, carta con il link alla sua pagina e licenza.
function referenceRows(doc, rep) {
  const body = doc.querySelector("#references tbody");
  rep.handtable.riferimenti.forEach((r, i) => {
    const path = `handtable.riferimenti.${i}`;
    const tr = el(doc, "tr");
    // il contenuto di ogni cella in un blocco: sul telefono la cella è una griglia etichetta | contenuto
    const cell = (tag, label, attrs = {}) => tr.appendChild(el(doc, tag, { "data-label": label, ...attrs })).appendChild(el(doc, "div"));
    cell("th", "Data", { scope: "row" }).append(slot(doc, `${path}.t`, "anno"));
    cell("td", "Che cosa cambia").append(slot(doc, `${path}.che_cosa_cambia`));
    cell("td", "Carta").append(el(doc, "a", { href: mapLink(r.indirizzo), rel: "noopener noreferrer", "data-report": `${path}.fonte` }),
      el(doc, "br"), el(doc, "span", { class: "licence", "data-report": `${path}.licenza_carta` }));
    body.append(tr);
  });
}

// Meraviglie: anno, evento di quell'anno, nome, tipo, comune di oggi (con la provincia), link alla pagina che dà l'anno, con
// la lingua se non è l'italiano, perdite con la loro fonte (cella vuota per le opere che esistono) e punto: link alla
// pagina del punto rappresentativo, o «Wikidata (coordinate della voce)».
function wonderRows(doc, rep) {
  const body = doc.querySelector("#wonders tbody");
  rep.wonders.elenco.forEach((w, i) => {
    const path = `wonders.elenco.${i}`;
    const tr = el(doc, "tr");
    const cell = (tag, label, attrs = {}) => tr.appendChild(el(doc, tag, { "data-label": label, ...attrs })).appendChild(el(doc, "div"));
    cell("td", "Anno").append(slot(doc, `${path}.t`, "anno"));
    cell("td", "Evento").append(slot(doc, `${path}.evento`));
    cell("th", "Opera", { scope: "row" }).append(slot(doc, `${path}.nome`));
    cell("td", "Tipo").append(slot(doc, `${path}.tipo`));
    cell("td", "Comune").append(slot(doc, `${path}.comune`), " (", slot(doc, `${path}.provincia`), ")");
    const link = w.lingua ? wikiLink(w.fonte) : measureLink(w.fonte);   // una pagina fuori da Wikipedia porta il nome del sito
    const where = cell("td", "Anno da");
    where.append(el(doc, "a", { href: link.href, rel: "noopener noreferrer" }, link.label));
    if (link.lang === "en") where.append(" ", el(doc, "span", { class: "lang" }, "(Wikipedia in inglese)"));
    const lost = cell("td", "Perdite");
    lossParts(w, path).forEach(({ parts, href }, k) => {
      if (k) lost.append(el(doc, "br"));
      for (const x of parts) lost.append(typeof x === "string" ? x : slot(doc, x.path, x.format));
      lost.append(" · ", el(doc, "a", { href, rel: "noopener noreferrer" }, "fonte"));
    });
    const point = pointLink(w.punto), at = cell("td", "Punto");
    if (point) at.append(el(doc, "a", { href: point.href, rel: "noopener noreferrer" }, point.label));
    else at.append("Wikidata (coordinate della voce)");
    body.append(tr);
  });
}

// Misure dei modelli delle meraviglie: un blocco da aprire per opera, col suo nome; la tabella (misura, valore con l'unità,
// link alla fonte, nota) si costruisce alla prima apertura.
function measureBlocks(doc, rep) {
  const box = doc.getElementById("wonder-measures");
  rep.forme.elenco.forEach((work, i) => {
    for (const [, , url] of work.misure) measureLink(url);     // una fonte sbagliata si vede subito, non all'apertura del blocco
    const path = `forme.elenco.${i}`, block = box.appendChild(el(doc, "details"));
    block.appendChild(el(doc, "summary")).append(slot(doc, `${path}.nome`));
    block.addEventListener("toggle", () => fill(block.appendChild(measureTable(doc, work, path)), rep), { once: true });
  });
}

function measureTable(doc, work, path) {
  const wrap = el(doc, "div", { class: "table-wrap" }), table = wrap.appendChild(el(doc, "table"));
  const head = table.appendChild(el(doc, "thead")).appendChild(el(doc, "tr")), body = table.appendChild(el(doc, "tbody"));
  for (const label of ["Misura", "Valore", "Fonte", "Nota"]) head.append(el(doc, "th", { scope: "col" }, label));
  work.misure.forEach(([key, , url], k) => {
    const tr = body.appendChild(el(doc, "tr")), { name, unit } = measureName(key), link = measureLink(url);
    const cell = (tag, label, attrs = {}) => tr.appendChild(el(doc, tag, { "data-label": label, ...attrs })).appendChild(el(doc, "div"));
    cell("th", "Misura", { scope: "row" }).append(name);
    cell("td", "Valore").append(slot(doc, `${path}.misure.${k}.1`, "misura"), unit && ` ${unit}`);
    cell("td", "Fonte").append(el(doc, "a", { href: link.href, rel: "noopener noreferrer" }, link.label));
    cell("td", "Nota").append(slot(doc, `${path}.misure.${k}.3`));
  });
  return wrap;
}

// Anno di una fondazione nella tabella delle città, come lo scrive la scheda del luogo: «forse» prima dell'anno,
// «circa» dopo; legend = data tradizionale. Un'altra approssimazione è un errore.
export function foundingYear(e) {
  if (![null, "circa", "forse"].includes(e.approssimata)) throw new Error(`approssimazione sconosciuta: ${e.approssimata}`);
  return { before: e.approssimata === "forse" ? "forse " : "", after: e.approssimata === "circa" ? " circa" : "",
    legend: !!e.tradizionale };
}

// Fondazioni delle città: anno (con «circa», «forse» e la data tradizionale), città, quale fondazione e link alla voce
// che dà l'anno; dove le fonti sono discordanti, sotto l'anno l'altro anno e sotto il link quello all'altra fonte.
function foundingRows(doc, rep) {
  const body = doc.querySelector("#foundings tbody");
  rep.cities.elenco.forEach((c, i) => {
    const path = `cities.elenco.${i}`;
    const tr = el(doc, "tr");
    const cell = (tag, label, attrs = {}) => tr.appendChild(el(doc, tag, { "data-label": label, ...attrs })).appendChild(el(doc, "div"));
    const year = foundingYear(c), when = cell("td", "Anno");
    when.append(year.before, slot(doc, `${path}.t`, "anno"), year.after);
    if (year.legend) when.append(el(doc, "br"), el(doc, "span", { class: "legend" }, "data tradizionale"));
    if (c.altra) {
      const other = el(doc, "span", { class: "legend" }, "fonti discordanti: ");
      other.append(slot(doc, `${path}.altra.t`, "anno"));
      when.append(el(doc, "br"), other);
    }
    cell("th", "Città", { scope: "row" }).append(slot(doc, `${path}.nome`));
    cell("td", "Fondazione").append(slot(doc, `${path}.fondazione`));
    const link = foundingLink(c.nome, c.fonte), from = cell("td", "Anno da");
    from.append(el(doc, "a", { href: link.href, rel: "noopener noreferrer" }, link.label));
    if (c.altra) {
      const alt = foundingLink(c.nome, c.altra.fonte);
      from.append(el(doc, "br"), slot(doc, `${path}.altra.t`, "anno"), ": ",
        el(doc, "a", { href: alt.href, rel: "noopener noreferrer" }, alt.label));
    }
    body.append(tr);
  });
}

// Livelli del quiz: una colonna per livello; battaglie, edizioni di Wikipedia «da … a …», luoghi del «chi» e battaglie
// possibili per «quando» e «dove».
const QUIZ_LEVELS = ["Facile", "Medio", "Difficile"];
const QUIZ_ROWS = [["Battaglie", "battaglie"], ["Edizioni di Wikipedia", null], ["Luoghi per «Chi»", "chi"],
  ["Battaglie per «Quando»", "quando"], ["Battaglie per «Dove»", "dove"]];

function quizLevels(doc, rep) {
  const table = doc.getElementById("quiz-levels");
  if (rep.quiz.livelli.length !== QUIZ_LEVELS.length) throw new Error(`report.json: ${rep.quiz.livelli.length} livelli del quiz`);
  const head = table.querySelector("thead").appendChild(el(doc, "tr"));
  head.append(el(doc, "th", { scope: "col" }), ...QUIZ_LEVELS.map(name => el(doc, "th", { scope: "col" }, name)));
  const body = table.querySelector("tbody");
  for (const [name, key] of QUIZ_ROWS) {
    const tr = body.appendChild(el(doc, "tr"));
    tr.append(el(doc, "th", { scope: "row" }, name));
    QUIZ_LEVELS.forEach((_, k) => {
      const path = `quiz.livelli.${k}`, td = tr.appendChild(el(doc, "td"));
      if (key) td.append(slot(doc, `${path}.${key}`));
      else td.append(slot(doc, `${path}.edizioni_da`), "–", slot(doc, `${path}.edizioni_a`));
    });
  }
}

// «dal–al» di un periodo della tabella a mano, «oggi» se arriva a oggi.
function periodLabel(doc, i, period) {
  const label = el(doc, "span", { class: "period" });
  label.append(slot(doc, `handtable.per_periodo.${i}.dal`, "anno"), "–", el(doc, "wbr"),
    period.al === null ? el(doc, "span", {}, "oggi") : slot(doc, `handtable.per_periodo.${i}.al`, "anno"));
  return label;
}

// Tabella di numeri con una colonna per periodo e una per il totale: `columns` = [[intestazione, percorso]],
// `rows` = [[nome della riga, chiave]]; ogni cella è il valore a «percorso.chiave».
function periodTable(doc, selector, columns, rows) {
  const table = doc.querySelector(selector);
  const head = table.querySelector("thead").appendChild(el(doc, "tr"));
  head.append(el(doc, "th", { scope: "col" }));
  for (const [label] of columns) head.appendChild(el(doc, "th", { scope: "col" })).append(label);
  const body = table.querySelector("tbody");
  for (const [name, key] of rows) {
    const tr = body.appendChild(el(doc, "tr"));
    tr.append(el(doc, "th", { scope: "row" }, name));
    for (const [, path] of columns) tr.appendChild(el(doc, "td")).append(slot(doc, `${path}.${key}`));
  }
}

const HAND_ROWS = [["Righe", "righe"], ["Certe", "per_precisione.certa"], ["Approssimate", "per_precisione.approssimata"],
  ["Al posto di OpenHistoricalMap", "per_precedenza.sostituisce"], ["Nei vuoti di OpenHistoricalMap", "per_precedenza.colma"],
  ["Senza stato", "senza_stato"]];

function handPeriods(doc, rep) {
  const columns = rep.handtable.per_periodo.map((p, i) => [periodLabel(doc, i, p), `handtable.per_periodo.${i}`]);
  periodTable(doc, "#hand-periods", [...columns, ["In tutto", "handtable"]], HAND_ROWS);
}

// Verifica delle righe prima del 1000: una colonna per blocco (una parte del lavoro) (col periodo della tabella a mano) e il totale.
function earlyVerdicts(doc, rep) {
  const stage = rep.verification.tappa_2, periods = rep.handtable.per_periodo;
  const columns = Object.keys(stage.blocchi).map(name => {
    const i = periods.findIndex(p => p.blocco === name);
    if (i < 0) throw new Error(`report.json: blocco ${name} della verifica senza periodo nella tabella a mano`);
    return [periodLabel(doc, i, periods[i]), `verification.tappa_2.blocchi.${name}`];
  });
  const rows = [["Righe della parte alla verifica", "righe_estraibili"], ["Righe controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`]),
    ["Corrette dopo la verifica", "corrette"], ["Tenute com'erano", "tenute"]];
  periodTable(doc, "#verdicts-early", [...columns, ["In tutto", "verification.tappa_2"]], rows);
}

// Verifica della tappa 3: una colonna per parte (meraviglie, esiti) e una per il totale.
const LATE_PARTS = { meraviglie: "Meraviglie", esiti: "Esiti delle battaglie" };

function lateVerdicts(doc, rep) {
  const stage = rep.verification.tappa_3;
  const columns = Object.keys(stage.parti).map(name => {
    if (!LATE_PARTS[name]) throw new Error(`report.json: parte ${name} della verifica della tappa 3 senza nome`);
    return [LATE_PARTS[name], `verification.tappa_3.parti.${name}`];
  });
  const rows = [["Righe controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`]),
    ["Corrette dopo la verifica", "corrette"]];
  periodTable(doc, "#verdicts-late", [...columns, ["In tutto", "verification.tappa_3"]], rows);
}

// Verifica della tappa 4: una colonna per parte (date di fondazione, domande del quiz) e una per il totale.
const STAGE_4_PARTS = { fondazioni: "Date di fondazione", domande: "Domande del quiz" };

function stage4Verdicts(doc, rep) {
  const stage = rep.verification.tappa_4;
  const columns = Object.keys(stage.parti).map(name => {
    if (!STAGE_4_PARTS[name]) throw new Error(`report.json: parte ${name} della verifica della tappa 4 senza nome`);
    return [STAGE_4_PARTS[name], `verification.tappa_4.parti.${name}`];
  });
  const rows = [["Righe controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`]),
    ["Corrette dopo la verifica", "corrette"], ["Tenute com'erano", "tenute"]];
  periodTable(doc, "#verdicts-stage-4", [...columns, ["In tutto", "verification.tappa_4"]], rows);
}

// Verifica della versione 2: una colonna per parte (opere di ingegneria, opere perdute) e una per il totale.
const VERSION_2_PARTS = { opere: "Opere di ingegneria", perdite: "Opere perdute" };

function version2Verdicts(doc, rep) {
  const stage = rep.verification.versione_2;
  const columns = Object.keys(stage.parti).map(name => {
    if (!VERSION_2_PARTS[name]) throw new Error(`report.json: parte ${name} della verifica della versione 2 senza nome`);
    return [VERSION_2_PARTS[name], `verification.versione_2.parti.${name}`];
  });
  const rows = [["Righe controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`]),
    ["Corrette dopo la verifica", "corrette"], ["Tenute com'erano", "tenute"]];
  periodTable(doc, "#verdicts-version-2", [...columns, ["In tutto", "verification.versione_2"]], rows);
}

// Verifica della versione 3: una colonna per parte (personaggi, comandanti) e una per il totale.
const VERSION_3_PARTS = { personaggi: "Personaggi", comandanti: "Comandanti" };

function version3Verdicts(doc, rep) {
  const stage = rep.verification.versione_3;
  const columns = Object.keys(stage.parti).map(name => {
    if (!VERSION_3_PARTS[name]) throw new Error(`report.json: parte ${name} della verifica della versione 3 senza nome`);
    return [VERSION_3_PARTS[name], `verification.versione_3.parti.${name}`];
  });
  const rows = [["Righe controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`]),
    ["Corrette dopo la verifica", "corrette"], ["Rimaste diverse dalla voce", "tenute"]];
  periodTable(doc, "#verdicts-version-3", [...columns, ["In tutto", "verification.versione_3"]], rows);
}

// Verifica della versione 4: una colonna per parte (coppie luogo–anno vicine a un confine, lontane) e una per il totale.
const VERSION_4_PARTS = { vicine: "Vicino a un confine", lontane: "Lontano dai confini" };

function version4Verdicts(doc, rep) {
  const stage = rep.verification.versione_4;
  const columns = Object.keys(stage.parti).map(name => {
    if (!VERSION_4_PARTS[name]) throw new Error(`report.json: parte ${name} della verifica della versione 4 senza nome`);
    return [VERSION_4_PARTS[name], `verification.versione_4.parti.${name}`];
  });
  const rows = [["Coppie controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`]),
    ["Corrette dopo la verifica", "corrette"], ["Tenute com'erano", "tenute"]];
  periodTable(doc, "#verdicts-version-4", [...columns, ["In tutto", "verification.versione_4"]], rows);
}

// Verifica della versione 5: una colonna per tabella della scena animata e una per il totale; sotto, il secondo controllo.
const VERSION_5_PARTS = { vincitori: "Vincitori", elementi: "Elementi della scena", assedianti: "Chi assediava", uniformi: "Uniformi",
  "date, ponti e vincitori": "Date, ponti e vincitori", "vincitori restanti": "Vincitori restanti" };

function version5Verdicts(doc, rep) {
  const stage = rep.verification.versione_5;
  const columns = group => Object.keys(stage[group]).map(name => {
    if (!VERSION_5_PARTS[name]) throw new Error(`report.json: parte ${name} della verifica della versione 5 senza nome`);
    return [VERSION_5_PARTS[name], `verification.versione_5.${group}.${name}`];
  });
  const rows = [["Righe controllate", "campione"], ...Object.keys(stage.per_verdetto).map(v => [v, `per_verdetto.${v}`])];
  periodTable(doc, "#verdicts-version-5", [...columns("parti"), ["In tutto", "verification.versione_5"]], [["Righe della tabella", "righe_tabella"], ...rows]);
  periodTable(doc, "#verdicts-version-5-review", columns("riesame"), rows);
}

// Regole delle categorie dei personaggi: fonte, valore (col link all'elemento di Wikidata), etichetta e categoria.
function peopleRules(doc, rep) {
  const body = doc.querySelector("#people-rules tbody");
  for (const r of ruleRows(rep.people.categorie)) {
    const tr = el(doc, "tr");
    const cell = (tag, label, attrs = {}) => tr.appendChild(el(doc, tag, { "data-label": label, ...attrs })).appendChild(el(doc, "div"));
    cell("td", "Fonte").append(r.source);
    const value = cell("td", "Valore");
    if (r.href) value.append(el(doc, "a", { href: r.href, rel: "noopener noreferrer", "data-report": `${r.path}.valore` }));
    else value.append(slot(doc, `${r.path}.valore`));
    cell("th", "Etichetta", { scope: "row" }).append(slot(doc, `${r.path}.etichetta`));
    cell("td", "Categoria").append(r.category);
    body.append(tr);
  }
}

// Personaggi scelti per era e categoria: una riga per era e il totale; sul telefono ogni era è un riquadro con le sole
// categorie che hanno qualcuno (classe «none» sulle celle a zero).
function peopleCells(doc, rep) {
  const table = doc.getElementById("people-cells"), { columns, rows } = cellRows(rep.people);
  table.querySelector("thead").appendChild(el(doc, "tr")).append(el(doc, "th", { scope: "col" }, "Era"),
    ...columns.map(name => el(doc, "th", { scope: "col" }, name)));
  const body = table.querySelector("tbody");
  for (const row of rows) {
    const tr = body.appendChild(el(doc, "tr", row.era ? {} : { class: "total" }));
    const head = tr.appendChild(el(doc, "th", { scope: "row" }));
    if (row.era) head.append(slot(doc, row.era));
    else head.append("In tutto");
    row.cells.forEach((path, k) => {
      const td = tr.appendChild(el(doc, "td", { "data-label": columns[k], ...(get(rep, path) === 0 ? { class: "none" } : {}) }));
      td.append(slot(doc, path));
    });
  }
}

function soundList(doc, src) {
  const list = doc.getElementById("sounds");
  for (const row of soundRows(src)) {
    const li = el(doc, "li");
    li.append(el(doc, "strong", {}, row.name), ": ");
    row.credits.forEach((c, k) => {
      if (k) li.append("; ");
      const a = el(doc, "a", { href: c.href, rel: "noopener noreferrer" }, c.title);
      li.append(a, ` ${c.by}`);
    });
    li.append(".");
    list.append(li);
  }
}

function fill(doc, rep) {
  for (const node of doc.querySelectorAll("[data-report]")) {
    const path = node.dataset.report;
    try {
      node.textContent = fmt(get(rep, path), node.dataset.format);
    } catch (e) {
      throw new Error(`report.json, ${path}: ${e.message}`);
    }
  }
}

// Grafico della copertura nel tempo, largo quanto il suo riquadro: la copertura vera e quella senza le
// tessere delle province dichiarate senza attribuzione, con la soglia.
function drawCoverage(doc, cov) {
  const box = doc.getElementById("coverage-chart");
  const W = Math.max(260, Math.round(box.clientWidth)), H = W < 520 ? 210 : 260;
  const L = 46, R = 10, T = 12, B = 28;
  const { low, ticks } = shareTicks(cov.minima[1], cov.soglia);
  const x = t => L + (t - cov.dal) / (cov.al - cov.dal) * (W - L - R);
  const y = q => T + (1 - q) / (1 - low) * (H - T - B);
  const svg = doc.createElementNS(SVG, "svg");
  const add = (tag, attrs, text) => {
    const e = doc.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return svg.appendChild(e);
  };
  for (const [k, v] of Object.entries({ width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img",
    "aria-labelledby": "coverage-caption" })) svg.setAttribute(k, v);
  for (const p of ticks) {
    add("line", { class: "grid", x1: L, x2: W - R, y1: y(p / 100), y2: y(p / 100) });
    add("text", { class: "tick", x: L - 6, y: y(p / 100) + 4, "text-anchor": "end" }, `${p}%`);
  }
  add("line", { class: "threshold", x1: L, x2: W - R, y1: y(cov.soglia), y2: y(cov.soglia) });
  for (const t of yearTicks(cov.dal, cov.al, yearStep(cov.al - cov.dal, W - L - R))) {
    add("line", { class: "grid", x1: x(t), x2: x(t), y1: T, y2: H - B });
    add("text", { class: "tick", x: x(t), y: H - B + 18, "text-anchor": "middle" }, yearLabel(t));
  }
  add("path", { class: "line-net", d: stepPath(cov.istanti_senza_limiti, cov.al, { x, y }) });
  add("path", { class: "line", d: stepPath(cov.istanti, cov.al, { x, y }) });
  add("circle", { class: "min-net", cx: x(cov.minima_senza_limiti[0]), cy: y(cov.minima_senza_limiti[1]), r: 4 });
  add("circle", { class: "min", cx: x(cov.minima[0]), cy: y(cov.minima[1]), r: 4 });
  box.querySelector("svg")?.remove();
  box.prepend(svg);
}

// Riempie la pagina; la Promise si risolve col rapporto, o si rifiuta mostrando l'avviso.
export async function start(doc = document, url = "data/report.json", soundsUrl = "audio/sources.json") {
  try {
    const [res, snd] = await Promise.all([url, soundsUrl].map(file => fetch(file, { cache: "no-cache" })));
    if (!res.ok) throw new Error(`report.json: risposta ${res.status}`);
    if (!snd.ok) throw new Error(`audio/sources.json: risposta ${snd.status}`);
    const rep = await res.json();
    soundList(doc, await snd.json());
    sourceRows(doc, rep.sources);
    countList(doc, "#discards", rep, "battles.scarti");
    countList(doc, "#ohm-licenses", rep, "ohm.totale.licenze");
    countList(doc, "#wonder-kinds", rep, "wonders.per_tipo", KIND_NAMES);
    countList(doc, "#wonder-regions", rep, "wonders.per_regione");
    eraCounts(doc, rep.wonders.per_era);
    countList(doc, "#people-discards", rep, "people.scarti");
    countList(doc, "#people-unmarked-births", rep, "people.senza_segno.nascite");
    countList(doc, "#people-unmarked-deaths", rep, "people.senza_segno.morti");
    const dropped = Object.keys(rep.people.comandanti.scartati);
    countList(doc, "#commander-counts", rep, "people.comandanti.scartati",
      Object.fromEntries(dropped.map(why => [why, `di questi, persone scartate: ${why}`])), ".commander-people");
    peopleRules(doc, rep);
    peopleCells(doc, rep);
    verdictRows(doc, rep);
    referenceRows(doc, rep);
    handPeriods(doc, rep);
    earlyVerdicts(doc, rep);
    lateVerdicts(doc, rep);
    stage4Verdicts(doc, rep);
    version2Verdicts(doc, rep);
    version3Verdicts(doc, rep);
    version4Verdicts(doc, rep);
    version5Verdicts(doc, rep);
    wonderRows(doc, rep);
    measureBlocks(doc, rep);
    foundingRows(doc, rep);
    quizLevels(doc, rep);
    fill(doc, rep);
    drawCoverage(doc, rep.coverage);
    let pending = 0;
    addEventListener("resize", () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => drawCoverage(doc, rep.coverage));
    });
    return rep;
  } catch (e) {
    doc.getElementById("report-error").hidden = false;
    console.error(e);
    throw e;
  }
}
