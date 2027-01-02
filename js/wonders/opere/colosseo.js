// colosseo: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  TAU, WINDOW, arcade, at, band, box, columns, inside, jitter, moved, pane, plate, profile, ring, round, shade, sides,
  steps, sweep, work,
} from "../parts.js";


// Colosseo: a nord l'anello esterno superstite, tre ordini di arcate e l'attico con le finestrelle, chiuso ai due capi
// dagli speroni di mattoni; altrove l'anello interno, più basso; dentro, le gradinate in rovina e i sotterranei dell'arena.
export default work("colosseo", {
  asse_maggiore_m: 187.5, asse_minore_m: 156.5, altezza_m: 48.5, arcate: 80, ordini_di_arcate: 3,
  arena_lunga_m: 86, arena_larga_m: 54,
}, (p, fine, m) => {
  const TRAVERTINE = "#ead3a4", BRICK = "#c08e63", INNER = "#d9ba86", RUBBLE = "#b99c74", H = m.altezza_m, N = m.arcate;
  const LEVELS = [0, 0.217, 0.46, 0.7, 1].map(v => v * H), INSET = 9, BAY = 1 / N;
  const outer = ring(m.asse_maggiore_m / 2, m.asse_minore_m / 2), inner = ring(m.asse_maggiore_m / 2 - INSET, m.asse_minore_m / 2 - INSET);
  const from = 23, kept = 34, u0 = from * BAY, u1 = (from + kept) * BAY, far = 2;    // arcate superstiti dell'anello esterno
  p.within(moved(0, 0, 0, 1.95), () => {
    plate(p, round(m.asse_maggiore_m / 2 + 4, m.asse_minore_m / 2 + 4, fine ? 48 : 16), 0.4, "#cdbd9a");
    const order = (f, a, b, k, color) => {
      const y0 = LEVELS[k], y1 = LEVELS[k + 1], tall = y1 - y0, n = Math.round((b - a) / BAY);
      arcade(p, f, fine
        ? { u0: a, u1: b, n, y0, y1, open: 0.64, sill: k ? y0 + 1.2 : y0, spring: y0 + tall * 0.52, rise: 2.1, depth: 4.5, color }
        : { u0: a, u1: b, n: n / far, y0, y1, open: 0.6, sill: y0 + 1, spring: y0 + tall * 0.68, color, dark: "#4a3929" });
      if (!fine) return;
      columns(p, f, { u0: a, u1: b, n, y0, y1, r: 0.95, sides: 3, half: true, color: shade(color, 1.06) });
      band(p, f, { u0: a, u1: b, n, y0: y1 - 1.5, y1, out: 1.3, color: shade(color, 1.05) });
    };
    for (let k = 0; k < m.ordini_di_arcate; k++) order(outer, u0, u1, k, TRAVERTINE);
    // attico: una finestrella ogni due campate, mensole e cornice
    const [y3, y4] = LEVELS.slice(3), n = fine ? kept : kept / far;
    arcade(p, outer, { u0, u1, n, y0: y3, y1: y4, open: 0.26, sill: y3 + 4.6, spring: y3 + 7.4, color: TRAVERTINE, skip: k => !fine || k % 2 });
    if (fine) {
      columns(p, outer, { u0, u1, n, y0: y3, y1: y4 - 1.4, r: 0.6, sides: 3, half: true, color: shade(TRAVERTINE, 1.05) });
      band(p, outer, { u0, u1, n, y0: y4 - 1.4, y1: y4, out: 1.2, color: TRAVERTINE });
    }
    // dietro: la faccia interna dell'attico, di mattoni, e il piano sopra i corridoi
    sweep(p, outer, { u0, u1, n: fine ? kept : 9, profile: [[0, y4], [-2.6, y4], [-2.6, y3], [-INSET, y3 - 1], [-INSET, 26]],
      colors: [TRAVERTINE, [BRICK, shade(BRICK, 0.8)], shade(RUBBLE, 0.9), [shade(BRICK, 0.9), shade(BRICK, 0.6)]] });
    if (fine) {
      const back = inside(outer, 2.6), low = inside(outer, INSET);
      arcade(p, back, { u0, u1, n: kept, y0: y3, y1: y4, open: 0.24, sill: y3 + 4.6, spring: y3 + 7.4, color: BRICK, skip: k => k % 2 });
      arcade(p, low, { u0, u1, n: kept, y0: 26, y1: y3 - 1, open: 0.55, sill: 26, spring: 28.6, rise: 1.7, seg: 3, color: BRICK, dark: "#4a3626" });
    }
    // speroni: dai due capi scendono lungo l'anello scomparso
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const steps = fine ? 5 : 2, at = t => u + s * t * 2.8 * BAY, tall = t => y4 - (y4 - 9) * t;
      for (let k = 0; k < steps; k++) {
        const [a, b] = [k / steps, (k + 1) / steps], [ha, hb] = [tall(a), tall(b)], low = shade(BRICK, 0.85);
        for (const w of [0, -INSET]) p.quad(outer(at(a), 0, w), outer(at(b), 0, w), outer(at(b), hb, w), outer(at(a), ha, w), [low, low, "#d3a679", "#d3a679"]);
        p.quad(outer(at(a), ha, 0), outer(at(b), hb, 0), outer(at(b), hb, -INSET), outer(at(a), ha, -INSET), "#ddb48a");
      }
      p.quad(outer(at(1), 0, 0), outer(at(1), 0, -INSET), outer(at(1), 9, -INSET), outer(at(1), 9, 0), BRICK);
    }
    // anello interno: due ordini e il muro di mattoni che li sormonta
    const v0 = u1, v1 = u0 + 1, rest = N - kept;
    for (let k = 0; k < 2; k++) order(inner, v0, v1, k, INNER);
    const jag = k => (k <= 0 || k >= rest ? 29 : 27 + jitter(k * 3) * 4), pace = fine ? 1 : 4.6;
    for (let k = 0; k < rest; k += pace) {
      const [a, b] = [v0 + k * BAY, v0 + (k + pace) * BAY], [ya, yb] = [jag(k), jag(k + pace)], low = shade(BRICK, 0.85);
      p.quad(inner(a, LEVELS[2]), inner(b, LEVELS[2]), inner(b, yb), inner(a, ya), [low, low, BRICK, BRICK]);
      p.quad(inner(a, ya), inner(b, yb), inner(b, yb, -2.6), inner(a, ya, -2.6), "#d9b48c");
      if (fine) p.quad(inner(a, ya, -2.6), inner(b, yb, -2.6), inner(b, 26.8, -2.6), inner(a, 26.8, -2.6), shade(BRICK, 0.75));
      if (fine && k % 3 === 1) pane(p, inner, (a + b) / 2, BAY * 0.12, 23.8, 25.8, WINDOW, 0.15);
    }
    // gradinate: dal podio dell'arena all'anello interno, a fasce rotte dai muri radiali
    const arena = ring(m.arena_lunga_m / 2, m.arena_larga_m / 2), c = fine ? 36 : 10;
    const seats = [[0, 0], [0, 4.5], [12, 9.5], [12, 14], [25, 20], [25, 24.5], [41.7, 27]];
    sweep(p, arena, { n: c, profile: fine ? seats : [[0, 0], [0, 4.5], [12, 9.5], [12, 14], [41.7, 27]],
      colors: [["#6b543e", "#c2a67f"], ["#a88b67", "#c9ae86"], ["#4f3d2d", "#a5845f"],
        ...(fine ? [["#ae906b", "#ccb088"], ["#5a4533", "#b08c64"]] : []), ["#a98a66", "#c4a67d"]] });
    if (fine) {
      for (let k = 0; k < 80; k++) {
        const u = (k + 0.5) / 80, d = 0.0032, y = [24.9, 27.4];
        p.quad(arena(u - d, y[0], 26.5), arena(u + d, y[0], 26.5), arena(u + d, y[1], 37.5), arena(u - d, y[1], 37.5), "#5b4634");
      }
      for (let k = 0; k < 36; k++) {
        const u = k / 36 + 0.004, d = 0.0022, [a, b] = [13, 24], [ya, yb] = [16.5 + jitter(k) * 2.5, 21.6 + jitter(k + 50) * 1.5];
        p.quad(arena(u - d, ya, a), arena(u + d, ya, a), arena(u + d, yb, b), arena(u - d, yb, b), "#d8bd94");
        for (const e of [-d, d]) p.quad(arena(u + e, 14, a), arena(u + e, ya, a), arena(u + e, yb, b), arena(u + e, 19.6, b), "#94775a");
      }
    }
    // arena: i muri dei sotterranei scoperti e, a est, il tratto di tavolato rifatto
    const [a, b] = [m.arena_lunga_m / 2, m.arena_larga_m / 2];
    plate(p, round(a, b, fine ? 32 : 12), 0.6, "#5f4b38");
    for (const z of fine ? [-19, -14.5, -10, -5.5, -2, 2, 5.5, 10, 14.5, 19] : [-9, 9]) {
      const x = a * Math.sqrt(1 - (z / b) ** 2) - 3;
      box(p, [-x, Math.min(x, 24)], [0.6, 3.4], [z - (fine ? 0.6 : 2), z + (fine ? 0.6 : 2)], "#b89a73");
    }
    plate(p, [...Array.from({ length: 9 }, (_, k) => { const t = (0.09 + k / 8 * 0.32) * TAU; return [a * Math.sin(t), b * Math.cos(t)]; })], 4, "#dcc79c");
  });
}, { turned: true });
