// Indice delle battaglie (battles.json, in ordine di t) per tempo, tessera e distanza,
// e scelta di quali mettere in scena.

export class BattleIndex {
  constructor(battles) {
    this.list = battles;
    this.byHex = new Map();
    for (const b of battles) {
      if (b.hex < 0) continue;   // le navali non stanno su una tessera
      if (!this.byHex.has(b.hex)) this.byHex.set(b.hex, []);
      this.byHex.get(b.hex).push(b);
    }
  }

  // Posizione della prima battaglia con data ≥ t (con after: > t).
  first(t, after = false) {
    let lo = 0, hi = this.list.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      const bt = this.list[mid].t;
      if (bt < t || (after && bt === t)) lo = mid + 1; else hi = mid;
    }
    return lo;
  }

  // Battaglie con t0 ≤ t < t1: passi consecutivi non ripetono né saltano nessuna battaglia.
  between(t0, t1) {
    return t1 <= t0 ? [] : this.list.slice(this.first(t0), this.first(t1));
  }

  // Prima battaglia con data precedente a t, null se non ce n'è.
  prev(t) {
    const k = this.first(t) - 1;
    return k >= 0 ? this.list[k] : null;
  }

  // Prima battaglia con data successiva a t, null se non ce n'è.
  next(t) {
    const k = this.first(t, true);
    return k < this.list.length ? this.list[k] : null;
  }

  // Battaglie sulla tessera i, in ordine di data.
  atHex(i) {
    return this.byHex.get(i) ?? [];
  }

  // Battaglie entro km dal punto, dalla più vicina; a pari distanza in ordine di data.
  near(x, z, km) {
    return this.list
      .map(b => [b, Math.hypot(b.x - x, b.z - z)])
      .filter(([, d]) => d <= km)
      .sort((a, b) => a[1] - b[1])
      .map(([b]) => b);
  }
}

// Le prime max battaglie della lista hanno la scena completa, solo alle velocità 0 e 1;
// tutte le altre hanno solo il segnalino.
export function stage(list, speedIndex, max = 3) {
  const n = speedIndex < 2 ? Math.min(max, list.length) : 0;
  return { scenes: list.slice(0, n), markersOnly: list.slice(n) };
}

// Navi per data: ognuna dal suo anno fino al successivo. Non seguono le epoche della
// fanteria: nel Mediterraneo la galea resta in uso ben dentro l'età moderna, e a metà Seicento il galeone cede al vascello.
export const SHIP_FROM = [["trireme", -Infinity], ["dromone", 476], ["galea", 1000], ["galeone", 1600], ["vascello", 1650], ["corazzata", 1850], ["novecento", 1914]];
export const shipAt = t => SHIP_FROM.findLast(([, from]) => t >= from)[0];

// Le battaglie con le uniformi dei due schieramenti, uniforms = [riga, riga]: quella di table (uniforms.json) della loro potenza
// nell'anno della battaglia, o null. Il secondo schieramento della stessa potenza del primo non ce l'ha: si distinguerebbe male.
export function attire(battles, table) {
  return battles.map(b => {
    const power = side => b.sides?.[side]?.power ?? -1, year = Math.floor(b.t);
    const of = side => (power(side) < 0 || (side && power(1) === power(0)) ? null : table.find(u => u.power === power(side) && year >= u.from && year <= u.to) ?? null);
    return { ...b, uniforms: [of(0), of(1)] };
  });
}
