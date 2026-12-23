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
