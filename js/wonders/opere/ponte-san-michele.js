// ponte-san-michele: il grande arco parabolico di ferro traforato sopra la forra dell'Adda, i sette piloni a traliccio e la
// trave a due piani, la strada dentro e la ferrovia sopra. Il ponte corre da est a ovest. I pezzi comuni sono in parts.js.
import { WATER, box, jitter, plate, shade, slope, tree, work, woodland } from "../parts.js";

export default work("ponte-san-michele", {
  larghezza_m: 266, profondita_m: 90, altezza_m: 85, corda_arco_m: 150, freccia_arco_m: 37.5, piloni: 7, dislivello_impalcati_m: 6.3,
}, (p, fine, m) => {
  const IRON = "#806a58", PIER = "#8d7663", DECK = "#b9b4a8", STONE = "#cfc6b0", GREEN = "#4c6e3a";
  const L = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, C = m.corda_arco_m / 2, rise = m.freccia_arco_m;
  const top = H - 0.8, low = top - m.dislivello_impalcati_m, bottom = low - 2.4;   // piano del ferro, della strada, sotto trave
  const crown = bottom - 0.4, depth = x => 4.5 + 4 * (x / C) ** 2;               // dorso dell'arco in chiave e altezza del traliccio
  const back = x => crown - rise * (x / C) ** 2, belly = x => back(x) - depth(x);
  const spread = y => 3.4 + 5 * Math.max(0, (crown - y) / (rise + 9));           // le due pareti dell'arco si aprono in basso
  // asta piatta da a = [x, y] a b nella parete z(y), larga t
  const rod = (a, b, t, side, color) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, ox = -dy / n * t / 2, oy = dx / n * t / 2;
    const at = ([x, y], s) => [x + s * ox, y + s * oy, side * spread(y)];
    p.quad(at(a, -1), at(b, -1), at(b, 1), at(a, 1), color);
  };

  // l'arco: due pareti, ognuna con dorso, ventre e diagonali
  const n = fine ? 20 : 8;
  const xs = Array.from({ length: n + 1 }, (_, i) => -C + 2 * C * i / n);
  for (const side of [-1, 1]) {
    const c = side > 0 ? IRON : shade(IRON, 0.85);
    for (let i = 0; i < n; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      rod([a, back(a)], [b, back(b)], 2, side, shade(c, 1.1));
      rod([a, belly(a)], [b, belly(b)], 2, side, c);
      rod([a, belly(a)], [a, back(a)], 1, side, c);
      rod(i < n / 2 ? [a, belly(a)] : [a, back(a)], i < n / 2 ? [b, back(b)] : [b, belly(b)], 1, side, c);
    }
    rod([C, belly(C)], [C, back(C)], 1.4, side, c);
  }
  for (let i = 0; i <= n; i += fine ? 2 : 4) {
    const x = xs[i], y = back(x);
    p.quad([x - 0.5, y, -spread(y)], [x + 0.5, y, -spread(y)], [x + 0.5, y, spread(y)], [x - 0.5, y, spread(y)], shade(IRON, 1.15));
  }

  // il terreno: le due sponde che salgono fino ai capi del ponte
  const profile = [[27, 0], [52, 10], [C - 1, belly(C) - 2], [104, 50], [L - 6, bottom - 1], [L, bottom]];
  const ground = x => {
    const a = Math.abs(x), k = profile.findIndex(q => q[0] >= a);
    if (k <= 0) return 0;
    const [x0, y0] = profile[k - 1], [x1, y1] = profile[k];
    return y0 + (y1 - y0) * (a - x0) / (x1 - x0);
  };

  // i sette piloni a traliccio, dall'arco o dal pendio fino sotto la trave
  const piers = [-122, -92.5, -55.5, -18.5, 18.5, 55.5, 92.5];   // sei in coppia e uno in più sulla sponda di ponente
  for (const x of piers) {
    const foot = Math.abs(x) < C ? back(x) : ground(x), h = bottom - foot;
    if (h < 0.5) continue;
    const wide = y => 1.5 + (bottom - y) * 0.055, rows = fine ? Math.max(1, Math.round(h / 8)) : 1;
    for (const side of [-1, 1]) for (let j = 0; j < rows; j++) {
      const y0 = foot + h * j / rows, y1 = foot + h * (j + 1) / rows, z = side * 3.4;
      for (const s of [-1, 1]) p.quad([x + s * wide(y0) - 0.6, y0, z], [x + s * wide(y0) + 0.6, y0, z], [x + s * wide(y1) + 0.6, y1, z],
        [x + s * wide(y1) - 0.6, y1, z], PIER);
      if (!fine) continue;
      for (const s of [-1, 1]) p.quad([x - s * wide(y0), y0, z], [x - s * wide(y0), y0 + 0.8, z], [x + s * wide(y1), y1 + 0.8 * (j + 1 < rows), z],
        [x + s * wide(y1), y1 - 0.8, z], shade(PIER, 0.9));
    }
  }

  // la trave traforata coi due impalcati
  const bays = fine ? 38 : 12, w = 2 * L / bays;
  for (const z of [-3.6, 3.6]) {
    const c = z > 0 ? IRON : shade(IRON, 0.85);
    for (let i = 0; i < bays; i++) {
      const x = -L + i * w;
      for (const [a, b] of [[bottom, low], [low, top]].slice(0, 1)) for (const s of fine ? [0, 1] : [i % 2]) {
        p.quad([x, s ? b : a, z], [x + 1.1, s ? b : a, z], [x + w, s ? a : b, z], [x + w - 1.1, s ? a : b, z], c);
      }
      if (fine) p.quad([x - 0.3, low, z], [x + 0.3, low, z], [x + 0.3, top - 0.8, z], [x - 0.3, top - 0.8, z], c);
    }
    for (const [y0, y1] of [[bottom, bottom + 1], [low - 0.5, low + 0.5], [top - 1.4, top]]) p.quad([-L, y0, z], [L, y0, z], [L, y1, z], [-L, y1, z], c);
    if (!fine) p.quad([-L, low + 0.5, z], [L, low + 0.5, z], [L, top - 1.4, z], [-L, top - 1.4, z], shade(c, 0.7));
    p.quad([-L, top, z], [L, top, z], [L, H, z], [-L, H, z], shade(DECK, 0.85));
  }
  for (const y of [low, top]) p.quad([-L, y, -3.6], [L, y, -3.6], [L, y, 3.6], [-L, y, 3.6], y === top ? DECK : shade(DECK, 0.6));

  // i plinti di pietra all'imposta dell'arco
  for (const s of [-1, 1]) {
    const y = belly(C);
    box(p, [s * C - 5, s * C + 5], [y - 9, y], [-11, 11], STONE, { low: shade(STONE, 0.7) });
  }

  // il fiume e le sponde boscose
  p.land(() => {
    plate(p, [[-30, Z], [30, Z], [30, -Z], [-30, -Z]], 0.2, WATER);
    for (const s of [-1, 1]) {
      const nx = fine ? 12 : 4, nz = fine ? 6 : 2;
      slope(p, {
        nx, nz, color: woodland, at: (i, j) => {
          const x = 27 + (L - 27) * i / nx, z = -Z + 2 * Z * j / nz;
          const bump = fine && i && i < nx && j % nz ? (jitter(i * 17 + j * 5 + s) - 0.5) * 5 : 0;
          return [s * x, Math.max(0, ground(x) + bump - (Math.abs(z) < 12 ? 0 : 0)), z];
        },
      });
      if (!fine) continue;
      for (let k = 0; k < 130; k++) {
        const x = 31 + (L - 36) * jitter(k * 3 + s * 7), z = (jitter(k * 5 + s) - 0.5) * (2 * Z - 8);
        const h = 5 + 4 * jitter(k), y = ground(x) - 1.5;
        if (Math.abs(z) < 12 && y + h > Math.min(belly(Math.min(x, C)), bottom) - 2) continue;
        tree(p, [s * x, Math.max(0, y), z], h, 3.4, shade(GREEN, 0.85 + 0.35 * jitter(k * 11)), 5);
      }
    }
  });
}, { turned: true });
