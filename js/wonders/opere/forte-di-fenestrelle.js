// forte-di-fenestrelle: la fortezza a gradoni che risale il crinale della montagna, col forte San Carlo in basso, la scala
// coperta che sale e il Forte delle Valli in cima. Il crinale sale da sinistra a destra; i pezzi comuni sono in parts.js.
import { box, jitter, mix, roof, shade, slope, smooth, tree, work, woodland } from "../parts.js";

export default work("forte-di-fenestrelle", {
  larghezza_m: 600, profondita_m: 240, altezza_m: 240, quota_forte_basso_m: 55, quota_forte_alto_m: 215, gradoni: 12,
}, (p, fine, m) => {
  const WALL = "#c3bcac", CAP = "#e4ded0", HOUSE = "#d8d2c4", SLATE = "#7d828a", ROCK = "#aaa397", FOREST = "#4d6b3c";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, LOW = m.quota_forte_basso_m, HIGH = m.quota_forte_alto_m;

  // il crinale: piano per il forte San Carlo, poi sale fino alla cima; in pianta serpeggia appena
  const along = [[-X, 0], [-268, LOW - 8], [-240, LOW], [-96, LOW], [-40, LOW + 28], [20, LOW + 55], [90, LOW + 98], [160, LOW + 130], [210, HIGH], [268, HIGH], [X, 0]];
  const crest = x => {
    const k = Math.max(1, along.findIndex(q => q[0] >= x)), [x0, y0] = along[k - 1], [x1, y1] = along[k];
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  };
  const ridge = x => -0.13 * x - 8 * Math.sin((x + 240) / 120);
  const flat = x => (x < -90 ? 44 : 22);                     // mezza larghezza del ripiano in cima
  const ground = (x, z) => {
    const d = z - ridge(x), out = Math.max(0, Math.abs(d) - flat(x)), room = (d > 0 ? Z - ridge(x) : Z + ridge(x)) - flat(x);
    return crest(x) * Math.max(0, 1 - (out / room) ** (d > 0 ? 1.35 : 0.9));
  };

  p.land(() => {
    const xs = fine ? [-X, -284, -268, -240, -200, -150, -96, -68, -40, -10, 20, 55, 90, 125, 160, 185, 210, 240, 268, 284, X]
      : [-X, -268, -240, -96, -40, 20, 90, 160, 210, 268, X];
    const near = fine ? [1, 0.75, 0.5, 0.25] : [1, 0.5];
    const line = x => {
      const c = ridge(x), f = flat(x);
      return [...near.map(t => c - f - (Z + c - f) * t), c - f, c, c + f, ...[...near].reverse().map(t => c + f + (Z - c - f) * t)];
    };
    const rows = line(0).length;
    slope(p, {
      nx: xs.length - 1, nz: rows - 1,
      at: (i, j) => {
        const x = xs[i], z = line(x)[j], edge = !j || j === rows - 1 || !i || i === xs.length - 1;
        const bump = fine && !edge && Math.abs(z - ridge(x)) > flat(x) + 2 ? (jitter(i * 31 + j * 7) - 0.5) * 12 : 0;
        return [x, Math.max(0, edge ? 0 : ground(x, z) + bump), z];
      },
      // roccia nuda sui fianchi di chi guarda, verso la cima; bosco altrove
      color: (x, y, z) => {
        const t = smooth((x + 40) / 90) * smooth((z - ridge(x) - flat(x)) / 12) * smooth((y - 20) / 30);
        return mix(woodland(x, y, z), shade(ROCK, 0.85 + 0.3 * jitter(Math.round(x / 14) * 9 + Math.round(y / 22))), t * 0.95);
      },
    });
    if (!fine) return;
    for (let k = 0; k < 330; k++) {
      const x = -X + 14 + (2 * X - 28) * jitter(k * 3 + 1), z = (jitter(k * 5 + 2) - 0.5) * (2 * Z - 14), h = 10 + 7 * jitter(k);
      const d = z - ridge(x);
      if (Math.abs(d) < flat(x) + 10 || (x > -20 && d > 0 && d < 80)) continue;
      const y = ground(x, z) - 3;
      tree(p, [x, Math.max(0, y), z], Math.min(h, m.altezza_m - y - 2), 5.5, shade(FOREST, 0.8 + 0.4 * jitter(k * 11)), 5);
    }
  });

  // un muro di pietra col filo chiaro, da x0 a x1, sulla linea z del crinale spostata di dz
  const block = (x0, x1, dz, y0, y1, thick = 7, color = WALL) => {
    const z = ridge((x0 + x1) / 2) + dz;
    box(p, [x0, x1], [y0, y1], [z - thick / 2, z + thick / 2], color, { low: shade(color, 0.78), top: CAP });
  };
  const house = (x0, x1, dz, y0, h, deep, hip = 5) => {
    const z = ridge((x0 + x1) / 2) + dz;
    box(p, [x0, x1], [y0, y0 + h], [z - deep / 2, z + deep / 2], HOUSE, { low: shade(HOUSE, 0.8), top: null });
    roof(p, [x0 - 1.5, x1 + 1.5], [z - deep / 2 - 1.5, z + deep / 2 + 1.5], [y0 + h, y0 + h + 9], { hip, color: SLATE, wall: HOUSE });
    if (!fine) return;
    const n = Math.max(2, Math.round((x1 - x0) / 11));
    for (let k = 0; k < n; k++) for (const y of [y0 + h * 0.2, y0 + h * 0.6]) {
      const u = x0 + (k + 0.5) * (x1 - x0) / n, f = z + deep / 2 + 0.2;
      p.quad([u - 2, y, f], [u + 2, y, f], [u + 2, y + h * 0.22, f], [u - 2, y + h * 0.22, f], "#4a4038");
    }
  };

  // il forte San Carlo: i bastioni attorno al ripiano e le tre caserme, col palazzo del governatore
  const wall = (x0, x1, dz) => block(x0, x1, dz, LOW - 24, LOW + 14, 9);
  wall(-244, -96, 44); wall(-244, -96, -44);
  box(p, [-248, -240], [LOW - 24, LOW + 16], [ridge(-244) - 47, ridge(-244) + 47], WALL, { low: shade(WALL, 0.78), top: CAP });
  house(-232, -200, 6, LOW, 42, 36, 12);
  house(-194, -130, 24, LOW, 30, 20);
  house(-178, -114, -2, LOW + 7, 30, 20);
  house(-164, -100, -28, LOW + 14, 30, 20);

  // i risalti a gradoni: recinti di muro uno sopra l'altro lungo il crinale
  const n = m.gradoni, from = -92, to = 188, step = (to - from) / n;
  for (let k = 0; k < n; k++) {
    const x0 = from + k * step, x1 = x0 + step * 0.86, y = crest(x1);
    block(x0, x1, 17, crest(x0) - 30, y + 15, 9);
    block(x1 - 7, x1, 0, crest(x0) - 10, y + 18, 38);
    if (fine) block(x0, x1, -17, crest(x0) - 16, y + 8, 6);
  }
  // la scala coperta: una galleria col tetto scuro che sale in fila
  const stair = fine ? 20 : 8;
  for (let k = 0; k < stair; k++) {
    const a = -104 + (to + 118) * k / stair, b = -104 + (to + 118) * (k + 1) / stair;
    const at = (x, dy, dz) => [x, crest(x) + dy, ridge(x) + dz];
    for (const dz of [-4, 4]) p.quad(at(a, 0, dz), at(b, 0, dz), at(b, 13, dz), at(a, 13, dz), shade(WALL, 0.9));
    for (const dz of [-5, 5]) p.quad(at(a, 13, dz), at(b, 13, dz), at(b, 17, 0), at(a, 17, 0), shade(SLATE, dz > 0 ? 1.05 : 0.8));
  }

  // le ridotte di mezzo e il Forte delle Valli in cima
  for (const x of [-14, 92]) house(x, x + 22, 0, crest(x + 22) - 2, 20, 26, 8);
  block(192, 264, 22, HIGH - 30, HIGH + 15, 9);
  block(192, 264, -22, HIGH - 14, HIGH + 10);
  block(256, 266, 0, HIGH - 14, HIGH + 15, 44);
  house(208, 248, 0, HIGH, m.altezza_m - HIGH - 9, 24, 8);
}, { turned: true });
