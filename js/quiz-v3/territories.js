// Stato di ogni tessera nel tempo per il quiz congelato della 3.3, dai tratti territories-<nome>.json di docs/quiz-v3/:
// base all'inizio del tratto più i cambi in ordine di tempo. Origini: 0 nessuna, 1 OpenHistoricalMap, 2 tabella
// «certa», 3 tabella «approssimata», 4 continuità.

// Forma compatta dei file. Un valore per tessera (base, baseOrigin) si scrive in corse
// [valore, quante, valore, quante, …]; le tessere di un cambio, in ordine crescente, in intervalli
// [salto, lunghezza, …], dove il primo salto è la prima tessera e ogni salto successivo conta dalla
// fine dell'intervallo precedente; stati e origini del cambio in corse, nell'ordine delle tessere.
function unruns(flat) {
  const out = [];
  for (let k = 0; k < flat.length; k += 2) for (let r = 0; r < flat[k + 1]; r++) out.push(flat[k]);
  return out;
}

function unranges(flat) {
  const out = [];
  let end = 0;
  for (let k = 0; k < flat.length; k += 2) {
    for (let r = 0; r < flat[k + 1]; r++) out.push(end + flat[k] + r);
    end += flat[k] + flat[k + 1];
  }
  return out;
}

export class Timeline {
  // index = territories-index.json: [{file, from, to}] contigui; files = i contenuti dei tratti, nello stesso ordine.
  constructor(index, files) {
    this.index = index;
    this.chunks = files.map(f => ({
      base: Int16Array.from(unruns(f.base)), baseOrigin: Uint8Array.from(unruns(f.baseOrigin)),
      changes: f.changes.map(([t, tiles, states, origins]) => [t, unranges(tiles), unruns(states), unruns(origins)]),
    }));
    this.state = new Int16Array(this.chunks[0].base.length);
    this.origin = new Uint8Array(this.state.length);
    this.cursor = null;   // {chunk, next, t}: tratto applicato, primo cambio non applicato, data
  }

  // Posizione nell'indice del tratto che contiene t (from ≤ t < to; la fine dell'arco sta
  // nell'ultimo tratto), -1 fuori dall'arco.
  slot(t) {
    const ix = this.index;
    for (let c = 0; c < ix.length; c++) if (t >= ix[c].from && t < ix[c].to) return c;
    return ix.length && t === ix[ix.length - 1].to ? ix.length - 1 : -1;
  }

  // Stato e origine di ogni tessera a t, null fuori dall'arco. Avanzando nello stesso tratto
  // applica solo i cambi nuovi; altrimenti riparte dalla base del tratto. Gli array restituiti
  // sono quelli interni: valgono fino alla chiamata successiva e non vanno modificati.
  ownersAt(t) {
    const c = this.slot(t);
    if (c < 0) return null;
    const chunk = this.chunks[c];
    let cur = this.cursor;
    if (!cur || cur.chunk !== c || t < cur.t) {
      this.state.set(chunk.base);
      this.origin.set(chunk.baseOrigin);
      cur = this.cursor = { chunk: c, next: 0, t };
    }
    const ch = chunk.changes;
    while (cur.next < ch.length && ch[cur.next][0] <= t) {
      const [, tiles, states, origins] = ch[cur.next++];
      for (let k = 0; k < tiles.length; k++) {
        this.state[tiles[k]] = states[k];
        this.origin[tiles[k]] = origins[k];
      }
    }
    cur.t = t;
    return { state: this.state, origin: this.origin };
  }
}
