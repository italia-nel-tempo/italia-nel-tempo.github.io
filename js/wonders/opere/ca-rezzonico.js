// ca-rezzonico: la facciata barocca tutta di pietra bianca a tre ordini, bugnato e portali all'acqua in basso, due piani di sette
// finestroni ad arco scanditi da coppie di colonne sporgenti, i balconi, l'attico con gli ovali e il grande cornicione.
// Facciata a sud. I pezzi comuni sono in parts.js.
import { band, columns, disc, faces, light, pane, plate, roof, shade, wall, WATER, work } from "../parts.js";

export default work("ca-rezzonico", {
  larghezza_m: 25.3, profondita_m: 36, altezza_m: 23, campate: 7,
}, (p, fine, m) => {
  const STONE = "#f8f6f0", LIGHT = "#ffffff", RUSTIC = "#e6e3da", SIDE = "#ddd3c1", GLASS = "#3b3a44", TILE = "#a4604a", SHADE = "#bdb6a8";
  const out = 0.7, X = m.larghezza_m / 2 - out, water = 5, zFull = m.profondita_m / 2 - water / 2, zF = zFull - out, zB = zFull - m.profondita_m + out;
  const H = m.altezza_m, eave = H - 1.4;
  const all = faces([-X, X], [zB, zF]), f = all.s, n = m.campate, d = f.span / n;

  all.forEach((g, side) => {
    const color = side ? SIDE : STONE;
    wall(p, g, { y0: 0, y1: 7, color: side ? shade(SIDE, 0.94) : RUSTIC, low: shade(RUSTIC, 0.72) });
    wall(p, g, { y0: 7, y1: eave, color, low: shade(color, 0.94) });
    // le cornici marcapiano e il cornicione
    for (const y of [6.6, 13.4]) band(p, g, { y0: y, y1: y + 0.7, out: side ? 0.35 : out, color: LIGHT });
    band(p, g, { y0: 19.4, y1: 19.9, out: 0.4, color: LIGHT });
    band(p, g, { y0: eave - 0.5, y1: eave + 0.25, out, color: LIGHT });
  });
  roof(p, [-X, X], [zB, zF], [eave, H], { axis: "z", hip: 5, color: TILE });

  // il terreno bugnato: tre portali d'acqua al centro e due finestre per lato
  if (fine) for (let y = 1.1; y < 6.4; y += 0.85) pane(p, f, f.span / 2, f.span / 2, y, y + 0.16, shade(RUSTIC, 0.76), 0.06);
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) * d;
    if (k > 1 && k < 5) light(p, f, u, d * 0.34, 0.4, 3.9, { color: GLASS, frame: LIGHT, edge: 0.4, seg: fine ? 5 : 2, w: 0.14 });
    else { pane(p, f, u, d * 0.26, 2, 4.6, LIGHT, 0.12); pane(p, f, u, d * 0.18, 2.3, 4.3, GLASS, 0.2); }
  }
  // i due piani nobili: finestroni ad arco profondi e coppie di colonne
  for (const [sill, spring] of [[7.6, 10.9], [14.4, 17.2]]) {
    // il muro in ombra dietro le colonne, che le stacca
    pane(p, f, f.span / 2, f.span / 2, sill, spring + 2, SHADE, 0.04);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * d;
      light(p, f, u, d * 0.31, sill, spring, { color: GLASS, frame: LIGHT, edge: 0.28, seg: fine ? 6 : 2, w: 0.1 });
      if (fine) disc(p, f, u, spring + d * 0.31 + 0.35, 0.28, shade(STONE, 0.7), 0.3, 6);
    }
    for (let k = 0; k <= n; k++) {
      const u = Math.max(0.3, Math.min(f.span - 0.3, k * d));
      for (const s of fine && k > 0 && k < n ? [-0.34, 0.34] : [0]) columns(p, f, { u0: u + s, u1: u + s + 1, n: 1, y0: sill - 0.2, y1: spring + 2, r: fine ? 0.3 : 0.5, w: 0.5, sides: fine ? 6 : 3, color: LIGHT, half: fine });
    }
    band(p, f, { y0: sill - 0.1, y1: sill + 0.15, out: 0.85, color: LIGHT });
    pane(p, f, f.span / 2, f.span / 2, sill + 0.75, sill + 1.05, LIGHT, 0.86);
    if (fine) for (let u = 0.4; u < f.span; u += 0.6) pane(p, f, u, 0.13, sill + 0.15, sill + 0.8, LIGHT, 0.85);
  }
  // l'attico coi finestrini ovali
  for (let k = 0; k < n; k++) {
    disc(p, f, (k + 0.5) * d, 20.7, 0.5, GLASS, 0.1, fine ? 8 : 4, 0.75);
  }
  if (fine) for (let k = 0; k <= n; k++) pane(p, f, Math.max(0.3, Math.min(f.span - 0.3, k * d)), 0.3, 19.9, eave - 0.5, LIGHT, 0.12);

  // fianchi e retro
  [all.e, all.n, all.w].forEach(g => {
    const k = Math.round(g.span / 4.6);
    for (let i = 0; i < k; i++) for (const y of [2.4, 8.2, 14.8]) light(p, g, (i + 0.5) * g.span / k, 0.7, y, y + 2.4, { color: GLASS, frame: fine ? LIGHT : null, edge: 0.25, seg: 2 });
  });

  p.land(() => plate(p, [[-m.larghezza_m / 2, zFull + water], [m.larghezza_m / 2, zFull + water], [m.larghezza_m / 2, zF], [-m.larghezza_m / 2, zF]], 0.2, WATER));
}, { turned: true });
