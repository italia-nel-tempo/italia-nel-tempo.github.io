// ponte-del-mare: a Pescara, la passerella curva a due impalcati (ciclabile rossa e pedonale azzurra) che si aprono ad
// anello sul fiume, sospesi con due ventagli di stralli a una sola antenna sottile e appena inclinata. Le regole di WORKS
// (works.js). Fronte verso +z (il lato del fiume a sud-ovest). I pezzi comuni sono in parts.js.
import { box, drum, shade, work, WATER } from "../parts.js";

// i due percorsi sulla mappa, in metri verso est e verso nord, dalla riva nord alla riva sud
const CYCLE = [[-68, 57], [-56, 53], [-46, 51], [-30, 51], [-16, 53], [-6, 56], [2, 59], [24, 71], [38, 73], [53, 73],
  [65, 71], [79, 67], [90, 62], [102, 54], [114, 44], [126, 29], [135, 13], [142, -9], [149, -27], [160, -48], [171, -64],
  [181, -75], [198, -92], [209, -104], [221, -118]];
const FOOT = [[-68, 60], [-55, 56], [-40, 54], [-24, 54], [-12, 57], [0, 62], [12, 68], [31, 79], [50, 85], [70, 87],
  [88, 83], [106, 75], [119, 64], [130, 50], [139, 31], [142, 13], [143, -2], [149, -20], [159, -42], [175, -65], [192, -82],
  [206, -97], [223, -116]];
const turn = ([e, n]) => [0.858 * e - 0.513 * n, -(0.513 * e + 0.858 * n)];
const ALL = [...CYCLE, ...FOOT].map(turn);
const MID = [0, 1].map(i => (Math.min(...ALL.map(q => q[i])) + Math.max(...ALL.map(q => q[i]))) / 2 + [0, 1.1][i]);
const place = q => turn(q).map((v, i) => v - MID[i]);

export default work("ponte-del-mare", {
  larghezza_m: 342, profondita_m: 115, altezza_m: 50, lunghezza_m: 466, luce_sospesa_m: 172, antenna_m: 50,
}, (p, fine, m) => {
  const RED = "#c0624d", BLUE = "#6f93b4", STEEL = "#b9bec3", UNDER = "#7b828a", MAST = "#e4e6e8", CABLE = "#eef0f2";
  const PIER = "#cfd0cb", QUAY = "#c9c2b0";
  const [CREST, LOW, RAMP, CYCLE_SIDE] = [11, 2, 140, 1];
  const path = pts => {
    const q = pts.map(place), at = [0];
    for (let i = 1; i < q.length; i++) at.push(at[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const L = at.at(-1);
    return s => {
      const i = Math.max(1, at.findIndex(a => a >= s - 1e-9)), t = (s - at[i - 1]) / (at[i] - at[i - 1]);
      const [a, b] = [q[i - 1], q[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, nx: -(b[1] - a[1]) / d, nz: (b[0] - a[0]) / d,
        y: LOW + (CREST - LOW) * Math.sin(Math.min(1, s / RAMP, (L - s) / RAMP) * Math.PI / 2), L };
    };
  };
  // larghi più del vero per vederli; dove i due percorsi si affiancano ognuno si scosta, per non sovrapporsi
  const [cycle, foot] = [path(CYCLE), path(FOOT)];
  const apart = (own, other, side) => {
    const near = Array.from({ length: 300 }, (_, i) => other(other(0).L * i / 299));
    return s => {
      const o = own(s);
      const gap = Math.min(...near.map(q => Math.hypot(q.x - o.x, q.z - o.z)));
      const push = Math.max(0, 6.6 - gap) / 2 * side;
      return { ...o, x: o.x + o.nx * push, z: o.z + o.nz * push };
    };
  };
  const decks = [[apart(cycle, foot, CYCLE_SIDE), 7, RED], [apart(foot, cycle, -CYCLE_SIDE), 6, BLUE]];

  // l'antenna sulla banchina, fra i due impalcati, e il fiume che le passa accanto
  const [MX, MZ] = place([50, 79]), top = [MX, m.antenna_m, MZ - 5];
  const [R0, R1] = [MX + 4, MX + 94];
  const flat = (x0, x1, y, z0, z1, color) => p.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color);
  const Z = m.profondita_m / 2;
  flat(R0, R1, 0, -Z, Z, WATER);
  for (const [x0, x1] of [[MX - 12, R0], [R1, R1 + 10]]) box(p, [x0, x1], [0, LOW], [-Z, Z], shade(QUAY, 0.85), { top: QUAY });

  for (const [at, wide, lane] of decks) {
    const L = at(0).L, n = fine ? 72 : 18;
    const edge = (o, w, dy) => [o.x + o.nx * w, o.y + dy, o.z + o.nz * w];
    for (let i = 0; i < n; i++) {
      const a = at(L * i / n), b = at(L * (i + 1) / n), h = wide / 2;
      p.quad(edge(a, -h, 0), edge(a, h, 0), edge(b, h, 0), edge(b, -h, 0), lane);
      for (const w of [-h, h]) p.quad(edge(a, w, 0), edge(b, w, 0), edge(b, w * 0.55, -2), edge(a, w * 0.55, -2), STEEL);
      p.quad(edge(a, -h * 0.55, -2), edge(a, h * 0.55, -2), edge(b, h * 0.55, -2), edge(b, -h * 0.55, -2), UNDER);
      if (fine) for (const w of [-h, h]) {
        p.quad(edge(a, w, 1), edge(b, w, 1), edge(b, w, 1.35), edge(a, w, 1.35), CABLE);
        p.quad(edge(a, w - 0.15, 0), edge(a, w + 0.15, 0), edge(a, w + 0.15, 1.2), edge(a, w - 0.15, 1.2), STEEL);
      }
    }
    // le pile tonde delle rampe, fuori dalla parte appesa
    for (let s = 22; s < L; s += 36) {
      const o = at(s);
      if (o.x > MX - 60 && o.x < MX + 95) continue;
      if (o.y > 2.6) drum(p, { x: o.x, z: o.z, n: fine ? 10 : 4, r0: 1.3, y0: 0, y1: o.y - 1.8, color: PIER, top: null });
    }
    // gli stralli: dalla cima dell'antenna ai punti lungo l'impalcato, da una parte e dall'altra
    let first = 0, last = 0;
    for (let s = 0; s <= L; s += 2) {
      const x = at(s).x;
      if (!first && x > MX - 70) first = s;
      if (x < MX + 88) last = s;
    }
    const count = fine ? 15 : 7;
    for (let k = 0; k < count; k++) {
      const o = at(first + (last - first) * (k + 0.5) / count), far = Math.abs(o.x - MX) / 90;
      const from = [top[0], 34 + 13 * Math.min(1, far), top[2] + 5 * (1 - (34 + 13 * Math.min(1, far)) / 50)];
      const to = [o.x, o.y, o.z], w = fine ? 0.8 : 1;
      p.quad([from[0] - w, from[1], from[2]], [from[0] + w, from[1], from[2]], [to[0] + w, to[1], to[2]], [to[0] - w, to[1], to[2]], CABLE);
    }
  }

  // l'antenna: un fuso a sezione tonda, appena inclinato, grosso il doppio del vero perché si veda
  const n = fine ? 10 : 5;
  const rim = (t, r, k) => [MX + r * Math.sin(k / n * 2 * Math.PI), top[1] * t, MZ - 5 * t + r * Math.cos(k / n * 2 * Math.PI)];
  for (let k = 0; k < n; k++) {
    for (const [t0, r0, t1, r1] of [[0, 3.4, 0.45, 5.2], [0.45, 5.2, 1, 1.4]]) {
      p.quad(rim(t0, r0, k), rim(t0, r0, k + 1), rim(t1, r1, k + 1), rim(t1, r1, k), MAST);
    }
  }
}, { turned: true });
