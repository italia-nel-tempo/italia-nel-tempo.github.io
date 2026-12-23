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

// Navi per data: ognuna dal suo anno fino al successivo. Non seguono le fogge dei soldatini (style di battles.json):
// nel Mediterraneo la galea resta in uso ben dentro l'età moderna, e a metà Seicento il galeone cede al vascello.
export const SHIP_FROM = [["trireme", -Infinity], ["galea", 476], ["galeone", 1600], ["vascello", 1650], ["corazzata", 1850], ["novecento", 1914]];
const shipAt = t => SHIP_FROM.findLast(([, from]) => t >= from)[0];
// Mura e macchine d'assedio per epoca; dalla moderna in poi bastioni e cannoni.
const WALLS_OF = ["antiche", "medievali", "moderne"], ENGINE_OF = ["ariete", "trabucco", "cannone"];
const era = (list, style) => list[Math.min(list.length - 1, Math.max(0, style))];

// Modelli della scena della battaglia b, secondo il tipo (kind) e l'epoca: {soldier} la foggia dei soldatini, per le
// battaglie di terra e gli assedi; {ship} la nave, per le navali; {walls, engine} mura e macchina, per gli assedi.
export function cast(b) {
  if (b.kind === "naval") return { ship: shipAt(b.t) };
  const soldier = Math.min(4, Math.max(0, b.style));
  return b.kind === "siege" ? { soldier, walls: era(WALLS_OF, b.style), engine: era(ENGINE_OF, b.style) } : { soldier };
}
