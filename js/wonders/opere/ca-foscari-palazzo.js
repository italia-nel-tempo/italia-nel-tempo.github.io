// ca-foscari-palazzo: il grande blocco gotico di mattoni dorati con due finestre a otto luci sovrapposte al centro, le cornici di
// pietra bianca, il fregio di marmo e i balconi; un filo d'acqua davanti. Facciata a sud. I pezzi comuni sono in parts.js.
import { band, box, disc, faces, light, pane, plate, roof, shade, wall, WATER, work } from "../parts.js";

export default work("ca-foscari-palazzo", {
  larghezza_m: 37.3, profondita_m: 27, altezza_m: 32, archi_polifora: 8,
}, (p, fine, m) => {
  const BRICK = "#e0b27a", BASE = "#b26e50", SIDE = "#c29268", WHITE = "#fbf4e6", GLASS = "#423c3a", TILE = "#a9634b", IRON = "#3b2a20";
  const X = m.larghezza_m / 2 - 0.65, water = 5, zFull = m.profondita_m / 2 - water / 2, zF = zFull - 1, zB = zFull - m.profondita_m + 0.65, H = m.altezza_m, eave = H - 2.6;
  const all = faces([-X, X], [zB, zF]), f = all.s;

  all.forEach((g, side) => {
    wall(p, g, { y0: 0, y1: 7, color: side ? BASE : "#b57556", low: "#7e5443" });
    wall(p, g, { y0: 7, y1: eave, color: side ? SIDE : BRICK, low: shade(side ? SIDE : BRICK, 0.92) });
    band(p, g, { y0: 0, y1: 1, out: 0.3, color: "#d8d2c4" });
    band(p, g, { y0: eave - 0.8, y1: eave, out: 0.65, color: WHITE });
  });
  roof(p, [-X, X], [zB, zF], [eave, H], { axis: "x", hip: 10, color: TILE });

  // cantoni di pietra sulla facciata
  if (fine) for (let y = 1.2, k = 0; y < eave - 1.5; y += 1.4, k++) for (const u of [0.55, f.span - 0.55]) pane(p, f, u, 0.35 + (k % 2) * 0.2, y, y + 1, WHITE, 0.07);

  // una finestra ad arco acuto con la sua cornice bianca
  const lancet = (u, half, sill, spring, edge = 0.4, seg = fine ? 4 : 2) =>
    light(p, f, u, half, sill, spring, { keen: true, rise: half * 2, color: GLASS, frame: WHITE, edge, lift: edge * 1.4, seg, w: 0.12 });

  // le due grandi polifore: il pannello traforato bianco, otto archi acuti, i tondi a quadrifoglio e il balcone
  const u0 = 11.2, u1 = f.span - u0, n = m.archi_polifora, d = (u1 - u0) / n;
  const polifora = (sill, spring, top, balcony) => {
    pane(p, f, f.span / 2, (u1 - u0) / 2 + 0.5, sill, top, WHITE, 0.08);
    for (let k = 0; k < n; k++) lancet(u0 + (k + 0.5) * d, d * 0.36, sill, spring, 0);
    if (fine) for (let k = 1; k < n; k++) { const u = u0 + k * d; disc(p, f, u, top - 1, 0.62, shade(GLASS, 1.4), 0.3, 6); }
    if (balcony) { band(p, f, { u0: u0 - 0.9, u1: u1 + 0.9, y0: sill - 0.5, y1: sill + 0.15, out: 1, color: WHITE }); pane(p, f, f.span / 2, (u1 - u0) / 2 + 0.9, sill + 0.15, sill + 1.25, shade(WHITE, 0.96), 0.95); }
    if (fine && balcony) for (let u = u0 - 0.5; u < u1 + 0.5; u += 0.75) pane(p, f, u, 0.14, sill + 0.3, sill + 1.05, shade(GLASS, 2.2), 1);
  };
  polifora(8.2, 11.6, 14.6, true);
  polifora(15.6, 19.4, 22.6, true);
  // il fregio di marmo con lo stemma e la finestra a quattro luci dell'ultimo piano
  pane(p, f, f.span / 2, (u1 - u0) / 2 + 0.9, 22.8, 24.6, WHITE, 0.1);
  disc(p, f, f.span / 2, 23.7, 0.8, "#b9a37c", 0.2, 8);
  pane(p, f, f.span / 2, 4.3, 24.9, 29, WHITE, 0.08);
  for (let k = 0; k < 4; k++) lancet(f.span / 2 - 3 + k * 2, 0.72, 25.1, 26.8, 0);

  // le finestre ai lati, quattro piani
  for (const u of [2.5, 6.9, f.span - 6.9, f.span - 2.5]) for (const [sill, spring] of [[8.4, 11.6], [15.8, 19.4], [24.9, 26.7]]) {
    lancet(u, 0.8, sill, spring, 0.5);
    if (fine) { disc(p, f, u, spring + 2.6, 0.42, WHITE, 0.16, 6); band(p, f, { u0: u - 1.3, u1: u + 1.3, y0: sill - 0.3, y1: sill, out: 0.35, color: WHITE }); }
  }
  // l'acqua: il portone al centro e le finestre ad arco con le grate; i pali davanti
  light(p, f, f.span / 2, 2.3, 0.6, 4, { keen: true, rise: 2.4, color: IRON, frame: WHITE, edge: 0.6, seg: fine ? 5 : 2 });
  for (const u of [2.5, 6.9, 11.8, f.span - 11.8, f.span - 6.9, f.span - 2.5]) light(p, f, u, 0.85, 2.2, 4.6, { color: IRON, frame: WHITE, edge: 0.4, seg: fine ? 4 : 2 });
  // fianchi e retro: finestre ad arco in fila
  [all.e, all.n, all.w].forEach(g => {
    const k = Math.round(g.span / 5.4);
    for (let i = 0; i < k; i++) for (const y of [8.6, 16, 24.6]) light(p, g, (i + 0.5) * g.span / k, 0.75, y, y + 2.8, { keen: true, rise: 1.4, color: GLASS, frame: fine ? WHITE : null, edge: 0.3, seg: 2 });
  });

  p.land(() => {
    plate(p, [[-m.larghezza_m / 2, zFull + water], [m.larghezza_m / 2, zFull + water], [m.larghezza_m / 2, zF], [-m.larghezza_m / 2, zF]], 0.25, WATER);
    if (fine) for (let k = 0; k < 8; k++) {
      const x = -12.5 + k * 25 / 7, z = zF + 1.8;
      box(p, [x - 0.18, x + 0.18], [0, 3.6], [z - 0.18, z + 0.18], k % 2 ? "#b8433a" : "#e9e2d2");
    }
  });
}, { turned: true });
