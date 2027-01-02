// Caricamento dei file pronti: tutto all'avvio e in parallelo, personaggi e immagini compresi, tranne i tratti di
// territorio, che arrivano a richiesta con chunk(file) (prefetch(t) li chiede in anticipo), il grafico delle potenze, che arriva
// alla sua prima apertura con shares(), e la tabella delle tessere della 3.3, che arriva con oldTiles() quando si apre un
// link che ne porta una. I testi delle schede delle opere arrivano alla prima che si apre, con wonderTexts(). La cartella è data/ oppure quella di ?data=, se è un percorso relativo.
// Anche i file del quiz arrivano alla sua prima apertura, con quizFiles(). I dati del quiz della 3.3 stanno per conto loro
// (quiz-v3/index.js), nella cartella di quizFolder.
import { attire } from "./battles.js";
import { CORNERS } from "./hexgrid.js";
import { inflate, join, undo } from "./packed.js";
import { decodePng } from "./png.js";
import { unruns } from "./territories.js";

const DEFAULT = "data/";
const VERTICES = 7;                          // quote di una tessera d'Italia: il centro e i sei angoli da nord in senso orario
const HALF = "-1600";                         // nel nome di un'immagine a metà lato
const MARGIN = [5.7, 34.4, 19.6, 48.8];      // gradi coperti dai due file del margine: ovest, sud, est, nord
let base = DEFAULT;
let index = [];              // territories-index.json della cartella caricata
let texts = null;           // wonder-texts.json, chiesto una volta sola
const early = new Map();     // file → richiesta fatta in anticipo da prefetch, non ancora presa da chunk

// Caratteri ammessi in ?data=: lettere, cifre, «. _ - /», senza «/» in testa. Restano fuori
// spazi, TAB e a capo (che l'analizzatore degli indirizzi toglie o salta), «:», «?», «#», «%», «\».
const RELATIVE = /^(?![/\\])[A-Za-z0-9._\-/]+$/;

// Cartella dei dati dalla parte ?… dell'indirizzo della pagina pageHref: solo un percorso relativo
// che, risolto, resta sulla stessa origine della pagina; altrimenti data/.
export function dataFolder(search, pageHref) {
  const value = new URLSearchParams(search).get("data");
  if (!value || !RELATIVE.test(value)) return DEFAULT;
  const folder = value.endsWith("/") ? value : value + "/";
  return new URL(folder, pageHref).origin === new URL(pageHref).origin ? folder : DEFAULT;
}

// Cartella dei dati del quiz della 3.3: quiz-v3/ accanto alla pagina o, con ?data=, dentro la cartella dei dati.
export const quizFolder = folder => (folder === DEFAULT ? "quiz-v3/" : `${folder}quiz-v3/`);

// Cartella del quiz congelato della versione 6: quiz-v6/ accanto alla pagina o, con ?data=, dentro la cartella dei
// dati. Vi sta wonders.json con le 57 opere di allora nei soli campi che legge il generatore (questions.js).
export const quizV6Folder = folder => (folder === DEFAULT ? "quiz-v6/" : `${folder}quiz-v6/`);

// Una copia in memoria si usa solo se il server dice che è ancora buona: codice e dati vanno insieme.
async function get(file, optional = false) {
  const res = await fetch(base + file, { cache: "no-cache" });
  if (optional && res.status === 404) return null;
  if (!res.ok) throw new Error(`${base}${file}: risposta ${res.status}`);
  return res;
}
const json = async (file, optional) => (await get(file, optional))?.json() ?? null;
const bytes = async file => (await get(file)).arrayBuffer();

// Immagine coi valori lasciati come sono nel file, riga 0 a nord.
const image = async file =>
  createImageBitmap(await (await get(file)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });

// Le quote in metri di un PNG scritto da relief.encode, un piano sotto l'altro: {width, height, metres}, riga 0 a nord; con
// masked = true anche land, la maschera del terzo piano, 255 sulla terra e 0 in acqua.
export async function readQuotes(bytes, masked = false) {
  const { width, height: tall, data } = await decodePng(bytes), size = width * tall / (masked ? 3 : 2);
  const out = { width, height: size / width, metres: Float32Array.from(undo(join(data, 0, size), width)) };
  return masked ? { ...out, land: data.subarray(2 * size) } : out;
}

// I numeri di board-h.bin, come li vuole expand.
export async function readHeights(bytes) {
  const data = await inflate([bytes]);
  return join(data, 0, data.length / 2);
}

// La plancia nella forma che la pagina usa, da board.json e dai numeri di board-h.bin (readHeights): x, z, h, cls,
// cov, lake e com hanno un valore per ognuna delle n celle, prima le italy tessere d'Italia. h è la quota del centro in metri;
// corners ha le VERTICES quote di ogni tessera d'Italia, una tessera dopo l'altra.
// I numeri di steps sono, cella per cella, il centro meno quello della cella prima; poi gli angoli distinti delle tessere,
// nell'ordine in cui si incontrano, meno il centro della tessera che li porta (pipeline/heights.py).
export function expand(board, steps) {
  const { cells, cls, cov, lake, com, ...rest } = board, { n, italy, d } = board, row = 1.5 * board.s;
  const x = new Float64Array(n), z = new Float64Array(n), K = new Int32Array(n), J = new Int32Array(n);
  let i = 0;
  for (let c = 0; c < cells.length; c += 3) {
    const k = cells[c], shift = k % 2 ? d / 2 : 0;
    for (let j = cells[c + 1], end = j + cells[c + 2]; j < end; j++, i++) { x[i] = j * d + shift; z[i] = k * row; K[i] = k; J[i] = j; }
  }
  if (i !== n) throw new Error(`board.json: ${i} celle invece di ${n}`);
  const h = new Uint16Array(n), corners = new Uint16Array(italy * VERTICES);
  for (let t = 0, metres = 0; t < n; t++) h[t] = metres += steps[t];
  // il posto di un angolo nella tavola met è quello del reticolo di passo (d/2, s/2); met = la sua quota più uno, 0 se non si è incontrato
  let k0 = Infinity, k1 = -Infinity, j0 = Infinity, j1 = -Infinity, next = n;
  for (let t = 0; t < italy; t++) { k0 = Math.min(k0, K[t]); k1 = Math.max(k1, K[t]); j0 = Math.min(j0, J[t]); j1 = Math.max(j1, J[t]); }
  const wide = italy ? 2 * (j1 - j0) + 4 : 0, met = new Uint16Array(italy ? wide * (3 * (k1 - k0) + 5) : 0);
  for (let t = 0; t < italy; t++) {
    const at = (3 * (K[t] - k0) + 2) * wide + 2 * (J[t] - j0) + (K[t] & 1) + 1;
    corners[t * VERTICES] = h[t];
    CORNERS.forEach(([a, b], q) => {
      const place = at + b * wide + a;
      met[place] ||= h[t] + steps[next++] + 1;
      corners[t * VERTICES + 1 + q] = met[place] - 1;
    });
  }
  if (next !== steps.length) throw new Error(`board-h.bin: ${steps.length} quote invece di ${next}`);
  const values = (name, Type) => {
    const out = Type.from(unruns(board[name]));
    if (out.length !== n) throw new Error(`board.json: ${name} ha ${out.length} valori invece di ${n}`);
    return out;
  };
  return { ...rest, x, z, h, cls: values("cls", Uint8Array), cov: values("cov", Uint8Array), lake: values("lake", Uint8Array),
    com: values("com", Int16Array), corners };
}

// Riquadro [x0, x1, z0, z1] del margine, in km sulla plancia.
export function marginBounds({ center: [lon, lat], k: [kx, kz] }) {
  const [west, south, east, north] = MARGIN;
  return [(west - lon) * kx, (east - lon) * kx, (lat - north) * kz, (lat - south) * kz];
}

// Le immagini del riquadro, {suolo, rilievo, terra}, della cartella caricata; half = true quelle a metà lato.
export async function images(half) {
  const [suolo, rilievo, terra] = await Promise.all(["suolo", "rilievo", "terra"].map(name => image(`${name}${half ? HALF : ""}.webp`)));
  return { suolo, rilievo, terra };
}

// Tutti i file dell'apertura. board è già aperta (expand); textures = {suolo, rilievo, terra: le immagini del riquadro;
// quote: {width, height, metres, bounds}; margine: lo stesso attorno al riquadro, con land, la terra (255) o l'acqua (0), e
// color, la sua immagine}. half come in images. battles ha in più le uniformi (battles.attire). meta.json (casi delle prove) si chiede solo fuori dalla cartella predefinita, dove non c'è, e può mancare.
export async function load(folder, { half = false } = {}) {
  base = folder;
  early.clear();
  texts = null;
  const [packed, raw, places, states, ix, battles, eras, cities, contested, wonders, wonderSpots, campaigns, people, uniforms, meta,
    box, quote, margin, color] = await Promise.all([
    json("board.json"), bytes("board-h.bin"), json("places.json"), json("states.json"), json("territories-index.json"),
    json("battles.json"), json("eras.json"), json("cities.json"), json("contested.json"), json("wonders.json"), json("wonder-spots.json"),
    json("campaigns.json"), json("people.json"), json("uniforms.json"), folder === DEFAULT ? null : json("meta.json", true),
    images(half), bytes("quote.png").then(b => readQuotes(b)), bytes("contorno.png").then(b => readQuotes(b, true)),
    image("contorno.webp"),
  ]);
  const board = expand(packed, await readHeights(raw));
  index = ix;
  return { board, places, states, index: ix, battles: attire(battles, uniforms), eras, cities, contested, wonders, wonderSpots, campaigns, people, meta,
    textures: { ...box, quote: { ...quote, bounds: board.bounds },
      margine: { ...margin, bounds: marginBounds(board), color } } };
}

// Tratti da avere intorno alla data t: quello che la contiene (from ≤ t < to; la fine dell'arco sta
// nell'ultimo) e i due vicini nell'indice, in quest'ordine; nessuno fuori dall'arco.
export function around(ix, t) {
  let c = ix.findIndex(e => t >= e.from && t < e.to);
  if (c < 0 && ix.length && t === ix[ix.length - 1].to) c = ix.length - 1;
  if (c < 0) return [];
  return [ix[c], ix[c - 1], ix[c + 1]].filter(Boolean).map(e => e.file);
}

// Chiede in anticipo il tratto di t e i due vicini, tranne quelli già chiesti e quelli per cui
// have(file) è vero (già caricati, in arrivo per altra via o da non richiedere ora). Una richiesta
// fallita si dimentica e si segnala con failed(file): il tratto si richiederà quando serve.
// Restituisce i file arrivati; non fallisce mai.
export async function prefetch(t, have = () => false, failed = () => {}) {
  const asked = [];
  for (const file of around(index, t)) {
    if (early.has(file) || have(file)) continue;
    const request = json(file);
    early.set(file, request);
    asked.push(request.then(() => file, () => {
      if (early.get(file) === request) early.delete(file);
      failed(file);
      return null;
    }));
  }
  return (await Promise.all(asked)).filter(Boolean);
}

// Un tratto territories-<nome>.json della cartella caricata: quello chiesto in anticipo, se c'è
// (si prende una volta sola), altrimenti una richiesta nuova.
export function chunk(file) {
  const request = early.get(file);
  if (!request) return json(file);
  early.delete(file);
  return request;
}

// shares.json della cartella caricata (grafico delle potenze).
export const shares = () => json("shares.json");

// wonder-texts.json della cartella caricata, {id: testo della scheda}: si chiede alla prima scheda di un'opera, e dopo
// una richiesta fallita di nuovo alla scheda seguente.
export const wonderTexts = () => (texts ??= json("wonder-texts.json").catch(e => { texts = null; throw e; }));

// I file che servono solo al quiz: {facts, doubled, hand}.
export async function quizFiles() {
  const [facts, doubled, hand] = await Promise.all(["quiz-facts.json", "doubled.json", "hand-sources.json"].map(file => json(file)));
  return { facts, doubled, hand };
}

// Le opere dei link k=1.<seme>: la copia ferma della versione 6, così quei turni restano quelli di allora.
export async function quizV6Wonders() {
  const file = `${quizV6Folder(base)}wonders.json`;
  const res = await fetch(file, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${file}: risposta ${res.status}`);
  return res.json();
}

// tiles-v3.json della cartella caricata (tessere della plancia a 5 km della 3.3, per urlstate.oldTile).
export const oldTiles = () => json("tiles-v3.json");
