// sferisterio-di-macerata: l'arena a mezza luna chiusa da un lungo muro diritto, col giro di colonne giganti e due ordini di
// palchi, e fuori le mura di mattoni ad arcate; l'ingresso con l'iscrizione guarda +z. I pezzi sono in parts.js.
import { TAU, box, disc, light, line, pane, plate, shade, wall, band, work } from "../parts.js";

export default work("sferisterio-di-macerata", {
  larghezza_m: 48, profondita_m: 90, muro_lungo_m: 88, muro_alto_m: 18, palco_largo_m: 40, altezza_m: 22, colonne: 56,
}, (p, fine, m) => {
  const BRICK = "#c89a6c", PALE = "#dcc4a0", STONE = "#e9dcc2", DARK = "#42332a", SAND = "#b98b62", TILE = "#a86a50", RED = "#8d4a3c", SHAFT = "#d2a06c", GRASS = "#6e9048", SEAT = "#7e332c";
  const X0 = -m.larghezza_m / 2, Z = m.profondita_m / 2 - 0.5, H = m.muro_alto_m;
  const HALF = m.muro_lungo_m / 2, DEEP = m.larghezza_m - 1.6, mid = -0.6;   // il giro: fuori e dentro
  // mezza ellisse dal capo sud al capo nord del muro, t da 0 a 1; d = rientro verso il centro
  const at = (t, d = 0) => { const a = t * Math.PI; return [X0 + 1.6 + (DEEP - d) * Math.sin(a), mid + (HALF - d) * Math.cos(a)]; };

  // il muro diritto, con l'orlo
  box(p, [X0, X0 + 1.6], [0, H], [-Z, -Z + m.muro_lungo_m], BRICK, { low: shade(BRICK, 0.72), top: PALE });
  band(p, line([X0, -Z], [X0, -Z + m.muro_lungo_m]), { y0: H - 1.4, y1: H - 0.6, out: 0.4, color: PALE });
  // la platea
  plate(p, Array.from({ length: fine ? 25 : 9 }, (_, k) => at(k / (fine ? 24 : 8), 6)), 0.15, GRASS);
  // le file di poltrone in platea
  for (let k = 0; k < (fine ? 7 : 2); k++) {
    const x = X0 + 17 + k * (fine ? 2.6 : 9), half = 24 - k * (fine ? 1.8 : 6);
    box(p, [x, x + (fine ? 1.4 : 5)], [0, 0.9], [mid - half, mid + half], SEAT);
  }
  plate(p, [at(0, 6), at(1, 6)].concat([[X0 + 1.6, -Z + 2], [X0 + 1.6, Z - 12]]), 0.1, SAND);
  // il palco contro il muro
  box(p, [X0 + 1.6, X0 + 12], [0, 1.6], [mid - m.palco_largo_m / 2, mid + m.palco_largo_m / 2], shade("#7a5a3f", 1), { top: "#8d6c4d" });

  // il giro: fuori mattoni a due ordini di arcate, dentro palchi e colonne
  const n = fine ? 28 : 10;
  for (let k = 0; k < n; k++) {
    const [s, t] = [k / n, (k + 1) / n];
    const out = line(at(s), at(t)), inner = line(at(t, 7), at(s, 7));
    wall(p, out, { y0: 0, y1: H - 1, color: BRICK, low: shade(BRICK, 0.74) });
    band(p, out, { y0: 7.4, y1: 8.4, out: 0.3, color: PALE });
    band(p, out, { y0: H - 2, y1: H - 1, out: 0.5, color: PALE });
    light(p, out, out.span / 2, out.span * 0.27, 0, 4.8, { rise: out.span * 0.27, color: DARK, frame: fine ? PALE : null, edge: 0.35, seg: fine ? 4 : 2 });
    light(p, out, out.span / 2, out.span * 0.2, 9.6, 12.6, { rise: out.span * 0.2, color: DARK, frame: fine ? PALE : null, edge: 0.35, seg: fine ? 4 : 2 });
    if (fine) for (const u of [0.5, out.span - 0.5]) { disc(p, out, u, 6.4, 0.5, DARK, 0.14, 6); disc(p, out, u, 14.8, 0.45, DARK, 0.14, 6); }
    // dentro: fondo in ombra, due solette di palchi col parapetto, l'attico
    wall(p, inner, { y0: 0, y1: 5, color: BRICK, low: shade(BRICK, 0.72) });
    wall(p, inner, { y0: 5, y1: H - 3, color: shade(RED, 0.8), low: shade(RED, 0.6) });
    band(p, inner, { y0: 4.4, y1: 5, out: 1.7, color: STONE });
    band(p, inner, { y0: 9.6, y1: 10.5, out: 0.5, color: PALE });
    wall(p, inner, { y0: H - 3, y1: H - 1, color: PALE, w: 0.9, low: shade(PALE, 0.86) });
    // tetto di coppi fra il muro di fuori e quello di dentro
    const [a, b, c, d] = [at(s, -0.4), at(t, -0.4), at(t, 6.2), at(s, 6.2)];
    p.quad([a[0], H - 1, a[1]], [b[0], H - 1, b[1]], [c[0], H, c[1]], [d[0], H, d[1]], [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
  }
  // le 56 colonne giganti
  for (let k = 0; k < m.colonne; k++) {
    if (!fine && k % 4 !== 1) continue;
    const [x, z] = at((k + 0.5) / m.colonne, 8.3), r = fine ? 0.5 : 0.9;
    for (let j = 0; j < (fine ? 6 : 4); j++) {
      const q = i => { const a = i * TAU / (fine ? 6 : 4); return [x + r * Math.sin(a), z + r * Math.cos(a)]; };
      const [u, v] = [q(j), q(j + 1)];
      p.quad([u[0], 5, u[1]], [v[0], 5, v[1]], [v[0], H - 3, v[1]], [u[0], H - 3, u[1]], [shade(SHAFT, 0.85), shade(SHAFT, 0.85), SHAFT, SHAFT]);
    }
  }
  // balaustra sopra le colonne
  for (let k = 0; k < n; k++) {
    const f = line(at((k + 1) / n, 8.6), at(k / n, 8.6));
    wall(p, f, { y0: H - 3, y1: H - 1.6, color: STONE });
  }

  // il corpo d'ingresso, al capo sud: cinque arcate, cinque finestroni, l'attico con l'iscrizione
  const W = 30, x0 = X0, x1 = X0 + W, z1 = Z, z0 = Z - 13;
  box(p, [x0, x1], [0, 17], [z0, z1], BRICK, { low: shade(BRICK, 0.74), top: TILE });
  const front = line([x0, z1], [x1, z1]);
  for (let k = 0; k < 5; k++) {
    const u = (k + 0.5) * W / 5;
    light(p, front, u, 1.9, 0, 4.6, { rise: 1.9, color: DARK, frame: PALE, edge: 0.5, seg: fine ? 6 : 3 });
    light(p, front, u, 1.5, 9, 13, { rise: 1.5, color: DARK, frame: PALE, edge: 0.7, seg: fine ? 6 : 3 });
    if (fine) for (const s of [-1, 1]) { disc(p, front, u + s * 2.55, 6.2, 0.6, DARK, 0.14, 8); disc(p, front, u + s * 2.55, 14.4, 0.55, DARK, 0.14, 8); }
  }
  for (const y of [7.4, 15.8]) band(p, front, { y0: y, y1: y + 0.9, out: 0.5, color: STONE });
  box(p, [x0, x1], [17, 20.4], [z1 - 2.4, z1], PALE, { top: STONE });
  band(p, front, { y0: 20, y1: 20.5, out: 0.4, color: STONE });
  if (fine) for (const [y, half] of [[19.2, 10], [18.5, 8], [17.8, 2.5]]) pane(p, front, W / 2, half, y, y + 0.35, shade(DARK, 1.6), 0.08);
  box(p, [x0 + W / 2 - 5, x0 + W / 2 + 5], [20.4, 21], [z1 - 1.6, z1 - 0.4], PALE);
  box(p, [x0 + W / 2 - 1.2, x0 + W / 2 + 1.2], [21, m.altezza_m], [z1 - 1.4, z1 - 0.6], STONE);
}, { turned: true });
