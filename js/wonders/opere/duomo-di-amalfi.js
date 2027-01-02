// Duomo di Amalfi: la lunga scalinata, la facciata a fasce bicrome col timpano a mosaico d'oro, il portico ad archi intrecciati e il campanile col cupolino maiolicato.
import { TAU, arcade, ball, box, cross, disc, dome, drum, ghiera, light, line, openwork, pane, plate, pointed, roof, shade, wall, work } from "../parts.js";

const STONE = "#ddd2bc", BLACK = "#4a443f", GOLD = "#d9ad4a", WARM = "#c3a47c", GREEN = "#4f8556", YELLOW = "#dcb53f", DARK = "#3a2e26", STAIR = "#8f877b";

export default work("duomo-di-amalfi", { larghezza_m: 48, profondita_m: 86, altezza_m: 44, gradini: 62, apostoli: 12 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const zp = D - 22, base = 10, C = 4;                               // filo del portico, quota del sagrato, asse della scala
  // fasce bicrome su un fronte
  const stripes = (f, y0, y1, step, u0 = 0, u1 = f.span) => {
    if (!fine) { wall(p, f, { u0, u1, y0, y1, color: "#a89d8c" }); return; }
    for (let y = y0, k = 0; y < y1 - 0.05; y += step, k++) wall(p, f, { u0, u1, y0: y, y1: Math.min(y1, y + step), color: k % 2 ? BLACK : STONE, low: k % 2 ? BLACK : STONE });
  };
  // la scalinata
  const steps = fine ? 21 : 4;
  for (let k = 0; k < steps; k++) {
    const y1 = base * (k + 1) / steps, z = D - (D - zp) * k / steps, half = 11 - 3 * k / steps;
    box(p, [C - half, C + half], [0, y1], [zp, z], shade(STAIR, k % 2 ? 0.94 : 1.04), { low: shade(STAIR, 0.7), top: shade(STAIR, 1.2) });
  }
  for (const s of [-1, 1]) p.quad([C + s * 11.4, 0, D], [C + s * 8.4, base, zp], [C + s * 8.4, base + 1.4, zp], [C + s * 11.4, 1.4, D], STONE);
  // il basamento del sagrato
  box(p, [-14, W], [0, base], [zp - 7, zp], "#a89d8c", { low: "#8c8274", top: STONE });
  stripes(line([-14, zp + 0.05], [C - 11, zp + 0.05]), 0, base, 1.25);
  stripes(line([C + 11, zp + 0.05], [W, zp + 0.05]), 0, base, 1.25);
  // il portico: tre finestre traforate, tre archi aperti col mediano più alto, una finestra
  const porch = line([-14, zp], [W, zp]), at = x => x + 14;
  const bay = (x0, x1, spring, rise, y1, tracery) => {
    openwork(p, porch, { u0: at(x0), u1: at(x1), n: 1, y0: base, y1, open: 0.76, spring, rise, seg: fine ? 6 : 2, keen: true, thick: 1, color: STONE, top: null });
    const u = at((x0 + x1) / 2), half = (x1 - x0) * 0.38;
    ghiera(p, porch, u, half, spring, { rise, seg: fine ? 6 : 2, keen: true, edge: 0.7, color: BLACK, w: 0.15 });
    if (!tracery) return;
    for (const d of [-0.33, 0.33]) pane(p, porch, u + d * half, 0.22, base, spring + rise * 0.7, STONE, -0.2);
    if (fine) for (const s of [-1, 1]) for (const d of [-0.66, 0, 0.66]) {
      const a = u + d * half;
      p.quad(porch(a - s * half * 0.5, spring - 1.6, -0.25), porch(a - s * half * 0.5 + 0.35, spring - 1.6, -0.25), porch(a + s * half * 0.2 + 0.35, spring + rise * 0.55, -0.25),
        porch(a + s * half * 0.2, spring + rise * 0.55, -0.25), STONE);
    }
  };
  for (let k = 0; k < 3; k++) bay(-14 + k * 4.4, -14 + (k + 1) * 4.4, 14.5, 2.6, 19.5, true);
  bay(-0.8, 1.6 + 0.4, 14.5, 2.6, 19.5, false);
  bay(2, 7.2, 17, 4, 23, false);
  bay(7.2, 12.4, 14.5, 2.9, 19.5, false);
  bay(12.4, W - 5.4, 14.5, 2.6, 19.5, true);
  stripes(line([W - 5.4, zp], [W, zp]), base, 19.5, 1.2);
  box(p, [-14, W], [19.5, 20.2], [zp - 5, zp + 0.4], shade(STONE, 0.9), { low: BLACK });
  // dentro il portico: parete in ombra e portale
  const deep = line([-14, zp - 6], [W, zp - 6]);
  wall(p, deep, { y0: base, y1: 19.5, color: "#6d6254" });
  light(p, deep, at(C + 0.6), 1.8, base, 14, { color: DARK, frame: GOLD, edge: 0.6 });
  // il timpano sopra l'arco di mezzo
  p.tri([-3, 20.2, zp + 0.2], [12.2, 20.2, zp + 0.2], [4.6, 27.5, zp + 0.2], STONE);
  for (const [x, s] of [[-3, 1], [12.2, -1]]) p.quad([x, 20.2, zp + 0.4], [x + s * 1.2, 20.2, zp + 0.4], [4.6, 26.4, zp + 0.4], [4.6, 27.5, zp + 0.4], BLACK);
  disc(p, porch, at(4.6), 23.9, 1.2, GOLD, 0.35, fine ? 10 : 5);
  // la facciata alta, dietro il portico
  const z = zp - 6.5, mid = 4.6;
  const upper = line([-9, z], [18.2, z]);
  stripes(upper, 10, 26, 1.1);
  box(p, [-9, 18.2], [10, 26], [z - 1, z - 0.1], STONE, { top: TILE_TOP });
  for (const [x, s] of [[-9, 1], [18.2, -1]]) p.tri([x, 26, z], [x + s * 6.6, 26, z], [x + s * 6.6, 29, z], "#b9ac97");
  if (fine) for (let k = 0; k < 9; k++) light(p, upper, 13.6 + (k - 4) * 1.45, 0.45, 23, 24.6, { keen: true, rise: 0.9, color: DARK, frame: STONE, edge: 0.18 });
  // la fascia degli apostoli e il timpano a mosaico
  box(p, [mid - 7, mid + 7], [26, 32], [z - 1.5, z + 0.2], GOLD, { low: shade(GOLD, 0.85) });
  const top = line([mid - 7, z + 0.2], [mid + 7, z + 0.2]);
  for (const y of [26, 31.4]) pane(p, top, 7, 7, y, y + 0.6, "#8a5a46", 0.1);
  for (let k = 0; k < m.apostoli; k++) {
    const u = 0.7 + k * 12.6 / (m.apostoli - 1);
    pane(p, top, u, 0.28, 27, 29.6, ["#5b4a6e", "#e6dfd0", "#8d4550", "#3e5c80"][k % 4], 0.15);
    if (fine) disc(p, top, u, 30, 0.25, "#6b4a38", 0.18, 5);
  }
  const apex = 38;
  p.tri([mid - 7.8, 32, z + 0.4], [mid + 7.8, 32, z + 0.4], [mid, apex, z + 0.4], GOLD);
  for (const s of [-1, 1]) {
    p.quad([mid + s * 8.4, 32, z + 0.7], [mid, apex + 0.4, z + 0.7], [mid, apex - 0.7, z + 0.7], [mid + s * 6.6, 32, z + 0.7], "#c9a45f");
    p.quad([mid + s * 8.4, 32, z + 0.7], [mid, apex + 0.4, z + 0.7], [mid, apex + 0.4, z - 1.5], [mid + s * 8.4, 32, z - 1.5], "#a5614a");
  }
  const g = line([mid - 7, z + 0.5], [mid + 7, z + 0.5]);
  disc(p, g, 7, 34.4, 1.3, "#37589c", 0.3, fine ? 10 : 5, 1.15);
  for (const s of [-1, 1]) pane(p, g, 7 + s * 3, 1.5, 32.7, 33.5, "#ece6da", 0.3);
  cross(p, [mid, z], apex, apex + 2.4, BLACK, 0.8, 0.18);
  // la navata dietro
  const back = -D;
  box(p, [-9, 18.2], [0, 22], [back, z - 1], "#cdbb98", { low: "#a5957a", top: null });
  roof(p, [-9.6, 18.8], [back, z - 1], [22, 30], { axis: "z", color: "#a96c55", wall: "#cdbb98" });
  if (fine) for (const f of [line([18.2, z - 1], [18.2, back]), line([-9, back], [-9, z - 1])]) {
    for (let u = 4; u < f.span - 3; u += 6) light(p, f, u, 0.9, 14, 18, { color: DARK });
  }
  // il campanile, a sinistra e in avanti
  const cx = -W + 5, cz = zp - 2, r = 4.6;
  box(p, [cx - r, cx + r], [0, 30], [cz - r, cz + r], WARM, { low: shade(WARM, 0.7), top: STONE });
  const tower = [line([cx - r, cz + r], [cx + r, cz + r]), line([cx + r, cz + r], [cx + r, cz - r]), line([cx - r, cz - r], [cx - r, cz + r])];
  for (const f of tower) {
    for (const y of [12, 22]) pane(p, f, r, r, y, y + 0.7, STONE, 0.2);
    for (const du of [-1.3, 1.3]) light(p, f, r + du, 0.9, 23.5, 27, { color: DARK, frame: STONE, edge: 0.3 });
    if (fine) light(p, f, r, 1.3, 14.5, 18, { color: DARK, frame: shade(WARM, 0.8), edge: 0.6 });
  }
  drum(p, { x: cx, z: cz, n: fine ? 8 : 6, r0: 3.6, y0: 30, y1: 37, color: YELLOW, top: null });
  for (let k = 0; k < (fine ? 3 : 1); k++) drum(p, { x: cx, z: cz, n: fine ? 8 : 6, r0: 3.75, y0: 31 + k * 2.2, y1: 32.1 + k * 2.2, color: GREEN, top: GREEN });
  dome(p, { x: cx, z: cz, y: 37, n: fine ? 8 : 6, profile: pointed(3.8, 0.5, H - 39, 0, fine ? 4 : 2), panel: YELLOW, rib: fine ? GREEN : null, width: 0.7, out: 0.2 });
  drum(p, { x: cx, z: cz, n: 5, r0: 0.8, r1: 0, y0: H - 2.2, y1: H, color: GREEN });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const o = { x: cx + sx * 3.3, z: cz + sz * 3.3, n: fine ? 7 : 4 };
    drum(p, { ...o, r0: 1.4, y0: 30, y1: 35, color: WARM, top: null });
    drum(p, { ...o, r0: 1.6, y0: 33.6, y1: 35, color: GREEN, top: null });
    drum(p, { ...o, r0: 1.6, r1: 0, y0: 35, y1: 37.5, color: YELLOW });
  }
}, { turned: true, soil: "#9a8f7c" });
const TILE_TOP = "#a96c55";
