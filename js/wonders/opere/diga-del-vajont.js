// diga-del-vajont: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  PINE, TAU, WATER, along, at, crag, jitter, plate, rail, shade, slope, smooth, tree, wall, woodland, work,
} from "../parts.js";


// Diga del Vajont: lastra ad arco sottile e altissima nella gola, con le passerelle orizzontali e il coronamento; alle
// spalle, al posto del lago, la frana del monte Toc coperta dal bosco. A sud del modello sta la valle.
export default work("diga-del-vajont", {
  altezza_m: 261.6, coronamento_m: 190, corda_m: 160, spessore_base_m: 22.11, spessore_cima_m: 3.4,
}, (p, fine, m) => {
  const CONCRETE = "#f2ecde", ROCK = "#a9a294", PINE = "#557347", MEADOW = "#6b8a50", H = m.altezza_m, EDGE = 141;
  // mezzo angolo dell'arco del coronamento, dal rapporto fra la corda e lo sviluppo
  let half = 1;
  for (let k = 0; k < 20; k++) half -= (Math.sin(half) / half - m.corda_m / m.coronamento_m) / ((half * Math.cos(half) - Math.sin(half)) / half ** 2);
  const RADIUS = m.coronamento_m / 2 / half, gorge = y => 12 + (m.corda_m / 2 - 12) * Math.max(0, y / H) ** 1.12;   // mezza larghezza della gola
  // punto della diga: s da −1 a 1 da una sponda all'altra, alla quota y, d metri verso valle dal paramento a monte
  const face = (s, y, d) => {
    const v = y / H, R = 46 + (RADIUS - 46) * v, a = s * Math.asin(Math.min(1, gorge(y) / R)), crown = -46 - 9 * Math.sin(Math.PI * v * 0.8);
    return [(R - d) * Math.sin(a), y, crown + R - (R - d) * Math.cos(a)];
  };
  const thick = y => m.spessore_base_m + (m.spessore_cima_m - m.spessore_base_m) * (y / H) ** 0.8;
  const cols = fine ? 18 : 6, rows = fine ? 14 : 4;
  for (const back of [false, true]) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), [y0, y1] = [j, j + 1].map(v => v / rows * H), d = back ? () => 0 : thick;
    const stain = fine ? 0.93 + jitter(i * 3 + (back ? 90 : 0)) * 0.1 : 1, c = y => shade(CONCRETE, stain * (0.62 + 0.4 * Math.min(1, y / H * 1.5)) * (back ? 0.75 : 1));
    p.quad(face(a, y0, d(y0)), face(b, y0, d(y0)), face(b, y1, d(y1)), face(a, y1, d(y1)), [c(y0), c(y0), c(y1), c(y1)]);
  }
  // passerelle sul paramento, coronamento con le mensole
  const rail = (y, tall, out, color, top) => {
    for (let i = 0; i < cols; i++) {
      const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), d = thick(y) + out;
      p.quad(face(a, y, d), face(b, y, d), face(b, y + tall, d), face(a, y + tall, d), color);
      p.quad(face(a, y + tall, d), face(b, y + tall, d), face(b, y + tall, thick(y) - 0.5), face(a, y + tall, thick(y) - 0.5), top);
    }
  };
  for (const y of fine ? [38, 74, 110, 146, 182, 218] : [74, 146, 218]) rail(y, fine ? 2 : 3, 1.6, "#6f675b", "#a79f90");
  for (let i = 0; i < cols; i++) {
    const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), y = H + 2.4;
    const q = [face(a, H, m.spessore_cima_m + 2.6), face(b, H, m.spessore_cima_m + 2.6), face(b, H, -2.2), face(a, H, -2.2)], up = q.map(([x, , z]) => [x, y, z]);
    p.quad(q[0], q[1], up[1], up[0], "#a59d8f"); p.quad(q[2], q[3], up[3], up[2], "#8f887b"); p.quad(...up, "#cfc8ba");
    if (fine) for (const s of [a, (a + b) / 2]) {
      const [d0, d1] = [m.spessore_cima_m + 0.2, m.spessore_cima_m + 2.5], e = 0.012;
      p.quad(face(s - e, H - 7, d0), face(s + e, H - 7, d0), face(s + e, H, d1), face(s - e, H, d1), "#8f887b");
    }
  }
  // la gola: due pareti di roccia che si aprono verso valle; dietro ognuna il monte, che dal bordo sale largo e dolce
  const stone = seed => (y, k) => {
    const v = jitter(k * 1.7 + seed);
    return shade(v < 0.2 ? "#948c7f" : v > 0.8 ? "#bdb5a3" : ROCK, (0.6 + 0.42 * Math.min(1, y / 190)) * (0.9 + v * 0.18));
  };
  const heights = fine ? [0, 26, 58, 92, 128, 162, 196, 228, 254] : [0, 80, 170, 254], along = fine ? 9 : 4, split = fine ? 3 : 2;
  const between = (a, b, t) => a.map((v, q) => v + (b[q] - v) * t);
  const spread = h => 0.8 * h ** 0.75 + 0.2 * (1 - Math.sqrt(1 - h));     // quota di un versante (0 piede, 1 cima) -> strada fatta in piano: piede largo, cima tonda
  const middle = (list, t) => { const k = Math.min(list.length - 2, Math.floor(t)); return between(list[k], list[k + 1], t - k); };
  for (const s of [-1, 1]) {
    const wall = crag(p, { rough: fine ? 4 : 0, color: stone(s > 0 ? 11 : 47), seed: s > 0 ? 300 : 900, rows: heights.map((y, j) => {
      const v = y / 254, back = spread(v), shrink = 1 - 0.5 * back;       // rientra salendo come il monte che la copre
      return { y: j < heights.length - 1 ? y : k => (k === along - 1 ? 240 : 258) + 12 * jitter(k * 5 + (s > 0 ? 3 : 41)), pts: Array.from({ length: along }, (_, i) => {
        const z = 112 - i / (along - 1) * 222, open = Math.max(0, z + 20) ** 2 / 132 * (0.34 + 0.22 * v);       // da valle a monte
        return [s * Math.min(gorge(y) + open - 1.5, Math.max(gorge(y) + 6, (fine ? 118 : 113) - 68 * back)), z * (z > 0 ? shrink : 1 - 0.36 * back)];
      }) };
    }) });
    // il ciglio: un gradino d'erba in cima alla parete, che copre gli attacchi del coronamento; il monte scende dal suo bordo
    const top = wall.at(-1), brink = top.map(([x, y, z]) => [x + s * 12, y - 3, z]);
    p.sheet([top, brink], woodland);
    const nx = (along - 1) * split, nz = (heights.length - 1) * (fine ? 2 : 1), ends = [0, along - 1].map(k => [...wall.slice(0, -1), brink].map(row => row[k]));
    p.tri(ends[0].at(-2), top[0], brink[0], stone(5)(230, 0));
    p.tri(ends[1].at(-2), top.at(-1), brink.at(-1), woodland(...brink.at(-1)));
    const turn = ends.map(([[x, , z]]) => Math.atan2(Math.abs(x), z)), reach = ends.map(([[x, , z]]) => Math.hypot(x, z));
    // il punto del monte: i da valle a monte girando dietro la parete, j dal piede al ciglio della gola
    const hill = (i, j) => {
      const u = i / nx, up = j / nz * (heights.length - 1), edge = middle(ends[u < 0.5 ? 0 : 1], up), rim = middle(brink, u * (along - 1));
      const share = Math.min(1, middle(heights.map(y => [y]), up)[0] / 254);
      const side = smooth(Math.min(1, Math.min(u, 1 - u) * 8)), a = turn[0] + (turn[1] - turn[0]) * u;
      const r = (reach[u < 0.5 ? 0 : 1] * (1 - side) + EDGE * side) * (1 + 0.05 * Math.sin(a * 13 + s) * Math.sin(Math.PI * share));
      const [x, , z] = between([s * r * Math.sin(a), 0, r * Math.cos(a)], rim, spread(share));
      return between(edge, [x, rim[1] * share, z], j === nz ? 1 : side);
    };
    slope(p, { nx, nz, at: hill, color: woodland });
    if (fine) for (let k = 0; k < 26; k++) {
      const [x, y, z] = hill(4 + Math.floor(jitter(k * 3 + s) * (nx - 7)), nz - 1 - Math.floor(jitter(k * 7 + s * 5) * 3));
      tree(p, [x, y - 2, z], 15 + jitter(k) * 7, 5, shade(PINE, 0.85 + jitter(k * 11) * 0.35));
    }
  }
  // la frana dietro la diga: dal paramento a monte sale fin sopra il coronamento, poi scende dolce coi versanti ai lati
  const nx = fine ? 20 : 4, up = fine ? 4 : 1, down = fine ? 14 : 3;
  slope(p, { nx, nz: up + down, at: (i, j) => {
    const u = -1 + 2 * i / nx, v = Math.min(1, j / up), high = 1 - Math.max(0, j - up) / down;
    const near = -58 - 26 * (1 - u * u), top = 0.64 + 0.08 * u * u;
    const away = 1 - spread(high), back = EDGE * (top + (0.995 - top) * away) * (1 + 0.04 * Math.sin(u * 11 + 1) * Math.sin(Math.PI * high));
    const x = u * (96 - 16 * v + 16 * away), far = -Math.sqrt(back ** 2 - x ** 2);
    return [x, (208 + 50 * v ** 0.8) * high, near + (far - near) * v];
  }, color: woodland });
  if (fine) for (let k = 0; k < 26; k++) {
    const at = [(jitter(k * 3) - 0.5) * 130, 224 + jitter(k * 5) * 20, -88 - jitter(k * 5) * 12];
    tree(p, at, 15 + jitter(k * 7) * 7, 5, shade(PINE, 0.85 + jitter(k * 13) * 0.35));
  }
  // il fondo della gola col torrente
  plate(p, [[-13, -40], [13, -40], [56, 116.5], [-56, 116.5]], 1, shade(MEADOW, 0.75));
  plate(p, [[-5, -40], [5, -40], [9, 117], [-9, 117]], 1.8, WATER);
}, { turned: true, foot: p => {
  // il monte sotto la gola: un pendio di bosco che si allarga verso il fondovalle, col torrente che ne scende
  const n = 48, TALL = 118, LEVELS = [1.3, 1.15, 1, 0.8, 0.6, 0.4, 0.25, 0.12, 0], out = d => 62 * d;
  const at = (k, d) => {
    const a = (k / n - 0.5) * TAU, t = Math.max(0, Math.min(1, (Math.abs(a) - 0.15) / 0.5)), r = 116 / Math.max(0.8, Math.cos(a)) * (1 - t) + 139 * t + out(d);
    return [r * Math.sin(a), -d * TALL, r * Math.cos(a)];
  };
  p.within(([x, y, z]) => [x, y / TALL, z], () => {
    slope(p, { nx: n, nz: LEVELS.length - 1, at: (i, j) => at(i, LEVELS[j]), color: woodland });
    plate(p, Array.from({ length: n }, (_, k) => { const [x, , z] = at(k, 0); return [x, z]; }), 0, "#64824f");
    LEVELS.slice(1).forEach((d, j) => {
      const [low, high] = [LEVELS[j], d].map(d => [-d * TALL, 116 + out(d) + 0.8]);
      p.quad([-9, high[0], high[1]], [9, high[0], high[1]], [9, low[0], low[1]], [-9, low[0], low[1]], "#7197b5");
    });
  });
} });
