// basilica-di-san-marco: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GOLD, LEAD, STONE, arcade, at, band, bow, box, cross, disc, dome, drum, faces, frame, ghiera, hood, light, line,
  moved, pane, profile, rail, ring, shade, sides, wall, work,
} from "../parts.js";

// Volta a botte dietro il fronte f, larga 2 × half attorno a u: lunetta davanti, estradosso profondo depth, lunetta in fondo.
function vault(p, f, u, half, y, rise, depth, { seg = 8, color, face }) {
  const e = bow(u, half, y, rise, seg);
  for (let i = 0; i < seg; i++) {
    const tone = q => shade(color, 0.72 + 0.33 * (q[1] - y) / rise);
    p.quad(f(...e[i], 0), f(...e[i + 1], 0), f(...e[i + 1], -depth), f(...e[i], -depth), [tone(e[i]), tone(e[i + 1]), tone(e[i + 1]), tone(e[i])]);
    if (i) for (const d of [0, -depth]) p.tri(f(...e[0], d), f(...e[i], d), f(...e[i + 1], d), face);
  }
}

// Coronamento inflesso (a chiglia): arco tondo che in cima si rialza in punta, col bordo chiaro e lo spessore depth.
function crest(p, f, u, half, y, rise, depth, { seg = 10, color, edge }) {
  const e = Array.from({ length: seg + 1 }, (_, i) => {
    const t = 2 * i / seg - 1, q = 1 - Math.abs(t);
    return [u + half * t, y + rise * (0.66 * Math.sqrt(1 - t * t) + 0.34 * q ** 3)];
  });
  for (let i = 0; i < seg; i++) {
    for (const [k, c, d] of seg > 4 ? [[1, edge, 0], [0.88, color, 0.08], [1, shade(color, 0.85), -depth]] : [[1, color, 0]]) {
      const at = ([a, b]) => f(u + (a - u) * k, y + (b - y) * k, d);
      p.tri(f(u, y, d), at(e[i]), at(e[i + 1]), c);
    }
    p.quad(f(...e[i], 0), f(...e[i + 1], 0), f(...e[i + 1], -depth), f(...e[i], -depth), shade(edge, 0.9));
  }
}


// San Marco: la facciata dai cinque portali e dalle cinque lunette d'oro, la terrazza coi cavalli, le guglie e, dietro, le
// cinque cupole di piombo a croce greca con le lanterne a bulbo. Guarda a ovest, come nel mondo: accanto ha il Palazzo Ducale.
export default work("basilica-di-san-marco", {
  lunghezza_m: 76.5, larghezza_m: 62.6, altezza_m: 43, cupole: 5, finestre_per_cupola: 16, portali: 5, archi_superiori: 5,
}, (p, fine, m) => {
  const STONE = "#eadfce", ROSE = "#d8b9a4", BRICK = "#b97f61", DOME = "#b9bcb6", F = m.lunghezza_m / 2, W = m.larghezza_m / 2, TER = 12.4, ROOF = 21;
  p.within(moved(0, 0, 0, -1.297), () => {
    // corpo a croce greca: atrio attorno ai due fianchi, bracci coi tetti di piombo, abside in fondo
    const half = 26, c0 = -5;
    box(p, [-half, half], [0, TER], [c0, F - 3.4], STONE, { low: shade(STONE, 0.78), top: shade(LEAD, 0.95) });
    box(p, [-W, W], [0, 17], [c0 - 11, c0 + 11], shade(STONE, 0.96), { low: shade(STONE, 0.72), top: LEAD });
    box(p, [-14, 14], [0, 17], [-31, c0], shade(BRICK, 1.05), { low: shade(BRICK, 0.75), top: LEAD });
    box(p, [-21, 21], [0, 11], [-29, c0 - 11], shade(BRICK, 1.05), { low: shade(BRICK, 0.75), top: LEAD });
    const seg = fine ? 8 : 3;
    vault(p, line([-9.4, F - 8.6], [9.4, F - 8.6]), 9.4, 9.4, 17, 5, F - 8.6 + 31, { seg, color: LEAD, face: BRICK });
    box(p, [-14, 14], [TER, 17], [c0, F - 8.6], BRICK, { top: LEAD });
    vault(p, line([W - 1, c0 + 9], [W - 1, c0 - 9]), 9, 9, 17, 5, 2 * W - 2, { seg, color: LEAD, face: BRICK });
    p.within(moved(0, 0, -31), () => {
      const f = ring(7.25), n = fine ? 10 : 4;
      wall(p, f, { u0: 0.25, u1: 0.75, n, y0: 0, y1: 15.5, color: BRICK });
      hood(p, f, { u0: 0.25, u1: 0.75, n, r: 7.25, out: 0.4, y: 15.5, tip: 18, color: LEAD });
      if (fine) for (let k = 0; k < 5; k++) light(p, f, 0.3 + k * 0.1, 0.022, 7, 10.6, { rise: 1.2, w: 0.1 });
    });
    if (fine) for (const s of [-1, 1]) {
      // fianchi: arcate dell'atrio e lunettoni dei bracci
      const g = s > 0 ? line([half, F - 3.4], [half, c0 + 11]) : line([-half, c0 + 11], [-half, F - 3.4]);
      for (let k = 0; k < 3; k++) { const u = (k + 0.5) / 3 * g.span; light(p, g, u, 2.8, 0, 6.6, { color: "#8d7058", frame: "#f6efe2", edge: 0.6, seg: 6 }); }
      const e = s > 0 ? line([W, c0 + 11], [W, c0 - 11]) : line([-W, c0 - 11], [-W, c0 + 11]);
      for (const k of [-1, 1]) light(p, e, 11 + k * 5, 2.9, 0, 7, { color: "#8d7058", frame: "#f6efe2", edge: 0.6, seg: 6 });
      const h = s > 0 ? line([W - 1, c0 + 9], [W - 1, c0 - 9]) : line([1 - W, c0 - 9], [1 - W, c0 + 9]);
      for (const k of [-1, 0, 1]) light(p, h, 9 + k * 3.6, 1.1, 17.3, 18.6 + (k ? 0 : 0.9), { frame: "#cf9b7c", edge: 0.4 });
    }
    // facciata, primo ordine: cinque nicchie profonde coi mosaici d'oro, due ordini di colonne di marmo, la terrazza
    const f = line([-half, F], [half, F]), bays = [[0, 9.4], [9.4, 19.6], [19.6, 32.4], [32.4, 42.6], [42.6, 52]], COL = ["#8f9a88", "#b58f86", "#e9e1d2", "#a59a92"];
    bays.slice(0, m.portali).forEach(([a, b], k) => {
      const u = (a + b) / 2, mid = k === 2, r = mid ? 4.4 : 3.45, open = 2 * r / (b - a), spring = mid ? 7.1 : 6.4;
      if (fine) {
        arcade(p, f, { u0: a, u1: b, n: 1, y0: 0, y1: TER - 0.8, open, spring, rise: r, seg: 10, depth: 3, color: STONE, low: shade(STONE, 0.86), dark: "#a98f74",
          jamb: ROSE });
        light(p, f, u, r * 0.9, spring - 0.4, spring + 0.2, { rise: r * 0.84, seg: 8, color: GOLD, w: -2.9 });
        disc(p, f, u, spring + r * 0.36, r * 0.3, mid ? "#a94f3a" : "#5b7f9b", -2.75, 8);
        light(p, f, u, r * 0.42, 0, 3.4, { rise: r * 0.4, color: "#3d4a3f", w: -2.85, frame: "#f2ead9", edge: 0.5 });
        ghiera(p, f, u, r, spring, { rise: r, seg: 10, edge: 0.75, color: "#f8f2e6", w: 0.25 });
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const [y0, y1] of [[0.4, 3.6], [3.9, spring - 0.1]]) {
          const [x, , z] = f(u + s * (r - 0.15 - i * 0.15), 0, -0.4 - i * 0.95);
          drum(p, { x, z, n: 4, r0: 0.36, y0, y1, color: COL[(i + (y0 > 1 ? 1 : 0) + k) % 4], top: null });
        }
      } else {
        wall(p, f, { u0: a, u1: b, y0: 0, y1: TER, color: STONE });
        light(p, f, u, r, 0, spring, { rise: r, seg: 4, color: "#6b5440" }); light(p, f, u, r * 0.85, spring - 0.6, spring, { rise: r * 0.85, seg: 4, color: GOLD, w: 0.3 });
      }
    });
    band(p, f, { y0: TER - 0.8, y1: TER, out: 0.6, w: 0, color: "#f6efe2" });
    box(p, [-half, half], [TER - 0.4, TER], [F - 3.4, F], shade(STONE, 0.95));
    for (const s of [-1, 1]) wall(p, s > 0 ? line([half, F], [half, F - 3.4]) : line([-half, F - 3.4], [-half, F]), { y0: 0, y1: TER, color: STONE });
    if (fine) {
      rail(p, f, { y: TER, h: 1.2, n: 30, w: 0.2, color: "#f8f2e6" });
      for (const [k, s] of [-1.9, -0.75, 0.75, 1.9].entries()) {      // i quattro cavalli
        const c = "#a8843e", x = s * 1.7, z = F - 1.6;
        for (const [dx, dz] of [[-0.35, 0.8], [0.35, 0.8], [-0.35, -0.8], [0.35, -0.8]]) box(p, [x + dx - 0.13, x + dx + 0.13], [TER, TER + 1.5], [z + dz - 0.13,
          z + dz + 0.13], c);
        box(p, [x - 0.5, x + 0.5], [TER + 1.4, TER + 2.5], [z - 1.2, z + 1.2], c);
        box(p, [x - 0.25, x + 0.25], [TER + 2.3, TER + 3.7], [z + 0.8, z + 1.6], shade(c, 1.1));
        box(p, [x - 0.22 + (k % 2 ? 0.1 : -0.1), x + 0.22], [TER + 3.2, TER + 3.8], [z + 1.2, z + 2.2], c);
      }
    }
    // secondo ordine: il finestrone fra quattro lunette d'oro, coi coronamenti inflessi e le guglie
    const zu = F - 5, g = line([-half + 1.4, zu], [half - 1.4, zu]), span = g.span, cuts = [0, 9, 18.2, 31, 40.2, span];
    wall(p, g, { y0: TER, y1: 18, color: STONE, low: shade(STONE, 0.85) });
    box(p, [-half + 1.4, half - 1.4], [TER, 18], [zu - 3.6, zu - 0.05], STONE, { top: LEAD });
    for (let k = 0; k < m.archi_superiori; k++) {
      const [a, b] = [cuts[k], cuts[k + 1]], u = (a + b) / 2, mid = k === 2, h = (b - a) / 2, r = mid ? 4.6 : 3.3, y = mid ? 18.6 : 17;
      crest(p, g, u, h * 0.94, mid ? 18 : 17.6, mid ? 9.4 : 6.2, 3.6, { seg: fine ? 10 : 4, color: mid ? "#4f6b9a" : STONE, edge: "#f8f2e6" });
      light(p, g, u, r, mid ? TER + 1 : y - 0.2, y, { rise: r * (mid ? 1 : 0.95), seg: fine ? 10 : 4, color: mid ? "#3b332c" : GOLD, frame: fine ? "#f8f2e6" : null,
        edge: 0.6, w: 0.2 });
      if (!fine) continue;
      if (mid) {
        for (const x of [-2.7, -0.9, 0.9, 2.7]) pane(p, g, u + x, 0.16, TER + 1, 21.5, "#cbbda8", 0.4);
        pane(p, g, u, 4.5, 16.6, 17, "#cbbda8", 0.4);
        disc(p, g, u, 25.1, 0.95, GOLD, 0.3, 8); pane(p, g, u, 1.5, 24.4, 25.2, GOLD, 0.32);
      } else {
        disc(p, g, u, y + 1.1, 1, "#7f5a46", 0.42, 6); disc(p, g, u - 1.6, y + 0.8, 0.6, "#5b7f9b", 0.42, 6); disc(p, g, u + 1.6, y + 0.8, 0.6, "#a94f3a", 0.42, 6);
        light(p, g, u, 0.7, TER + 1.6, TER + 3, { frame: ROSE, edge: 0.4 });
        disc(p, g, u - 2.9, TER + 2.4, 0.6, "#9c8378", 0.12, 6); disc(p, g, u + 2.9, TER + 2.4, 0.6, "#9c8378", 0.12, 6);
      }
      const [x, , z] = g(u, 0);
      box(p, [x - 0.3, x + 0.3], [mid ? 27.2 : 23.6, mid ? 30 : 25.6], [z - 0.7, z - 0.1], "#f8f2e6");
    }
    for (const u of fine ? cuts : [cuts[0], cuts[2], cuts[3], cuts[5]]) {
      const [x, , z] = g(Math.max(0.6, Math.min(span - 0.6, u)), 0), w = 0.85;
      box(p, [x - w, x + w], [17.4, 20], [z - 1.4, z + 0.3], "#f3eadb");
      if (fine) { for (const [dx, dz] of [[-0.6, -1.15], [0.6, -1.15], [-0.6, 0.05], [0.6, 0.05]]) box(p, [x + dx - 0.16, x + dx + 0.16], [20, 22.4], [z + dz - 0.16,
        z + dz + 0.16], "#f3eadb"); box(p, [x - 0.3, x + 0.3], [20, 21.8], [z - 0.85, z - 0.25], "#cfae7c"); }
      drum(p, { x, z: z - 0.55, n: 4, r0: 1.35, r1: 0.05, y0: fine ? 22.4 : 20, y1: 27.4, color: "#ecdcc0", low: "#b9a78d" });
    }
    // cupole: tamburo di mattoni finestrato, calotta di piombo a spicchi, lanterna e bulbo dorato
    const spots = [[0, c0, 7.2, 1], [0, c0 + 20.5, 7.2, 0.96], [0, c0 - 19, 6.7, 0.86], [-20.2, c0, 6.7, 0.86], [20.2, c0, 6.7, 0.86]];
    spots.slice(0, m.cupole).forEach(([x, z, r, k]) => {
      const n = fine ? m.finestre_per_cupola : 6, y0 = ROOF - 0.6, y1 = 24, H = m.altezza_m, up = v => y1 + (H - y1) * v * k;
      drum(p, { x, z, n, r0: r, y0: 17.5, y1, color: BRICK, low: shade(BRICK, 0.8), top: null });
      if (fine) p.within(moved(x, 0, z), () => sides(n, r).forEach(s => light(p, s, s.span / 2, 0.55, y0 + 0.9, y0 + 2, { frame: "#d6a184", edge: 0.25, seg: 3 })));
      const prof = [[r + 0.45, 0], [r * 1.05, 0.13], [r * 0.99, 0.28], [r * 0.82, 0.43], [r * 0.52, 0.55], [r * 0.2, 0.61]].map(([q, h]) => [q, up(h) - y1]);
      for (let j = 0; j < n; j++) dome(p, { x, z, y: y1, n, profile: fine ? prof : prof.filter((_, i) => i % 2 === 0 || i === 5), panel: shade(DOME, j % 2 ? 0.93 : 1.05),
        low: shade(DOME, 0.72), faces: [j] });
      drum(p, { x, z, n: fine ? 8 : 4, r0: r * 0.2, y0: up(0.6), y1: up(0.7), color: "#7d776b", top: null });
      const b = r * 0.31, m8 = fine ? 8 : 4;
      for (const [a, c, r0, r1] of fine ? [[0.69, 0.75, b * 0.75, b], [0.75, 0.81, b, b * 0.7], [0.81, 0.89, b * 0.7, 0]] : [[0.69, 0.76, b * 0.75, b], [0.76, 0.89, b,
        0]]) drum(p, { x, z, n: m8, r0, r1, y0: up(a), y1: up(c), color: "#c8bd9e", low: "#a1977d", top: null });
      if (fine || x + z === c0) cross(p, [x, z], up(0.86), up(1), GOLD, fine ? 0.85 : 0, 0.13);
      if (fine) box(p, [x - 0.13, x + 0.13], [up(0.95), up(0.95) + 0.26], [z - 0.7, z + 0.7], GOLD);
    });
  });
});
