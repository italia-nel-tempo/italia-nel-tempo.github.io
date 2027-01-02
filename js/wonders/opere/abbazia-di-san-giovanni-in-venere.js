// abbazia-di-san-giovanni-in-venere: a Fossacesia, le tre alte absidi con gli archi ciechi, il portale di marmo in facciata,
// il campanile a vela sul fianco e il chiostro col convento, sul poggio fra gli olivi. Le regole di WORKS (works.js). Fronte
// verso +z (la facciata), absidi verso -z. I pezzi comuni sono in parts.js.
import { arcade, box, drum, line, moved, pane, plate, roof, shade, tree, work, TAU } from "../parts.js";
import { arched, mass } from "../parts-chiese.js";

export default work("abbazia-di-san-giovanni-in-venere", {
  chiesa_lunghezza_m: 52.8, chiesa_larghezza_m: 23.7, larghezza_m: 87, profondita_m: 68, altezza_m: 25, absidi: 3,
}, (p, fine, m) => {
  const STONE = "#c7a672", WARM = "#b5925f", PLASTER = "#dcc08c", TILE = "#b98a66", MARBLE = "#efe7d6", DARK = "#3b2d22", PAVE = "#cfc6b4";
  const B = 5, X = m.larghezza_m / 2, Z = m.profondita_m / 2, AX = 21.55, HW = m.chiesa_larghezza_m / 2;
  const FRONT = 30.4, APSE = FRONT - m.chiesa_lunghezza_m, BACK = APSE + 4.3, RIDGE = m.altezza_m - B;

  // il poggio: la scarpata, il piazzale, il prato del fianco, il giardino del chiostro e gli alberi
  p.land(() => {
    // il contorno del poggio ha gli angoli smussati
    const ring = (x, z, c) => [[-x + c, z], [x - c, z], [x, z - c], [x, -z + c], [x - c, -z], [-x + c, -z], [-x, -z + c], [-x, z - c]];
    const top = ring(X - 2, Z - 2, 7), foot = ring(X, Z, 8);
    for (let k = 0; k < 8; k++) {
      const [a, b, c, d] = [foot[k], foot[(k + 1) % 8], top[(k + 1) % 8], top[k]];
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [c[0], B, c[1]], [d[0], B, d[1]], ["#5d7040", "#5d7040", "#8a9152", "#8a9152"]);
    }
    plate(p, top, B, "#86914f");
    plate(p, [[-X + 6, -18], [X - 6, -18], [X - 7, -Z + 2.5], [-X + 7, -Z + 2.5]], B + 0.06, PAVE);
    plate(p, [[-28, 25], [9.5, 25], [9.5, -11], [-28, -11]], B + 0.1, "#6f8a45");
    for (const [x, z, h] of [[-6, -6, 12], [-1, -8, 10.5], [-11, -7, 9]]) tree(p, [x, B, z], h, 1.7, "#33512f", fine ? 7 : 4);
    const olives = [[-38, 25], [-38, 16], [-38, 6], [-38, -6], [37, 25], [39, 17], [13, -29], [-13, -30], [2, -30], [37, -26]];
    for (const [x, z] of olives) tree(p, [x, B - 0.4, z], 5, 2.4, "#6d8256", fine ? 7 : 4);
  });

  // la chiesa: navata alta fra le due navatelle, coi tetti di coppi
  p.within(moved(AX, B, 0), () => {
    const C = 6, EAVE = 12.6, LEAN = 14.4, UP = 17.2;
    mass(p, [[-HW, 0], [HW, 0], [HW, EAVE], [C, LEAN], [C, UP], [0, RIDGE - 0.25], [-C, UP], [-C, LEAN], [-HW, EAVE]], [BACK, FRONT - 0.3], STONE);
    for (const s of [-1, 1]) {
      p.quad([s * (HW + 0.35), EAVE - 0.1, BACK], [s * (HW + 0.35), EAVE - 0.1, FRONT], [s * C, LEAN + 0.15, FRONT], [s * C, LEAN + 0.15, BACK], [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
      p.quad([s * (C + 0.35), UP - 0.1, BACK], [s * (C + 0.35), UP - 0.1, FRONT], [0, RIDGE, FRONT], [0, RIDGE, BACK], [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
      const clear = s > 0 ? line([C + 0.05, FRONT - 0.4], [C + 0.05, BACK]) : line([-C - 0.05, BACK], [-C - 0.05, FRONT - 0.4]);
      p.quad(clear(0, LEAN), clear(clear.span, LEAN), clear(clear.span, UP - 0.15), clear(0, UP - 0.15), PLASTER);
      const side = s > 0 ? line([HW, FRONT - 0.3], [HW, BACK]) : line([-HW, BACK], [-HW, FRONT - 0.3]);
      if (fine) for (let k = 0; k < 6; k++) {
        const u = (k + 0.5) * side.span / 6;
        arched(p, side, u, 0.6, 7.6, 9.8, { seg: 3, color: DARK, w: 0.12 });
        arched(p, clear, u, 0.45, 14.9, 16.1, { seg: 3, color: DARK, w: 0.12 });
      }
    }
    // il portale laterale sul fianco a sud
    const south = line([HW, FRONT - 0.3], [HW, BACK]);
    arched(p, south, 30, 2, 0, 3.6, { seg: fine ? 5 : 2, color: MARBLE, w: 0.15 });
    arched(p, south, 30, 1.2, 0, 3.4, { seg: fine ? 5 : 2, color: DARK, w: 0.3 });
    // la facciata: il portale di marmo, grande, e la finestra in alto
    const f = line([-HW, FRONT], [HW, FRONT]), u = HW;
    mass(p, [[-HW, 0], [HW, 0], [HW, EAVE], [C, LEAN], [C, UP], [0, RIDGE], [-C, UP], [-C, LEAN], [-HW, EAVE]], [FRONT - 0.3, FRONT], WARM);
    pane(p, f, u, 5, 0, 7, MARBLE, 0.12);
    arched(p, f, u, 4.4, 0, 7, { seg: fine ? 8 : 3, color: MARBLE, w: 0.14 });
    arched(p, f, u, 3, 0, 6.8, { seg: fine ? 8 : 3, color: shade(WARM, 0.62), w: 0.24 });
    arched(p, f, u, 1.9, 0, 5.4, { seg: fine ? 6 : 2, color: DARK, w: 0.34 });
    arched(p, f, u, 2.2, 6, 6, { seg: fine ? 6 : 2, color: MARBLE, w: 0.4 });
    arched(p, f, u, 0.8, 13.4, 15.8, { seg: fine ? 5 : 2, color: DARK, w: 0.14 });

    // le tre absidi sul retro: archi ciechi in basso, cornici, tetto a mezzo cono
    for (const [x, rx, rz, eave] of [[0, 5, 4.3, 16], [8.9, 3.15, 2.7, 12], [-8.6, 3.15, 2.7, 12]]) {
      const n = fine ? 8 : 4, at = k => [x + rx * Math.cos(k / n * Math.PI), BACK - rz * Math.sin(k / n * Math.PI)];
      for (let k = 0; k < n; k++) {
        const a = at(k), b = at(k + 1), g = line(a, b), mid = g.span / 2;
        p.quad(g(0, 0), g(g.span, 0), g(g.span, eave), g(0, eave), [shade(STONE, 0.8), shade(STONE, 0.8), STONE, STONE]);
        p.tri([a[0], eave, a[1]], [b[0], eave, b[1]], [x, eave + 1.6, BACK], shade(TILE, 0.92));
        p.quad(g(0, eave - 0.6, 0.15), g(g.span, eave - 0.6, 0.15), g(g.span, eave, 0.15), g(0, eave, 0.15), MARBLE);
        arched(p, g, mid, mid * 0.82, 0.4, eave * 0.4, { seg: fine ? 4 : 2, color: shade(STONE, 0.68), w: 0.06 });
        arched(p, g, mid, mid * 0.62, 0.4, eave * 0.4, { seg: fine ? 4 : 2, color: shade(STONE, 0.94), w: 0.12 });
        p.quad(g(0, eave * 0.52, 0.1), g(g.span, eave * 0.52, 0.1), g(g.span, eave * 0.56, 0.1), g(0, eave * 0.56, 0.1), "#c98d63");
        if (x === 0 && (k === n / 2 || k === n / 2 - 1)) arched(p, g, mid, 0.4, eave * 0.62, eave * 0.74, { seg: 2, color: DARK, w: 0.16 });
      }
    }
  });

  // il campanile a vela sul fianco: tre aperture in cima
  const tx = [AX + HW, AX + HW + 6.5], tz = [-12.5, -5.6];
  box(p, tx, [B, B + 15], tz, STONE, { top: null });
  roof(p, tx, tz, [B + 15, B + 17], { axis: "x", color: TILE, wall: STONE });
  const belfry = line([tx[1], tz[1]], [tx[1], tz[0]]);
  for (const u of [1.5, 3.45, 5.4]) arched(p, belfry, u, 0.6, B + 11.5, B + 14.2, { seg: fine ? 3 : 2, color: DARK });

  // il convento a est, con tre file di finestre, e le due ali basse del chiostro
  box(p, [-39.4, 9.6], [B, B + 10], [-27, -11], "#c9ad80", { top: null });
  roof(p, [-39.9, 9.6], [-27.5, -10.5], [B + 10, B + 13], { axis: "x", color: TILE, wall: "#c9ad80" });
  const back = line([9.6, -27], [-39.4, -27]);
  for (const y of fine ? [1.2, 4.2, 7.2] : [4.2]) {
    for (let k = 0; k < (fine ? 12 : 6); k++) pane(p, back, (k + 0.5) * back.span / (fine ? 12 : 6), 0.65, B + y, B + y + 1.7, DARK);
  }
  for (const [x, z, axis] of [[[-33, -28], [-11, 25], "z"], [[-33, 9.6], [25, 30], "x"]]) {
    box(p, x, [B, B + 5], z, "#c9ad80", { top: null });
    roof(p, x, z, [B + 5, B + 6.8], { axis, color: TILE, wall: "#c9ad80" });
  }
  for (const g of [line([-27.9, 25], [-27.9, -11]), line([9.6, 24.9], [-27.9, 24.9])]) {
    if (fine) arcade(p, g, { n: 9, y0: B, y1: B + 4.6, open: 0.7, sill: B + 0.6, spring: B + 2.6, rise: 1.3, seg: 3, w: 0.15, color: MARBLE });
    else for (let k = 0; k < 4; k++) arched(p, g, (k + 0.5) * g.span / 4, g.span / 12, B + 0.6, B + 2.6, { seg: 2, color: DARK, w: 0.15 });
  }
  if (fine) drum(p, { x: -9, z: 8, n: 8, r0: 1.3, y0: B, y1: B + 1.1, turn: TAU / 16, color: MARBLE });
}, { turned: true });
