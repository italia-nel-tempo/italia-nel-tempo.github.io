// basilica-santuario-di-maria-santissima-addolorata: il santuario neogotico di pietra chiara a raggiera, con le sette cappelle a
// cuspide, la grande cupola ottagonale verde con la lanterna e i due campanili a guglia ai lati della facciata a tre cuspidi.
// Fronte verso +z. I pezzi sono in parts.js e parts-chiese.js.
import { TAU, box, cross, dome, drum, faces, light, line, pointed, roof, rose, shade, sides, wall, band, work } from "../parts.js";
import { mass, rake } from "../parts-chiese.js";

export default work("basilica-santuario-di-maria-santissima-addolorata", {
  larghezza_m: 53.4, profondita_m: 60.6, altezza_m: 52, campanili_m: 43, diametro_cupola_m: 19, cappelle: 7, campanili: 2,
}, (p, fine, m) => {
  const STONE = "#e6e0cf", TRIM = "#faf6ea", DARK = "#3f4a48", ROOF = "#5f9c85", DOME = "#62a48c";
  const Z = m.profondita_m / 2, S = fine ? 4 : 1;

  // guglia ottagonale o quadrata con la punta di pietra
  const spike = (x, z, r, y0, y1, color = TRIM, n = 4) => drum(p, { x, z, n, r0: r, r1: 0, y0, y1, color, low: shade(color, 0.8) });
  // frontone a cuspide sopra un fronte f, fra u - half e u + half
  const gable = (f, u, half, y0, y1) => {
    p.tri(f(u - half, y0, 0.15), f(u + half, y0, 0.15), f(u, y1, 0.15), STONE);
    for (const s of fine ? [-1, 1] : []) p.quad(f(u + s * half, y0, 0.3), f(u, y1, 0.3), f(u, y1 + 0.7, 0.3), f(u + s * (half + 0.4), y0, 0.3), TRIM);
  };

  // le cappelle a raggiera: sei poligonali e quella maggiore in fondo
  const chapel = (cx, cz, r) => {
    const n = 8, turn = TAU / 16;
    drum(p, { x: cx, z: cz, n, r0: r, y0: 0, y1: 16, turn, color: STONE, low: shade(STONE, 0.72), top: null });
    if (fine) drum(p, { x: cx, z: cz, n, r0: r + 0.25, r1: r + 0.25, y0: 15.3, y1: 16, turn, color: TRIM, top: null });
    drum(p, { x: cx, z: cz, n, r0: r, r1: 0, y0: 16, y1: 21, turn, color: ROOF, low: shade(ROOF, 0.8) });
    const out = Math.atan2(cx, cz);
    sides(n, r).forEach((g, k) => {
      const a = k * TAU / n;
      if (Math.cos(a - out) < (fine ? 0.2 : 0.8)) return;
      const f = Object.assign((u, y, w = 0) => { const [x, h, z] = g(u, y, w); return [x + cx, h, z + cz]; }, { span: g.span });
      light(p, f, f.span / 2, 0.85, 4, 11.5, { keen: true, seg: S, rise: 1.6, color: DARK, frame: fine ? TRIM : null });
      if (!fine) return;
      gable(f, f.span / 2, f.span / 2 * 0.9, 16, 20);
      const [px, , pz] = f(0, 0, 0);
      box(p, [px - 0.3, px + 0.3], [0, 17], [pz - 0.3, pz + 0.3], TRIM);
      spike(px, pz, 0.55, 17, 21);
    });
  };
  let count = 0;
  for (const s of [-1, 1]) for (const [cx, cz, r] of [[15, 16, 5.8], [20.5, 0.5, 6.2], [15, -15, 5.8]]) { chapel(s * cx, cz, r); count++; }
  if (count < m.cappelle) {                          // la cappella maggiore, in asse con l'ingresso
    const f = faces([-11.5, 11.5], [-26.4, -12]);
    box(p, [-11.5, 11.5], [0, 15], [-26.4, -12], STONE, { low: shade(STONE, 0.72), top: null });
    roof(p, [-11.5, 11.5], [-26.4, -12], [15, 22], { axis: "z", color: ROOF, wall: STONE });
    box(p, [-4, 4], [0, 14], [-Z, -26.4], STONE, { low: shade(STONE, 0.72), top: null });
    roof(p, [-4, 4], [-Z, -26.4], [14, 18], { axis: "z", color: ROOF, wall: STONE });
    for (const u of fine ? [3.5, 19.5] : []) light(p, f.n, u, 1, 4, 11, { keen: true, seg: S, rise: 1.8, color: DARK, frame: TRIM });
    for (const x of [-11.5, 11.5]) spike(x, -26.1, 0.6, 15, 21);
  }

  // l'aula ottagonale col deambulatorio e i bracci verso le cappelle
  drum(p, { n: 8, r0: 18, y0: 0, y1: 19, color: STONE, low: shade(STONE, 0.72), top: null });
  drum(p, { n: 8, r0: 18.4, r1: 10, y0: 19, y1: 23.5, color: ROOF, low: shade(ROOF, 0.75), top: null });
  for (const s of [-1, 1]) {
    box(p, [Math.min(s * 12, s * 21), Math.max(s * 12, s * 21)], [0, 16], [-3, 4], STONE, { top: null });
    roof(p, [Math.min(s * 12, s * 21), Math.max(s * 12, s * 21)], [-3, 4], [16, 21], { axis: "x", color: ROOF, wall: STONE });
  }

  // il tamburo alto con le bifore e una cuspide per lato, la cupola verde e la lanterna
  const R = m.diametro_cupola_m / 2;
  drum(p, { n: 8, r0: R, y0: 19, y1: 33, color: STONE, low: shade(STONE, 0.85), top: null });
  sides(8, R).forEach(f => {
    if (fine) band(p, f, { y0: 32, y1: 33, out: 0.4, color: TRIM });
    for (const d of fine ? [-1.2, 1.2] : [0]) light(p, f, f.span / 2 + d, fine ? 0.9 : 2, 24, 29.5, { keen: true, seg: S, rise: 1.6, color: DARK, frame: fine ? TRIM : null });
    gable(f, f.span / 2, f.span / 2 * 0.85, 31, 37);
  });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = (k - 0.5) * TAU / 8, [x, z] = [R * Math.sin(a), R * Math.cos(a)];
    box(p, [x - 0.4, x + 0.4], [19, 34], [z - 0.4, z + 0.4], TRIM);
    spike(x, z, 0.7, 34, 38);
  }
  dome(p, { y: 33, n: 8, profile: pointed(R - 0.3, 2.2, 11, 0.25, fine ? 7 : 3), panel: DOME, rib: fine ? shade(DOME, 1.25) : null, width: 0.6, out: 0.3 });
  drum(p, { n: 8, r0: 2.4, y0: 43.6, y1: 47.2, color: TRIM, top: null });
  if (fine) sides(8, 2.4).forEach(f => light(p, f, f.span / 2, 0.45, 44.4, 46, { keen: true, seg: S, rise: 0.6, color: DARK }));
  spike(0, 0, 2.6, 47.2, 51, DOME, 8);
  cross(p, [0, 0], 50.3, m.altezza_m, TRIM, fine ? 0.5 : 0, 0.18);

  // la facciata: tre portali, tre grandi finestre e tre cuspidi di pari passo, la centrale più alta
  box(p, [-9.5, 9.5], [0, 18], [14, Z - 0.5], STONE, { low: shade(STONE, 0.72), top: null });
  roof(p, [-9.5, 9.5], [14, Z - 0.9], [18, 24], { axis: "z", color: ROOF, wall: STONE });
  const front = line([-9.5, Z - 0.5], [9.5, Z - 0.5]);
  if (fine) band(p, front, { y0: 9, y1: 9.7, out: 0.3, color: TRIM });
  [[3.4, 2.8, 24.5], [9.5, 3.3, 29], [15.6, 2.8, 24.5]].forEach(([u, half, top], k) => {
    light(p, front, u, k === 1 ? 1.6 : 1.2, 0, k === 1 ? 4.4 : 3.6, { keen: true, seg: S, rise: 2, color: DARK, frame: TRIM, edge: 0.6 });
    gable(front, u, half * 0.85, 6.6, 10.5);
    if (k === 1 && fine) rose(p, front, u, 14.5, 2.4, { stone: TRIM, dark: DARK, n: 10 });
    else light(p, front, u, 1.35, 10.5, 15, { keen: true, seg: S, rise: 2.2, color: DARK, frame: fine ? TRIM : null });
    gable(front, u, half, 18, top);
    spike(-9.5 + u, Z - 0.6, 0.35, top, top + 2.2);
  });
  for (const x of [-9.5, -3.2, 3.2, 9.5]) {
    box(p, [x - 0.45, x + 0.45], [0, 20], [Z - 0.9, Z], TRIM);
    spike(x, Z - 0.45, 0.6, 20, 25);
  }

  // i due campanili quadrati con le bifore, l'orologio, le cuspidi e la guglia verde
  for (const s of [-1, 1]) {
    const x = s * 12.8, x0 = x - 3.2, x1 = x + 3.2, z0 = Z - 7, z1 = Z - 0.6;
    box(p, [x0, x1], [0, 30], [z0, z1], STONE, { low: shade(STONE, 0.72), top: TRIM });
    for (const f of faces([x0, x1], [z0, z1])) {
      for (const y of fine ? [10, 20, 29.2] : []) band(p, f, { y0: y, y1: y + 0.8, out: 0.35, color: TRIM });
      light(p, f, 3.2, 1.2, 22, 26.5, { keen: true, seg: S, rise: 2, color: DARK, frame: fine ? TRIM : null });
      if (fine) light(p, f, 3.2, 1, 11, 16.5, { keen: true, seg: S, rise: 1.6, color: DARK, frame: fine ? TRIM : null });
      if (fine) light(p, f, 3.2, 0.9, 18, 18.6, { rise: 0.9, color: TRIM, w: 0.15 });
      gable(f, 3.2, 2.4, 30, 34);
    }
    for (const cx of [x0, x1]) for (const cz of [z0, z1]) {
      if (fine) box(p, [cx - 0.35, cx + 0.35], [24, 32], [cz - 0.35, cz + 0.35], TRIM);
      spike(cx, cz, 0.55, fine ? 32 : 30, 35.5);
    }
    drum(p, { x, z: (z0 + z1) / 2, n: 8, r0: 2.6, y0: 30, y1: 33, color: STONE, top: null });
    spike(x, (z0 + z1) / 2, 2.8, 33, m.campanili_m - 0.8, ROOF, 8);
    cross(p, [x, (z0 + z1) / 2], m.campanili_m - 1.2, m.campanili_m, TRIM, fine ? 0.4 : 0);
  }
}, { turned: true });
