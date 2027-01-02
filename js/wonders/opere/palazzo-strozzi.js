// palazzo-strozzi: il blocco isolato di pietraforte ambrata, uguale su tutti i lati, col bugnato a cuscini tondi che si
// appiattisce salendo, due ordini di bifore, i grandi portoni ad arco, le lanterne di ferro sui canti, il cornicione possente e
// il cortile. La facciata su via de' Tornabuoni guarda +z. I pezzi comuni sono in parts.js.
import { arcade, box, drum, faces, light, line, pane, plate, shade, wall, work } from "../parts.js";

export default work("palazzo-strozzi", {
  larghezza_m: 44, profondita_m: 57, altezza_m: 32, finestre: 9, finestre_fianco: 13,
}, (p, fine, m) => {
  const LOW = "#99693a", MID = "#ab7a44", TOP = "#ba8b52", TRIM = "#c8a06a", GLASS = "#2c231e", TILE = "#8f553d", IRON = "#241f1b";
  const out = 2, X = m.larghezza_m / 2 - out, Z = m.profondita_m / 2 - out, H = m.altezza_m, eave = H - 3;
  const band = (f, y0, y1, w, color) => {
    p.quad(f(-w, y0, w), f(f.span + w, y0, w), f(f.span + w, y1, w), f(-w, y1, w), color);
    p.quad(f(-w, y1, w), f(f.span + w, y1, w), f(f.span, y1), f(0, y1), shade(color, 1.1));
  };
  // un cuscino di bugna: la faccia sporgente e il suo labbro in luce
  const cushion = (f, u, half, y, tall, color, deep) => {
    if (half < 0.4) return;
    p.quad(f(u - half, y + tall * 0.3, deep), f(u + half, y + tall * 0.3, deep), f(u + half, y + tall * 0.75, deep), f(u - half, y + tall * 0.75, deep), color);
    p.quad(f(u - half, y + tall * 0.75, deep), f(u + half, y + tall * 0.75, deep), f(u + half, y + tall * 0.98, 0.02), f(u - half, y + tall * 0.98, 0.02), shade(color, 1.18));
    p.quad(f(u - half, y, 0.02), f(u + half, y, 0.02), f(u + half, y + tall * 0.3, deep), f(u - half, y + tall * 0.3, deep), shade(color, 0.66));
  };
  faces([-X, X], [-Z, Z]).forEach((f, side) => {
    const flank = side % 2, n = flank ? m.finestre_fianco : m.finestre, step = f.span / n;
    wall(p, f, { y0: 0, y1: 11.8, color: LOW, low: shade(LOW, 0.72) });
    wall(p, f, { y0: 11.8, y1: 21.4, color: MID, low: shade(MID, 0.95) });
    wall(p, f, { y0: 21.4, y1: eave, color: TOP, low: TOP });
    // la panca di via, le cornici dentellate, la fascia liscia e il cornicione
    band(f, 0, 0.9, 0.9, shade(LOW, 0.85));
    band(f, 11.5, 12.3, 0.5, TRIM); band(f, 21.1, 21.9, 0.5, TRIM);
    band(f, eave, eave + 0.8, 0.5, shade(TOP, 0.5));
    band(f, eave + 0.8, eave + 1.6, 1.1, shade(TRIM, 0.72));
    band(f, eave + 1.6, H - 0.05, out, "#dcbb82");
    if (fine) {
      for (let u = 0.7; u < f.span; u += 1.5) pane(p, f, u, 0.3, eave + 0.9, eave + 1.5, TRIM, 1.14);
      // le bugne: alte e sporgenti in basso, più piatte ai piani alti
      for (const [y0, y1, tall, wide, deep, color] of [[0.9, 11.4, 1.5, 2.9, 0.34, LOW], [12.3, 21, 1.45, 3.6, 0.16, MID]]) {
        for (let y = y0, row = 0; y + tall * 0.9 < y1; y += tall, row++) {
          const k = Math.round(f.span / wide), w = f.span / k;
          for (let i = row % 2; i < k; i += 2) cushion(f, (i + 0.5) * w, Math.min(w * 0.75, (i + 0.5) * w, f.span - (i + 0.5) * w), y, tall, shade(color, [1.04, 0.95, 1.1][(i + row) % 3]), deep);
        }
      }
    }
    // le bifore dei due piani e le finestre a grata del terreno
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      for (const [y, spring] of [[12.8, 17], [22.3, 25.8]]) {
        if (!fine) { light(p, f, u, 0.95, y, spring, { color: GLASS, seg: 2, w: 0.3 }); continue; }
        light(p, f, u, 0.95, y, spring, { frame: TRIM, edge: 0.6, color: GLASS, seg: 4, w: 0.4 });
        pane(p, f, u, 0.11, y, spring, TRIM, 0.54);
      }
      const door = k === (n - 1) / 2;
      if (fine && !door) { pane(p, f, u, 0.85, 4.6, 7.4, TRIM, 0.4); pane(p, f, u, 0.6, 4.9, 7.1, GLASS, 0.46); }
    }
    // il portone al centro di tre lati
    if (side !== 2) light(p, f, f.span / 2, flank ? 1.5 : 1.9, 0, 6.2, { frame: TRIM, edge: 1.5, color: "#241c16", seg: fine ? 6 : 2, w: 0.5 });
    // le lanterne di ferro sui canti
    if (fine) for (const u of [0.5, f.span - 0.5]) { pane(p, f, u, 0.45, 7.6, 9.6, IRON, 0.75); pane(p, f, u, 0.12, 6.6, 10.4, IRON, 0.72); }
  });

  // --- il cortile: portico ad archi, un piano di finestre e la loggia in cima ---------------------------------------------
  const a = 4.25, b = 7.6;
  const yard = [[-a, -b], [a, -b], [a, b], [-a, b]];
  yard.forEach((at, k) => {
    const f = line(at, yard[(k + 1) % 4]), n = k % 2 ? 5 : 3;
    if (fine) arcade(p, f, { n, y0: 0, y1: 11.8, open: 0.7, spring: 6.6, rise: 1.1, seg: 3, color: "#d2bd94", dark: "#4a3a29" });
    else wall(p, f, { y0: 0, y1: 11.8, color: "#a08a66" });
    wall(p, f, { y0: 11.8, y1: eave, color: "#d8c49c", low: "#c2ad86" });
    if (fine) for (let i = 0; i < n; i++) for (const y of [13.5, 23]) pane(p, f, (i + 0.5) * f.span / n, 0.7, y, y + 4, GLASS, 0.06);
  });
  plate(p, yard, 0.1, "#b7a27f");

  // --- il tetto di coppi, a falde basse attorno al cortile ----------------------------------------------------------------
  const ring = (x, z, y) => [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]];
  const slope = (one, two) => [TILE, shade(TILE, 0.9), shade(TILE, 0.78), shade(TILE, 0.86)].forEach((color, k) => p.quad(one[k], one[(k + 1) % 4], two[(k + 1) % 4], two[k], color));
  const ridge = ring((X + a) / 2, (Z + b) / 2, H);
  slope(ring(X + 0.2, Z + 0.2, H - 0.02), ridge);
  slope(ring(a, b, eave), ridge);
}, { turned: true });
