// castello-monforte: il blocco di pietra chiara in cima al monte, con la grande scarpa inclinata, le mura coi merli, la torre
// quadrata, le due torri tonde agli spigoli di dietro e il cortile aperto. Fronte verso +z. I pezzi sono in parts.js.
import { TAU, box, crag, drum, faces, jitter, light, line, mix, pane, plate, shade, tree, wall, work } from "../parts.js";

export default work("castello-monforte", {
  mura_larghezza_m: 33, mura_profondita_m: 30, larghezza_m: 48, profondita_m: 44, mura_m: 17.5, torre_m: 23, rupe_m: 5, altezza_m: 28, torri_tonde: 2,
}, (p, fine, m) => {
  const STONE = "#cbc3ae", BASE = "#a8a292", PALE = "#d8d0bb", DARK = "#39312a", BRICK = "#b39a7c", ROCK = "#9a957f";
  const X = m.mura_larghezza_m / 2, Z = m.mura_profondita_m / 2, W = m.larghezza_m / 2, D = m.profondita_m / 2;
  const G = m.rupe_m, CORD = G + 11.5, EAVE = G + m.mura_m - 1.4, T = 2.4, S = 3.4;

  // il colle: roccia e prato, coi pini
  p.land(() => {
    const ring = (rx, rz) => Array.from({ length: 13 }, (_, k) => {
      const a = k / 12 * TAU, c = v => Math.sign(v) * Math.abs(v) ** 0.55;
      return [rx * c(Math.sin(a)), rz * c(Math.cos(a))];
    });
    crag(p, { rows: [{ y: 0, pts: ring(W, D) }, { y: G * 0.6, pts: ring(W - 2, D - 2) }, { y: G, pts: ring(X + S + 1.5, Z + S + 1.5) }],
      color: (y, k) => mix(y > G * 0.5 ? "#7f8a55" : "#6d7f4a", ROCK, jitter(k) * 0.7) });
    plate(p, ring(X + S + 1.5, Z + S + 1.5), G, "#7f8f4e");
    const spots = [[-22, 12], [-21, -4], [-20, 17], [22, 14], [21.5, 3], [-13, 20], [15, 20], [-8, -20], [8, -20]];
    for (const [x, z] of fine ? spots : spots.slice(0, 5)) tree(p, [x, 2, z], 7, 1.7, shade("#47663a", 0.9 + jitter(x) * 0.2), fine ? 6 : 4);
  });

  // un lato: scarpa inclinata, cordone, parete dritta e merli; di dentro la parete del cortile
  const outer = faces([-X, X], [-Z, Z]);
  outer.forEach((f, side) => {
    const L = f.span;
    p.quad(f(-S, G, S), f(L + S, G, S), f(L, CORD, 0), f(0, CORD, 0), [shade(BASE, 0.8), shade(BASE, 0.8), BASE, BASE]);
    wall(p, f, { y0: CORD, y1: EAVE, color: PALE, low: STONE });
    if (fine) p.quad(f(-0.3, CORD - 0.4, 0.45), f(L + 0.3, CORD - 0.4, 0.45), f(L + 0.3, CORD + 0.2, 0.45), f(-0.3, CORD + 0.2, 0.45), shade(PALE, 1.08));
    wall(p, line(...[[[X - T, Z - T], [-X + T, Z - T]], [[X - T, -Z + T], [X - T, Z - T]], [[-X + T, -Z + T], [X - T, -Z + T]], [[-X + T, Z - T], [-X + T, -Z + T]]][side]),
      { y0: G, y1: EAVE, color: shade(STONE, 0.86), low: shade(STONE, 0.62) });
    p.quad(f(0, EAVE, 0), f(L, EAVE, 0), f(L - T, EAVE, -T), f(T, EAVE, -T), shade(PALE, 0.92));
    const n = fine ? Math.round(L / 2.6) : 5;
    for (let k = 0; k < n; k++) {
      const u = k * L / n, w = L / n * 0.6;
      p.quad(f(u, EAVE, 0), f(u + w, EAVE, 0), f(u + w, G + m.mura_m, 0), f(u, G + m.mura_m, 0), PALE);
      if (fine) {
        p.quad(f(u, EAVE, -0.7), f(u + w, EAVE, -0.7), f(u + w, G + m.mura_m, -0.7), f(u, G + m.mura_m, -0.7), shade(STONE, 0.8));
        p.quad(f(u, G + m.mura_m, 0), f(u + w, G + m.mura_m, 0), f(u + w, G + m.mura_m, -0.7), f(u, G + m.mura_m, -0.7), shade(PALE, 1.05));
      }
    }
    // poche finestre piccole e quadrate
    if (side === 2) for (const u of [6, 11, 17, 23, 28]) for (const y of fine ? [G + 7, G + 13] : [G + 13]) pane(p, f, u, 0.6, y, y + 1.4, DARK, y < CORD ? (CORD - y) / (CORD - G) * S + 0.15 : 0.1);
  });
  plate(p, [[-X + T, Z - T], [X - T, Z - T], [X - T, -Z + T], [-X + T, -Z + T]], G + 0.05, "#b08468");

  // la porta piccola nella scarpa del fronte
  light(p, outer.s, X + 2, 1.1, G, G + 2.4, { color: DARK, frame: fine ? PALE : null, w: S + 0.15 });

  // l'ingresso sul fianco di destra: il riquadro sporgente del ponte levatoio col grande arco
  const gx = X + S + 0.4;
  box(p, [X - 1, gx], [G, G + m.mura_m - 1], [-1, 5.5], PALE, { low: shade(PALE, 0.72) });
  const gate = line([gx, 5.5], [gx, -1]);
  light(p, gate, 3.25, 1.7, G, G + 3.6, { color: DARK, frame: fine ? shade(PALE, 1.08) : null });
  pane(p, gate, 3.25, 1.9, G + 6.4, G + 12.5, BRICK, 0.1);
  if (fine) for (const u of [2, 4.5]) pane(p, gate, u, 0.25, G + 6.4, G + 13.5, DARK, 0.16);

  // le due torri tonde agli spigoli di dietro, con la scarpa
  let round = 0;
  for (const s of [-1, 1]) {
    const x = s * (X - 0.6), z = -Z + 1, n = fine ? 16 : 8;
    drum(p, { x, z, n, r0: 7.2, r1: 5.2, y0: G, y1: CORD, color: BASE, low: shade(BASE, 0.78), top: null });
    drum(p, { x, z, n, r0: 5.2, y0: CORD, y1: EAVE, color: PALE, low: STONE, top: shade(PALE, 0.92) });
    if (fine) drum(p, { x, z, n, r0: 5.6, y0: CORD - 0.4, y1: CORD + 0.3, color: shade(PALE, 1.08), top: null });
    drum(p, { x, z, n, r0: 5.2, y0: EAVE, y1: EAVE + 0.7, color: PALE, top: null });
    round++;
    if (round === m.torri_tonde) break;
  }

  // la torre quadrata, allo spigolo davanti a sinistra, col suo coronamento di merli
  const tx = [-X, -X + 12.5], tz = [Z - 10, Z], top = G + m.torre_m;
  box(p, tx, [CORD, top - 1.4], tz, PALE, { low: STONE, top: shade(PALE, 0.9) });
  for (const f of faces(tx, tz)) {
    const n = 4;
    for (let k = 0; k < n; k++) {
      const u = k * f.span / (n - 0.4), w = f.span / (n - 0.4) * 0.6;
      p.quad(f(u, top - 1.4, 0), f(u + w, top - 1.4, 0), f(u + w, top, 0), f(u, top, 0), PALE);
      if (fine) p.quad(f(u, top - 1.4, -0.6), f(u + w, top - 1.4, -0.6), f(u + w, top, -0.6), f(u, top, -0.6), shade(STONE, 0.8));
    }
    light(p, f, f.span / 2, 0.8, top - 6.4, top - 4.4, { color: DARK, frame: fine ? shade(PALE, 1.08) : null });
  }
}, { turned: true });
