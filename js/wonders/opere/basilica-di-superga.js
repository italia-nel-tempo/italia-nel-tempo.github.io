// basilica-di-superga: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GOLD, TAU, WINDOW, arcade, at, ball, band, box, column, cross, disc, dome, drum, faces, flat, frame, hall, light,
  line, moved, openwork, pane, pediment, plate, pointed, profile, rail, ring, roof, round, shade, sides, sweep, wall,
  work,
} from "../parts.js";


// Basilica di Superga: il corpo rotondo giallo e bianco con la grande cupola bruna a costoloni sul tamburo di otto finestre,
// il pronao quadrato di otto colonne e i due campanili sulle ali del convento. Girata verso la vista predefinita.
export default work("basilica-di-superga", {
  lunghezza_m: 51, larghezza_m: 36, altezza_m: 75, colonne: 8, colonne_fronte: 4, campanili: 2, finestre_del_tamburo: 8,
  pronao_largo_m: 16,
}, (p, fine, m) => {
  const OCHRE = "#e2ab62", WHITE = "#f0e8da", DOME = "#85695c", GREY = "#8f8a86", R = m.larghezza_m / 2, B = 3.7, E = 21.4, n = fine ? 32 : 11;
  // z dal centro del corpo rotondo: fronte del pronao, terrazza davanti, piede della gradinata
  const PAD = shade(WHITE, 0.95), LOW = 3, F = m.lunghezza_m - R, YARD = 39.7, FOOT = 46, pw = m.pronao_largo_m / 2, sx = 33, sz = 31.6, tx = 15.5;
  p.within(moved(0, 0, 0, 0.45), () => p.within(moved(0, 0, -3), () => {
    // terrazza colla balaustra, gradinata fra due spallette e zoccolo del pronao
    const pad = { low: shade(PAD, 0.8), top: "#b4a98f" };
    box(p, [-sx, sx], [0, LOW], [-27, sz], PAD, pad);
    box(p, [-tx, tx], [0, LOW], [sz, YARD], PAD, pad);
    if (fine) {
      for (let k = 0; k < 6; k++) box(p, [-6.5, 6.5], [0, LOW * (k + 1) / 6], [YARD, FOOT - (FOOT - YARD) * k / 6], shade(WHITE, 0.9 + (k % 2) * 0.05),
        { low: shade(PAD, 0.72) });
      for (const s of [-1, 1]) box(p, s > 0 ? [6.5, 7.7] : [-7.7, -6.5], [0, LOW + 1], [YARD, FOOT], PAD, { low: shade(PAD, 0.8) });
    } else box(p, [-7.7, 7.7], [0, LOW * 0.6], [YARD, FOOT], WHITE, { low: shade(PAD, 0.72) });
    box(p, [-pw, pw], [LOW, B], [12, F], WHITE, { low: shade(WHITE, 0.82), top: "#d9ccb5" });
    if (fine) for (const [a, b, c] of [[[-tx, YARD], [-7.7, YARD], 5], [[7.7, YARD], [tx, YARD], 5], [[tx, YARD], [tx, sz], 5], [[-tx, sz], [-tx, YARD], 5],
      [[tx, sz], [sx, sz], 11], [[-sx, sz], [-tx, sz], 11], [[sx, sz], [sx, -3], 18], [[-sx, -3], [-sx, sz], 18]]) rail(p, line(a, b), { y: LOW, n: c, color: WHITE });
    // corpo rotondo
    {
      const f = ring(R - 0.8);
      wall(p, f, { n, y0: LOW, y1: E - 3, color: OCHRE, low: shade(OCHRE, 0.82) });
      if (fine) sweep(p, f, { n, profile: [[0.1, E - 3], [0.1, E - 1.2], [0.8, E - 1.2], [0.8, E - 0.4], [0, E - 0.4]], colors: [WHITE, shade(WHITE, 0.7), WHITE,
        shade(WHITE, 1.05)] });
      else wall(p, f, { n, y0: E - 3, y1: E - 0.3, w: 0.8, color: WHITE });
      plate(p, round(R - 0.8, R - 0.8, n), E - 0.3, "#c4b9a5");
      if (fine) {
        for (let k = 0; k < 24; k++) { const u = (k + 0.5) / 24; wall(p, f, { u0: u - 0.0085, u1: u + 0.0085, y0: LOW, y1: E - 3, w: 0.3, color: WHITE, low: shade(WHITE,
          0.88) }); }
        for (let k = 0; k < 24; k += 2) { pane(p, f, k / 24, 0.0105, B + 11.6, B + 14, WINDOW);
          light(p, f, k / 24, 0.0105, B + 4, B + 7.4, { rise: 1.1, color: shade(OCHRE, 0.72) }); }
        sweep(p, ring(R - 1.2), { n, profile: [[0, E - 0.4], [0, E + 3.3], [-0.6, E + 3.3]], colors: [WHITE, "#fbf5ea"] });
        for (let k = 0; k < 48; k++) pane(p, ring(R - 1.2), (k + 0.5) / 48, 0.0055, E + 1.6, E + 2.8, "#9b9384", 0.1);
      } else sweep(p, ring(R - 1.2), { n, profile: [[0, E - 0.4], [0, E + 3.3]], colors: WHITE });
      // tamburo: otto finestre fra coppie di colonne bianche, cornice, attico cogli occhi
      const r = 11.6, k8 = m.finestre_del_tamburo, D1 = 38.4, D2 = 42.2;
      drum(p, { n: fine ? 24 : k8, r0: r + 1.4, y0: E - 0.4, y1: E + 2.4, color: WHITE, top: shade(WHITE, 0.95) });
      const g = ring(r);
      wall(p, g, { n: fine ? 24 : 8, y0: E + 2.4, y1: D1, color: OCHRE, low: shade(OCHRE, 0.85) });
      for (let k = 0; k < k8; k++) {
        const u = (k + 0.5) / k8;
        light(p, g, u, 0.021, E + 5, D1 - 5, { rise: 1.5, seg: fine ? 6 : 3, color: "#4b5560", frame: fine ? WHITE : null, edge: 0.0065, lift: 0.45, w: 0.25 });
        if (!fine) { wall(p, g, { u0: k / k8 - 0.02, u1: k / k8 + 0.02, y0: E + 2.4, y1: D1, w: 0.7, color: WHITE }); continue; }
        pane(p, g, u, 0.0022, E + 5, D1 - 4, WHITE, 0.5);
        for (const s of [-1, 1]) { const [x, , z] = g(k / k8 + s * 0.0165, 0, 0.75);
          column(p, x, z, { y0: E + 2.4, y1: D1, r0: 0.62, r1: 0.54, n: 6, flute: 0.93, cap: [0.85, 0.7, 0.35], color: WHITE }); }
        band(p, g, { u0: k / k8 - 0.029, u1: k / k8 + 0.029, y0: D1, y1: D1 + 1.3, out: 1.5, color: WHITE });
      }
      const N = fine ? 24 : 8;
      if (fine) sweep(p, g, { n: N, profile: [[0.2, D1], [0.8, D1 + 0.3], [0.8, D1 + 1.3], [-0.2, D1 + 1.3]], colors: [shade(WHITE, 0.7), WHITE, WHITE] });
      wall(p, ring(r - 0.2), { n: N, y0: fine ? D1 + 1.3 : D1, y1: D2, color: OCHRE });
      if (fine) for (let k = 0; k < k8; k++) { const at = (u, y, w) => ring(r - 0.2)((k + 0.5) / k8 + u / (TAU * r), y, w);
        disc(p, at, 0, D1 + 2.5, 1.15, WHITE, 0.15, 8); disc(p, at, 0, D1 + 2.5, 0.8, "#4b5560", 0.25, 8); }
      band(p, ring(r - 0.2), { n: N, y0: D2 - 0.5, y1: D2, out: 0.7, color: WHITE });
      // cupola a costoloni cogli abbaini, lanterna, cuspide e croce
      const h = 13.6, prof = pointed(r + 0.1, 2.5, h, 0.12, fine ? 6 : 3), lan = D2 + h;
      dome(p, { y: D2, n: fine ? 16 : 8, profile: prof, panel: DOME, rib: fine ? shade(DOME, 1.3) : null, width: 0.7, out: 0.3, flat: true });
      if (fine) for (let k = 0; k < k8; k++) for (const [i, s] of [[1.5, 0.8], [3.2, 0.62]]) {
        const [q, t] = [prof[Math.floor(i)], prof[Math.floor(i) + 1]], rr = (q[0] + t[0]) / 2, y = D2 + (q[1] + t[1]) / 2, a = (k + 0.5) / k8 * TAU;
        const f1 = line([rr * Math.sin(a) - s * Math.cos(a), rr * Math.cos(a) + s * Math.sin(a)], [rr * Math.sin(a) + s * Math.cos(a), rr * Math.cos(a) - s * Math.sin(a)]);
        light(p, f1, s, s, y - s, y + s * 0.4, { rise: s, seg: 4, color: "#f0e8da", w: 0.25 });
          light(p, f1, s, s * 0.55, y - s * 0.6, y + s * 0.4, { rise: s * 0.5, seg: 3, w: 0.33 });
      }
      const L = fine ? 8 : 5;
      drum(p, { n: L, r0: 3.2, y0: lan - 0.3, y1: lan + 0.8, color: WHITE });
      drum(p, { n: L, r0: 1.7, y0: lan + 0.8, y1: lan + 6.2, color: "#5a5f63", top: null });
      if (fine) sides(8, 2.3).forEach(s => { const [x, , z] = s(0, 0); box(p, [x - 0.28, x + 0.28], [lan + 0.8, lan + 6.2], [z - 0.28, z + 0.28], WHITE); });
      drum(p, { n: L, r0: 2.8, y0: lan + 6.2, y1: lan + 7, color: WHITE });
      for (const [y0, y1, a, b] of fine ? [[7, 8.6, 2.4, 1.6], [8.6, 10.4, 1.6, 0.8], [10.4, 13.6, 0.8, 0.12]] : [[7, 13.6, 2.4, 0.12]]) drum(p, { n: L, r0: a, r1: b,
        y0: lan + y0, y1: lan + y1, color: GREY, top: null });
      if (fine) ball(p, [0, lan + 14, 0], 0.7, GOLD, 6);
      cross(p, [0, 0], lan + 14, m.altezza_m, GOLD, fine ? 0.95 : 0, 0.17);
    }
    // pronao: quattro colonne in fronte, più larghe al centro, e due per fianco dietro; muro di fondo colla porta, architrave,
    // frontone e, fra le due balaustre, il tetto di tegole
    const EB = 17.8, TOP = E - 0.4, z0 = F - 1.4, zb = 14.5, wide = pw - 0.6, xs = [-6.67, -2.98, 2.98, 6.67];
    const post = (cx, cz) => {
      column(p, cx, cz, { y0: B, y1: EB, r0: fine ? 0.65 : 0.75, r1: fine ? 0.57 : 0.65, n: fine ? 10 : 4, flute: fine ? 0.93 : 1, cap: fine ? [0.95, 1.3, 0.3] : null,
        color: WHITE });
      if (fine) box(p, [cx - 0.9, cx + 0.9], [B, B + 1.1], [cz - 0.9, cz + 0.9], WHITE);
    };
    for (const x of xs.slice(0, m.colonne_fronte)) post(x, z0);
    for (const z of [z0 - 3.7, z0 - 9.8].slice(0, (m.colonne - m.colonne_fronte) / 2)) for (const x of [xs[0], xs.at(-1)]) post(x, z);
    const back = line([-wide, 18.6], [wide, 18.6]);
    wall(p, back, { y0: B, y1: EB, color: OCHRE, low: shade(OCHRE, 0.82) });
    if (fine) for (const s of [-1, 1]) wall(p, line([s * wide, 18.6], [s * wide, zb]), { y0: B, y1: EB, color: OCHRE, low: shade(OCHRE, 0.82) });
    if (fine) pane(p, back, wide, 2, B, B + 7.4, WHITE, 0.1);
    pane(p, back, wide, 1.35, B, B + 6.2, "#46564a", 0.2);
    if (fine) for (const s of [-1, 1]) for (const y of [B + 2.6, B + 9.4]) light(p, back, wide + s * 4.9, 0.85, y, y + 3, {
      color: shade(OCHRE, 0.72), frame: WHITE, edge: 0.3 });
    box(p, [-wide, wide], [EB, TOP - 0.8], [zb, z0 + 0.8], WHITE, { low: shade(WHITE, 0.86), top: null });
    box(p, [-wide - 0.9, wide + 0.9], [TOP - 0.8, TOP], [zb, z0 + 1.5], "#fbf5ea", { low: shade(WHITE, 0.75), top: "#cfc3ae" });
    const pt = line([-wide - 0.9, z0 + 0.8], [wide + 0.9, z0 + 0.8]);
    pediment(p, pt, 0, pt.span, TOP, 4.3, { color: WHITE, edge: 0.8, out: 0.7, field: "#dccdb4", back: 1.6 });
    roof(p, [-wide + 0.7, wide - 0.7], [R - 1, z0 - 0.8], [TOP + 0.8, TOP + 4], { axis: "z", color: "#a8624a" });
    for (const s of [-1, 1]) {
      box(p, s > 0 ? [wide - 0.6, wide] : [-wide, 0.6 - wide], [TOP, TOP + (fine ? 1.7 : 3.7)], [R - 1, z0 - 0.8], WHITE, { low: shade(WHITE, 0.85) });
      if (fine) rail(p, s > 0 ? line([wide, z0 - 0.8], [wide, R - 1]) : line([-wide, R - 1], [-wide, z0 - 0.8]), { y: TOP + 1.7, h: 2, n: 9, color: WHITE });
    }
    if (fine) disc(p, pt, pt.span / 2, TOP + 1.6, 1, "#fbf5ea", 0.2, 8);
    // testata del convento e, davanti, le ali coi due campanili
    hall(p, [-32.4, 32.4], [-27, -17.5], [LOW, 16.6, 20.2], { color: OCHRE, tile: "#a8624a", over: 0.5 });
    if (fine) { const f = line([32.4, -27], [-32.4, -27]); for (let k = 0; k < 13; k++) for (const y of [7, 12.4]) pane(p, f, 3 + k * 4.9, 0.75, y, y + 2.4, WINDOW); }
    [-1, 1].slice(0, m.campanili).forEach(s => {
      const cx = s * 25, cz = -10.5, w = 7.4, fs = faces([cx - w, cx + w], [-17.5, cz + w - 0.6]);
      box(p, [cx - w, cx + w], [LOW, E - 2], [-17.5, cz + w - 0.6], OCHRE, { low: shade(OCHRE, 0.82), top: "#c4b9a5" });
      for (const f of [fs.s, s > 0 ? fs.e : fs.w]) {
        const wide = f.span;
        if (fine) band(p, f, { u0: -0.5, u1: wide + 0.5, y0: E - 3, y1: E - 1.6, out: 0.7, color: WHITE });
        for (const u of fine ? [0.7, wide * 0.3, wide * 0.7, wide - 0.7] : [0.7, wide - 0.7]) wall(p, f, { u0: u - 0.65, u1: u + 0.65, y0: LOW, y1: E - 3, w: 0.25,
          color: WHITE, low: shade(WHITE, 0.88) });
        for (const u of fine ? [wide * 0.17, wide / 2, wide * 0.83] : [wide / 2]) { pane(p, f, u, 0.75, B + 10.4, B + 13, WINDOW, 0.1);
          light(p, f, u, 0.75, B + 4, B + 6.6, { seg: fine ? 4 : 2 }); }
        if (fine) rail(p, f, { y: E - 1.6, h: 1.5, n: 7, w: -0.2, color: WHITE });
      }
      p.within(moved(cx, 0, cz), () => {
        const y = E - 1, q = 3.9, a = faces([-q, q], [-q, q]);
        box(p, [-q - 0.5, q + 0.5], [E - 2, y + 5.6], [-q - 0.5, q + 0.5], OCHRE);
        for (const f of a) {
          if (fine) band(p, f, { u0: -1, u1: f.span + 1, y0: y + 5, y1: y + 5.8, out: 1, color: WHITE });
          if (!fine) { arcade(p, f, { n: 1, y0: y + 5.6, y1: y + 17, open: 0.36, sill: y + 6.6, spring: y + 12, rise: 1.2, seg: 2, color: OCHRE, dark: "#4b3d33" });
            continue; }
          openwork(p, f, { n: 1, y0: y + 5.6, y1: y + 17, open: 0.4, sill: y + 6.6, spring: y + 12.4, rise: 1.5, seg: 6, thick: 1, color: OCHRE, back: 0.4, top: null });
          for (const u of [0.55, 1.8, f.span - 1.8, f.span - 0.55]) wall(p, f, { u0: u - 0.35, u1: u + 0.35, y0: y + 5.8, y1: y + 16, w: 0.35, color: WHITE });
          disc(p, f, f.span / 2, y + 2.8, 1.7, WHITE, 0.6, 12); disc(p, f, f.span / 2, y + 2.8, 1.35, "#f8f4ea", 0.68, 12);
            pane(p, f, f.span / 2, 0.1, y + 2.8, y + 3.9, "#40342a", 0.76);
        }
        box(p, [-q - 0.8, q + 0.8], [y + 16, y + 17.2], [-q - 0.8, q + 0.8], WHITE, { low: shade(WHITE, 0.8) });
        if (fine) drum(p, { n: 8, r0: 1.3, r1: 0.6, y0: y + 8, y1: y + 10.8, color: "#6d7a66" });
        const g8 = fine ? 8 : 4;
        drum(p, { n: g8, r0: fine ? 3.9 : 4.6, y0: y + 17.2, y1: y + 21, color: OCHRE, top: null });
        if (fine) sides(8, 3.9).forEach((f, k) => { if (k % 2 === 0) disc(p, f, f.span / 2, y + 19.1, 0.8, WINDOW, 0.12, 8); else { const [vx, , vz] = f(f.span / 2, 0,
          0.5); drum(p, { x: vx, z: vz, n: 4, r0: 0.5, r1: 0.2, y0: y + 17.2, y1: y + 22.6, color: WHITE }); } });
        drum(p, { n: g8, r0: 4.5, y0: y + 21, y1: y + 21.7, color: WHITE });
        for (const [y0, y1, r0, r1] of fine ? [[21.7, 23.4, 3.8, 2.6], [23.4, 25, 2.6, 1.5], [25, 27, 1.7, 1], [27, 31.4, 0.9, 0.1]] : [[21.7, 25, 3.8, 1.5], [25, 31.4,
          1.5, 0.1]]) drum(p, { n: g8, r0, r1, y0: y + y0, y1: y + y1, color: GREY, top: null });
        if (fine) { ball(p, [0, y + 31.8, 0], 0.5, GOLD, 4); cross(p, [0, 0], y + 31.8, y + 35, GOLD, 0.6); }
      });
    });
  }));
}, { turned: true });
