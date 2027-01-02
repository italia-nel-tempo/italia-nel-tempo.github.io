// spedale-degli-innocenti: il portico chiaro a nove arcate su colonne sottili di pietra grigia, i tondi azzurri col bambino in
// fasce sopra le colonne, la lunga scalinata e il piano delle finestre col timpano sotto il tetto di coppi. Dietro, il primo
// chiostro. La facciata sulla piazza guarda +z. I pezzi comuni sono in parts.js.
import { arc, box, column, disc, light, line, pane, plate, shade, slab, wall, work } from "../parts.js";

export default work("spedale-degli-innocenti", {
  larghezza_m: 73.6, profondita_m: 44, altezza_m: 18.7, arcate: 9, tondi: 10,
}, (p, fine, m) => {
  const PLASTER = "#f1e5c6", SERENA = "#8f8b7f", BLUE = "#2f6db5", WHITE = "#f3eee0", GLASS = "#3c322a", TILE = "#a45c41",
    STEP = "#b1a590", DOOR = "#4b3b2c";
  const X = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const F = D - 4.2, B = F - 5.8;             // F = filo della facciata, B = muro in fondo al portico
  const bay = 5.84, C = m.arcate * bay / 2, floor = 2.3, spring = 7.2, eave = 16.8, half = bay * 0.46;

  // --- la scalinata davanti al portico e il suo piano ------------------------------------------------------------------
  const steps = fine ? 7 : 2;
  for (let k = 0; k < steps; k++) box(p, [-C - 1.5, C + 1.5], [floor * k / steps, floor * (k + 1) / steps], [F + 0.4, D - k * 3.6 / steps], STEP, { low: shade(STEP, 0.7), top: shade(STEP, 1.08) });
  box(p, [-C - 1, C + 1], [0, floor], [B, F + 0.4], STEP, { top: shade(STEP, 1.05) });

  // --- le nove arcate: gli archi, le colonne e i tondi -------------------------------------------------------------------
  const seg = fine ? 10 : 4, outline = [[-C, spring]];
  for (let k = 0; k < m.arcate; k++) {
    const x = -C + (k + 0.5) * bay;
    outline.push(...arc(x - half, x + half, spring, half, seg));
  }
  outline.push([C, spring], [C, 11.2], [-C, 11.2]);
  slab(p, { outline, z: [F - 0.7, F], color: PLASTER, reveal: shade(SERENA, 1.1) });
  const front = line([-C, F], [C, F]);
  for (let k = 0; k < m.arcate; k++) {
    // la ghiera di pietra serena attorno a ogni arco
    const u = (k + 0.5) * bay, n = fine ? 10 : 4;
    for (let i = 0; i < n; i++) {
      const at = (j, r) => front(u - r * Math.cos(Math.PI * j / n), spring + r * Math.sin(Math.PI * j / n), 0.08);
      p.quad(at(i, half), at(i + 1, half), at(i + 1, half + 0.3), at(i, half + 0.3), SERENA);
    }
  }
  for (let k = 0; k <= m.arcate; k++) {
    const x = -C + k * bay;
    if (fine) column(p, x, F - 0.35, { y0: floor, y1: spring, r0: 0.4, r1: 0.34, n: 8, flute: 0.94, cap: [0.52, 0.45, 0.2], color: "#a6a295" });
    else column(p, x, F - 0.35, { y0: floor, y1: spring, r0: 0.42, n: 4, color: "#a6a295" });
    // il tondo di terracotta invetriata col bambino
    const u = k * bay;
    disc(p, front, u, 9.9, 1.15, WHITE, 0.14, fine ? 10 : 6);
    disc(p, front, u, 9.9, 0.95, BLUE, 0.24, fine ? 10 : 6);
    if (fine) { pane(p, front, u, 0.2, 9.2, 10.1, WHITE, 0.34); disc(p, front, u, 10.35, 0.26, WHITE, 0.34, 6); }
  }

  // --- il fondo del portico, coi portoni e le lunette --------------------------------------------------------------------
  const back = line([-C, B], [C, B]);
  wall(p, back, { y0: floor, y1: 11.2, color: shade(PLASTER, 0.86), low: shade(PLASTER, 0.72) });
  if (fine) for (let k = 0; k < m.arcate; k++) {
    const u = (k + 0.5) * bay;
    if (k % 2 === 0) { pane(p, back, u, 1.2, floor, 6.4, SERENA, 0.06); pane(p, back, u, 0.9, floor, 6, DOOR, 0.1); }
    else pane(p, back, u, 0.8, 4, 5.8, GLASS, 0.06);
    light(p, back, u, 1.7, 7.4, 7.4, { color: "#b9906a", seg: 5, w: 0.08 });
  }

  // --- le due campate chiuse ai lati, fra lesene scanalate ----------------------------------------------------------------
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -X : C, x1 = s < 0 ? -C : X;
    const f = line([x0, F], [x1, F]), u = f.span / 2;
    wall(p, f, { y0: 0, y1: 11.2, color: PLASTER, low: shade(PLASTER, 0.76) });
    light(p, f, u, 3.6, floor, spring, { color: shade(PLASTER, 0.93), frame: SERENA, edge: 0.45, seg: fine ? 8 : 3, w: 0.1 });
    light(p, f, u, 2.4, 7.5, 7.5, { color: GLASS, frame: SERENA, edge: 0.3, seg: fine ? 6 : 3, w: 0.28 });
    pane(p, f, u, 1.4, floor - 1.2, 5.6, DOOR, 0.3);
    for (const v of [0.5, f.span - 0.5]) pane(p, f, v, 0.45, floor, 11.2, SERENA, 0.16);
  }

  // --- il cornicione sopra gli archi e il piano delle finestre col timpano --------------------------------------------------
  const whole = line([-X, F], [X, F]);
  box(p, [-X, X], [11.2, 12.3], [F - 0.5, F + 0.45], SERENA, { low: shade(SERENA, 0.75), top: shade(PLASTER, 0.9) });
  wall(p, whole, { y0: 12.3, y1: eave, color: PLASTER, low: PLASTER });
  const windows = [...Array.from({ length: m.arcate }, (_, k) => X - C + (k + 0.5) * bay), 2.6, 7.4, whole.span - 7.4, whole.span - 2.6];
  for (const u of windows) {
    pane(p, whole, u, 0.85, 12.7, 15.2, SERENA, 0.1);
    pane(p, whole, u, 0.55, 13, 14.9, GLASS, 0.16);
    if (fine) p.tri(whole(u - 1.1, 15.2, 0.2), whole(u + 1.1, 15.2, 0.2), whole(u, 16.1, 0.2), SERENA);
  }

  // --- il corpo del portico col suo tetto, le ali e il fondo attorno al chiostro ------------------------------------------
  const body = (x, z, y1) => box(p, x, [0, y1], z, PLASTER, { low: shade(PLASTER, 0.76), top: shade(TILE, 0.9) });
  const Y0 = -17, Y1 = -2, Z0 = -17, Z1 = -2;  // il chiostro, 15 metri di lato
  wall(p, line([X, F], [X, Z1]), { y0: 0, y1: eave, color: PLASTER });
  wall(p, line([-X, Z1], [-X, F]), { y0: 0, y1: eave, color: PLASTER });
  wall(p, line([X, Z1], [-X, Z1]), { y0: 0, y1: eave, color: shade(PLASTER, 0.95) });
  const roof = (x0, x1, z0, z1, y0, y1) => {
    const m2 = (z0 + z1) / 2;
    p.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, m2], [x0, y1, m2], TILE);
    p.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, m2], [x0, y1, m2], shade(TILE, 0.8));
    for (const x of [x0, x1]) p.tri([x, y0, z0], [x, y0, z1], [x, y1, m2], shade(PLASTER, 0.9));
  };
  roof(-X, X, Z1 - 0.4, F + 0.8, eave, H);
  body([-X, Y0], [-D, Z1], 12.5);
  body([Y1, X], [-D, Z1], 12.5);
  body([Y0, Y1], [-D, Z0], 12.5);
  roof(-X, Y0, -D, Z1, 12.5, 14.5); roof(Y1, X, -D, Z1, 12.5, 14.5); roof(Y0, Y1, -D, Z0, 12.5, 14.5);
  plate(p, [[Y0, Z1], [Y1, Z1], [Y1, Z0], [Y0, Z0]], 0.1, "#c3b595");
  if (!fine) return;
  for (const f of [line([Y0, Z0], [Y1, Z0]), line([Y0, Z1], [Y0, Z0]), line([Y1, Z0], [Y1, Z1])]) {
    for (let k = 0; k < 3; k++) {
      const u = (k + 0.5) * f.span / 3;
      light(p, f, u, 1.8, 0.1, 4.2, { color: "#6a5a47", frame: SERENA, seg: 4 });
      pane(p, f, u, 0.6, 8, 10.4, GLASS, 0.1);
    }
  }
  // le finestre sul retro e sui fianchi
  for (const f of [line([X, -D], [-X, -D]), line([X, F], [X, -D]), line([-X, -D], [-X, F])]) {
    for (let u = 4; u < f.span - 3; u += 6.5) for (const y of [3, 8]) pane(p, f, u, 0.7, y, y + 2.2, GLASS, 0.06);
  }
}, { turned: true });
