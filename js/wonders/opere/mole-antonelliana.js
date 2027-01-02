// mole-antonelliana: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, TAU, WINDOW, arcade, at, band, box, columns, dome, drum, faces, flat, frame, lightTorri, line, mix, moved,
  pane, profile, ring, roof, round, shade, sides, steps, wall, windows, work,
} from "../parts.js";

// Raggio ai vertici di un quadrato di mezzo lato h, per drum e dome con n = 4 (lati verso i punti cardinali).
const square = h => h * Math.SQRT2;


// Mole Antonelliana: il corpo col pronao e, sul retro, il braccio più largo, due tamburi rientranti, la grande volta a padiglione
// coi costoloni, il tempietto a due ordini, la lanterna e la guglia coi terrazzini tondi, con la stella in cima.
export default work("mole-antonelliana", {
  altezza_m: 167.5, lato_base_m: 50, larghezza_corpo_m: 39.6, profondita_base_m: 44, colonne_pronao: 6, larghezza_cupola_m: 30.6, quota_cupola_m: 80, quota_terrazza_m: 85, colonne_tempietto: 6,
  ordini_tempietto: 2, quota_guglia_m: 113, terrazzini: 10, punte_stella: 12, stella_m: 2.4,
}, (p, fine, m) => {
  const STONE = "#e6dac3", PINK = "#d8ad92", COLUMN = "#f4ecdc", SLATE = "#8c938d", RIB = "#d5d3c4", H = m.altezza_m;
  const four = h => faces([-h, h], [-h, h]);
  p.within(moved(0, 0, 0, 0.5), () => {
    const cornice = (list, y0, y1, out) => list.forEach(f => band(p, f, { u0: -out, u1: f.span + out, y0, y1, out, color: STONE }));
    // pianta: il corpo largo A per parte, dietro il braccio trasversale largo B per parte, davanti il pronao; la cupola sta in (0, 0)
    const A = m.larghezza_corpo_m / 2, B = m.lato_base_m / 2, BACK = -20.6, NECK = -7.5, FRONT = 18.5, END = BACK + m.profondita_base_m;
    const fronts = [[[-A, FRONT], [A, FRONT]], [[A, FRONT], [A, NECK]], [[A, NECK], [B, NECK]], [[B, NECK], [B, BACK]], [[B, BACK], [-B, BACK]], [[-B, BACK], [-B, NECK]],
      [[-B, NECK], [-A, NECK]], [[-A, NECK], [-A, FRONT]]].map(([a, b]) => line(a, b));
    // corpo: tre ordini di finestroni fra le lesene, zoccolo, cornicione e tetto d'ardesia
    fronts.forEach((f, k) => {
      const L = f.span, n = Math.max(1, Math.round(L / (fine ? 5.4 : 11)));
      wall(p, f, { y0: 0, y1: 23, color: fine ? PINK : mix(PINK, STONE, 0.4), low: shade(PINK, 0.72) });
      if (!fine) { windows(p, f, { n, half: 1.7, rows: [[2.5, 7], [10, 19]] }); return; }
      pane(p, f, L / 2, L / 2, 0, 1.6, shade(STONE, 0.8));
      for (const [a, b] of [[7.4, 8.4], [15.2, 16]]) pane(p, f, L / 2, L / 2, a, b, STONE, 0.35);
      columns(p, f, { u0: 0.7, u1: L - 0.7, n, last: true, y0: 0, y1: 22, r: 0.85, sides: 4, half: true, color: COLUMN });
      for (let i = 0; i < n; i++) {
        const u = 0.7 + (i + 0.5) * (L - 1.4) / n;
        if (!k && Math.abs(u - L / 2) < 14) continue;         // dietro il pronao
        lightTorri(p, f, u, 1.25, 1.8, 5.2, { rise: 0.9, frame: COLUMN });
        pane(p, f, u, 1.7, 9, 14.4, COLUMN, 0.12); pane(p, f, u, 1.2, 9.4, 13.8, WINDOW, 0.2);
        pane(p, f, u, 1.5, 16.9, 20.6, COLUMN, 0.12); pane(p, f, u, 1.05, 17.2, 20.2, WINDOW, 0.2);
      }
    });
    cornice(fronts, 22, 23.4, fine ? 1.3 : 0.8);
    const T1 = 17.85, T2 = 15.75;
    const eave = [[-A - 0.6, FRONT + 0.6], [A + 0.6, FRONT + 0.6], [A + 0.6, BACK - 0.6], [-A - 0.6, BACK - 0.6]], ridge = [[-T1, T1], [T1, T1], [T1, -T1], [-T1, -T1]], dim = shade(SLATE, 0.7);
    eave.forEach((a, k) => { const b = eave[(k + 1) % 4], [c, d] = [ridge[k], ridge[(k + 1) % 4]];
      p.quad([a[0], 23.4, a[1]], [b[0], 23.4, b[1]], [d[0], 27.8, d[1]], [c[0], 27.8, c[1]], [dim, dim, SLATE, SLATE]); });
    roof(p, [-B - 0.6, B + 0.6], [BACK - 0.6, NECK + 0.6], [23.4, 27.4], { axis: "x", hip: 7, color: SLATE, low: dim });
    // primo tamburo, con la loggia di colonne sotto la gronda d'ardesia
    four(T1).forEach(f => {
      wall(p, f, { y0: 23, y1: 36, color: STONE, low: shade(PINK, 0.8) });
      if (fine) {
        windows(p, f, { u0: 1, u1: f.span - 1, n: 8, half: 0.8, rows: [[28.4, 30]], frame: COLUMN });
        arcade(p, f, { u0: 0.6, u1: f.span - 0.6, n: 12, y0: 31, y1: 36, w: 0.05, open: 0.66, sill: 31.6, spring: 35.2, color: COLUMN, low: COLUMN });
        columns(p, f, { u0: 0.6, u1: f.span - 0.6, n: 12, last: true, y0: 31, y1: 35.6, r: 0.42, w: 0.35, sides: 4, color: COLUMN });
      } else windows(p, f, { n: 5, half: 1.2, rows: [[31.4, 35]] });
    });
    drum(p, { n: 4, r0: square(T1 + 1.9), r1: square(T2), y0: 35.8, y1: 39.2, color: SLATE, low: shade(SLATE, 0.66), top: null });
    // secondo tamburo: cinque lunette per lato
    four(T2).forEach(f => {
      wall(p, f, { y0: 38, y1: 45.5, color: STONE, low: shade(STONE, 0.74) });
      const n = 5;
      for (let i = 0; i < (fine ? n : 3); i++) lightTorri(p, f, f.span * (i + 0.5) / (fine ? n : 3), fine ? 2.3 : 3, 40.4, 41.4, { rise: 2.3, seg: fine ? 6 : 3, frame: fine ? COLUMN : null });
    });
    cornice(four(T2), 44.6, 45.6, fine ? 1 : 0.6);
    // volta: quattro vele curve in alto e piane in orizzontale, coi costoloni verticali e i correnti
    const top = m.quota_cupola_m, h0 = m.larghezza_cupola_m / 2;
    const curve = [[45.5, 1], [51.5, 0.965], [57.6, 0.908], [62, 0.828], [66, 0.725], [70, 0.606], [74, 0.487], [77.2, 0.37], [top, 0.29]].map(([y, v]) => [v * h0, y]);
    const profile = fine ? curve : [0, 2, 4, 6, 8].map(k => curve[k]);
    dome(p, { n: 4, profile: profile.map(([h, y]) => [square(h), y]), panel: SLATE, low: shade(SLATE, 0.72), rib: RIB, width: fine ? 1.1 : 1.3, out: 0.5, flat: true });
    if (fine) for (let q = 0; q < 4; q++) p.within(moved(0, 0, 0, q * TAU / 4), () => {
      for (let i = 0; i + 1 < profile.length; i++) {
        const [a, b] = [profile[i], profile[i + 1]], on = (s, [h, y], e, d) => [s * h + e, y, h + d];
        for (let k = 1; k < 10; k++) {
          const s = k / 5 - 1;
          if (Math.abs(s) * b[0] > b[0] - 0.3 || (k % 2 && i > 5)) continue;
          p.quad(on(s, a, -0.16, 0.22), on(s, a, 0.16, 0.22), on(s, b, 0.16, 0.22), on(s, b, -0.16, 0.22), RIB);
        }
        p.quad(on(-1, a, 0, 0.12), on(1, a, 0, 0.12), [a[0], a[1] + 0.35, a[0] + 0.1], [-a[0], a[1] + 0.35, a[0] + 0.1], shade(SLATE, 0.72));
        for (const s of i === 1 ? [-0.7, -0.3, 0.3, 0.7] : i === 3 ? [-0.5, 0.5] : i === 5 ? [0] : []) {
          const q = on(s, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0, 0.3);
          box(p, [q[0] - 0.6, q[0] + 0.6], [q[1] - 0.9, q[1] + 0.9], [q[2] - 1.2, q[2] + 0.4], "#4a4a44", { top: RIB });
        }
      }
    });
    // tempietto: mensole, terrazza con la balaustra, due ordini di sei colonne per lato, un timpano per lato
    const terrace = m.quota_terrazza_m, s0 = 0.29 * h0, cell = 4.3, orders = [[terrace, 92.6], [93.6, 100.2]];
    drum(p, { n: 4, r0: square(s0), r1: square(6.5), y0: top, y1: terrace, color: STONE, low: shade(SLATE, 0.72), top: "#a9a596" });
    if (fine) four(5.6).forEach(f => windows(p, f, { u0: 0.4, u1: f.span - 0.4, n: 7, half: 0.45, rows: [[81.8, 83.8]], w: 0.15 }));
    four(6.4).forEach(f => pane(p, f, f.span / 2, f.span / 2, terrace, terrace + 1.1, fine ? "#c9c4b2" : STONE, 0));
    for (const [y0, y1] of orders.slice(0, m.ordini_tempietto)) {
      four(cell - 1.3).forEach(f => wall(p, f, { y0, y1, color: "#6e6a5c", low: "#4d493f" }));
      four(cell).forEach(f => {
        if (fine) columns(p, f, { n: m.colonne_tempietto - 1, y0, y1, r: 0.36, sides: 5, color: COLUMN });
        else windows(p, f, { n: 4, half: 0.45, rows: [[y0, y1]], color: COLUMN, w: 0 });
      });
      drum(p, { n: 4, r0: square(cell + 0.6), r1: square(cell + 0.8), y0: y1, y1: y1 + 1, color: STONE, top: "#b4b0a0" });
    }
    const y2 = orders[1][1] + 1;
    for (const axis of ["x", "z"]) roof(p, [-cell - 0.8, cell + 0.8], [-cell - 0.8, cell + 0.8], [y2, y2 + 2.6], { axis, color: SLATE, wall: COLUMN });
    // lanterna: due giri di colonnine, poi la guglia ottagona coi terrazzini
    const spire = m.quota_guglia_m, k = fine ? 12 : 6;
    for (const [a, b, r] of [[y2 + 1.4, 107.6, 3.5], [107.6, spire, 2.9]]) {
      drum(p, { n: k, r0: r - 0.7, y0: a, y1: b, color: "#7b7768", low: "#55513f", top: null });
      if (fine) columns(p, ring(r), { n: 10, y0: a, y1: b - 0.7, r: 0.3, sides: 3, color: COLUMN });
      drum(p, { n: k, r0: r + 0.2, r1: r + 0.5, y0: b - 0.8, y1: b, color: STONE, top: "#a9a596" });
    }
    const foot = H - m.stella_m, wide = y => 2.35 - 2.05 * ((y - spire) / (foot - spire)) ** 0.8;
    const steps = Array.from({ length: m.terrazzini }, (_, k) => spire + (foot - spire) * (1 - (1 - (k + 0.6) / m.terrazzini) ** 1.2));
    [spire, ...steps.filter((_, k) => fine || k % 2), foot].forEach((y, j, all) => {
      if (j + 1 === all.length) return;
      drum(p, { n: fine ? 8 : 4, r0: wide(y), r1: Math.max(0.12, wide(all[j + 1]) * 0.96), y0: y, y1: all[j + 1], color: SLATE, low: shade(SLATE, 0.85), top: null });
      if (j) drum(p, { n: fine ? 10 : 4, r0: wide(y) + 0.35, r1: wide(y) + 0.6, y0: y - 0.55, y1: y + 0.35, color: RIB, top: fine ? shade(RIB, 0.85) : null });
    });
    // stella: dodici punte in un piano verticale, dorata
    const r = m.stella_m / 2, c = H - r;
    for (let i = 0; i < m.punte_stella; i++) {
      const a = i / m.punte_stella * TAU, e = TAU / m.punte_stella / 2;
      const at = (t, d) => [d * Math.sin(t), c + d * Math.cos(t), 0];
      p.tri(at(a, r), at(a + e, r * 0.4), at(a - e, r * 0.4), "#e8b53c");
      p.tri(at(a + e, r * 0.4), at(a - e, r * 0.4), [0, c, 0.15], "#e8b53c");
    }
    // pronao: sei colonne giganti sulla scalinata, trabeazione e timpano
    const half = 14.4, z = END - 1.2;
    for (let k = 0; k < (fine ? 4 : 1); k++) box(p, [-half - 1.6 + k * 0.3, half + 1.6 - k * 0.3], [k * 0.45, fine ? (k + 1) * 0.45 : 1.8], [FRONT, z + 2.4 - k * 0.5], "#cbbfa8");
    columns(p, line([-half + 1.2, z], [half - 1.2, z]), { n: m.colonne_pronao - 1, last: true, y0: 1.8, y1: 22.4, r: 1.15, sides: fine ? 10 : 4, color: COLUMN });
    box(p, [-half, half], [22.4, 25], [FRONT - 0.5, END], STONE, { low: STONE });
    roof(p, [-half - 0.6, half + 0.6], [FRONT - 1.5, END + 0.6], [25, 30], { axis: "z", color: SLATE, wall: COLUMN });
    if (fine) {
      const f = line([-half, FRONT], [half, FRONT]);
      for (let i = 0; i < 5; i++) for (const [a, b] of [[2, 6], [9.4, 14], [16.8, 20.4]]) pane(p, f, 2.6 + i * 5.75, 1.2, a, b, WINDOW, 0.4);
      p.tri([-8.4, 25.6, END + 0.65], [8.4, 25.6, END + 0.65], [0, 28.6, END + 0.65], shade(STONE, 0.78));
    }
  });
}, { turned: true });
