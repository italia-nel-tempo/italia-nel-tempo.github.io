// Caricamento dei file pronti: tutto all'avvio e in parallelo, personaggi compresi, tranne i tratti di
// territorio, che arrivano a richiesta con chunk(file) (prefetch(t) li chiede in anticipo), il grafico delle potenze, che arriva
// alla sua prima apertura con shares(), e le fonti delle righe della tabella dell'autore e i tratti senza «chi», che
// arrivano al primo quiz con handSources() e overlaps(). La cartella è data/ oppure quella di ?data=, se è un percorso relativo.

const DEFAULT = "data/";
let base = DEFAULT;
let index = [];              // territories-index.json della cartella caricata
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

async function json(file, optional = false) {
  const res = await fetch(base + file);
  if (optional && res.status === 404) return null;
  if (!res.ok) throw new Error(`${base}${file}: risposta ${res.status}`);
  return res.json();
}

// meta.json (casi delle prove) si chiede solo fuori dalla cartella predefinita, dove non c'è,
// e può mancare.
export async function load(folder) {
  base = folder;
  early.clear();
  const [board, places, states, ix, battles, eras, cities, contested, wonders, campaigns, people, meta] = await Promise.all([
    json("board.json"), json("places.json"), json("states.json"), json("territories-index.json"),
    json("battles.json"), json("eras.json"), json("cities.json"), json("contested.json"), json("wonders.json"),
    json("campaigns.json"), json("people.json"), folder === DEFAULT ? null : json("meta.json", true),
  ]);
  const data = { board, places, states, index: ix, battles, eras, cities, contested, wonders, campaigns, people, meta };
  index = data.index;
  return data;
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

// hand-sources.json della cartella caricata (fonti delle domande «chi» sulla tabella dell'autore).
export const handSources = () => json("hand-sources.json");

// overlaps.json della cartella caricata (tessera, dal, al dove il quiz non pone il «chi»).
export const overlaps = () => json("overlaps.json");

export const url = file => base + file;
