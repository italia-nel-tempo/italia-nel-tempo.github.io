// santuario-di-santa-maria-dell-isola: lo scoglio alto di tufo chiaro sopra la spiaggia, con la scala nella roccia, e in cima
// la chiesa color crema col portico a cinque archi, i pinnacoli e il campanile a vela al centro. Le regole di WORKS
// (works.js). Fronte verso +z (il portico). I pezzi comuni sono in parts.js.
import { box, crag, cross, drum, faces, jitter, line, merlons, mix, pane, plate, roof, shade, tree, work, TAU, WATER } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("santuario-di-santa-maria-dell-isola", {
  larghezza_m: 48, profondita_m: 42, altezza_m: 43.5, chiesa_larghezza_m: 21, scoglio_m: 30, archi_portico: 5,
}, (p, fine, m) => {
  const CREAM = "#eadfc0", LOW = "#d6c9a6", BAND = "#c2b08a", TRIM = "#ede3c8", DARK = "#3b3026", TILE = "#b5684a", ROCK = "#cdb78e", SHADE = "#ab9470", GREEN = "#5f7238", SAND = "#dcc896";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, G = m.scoglio_m, W = m.chiesa_larghezza_m / 2;

  // la spiaggia, lo scoglio a strati e la scala che sale
  p.land(() => {
    const n = fine ? 28 : 12;
    const ring = (rx, rz, cz, seed, dent) => Array.from({ length: n + 1 }, (_, k) => {
      const a = (k % n) / n * TAU, swell = v => Math.sign(v) * Math.abs(v) ** 0.7, in_ = k % (n / 4) ? 1 - jitter((k % n) * 7 + seed) * dent : 1;
      return [rx * in_ * swell(Math.sin(a)), cz + rz * in_ * swell(Math.cos(a))];
    });
    const beach = ring(X, Z, 0, 1, 0);
    plate(p, beach.slice(0, -1), 0, SAND);
    const rows = crag(p, {
      rows: [{ y: 0, pts: ring(20, 17, -1, 3, 0.1) }, { y: 11, pts: ring(17.5, 14.5, -2, 9, 0.16) }, { y: 21, pts: ring(16.5, 13, -2.5, 17, 0.18) }, { y: G, pts: ring(13.5, 11, -2.5, 23, 0.08) }],
      rough: fine ? 1.2 : 0.5,
      color: (y, k) => mix(jitter(k) < (y > 22 ? 0.4 : 0.08) ? GREEN : ROCK, SHADE, jitter(k * 3) * 0.6),
    });
    const top = rows.at(-1);
    for (let k = 0; k < n; k++) p.tri([0, G, -2.5], top[k], top[k + 1], mix(ROCK, GREEN, 0.35));
    // cespugli in cima, dietro e ai lati della chiesa
    for (let k = 0; k < (fine ? 26 : 10); k++) {
      const a = jitter(k * 9) * TAU, x = 13.5 * Math.sin(a), z = -2.5 + 10.5 * Math.cos(a);
      if (z > 5 && Math.abs(x) < 10) continue;
      tree(p, [x, G - 1, z], 3 + jitter(k) * 4, 1.6, k % 3 ? "#4d6433" : GREEN, fine ? 6 : 3);
    }
    // la scala nella roccia: tre rampe a zigzag
    const flights = [[[-6, 4, 20.5], [9, 12, 15.5]], [[9, 12, 15.5], [-7, 21, 12.5]], [[-7, 21, 12.5], [1, G, 8.8]]];
    for (const [a, b] of flights) {
      const steps = fine ? 14 : 2, f = t => a.map((v, i) => v + (b[i] - v) * t);
      for (let i = 0; i < steps; i++) {
        const [x0, y0, z0] = f(i / steps), [x1, y1, z1] = f((i + 1) / steps);
        if (!fine) {
          p.quad([x0, y0, z0 + 0.9], [x1, y1, z1 + 0.9], [x1, y1, z1 - 0.9], [x0, y0, z0 - 0.9], "#cfc3a4");
          p.quad([x0, y0 - 1.2, z0 + 0.9], [x1, y1 - 1.2, z1 + 0.9], [x1, y1, z1 + 0.9], [x0, y0, z0 + 0.9], SHADE);
          continue;
        }
        p.quad([x0, y0, z0 + 0.9], [x1, y0, z1 + 0.9], [x1, y1, z1 + 0.9], [x0, y1, z0 + 0.9], TRIM);
        p.quad([x0, y1, z0 + 0.9], [x1, y1, z1 + 0.9], [x1, y1, z1 - 0.9], [x0, y1, z0 - 0.9], "#cfc3a4");
        p.quad([x0, y0 - 2, z0 + 0.9], [x1, y0 - 2, z1 + 0.9], [x1, y0, z1 + 0.9], [x0, y0, z0 + 0.9], SHADE);
      }
    }
  });

  // il piazzale davanti al portico
  const F = 3.5, B = -9, H = G + 9;
  box(p, [-8, 8], [G - 1.5, G + 0.9], [F, 9.5], CREAM, { low: LOW, top: "#cdbf9e" });

  // la chiesa: il corpo, le fasce, i cinque archi del portico e le finestre del piano alto
  box(p, [-W, W], [G, H], [B, F], CREAM, { low: LOW, top: "#c9bc9c" });
  const front = line([-W, F], [W, F]);
  for (let i = 0; i < 5; i++) {
    const u = W + (i - 2) * 3.9, half = i === 2 ? 1.55 : 1.35, spring = G + 2.8 + (i === 2 ? 0.3 : 0);
    arched(p, front, u, half + 0.4, G + 0.9, spring, { color: TRIM, w: 0.08, seg: fine ? 6 : 2 });
    arched(p, front, u, half, G + 0.9, spring, { color: DARK, w: 0.16, seg: fine ? 6 : 2 });
  }
  for (const u of [W - 7.6, W - 3.9, W, W + 3.9, W + 7.6]) {
    if (fine) arched(p, front, u, 0.75, H - 3.2, H - 1.7, { color: TRIM, w: 0.08 });
    arched(p, front, u, 0.5, H - 3, H - 1.8, { color: DARK, w: 0.14, seg: fine ? 4 : 2 });
  }
  for (const f of faces([-W, W], [B, F])) {
    pane(p, f, f.span / 2, f.span / 2, H - 4.1, H - 3.6, BAND, 0.06);
    pane(p, f, f.span / 2, f.span / 2, H - 0.4, H, TRIM, 0.12);
    if (fine) for (const y of [G + 1.6, G + 2.8, G + 6.6]) if (f !== front) pane(p, f, f.span / 2, f.span / 2, y, y + 0.25, BAND, 0.05);
    merlons(p, f, { n: Math.round(f.span / 2.6), y: H, h: 0.5, share: 0.9, deep: 0.5, color: CREAM, plain: true });
    const n = fine ? Math.round(f.span / 3) : 3;
    for (let k = 0; k <= n; k++) {
      const [x, , z] = f(k * f.span / n, 0, -0.35);
      drum(p, { x, z, n: fine ? 5 : 3, r0: 0.35, r1: 0, y0: H + 0.4, y1: H + 2.4, color: TRIM });
    }
  }
  if (fine) for (const f of [line([W, F], [W, B]), line([-W, B], [-W, F])]) for (const u of [3, 9]) arched(p, f, u, 0.5, H - 3, H - 1.8, { color: DARK, w: 0.1 });
  roof(p, [-W + 2, -3], [B + 1, F - 3], [H, H + 1.8], { axis: "x", hip: 2, color: TILE, wall: CREAM });

  // il campanile a vela al centro, con le due campane, il timpano e la croce
  const top = m.altezza_m, bell = line([-2.4, F], [2.4, F]);
  box(p, [-2.4, 2.4], [H, H + 2.6], [F - 1.6, F], CREAM, { low: CREAM, top: TRIM });
  for (const u of [1.35, 3.45]) arched(p, bell, u, 0.55, H + 0.5, H + 1.6, { color: DARK, w: 0.1, seg: fine ? 4 : 2 });
  roof(p, [-2.5, 2.5], [F - 1.7, F + 0.1], [H + 2.6, H + 3.5], { axis: "z", color: TRIM, wall: CREAM });
  for (const x of [-2.2, -1.1, 1.1, 2.2]) drum(p, { x, z: F - 0.8, n: fine ? 5 : 3, r0: 0.3, r1: 0, y0: H + 2.6, y1: H + 4.1, color: TRIM });
  cross(p, [0, F - 0.8], H + 3.2, top, shade(DARK, 1.6), fine ? 0.45 : 0, 0.14);
}, { turned: true });
