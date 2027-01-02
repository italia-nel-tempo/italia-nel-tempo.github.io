// palazzo-farnese-roma: il grande dado di mattoni chiari col cortile quadrato al centro, il cornicione che sporge molto, le tre
// file di 13 finestre, il portone a bugne col balcone e lo stemma, e le tre logge verso il giardino. Le regole di WORKS
// (works.js). La facciata sulla piazza guarda +z. I pezzi comuni sono in parts.js.
import { arcade, box, disc, faces, light, line, pane, plate, shade, wall, work } from "../parts.js";

export default work("palazzo-farnese-roma", {
  larghezza_m: 61, profondita_m: 77.4, altezza_m: 29, cortile_m: 25.2, finestre: 13,
}, (p, fine, m) => {
  const BRICK = "#cdae84", BASE = "#ab957b", STONE = "#ebe2d0", TILE = "#a9735a", GLASS = "#3a302a", DOOR = "#46545f";
  const out = 1.5, X = m.larghezza_m / 2 - out, Z = m.profondita_m / 2 - out, C = m.cortile_m / 2, H = m.altezza_m, eave = H - 2.4;
  const band = (f, y0, y1, w, color, ends = w) => {
    p.quad(f(-ends, y0, w), f(f.span + ends, y0, w), f(f.span + ends, y1, w), f(-ends, y1, w), color);
    p.quad(f(-ends, y1, w), f(f.span + ends, y1, w), f(f.span, y1), f(0, y1), shade(color, 1.07));
  };
  faces([-X, X], [-Z, Z]).forEach((f, side) => {
    const n = side % 2 ? 16 : m.finestre, step = f.span / n;
    wall(p, f, { y0: 0, y1: 9.6, color: BASE, low: shade(BASE, 0.8) });
    wall(p, f, { y0: 9.6, y1: eave, color: BRICK, low: shade(BRICK, 0.94) });
    // le fasce fra i piani e il cornicione di Michelangelo, col fregio in ombra
    band(f, 9.4, 10.3, 0.4, STONE); band(f, 18.4, 19.2, 0.4, STONE);
    band(f, eave, eave + 0.9, 0.25, shade(STONE, 0.62));
    band(f, eave + 0.9, H, out, STONE);
    // i cantonali di travertino a denti
    if (fine) for (let k = 0; k < 14; k++) {
      const y = k * 1.85 + 0.2, long = k % 2 ? 2.4 : 1.5;
      pane(p, f, long / 2, long / 2, y, y + 1.4, STONE, 0.12); pane(p, f, f.span - long / 2, long / 2, y, y + 1.4, STONE, 0.12);
    }
    const mid = (n - 1) / 2, portal = side === 0;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      if (!fine) {
        if (side % 2 === 0 || k % 2 === 0) for (const [a, b] of [[3, 7], [12, 16], [20.4, 24]]) pane(p, f, u, 1.1, a, b, GLASS, 0.15);
        continue;
      }
      if (side === 2 && Math.abs(k - mid) <= 2) continue;
      if (!(portal && k === mid)) {
        pane(p, f, u, 1.35, 2.6, 7.2, STONE, 0.12); pane(p, f, u, 0.95, 3, 6.6, GLASS, 0.22);
        pane(p, f, u, 1.5, 11.6, 16.4, STONE, 0.12); pane(p, f, u, 0.9, 12, 15.8, GLASS, 0.22);
        if (k % 2) p.tri(f(u - 1.9, 16.4, 0.35), f(u + 1.9, 16.4, 0.35), f(u, 17.8, 0.35), STONE);
        else light(p, f, u, 1.9, 16.35, 16.4, { rise: 1.3, seg: 3, color: STONE, w: 0.35 });
      }
      light(p, f, u, 0.85, 20.6, 23, { frame: STONE, edge: 0.5, color: GLASS, seg: 3, w: 0.12 });
      p.tri(f(u - 1.6, 24.4, 0.3), f(u + 1.6, 24.4, 0.3), f(u, 25.5, 0.3), STONE);
    }
  });
  const front = line([-X, Z], [X, Z]), c = front.span / 2;
  // il portone ad arco fra le bugne, il balcone, la porta finestra e lo stemma coi gigli
  light(p, front, c, 2, 0, 5.4, { frame: STONE, edge: 1.8, color: DOOR, seg: fine ? 6 : 2, w: 0.3 });
  box(p, [-5, 5], [10.2, 11.4], [Z, Z + 1.4], STONE);
  pane(p, front, c, 2.4, 11.4, 16.6, STONE, 0.3); pane(p, front, c, 1.6, 11.4, 15.8, "#4a6470", 0.45);
  disc(p, front, c, 19.6, 1.5, "#f3ecdc", 0.6, fine ? 8 : 4, 1.35);
  if (fine) {
    for (const s of [-2.6, 2.6]) disc(p, front, c + s, 18.4, 0.7, "#f3ecdc", 0.55, 6);
    for (const [at, colors] of [[-4, ["#2f4f93", "#f4f0e4", "#b8433a"]], [2.4, ["#2f4f93", "#2f4f93", "#2f4f93"]]]) {
      colors.forEach((color, k) => p.quad(front(c + at + k * 0.55, 16.6, 1.5), front(c + at + (k + 1) * 0.55, 16.6, 1.5), front(c + at + (k + 1) * 0.55, 12.4, 1.7), front(c + at + k * 0.55, 12.4, 1.7), color));
    }
  }
  // il lato verso il giardino: al centro tre logge su tre piani
  const back = line([X, -Z], [-X, -Z]);
  if (fine) for (const [a, b] of [[0.4, 6.4], [10.6, 15.6], [19.6, 23.8]]) {
    for (let k = -1; k <= 1; k++) light(p, back, back.span / 2 + k * 6, 2.2, a, b, { frame: STONE, edge: 0.7, color: "#4d3f33", seg: 5, w: 0.15 });
  }

  // --- il cortile quadrato: portico ad archi e due piani di finestre --------------------------------------------------
  const yard = [line([-C, -C], [C, -C]), line([C, -C], [C, C]), line([C, C], [-C, C]), line([-C, C], [-C, -C])];
  for (const f of yard) {
    if (fine) arcade(p, f, { n: 5, y0: 0, y1: 9.6, open: 0.68, spring: 5.4, rise: 1.7, seg: 4, color: STONE, low: shade(STONE, 0.85), dark: "#5d4d3f" });
    else { wall(p, f, { y0: 0, y1: 9.6, color: STONE }); pane(p, f, f.span / 2, f.span * 0.42, 1, 6, "#5d4d3f", 0.1); }
    wall(p, f, { y0: 9.6, y1: eave, color: shade(BRICK, 1.04), low: shade(BRICK, 0.9) });
    if (!fine) continue;
    band(f, 9.5, 10.2, 0.1, STONE, 0); band(f, 18.4, 19, 0.1, STONE, 0);
    for (let k = 0; k < 5; k++) for (const [a, b] of [[12, 16], [20.5, 24.2]]) light(p, f, (k + 0.5) * f.span / 5, 1.1, a, b, { frame: STONE, edge: 0.5, color: GLASS, seg: 2 });
  }
  plate(p, [[-C, C], [C, C], [C, -C], [-C, -C]], 0.1, "#c4b69c");

  // --- il tetto basso di coppi, a quattro falde doppie attorno al cortile -------------------------------------------
  const ring = (a, b, y) => [[-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b]];
  const slope = (one, two, color) => { for (let k = 0; k < 4; k++) p.quad(one[k], one[(k + 1) % 4], two[(k + 1) % 4], two[k], color[k]); };
  const ridge = ring((X + C) / 2, (Z + C) / 2, H), tones = [TILE, shade(TILE, 0.9), shade(TILE, 0.78), shade(TILE, 0.88)];
  slope(ring(X + out, Z + out, H - 0.05), ridge, tones);
  slope(ring(C, C, eave), ridge, [...tones.slice(2), ...tones.slice(0, 2)]);
  if (fine) for (const x of [-18, 14, 20]) box(p, [x - 0.8, x + 0.8], [eave, H], [-22, -20], BRICK);
}, { turned: true });
