// Stato di ogni tessera nel tempo, dai tratti territories-<nome>.json: base all'inizio del tratto
// più i cambi in ordine di tempo. Origini: 0 nessuna, 1 OpenHistoricalMap, 2 tabella «certa»,
// 3 tabella «approssimata», 4 continuità.

const GAP = 0.1;   // vuoti senza stato più brevi di così si assorbono nella storia di una tessera

// Forma compatta dei file. Un valore per tessera (base, baseOrigin) si scrive in corse
// [valore, quante, valore, quante, …]; le tessere di un cambio, in ordine crescente, in intervalli
// [salto, lunghezza, …], dove il primo salto è la prima tessera e ogni salto successivo conta dalla
// fine dell'intervallo precedente (almeno 1); stati e origini del cambio in corse, nell'ordine delle
// tessere.

// Il contrario delle corse: un valore per elemento. Errore se la lista è dispari o una corsa è vuota.
export function unruns(flat) {
  if (flat.length % 2) throw new Error(`corse malformate: lunghezza dispari ${flat.length}`);
  let n = 0;
  for (let k = 1; k < flat.length; k += 2) {
    if (!Number.isInteger(flat[k]) || flat[k] < 1) throw new Error(`corsa malformata: ${flat[k]}`);
    n += flat[k];
  }
  const out = new Array(n);
  let j = 0;
  for (let k = 0; k < flat.length; k += 2) for (let r = 0; r < flat[k + 1]; r++) out[j++] = flat[k];
  return out;
}

// Il contrario degli intervalli: le tessere in ordine crescente. Errore se la lista è dispari, un
// salto è negativo (o nullo dopo il primo intervallo) o un intervallo è vuoto.
export function unranges(flat) {
  if (flat.length % 2) throw new Error(`intervalli malformati: lunghezza dispari ${flat.length}`);
  const out = [];
  let end = 0;
  for (let k = 0; k < flat.length; k += 2) {
    const skip = flat[k], len = flat[k + 1];
    if (!Number.isInteger(skip) || !Number.isInteger(len) || len < 1 || skip < (k ? 1 : 0)) {
      throw new Error(`intervallo malformato: salto ${skip}, lunghezza ${len}`);
    }
    for (let r = 0; r < len; r++) out.push(end + skip + r);
    end += skip + len;
  }
  return out;
}

// Un tratto nella forma dei file sciolto: base e baseOrigin un valore per tessera, ogni cambio
// [t, tessere, stati, origini] con un elemento per tessera. Errore se un cambio ha liste di
// lunghezze diverse.
export function decodeChunk(chunk) {
  return {
    from: chunk.from, to: chunk.to,
    base: unruns(chunk.base), baseOrigin: unruns(chunk.baseOrigin),
    changes: chunk.changes.map(([t, tiles, states, origins]) => {
      const c = [t, unranges(tiles), unruns(states), unruns(origins)];
      if (c[2].length !== c[1].length || c[3].length !== c[1].length) {
        throw new Error(`cambio a ${t}: ${c[1].length} tessere, ${c[2].length} stati, ${c[3].length} origini`);
      }
      return c;
    }),
  };
}

export class Timeline {
  // index = territories-index.json: [{file, from, to}] contigui; n = numero di tessere.
  constructor(index, n) {
    this.index = index;
    this.n = n;
    this.chunks = new Array(index.length).fill(null);
    this.state = new Int16Array(n);
    this.origin = new Uint8Array(n);
    this.cursor = null;   // {chunk, next, t}: tratto applicato, primo cambio non applicato, data
  }

  // Posizione nell'indice del tratto che contiene t (from ≤ t < to; la fine dell'arco sta
  // nell'ultimo tratto), -1 fuori dall'arco.
  slot(t) {
    const ix = this.index;
    for (let c = 0; c < ix.length; c++) if (t >= ix[c].from && t < ix[c].to) return c;
    return ix.length && t === ix[ix.length - 1].to ? ix.length - 1 : -1;
  }

  fileFor(t) {
    const c = this.slot(t);
    return c < 0 ? null : this.index[c].file;
  }

  has(t) {
    const c = this.slot(t);
    return c >= 0 && this.chunks[c] !== null;
  }

  // file = contenuto di un territories-<nome>.json, nella forma compatta; si riconosce dagli
  // estremi from e to.
  add(file) {
    const chunk = decodeChunk(file);
    const c = this.index.findIndex(e => e.from === chunk.from && e.to === chunk.to);
    if (c < 0) throw new Error(`tratto ${chunk.from}–${chunk.to} assente dall'indice`);
    if (chunk.base.length !== this.n || chunk.baseOrigin.length !== this.n) {
      throw new Error(`tratto ${this.index[c].file}: ${chunk.base.length} tessere invece di ${this.n}`);
    }
    this.chunks[c] = {
      from: chunk.from, to: chunk.to,
      base: Int16Array.from(chunk.base), baseOrigin: Uint8Array.from(chunk.baseOrigin),
      changes: chunk.changes,
    };
    if (this.cursor && this.cursor.chunk === c) this.cursor = null;
  }

  // Stato e origine di ogni tessera a t, null se il tratto manca. Avanzando nello stesso tratto
  // applica solo i cambi nuovi; altrimenti riparte dalla base del tratto. Gli array restituiti
  // sono quelli interni: valgono fino alla chiamata successiva e non vanno modificati.
  ownersAt(t) {
    const c = this.slot(t);
    if (c < 0 || this.chunks[c] === null) return null;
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

  // Tessere con stato diverso tra t0 e t1 (in ordine di indice), null se manca uno dei due tratti.
  changedBetween(t0, t1) {
    const a = this.ownersAt(t0);
    if (!a) return null;
    const s0 = a.state.slice();
    const b = this.ownersAt(t1);
    if (!b) return null;
    const out = [];
    for (let i = 0; i < this.n; i++) if (s0[i] !== b.state[i]) out.push(i);
    return Int32Array.from(out);
  }

  // Periodi [{from, to, state, origin}] della tessera i su tutto l'arco, null se manca un tratto.
  // Prima si uniscono i periodi consecutivi dello stesso stato (vale l'origine del primo), così i
  // confini dei tratti non contano; poi un vuoto senza stato più breve di 0,1 anni si assorbe nel
  // periodo precedente, che si riunisce al successivo se ha lo stesso stato.
  historyOf(i) {
    if (this.chunks.some(ch => ch === null)) return null;
    const steps = [];   // [t, stato, origine] a ogni inizio di tratto e a ogni cambio della tessera
    for (const ch of this.chunks) {
      steps.push([ch.from, ch.base[i], ch.baseOrigin[i]]);
      for (const [t, tiles, states, origins] of ch.changes) {
        const k = tiles.indexOf(i);
        if (k >= 0) steps.push([t, states[k], origins[k]]);
      }
    }
    const end = this.chunks[this.chunks.length - 1].to;
    const raw = steps.map(([from, state, origin], k) =>
      ({ from, to: k + 1 < steps.length ? steps[k + 1][0] : end, state, origin }))
      .filter(p => p.to > p.from);

    const merged = [];
    for (const p of raw) {
      const last = merged[merged.length - 1];
      if (last && last.state === p.state) last.to = p.to;
      else merged.push({ ...p });
    }
    const out = [];
    for (const p of merged) {
      const last = out[out.length - 1];
      if (last && (last.state === p.state || (p.state === 0 && p.to - p.from < GAP))) last.to = p.to;
      else out.push(p);
    }
    return out;
  }
}

// Quote delle potenze sulle tessere d'Italia (italy[i] vero). state = stato per tessera,
// states = states.json. name è il nome dello stato se la potenza ne ha uno solo in quell'istante,
// altrimenti quello della potenza; righe in ordine di quota decrescente; nodata = quota senza stato.
export function shares(state, italy, states) {
  const byId = new Map(states.states.map(st => [st.id, st]));
  const powerName = new Map(states.powers.map(pw => [pw.id, pw.name]));
  const count = new Map();   // potenza → {tiles, states:Set}
  let total = 0, empty = 0;
  for (let i = 0; i < state.length; i++) {
    if (!italy[i]) continue;
    total++;
    const s = state[i];
    if (s === 0) { empty++; continue; }
    const p = byId.get(s).power;
    let row = count.get(p);
    if (!row) count.set(p, row = { tiles: 0, states: new Set() });
    row.tiles++;
    row.states.add(s);
  }
  if (total === 0) return { rows: [], nodata: 0 };
  const rows = [...count].map(([power, r]) => ({
    power,
    name: r.states.size === 1 ? byId.get([...r.states][0]).name : powerName.get(power),
    share: r.tiles / total,
  }));
  rows.sort((a, b) => b.share - a.share || a.name.localeCompare(b.name, "it"));
  return { rows, nodata: empty / total };
}
