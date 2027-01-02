// palazzo-ducale-venezia: il muro rosa a losanghe, pieno, posato su due ordini di logge bianche ad archi acuti, coi grandi
// finestroni, il balcone al centro e la merlatura bianca; dietro, il cortile. Le regole di WORKS (works.js). Sta come nel
// mondo (il molo a sud, la piazzetta a ovest). I pezzi comuni sono in parts.js.
import { box, bow, disc, drum, light, line, moved, pane, plate, prism, roof, shade, wall, band, work } from "../parts.js";

export default work("palazzo-ducale-venezia", {
  lunghezza_m: 141.5, larghezza_m: 79.6, facciata_molo_m: 71.5, facciata_piazzetta_m: 75, muro_m: 24, altezza_m: 32.6, arcate_molo: 17, finestroni_molo: 7,
}, (p, fine, m) => p.within(moved(11.1, 0, 56.8), () => {
  const WHITE = "#f4efe4", PINK = "#f2d1c0", ROSE = "#e9bca8", PALE = "#f9e4d8", BRICK = "#b77a5c", STONE = "#e6ddcd", DARK = "#3f342c", SHADOW = "#57483c",
    LEAD = "#b6bcc2", GLASS = "#35302e";
  const H = m.muro_m, x0 = -34.2, x1 = x0 + m.facciata_molo_m, zS = 13, zN = zS - m.facciata_piazzetta_m, cx0 = -17, cx1 = 18, czS = -13, zEnd = zS - m.lunghezza_m,
    xE = x0 + m.larghezza_m - 1.2;

  // fila di archi acuti veri sul fronte f: pilastrini, pennacchi, spalle e il fondo in ombra a depth
  const row = (f, n, { u0 = 0, u1 = f.span, y0, spring, rise, top, open = 0.8, depth, seg = 4, color = WHITE, miter = 0 }) => {
    const step = (u1 - u0) / n, half = step * open / 2, low = shade(color, 0.86);
    for (let k = 0; k < n; k++) {
      const a = u0 + k * step, b = a + step, uc = (a + b) / 2, l = uc - half, r = uc + half, e = bow(uc, half, spring, rise, seg, true);
      for (const [s, t] of [[a, l], [r, b]]) p.quad(f(s, y0), f(t, y0), f(t, top), f(s, top), [low, low, color, color]);
      for (let i = 0; i < seg; i++) p.quad(f(...e[i]), f(...e[i + 1]), f(e[i + 1][0], top), f(e[i][0], top), color);
      for (const u of [l, r]) p.quad(f(u, y0), f(u, spring), f(u, spring, -depth), f(u, y0, -depth), shade(color, 0.66));
    }
    p.quad(f(u0 + miter, y0, -depth), f(u1 - miter, y0, -depth), f(u1 - miter, spring + rise, -depth), f(u0 + miter, spring + rise, -depth), [SHADOW, SHADOW, DARK, DARK]);
  };
  // merlatura di pietra bianca: cuspidi fitte, una più alta ogni due
  const crest = (f, y) => {
    const n = Math.round(f.span / (fine ? 2.1 : 12)), d = f.span / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * d, h = k % 2 ? 2 : 2.8;
      p.tri(f(u - d * 0.45, y, 0.1), f(u + d * 0.45, y, 0.1), f(u, y + h, 0.1), WHITE);
      if (fine) disc(p, f, u, y + 0.75, 0.55, WHITE, 0.14, 5);
    }
    band(p, f, { y0: y - 0.5, y1: y, out: 0.25, color: WHITE });
  };
  // finestrone ad arco acuto con la cornice bianca; traforato = con le colonnine
  const window = (f, u, y, half, tracery) => {
    light(p, f, u, half, y, y + 2.7, { keen: true, rise: 2.1, color: GLASS, frame: WHITE, edge: 0.45, w: 0.2, seg: fine ? 4 : 2 });
    if (!fine) return;
    if (tracery) {
      for (const d of [-0.6, 0.6]) pane(p, f, u + d, 0.13, y, y + 2.9, WHITE, 0.4);
      pane(p, f, u, half, y + 2.5, y + 2.8, WHITE, 0.4); disc(p, f, u, y + 3.55, 0.75, WHITE, 0.4, 8); disc(p, f, u, y + 3.55, 0.35, GLASS, 0.45, 6);
    } else for (const d of [-0.65, 0, 0.65]) pane(p, f, u + d, 0.07, y, y + 3.3, "#8d8173", 0.4);
  };

  // le due facciate pubbliche: portico, loggia coi quadrilobi, muro rosa
  const facade = (f, n, windows) => {
    const L = f.span;
    if (fine) {
      row(f, n, { y0: 0, spring: 2.2, rise: 2.8, top: 5.4, open: 0.82, depth: 4, miter: 4 });
      row(f, 2 * n, { y0: 5.4, spring: 8.4, rise: 1.9, top: 10.5, open: 0.76, depth: 2.6, seg: 3, miter: 2.6 });
    } else {
      // nella forma semplice i vani sono dipinti
      wall(p, f, { y0: 0, y1: 10.5, color: WHITE });
      for (let k = 0; k < 7; k++) {
        pane(p, f, (k + 0.5) * L / 7, L / 18, 0.2, 4.4, SHADOW, 0.1);
        pane(p, f, (k + 0.5) * L / 7, L / 17, 6.6, 9.8, SHADOW, 0.1);
      }
    }
    wall(p, f, { y0: 10.5, y1: 13, color: WHITE, low: WHITE });
    band(p, f, { y0: 5, y1: 5.6, out: 0.5, color: WHITE });
    band(p, f, { y0: 12.5, y1: 13.2, out: 0.45, color: WHITE });
    wall(p, f, { y0: 13.2, y1: H, color: PINK, low: shade(PINK, 0.95) });
    if (fine) {
      band(p, f, { y0: 6.55, y1: 6.85, out: 0.3, color: WHITE });
      const d = L / (2 * n);
      for (let k = 0; k <= 2 * n; k++) {
        const u = Math.max(0.7, Math.min(L - 0.7, k * d));
        for (let i = 0; i < 2 && k < 2 * n; i++) pane(p, f, k * d + (i + 0.5) * d / 2, 0.11, 5.6, 6.6, WHITE, 0.2);
        disc(p, f, u, 11.35, 0.95, WHITE, 0.14, 8); disc(p, f, u, 11.35, 0.55, DARK, 0.2, 4);
      }
      // le losanghe: rombi chiari e scuri alternati, a file sfalsate
      const nx = Math.round(L / 1.75), cell = L / nx, rows = 10, dy = (H - 14) / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < nx - (j % 2); i++) {
        const u = (i + 0.5 + (j % 2) / 2) * cell, y = 13.4 + (j + 0.5) * dy, c = j % 2 ? ROSE : PALE;
        p.quad(f(u - cell * 0.42, y, 0.05), f(u, y - dy * 0.5, 0.05), f(u + cell * 0.42, y, 0.05), f(u, y + dy * 0.5, 0.05), c);
      }
    }
    for (const [at, tracery] of windows) window(f, at * L, 15.2, tracery ? 1.95 : 1.55, tracery);
    if (fine) for (const at of [0.05, 0.18, 0.31, 0.41, 0.59, 0.69, 0.82, 0.95]) { disc(p, f, at * L, 22.2, 0.85, WHITE, 0.2, 8); disc(p, f, at * L, 22.2, 0.45, GLASS, 0.3, 6); }
    crest(f, H);
    // il balcone al centro, sporgente: mensola, pilastri a cuspide, e l'edicola che supera la merlatura con la statua
    const c = L / 2;
    const block = (u, half, y0, y1, out, color = WHITE) => {
      const [a, b] = [u - half, u + half];
      p.quad(f(a, y0, out), f(b, y0, out), f(b, y1, out), f(a, y1, out), color);
      for (const e of [a, b]) p.quad(f(e, y0, 0), f(e, y0, out), f(e, y1, out), f(e, y1, 0), shade(color, 0.8));
      p.quad(f(a, y1, 0), f(b, y1, 0), f(b, y1, out), f(a, y1, out), color);
    };
    const spike = (u, y0, y1, out, r) => {
      const [x, , z] = f(u, 0, out);
      drum(p, { x, z, n: 4, r0: r, r1: 0, y0, y1, color: WHITE, low: shade(WHITE, 0.82) });
    };
    block(c, 3.8, 13.3, 14.9, 1.2);
    for (const s of [-1, 1]) {
      block(c + s * 2.9, 0.55, 14.9, H + 2, 1);
      spike(c + s * 2.9, H + 2, H + 6.4, 0.6, 0.75);
    }
    // il finestrone, sul filo dei pilastri
    light(p, f, c, 1.9, 15, 17.7, { keen: true, rise: 2.1, color: GLASS, frame: WHITE, edge: 0.45, w: 0.5, seg: fine ? 4 : 2 });
    block(c, 2.4, 20.6, 21.8, 0.9);
    block(c, 2.1, 23, H + 3.6, 0.9);
    p.tri(f(c - 2.4, H + 3.6, 0.9), f(c + 2.4, H + 3.6, 0.9), f(c, H + 6, 0.9), WHITE);
    if (fine) { disc(p, f, c, 22.3, 0.8, ROSE, 0.95, 8); disc(p, f, c, H + 1.6, 0.9, GLASS, 1, 6); }
    const [sx, , sz] = f(c, 0, 0.5);
    drum(p, { x: sx, z: sz, n: fine ? 6 : 3, r0: 0.75, r1: 0.3, y0: H + 5.2, y1: m.altezza_m - 0.9, color: WHITE, top: null });
    drum(p, { x: sx, z: sz, n: fine ? 6 : 3, r0: 0.45, r1: 0, y0: m.altezza_m - 1.1, y1: m.altezza_m, color: WHITE });
  };

  p.within(moved(0, 0, 0, 0.274), () => {
    const spots = [0.093, 0.226, 0.365, 0.6, 0.747, 0.908];
    facade(line([x0, zS], [x1, zS]), m.arcate_molo, spots.slice(0, m.finestroni_molo - 1).map((u, k) => [u, k > 3]));
    facade(line([x0, zN], [x0, zS]), m.arcate_molo + 1, spots.map(u => [u, false]));
    // edicolette agli spigoli
    for (const [x, z] of [[x0, zS], [x1, zS], [x0, zN]]) {
      drum(p, { x, z, n: 4, r0: 0.9, y0: 13, y1: H + 2.5, color: WHITE, top: null });
      drum(p, { x, z, n: 4, r0: 1.2, r1: 0, y0: H + 2.5, y1: H + 5, color: WHITE });
    }

    // --- cortile: logge bianche e mattone sopra a sud e a ovest; a est la facciata di marmo a quattro ordini ---
    const inner = (f, n) => {
      if (!fine) { wall(p, f, { y0: 0, y1: 12, color: STONE }); wall(p, f, { y0: 12, y1: H, color: BRICK }); pane(p, f, f.span / 2, f.span * 0.45, 7, 10, SHADOW, 0.1); crest(f, H); return; }
      row(f, n, { y0: 0, spring: 3, rise: 1.9, top: 6, open: 0.72, depth: 3, seg: 3, color: STONE });
      row(f, n, { y0: 6, spring: 9, rise: 1.9, top: 12, open: 0.68, depth: 2, seg: 3 });
      wall(p, f, { y0: 12, y1: H, color: BRICK });
      band(p, f, { y0: 11.6, y1: 12.3, out: 0.4, color: WHITE });
      for (let k = 0; k < 4; k++) pane(p, f, (k + 0.5) / 4 * f.span, 1.1, 15.5, 20.5, GLASS, 0.1);
      crest(f, H);
    };
    inner(line([cx1, czS], [cx0, czS]), 9);
    inner(line([cx0, czS], [cx0, zN]), 12);
    const marble = (f, n, rows = [[14, 17], [19.2, 22]]) => {
      wall(p, f, { y0: 0, y1: H, color: WHITE, low: shade(WHITE, 0.8) });
      const d = f.span / n;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * d;
        if (fine) {
          light(p, f, u, d * 0.32, 0, 3.4, { keen: true, rise: 1.6, color: DARK, seg: 2 });
          light(p, f, u, d * 0.3, 6.6, 9, { keen: true, rise: 1.5, color: SHADOW, seg: 2 });
          for (const [a, b] of rows) light(p, f, u, d * 0.2, a, b, { color: GLASS, seg: 2 });
        } else if (k % 2 === 0) pane(p, f, u, d * 0.6, 14, 22, GLASS, 0.1);
      }
      if (fine) for (const y of [5.5, 12, 18]) band(p, f, { y0: y, y1: y + 0.5, out: 0.35, color: STONE });
      band(p, f, { y0: H - 0.7, y1: H, out: 0.6, color: WHITE });
    };
    marble(line([cx1, zN - 1], [cx1, czS]), 14);
    // la scala dei Giganti con Marte e Nettuno
    for (let k = 0; k < (fine ? 6 : 2); k++) box(p, [8, 15], [0, (k + 1) * (fine ? 1 : 3)], [-57 + k * (fine ? 1.2 : 3.6), -50], STONE, { top: WHITE });
    if (fine) for (const x of [9, 14]) { drum(p, { x, z: -50.8, n: 5, r0: 0.7, r1: 0.35, y0: 6, y1: 9.4, color: WHITE }); drum(p, { x, z: -50.8, n: 4, r0: 0.4, r1: 0, y0: 9.4, y1: 10.2, color: WHITE }); }
    // muro sud del cortile e testata a nord dell'ala di ponente
    marble(line([cx0, zN], [x0, zN]), 5, [[15, 19]]);
    // arco Foscari, in fondo al cortile: corpo di marmo e la corona di guglie
    box(p, [-8, 2], [0, 17], [-70, -64], WHITE, { low: STONE });
    light(p, line([-8, -64], [2, -64]), 5, 2.4, 0, 6, { color: DARK, seg: 3 });
    for (const x of [-7.3, -3, 1.3]) {
      drum(p, { x, z: -66, n: 4, r0: 0.9, y0: 17, y1: 21, color: WHITE, top: null });
      drum(p, { x, z: -66, n: 4, r0: 1.1, r1: 0, y0: 21, y1: x === -3 ? 27 : 25, color: WHITE });
    }
    // porta della Carta: il portale gotico accanto alla basilica
    const gate = line([-31, zN - 8], [-31, zN]);
    box(p, [-31, -25], [0, 19], [zN - 8, zN], WHITE, { low: STONE });
    light(p, gate, 4, 1.7, 0, 5.6, { keen: true, rise: 2, color: DARK, frame: STONE, edge: 0.6, seg: 3 });
    light(p, gate, 4, 1.8, 9, 13.5, { keen: true, rise: 2.6, color: GLASS, frame: STONE, edge: 0.6, seg: 3 });
    p.tri(gate(0, 19, 0), gate(8, 19, 0), gate(4, 26, 0), WHITE);
    for (const u of [0.5, 7.5]) { const [x, , z] = gate(u, 0); drum(p, { x, z, n: 4, r0: 0.7, r1: 0, y0: 19, y1: 25, color: WHITE }); }
    drum(p, { x: -31, z: zN - 4, n: 4, r0: 0.45, r1: 0, y0: 25, y1: 28.5, color: WHITE });

    // --- ala di levante, coi fronti sul rio ---
    const east = [[x1, zS - 0.5], [38.8, zS - 0.5], [40.6, -27], [xE, zEnd], [28, zEnd], [28, -114], [33.5, -105], [33.5, -96.5], [18.2, -96.5], [cx1, zN - 1]];
    for (let k = 0; k + 1 < east.length; k++) {
      const f = line(east[k], east[k + 1]);
      if (k >= 1 && k <= 2) marble(f, Math.round(f.span / 7), [[14, 17], [19, 22]]);
      else { wall(p, f, { y0: 0, y1: H, color: k === 0 ? BRICK : STONE }); if (fine && f.span > 8) for (let i = 0; i < 3; i++) pane(p, f, (i + 0.5) / 3 * f.span, 0.9, 14, 18, GLASS, 0.1); }
      crest(f, H);
    }
    plate(p, [...east, [cx1, czS], [cx1, zS - 0.5]], H, LEAD);
    // --- coperture di piombo e il suolo del cortile ---
    plate(p, [[x0, zS], [x1, zS], [x1, czS], [cx1, czS], [cx0, czS], [x0, czS]], H, LEAD);
    plate(p, [[x0, czS], [cx0, czS], [cx0, zN], [x0, zN]], H, LEAD);
    roof(p, [x0 + 2.5, x1 - 2], [czS + 2, zS - 2], [H, 29.8], { axis: "x", hip: 9, color: LEAD, low: shade(LEAD, 0.9) });
    roof(p, [x0 + 2.5, cx0 - 2], [zN + 2, czS + 4], [H, 28.6], { axis: "z", hip: 7, color: LEAD });
    roof(p, [cx1 + 2.5, 38], [-95, czS + 4], [H, 28.6], { axis: "z", hip: 8, color: LEAD });
    roof(p, [30, 42], [zEnd + 2, -97], [H, 27.4], { axis: "z", hip: 6, color: LEAD });
    p.land(() => plate(p, [[cx0, czS], [cx1, czS], [cx1, zN], [cx0, zN]], 0.2, "#b9ab99"));
    if (fine) drum(p, { x: 0, z: -34, n: 8, r0: 2.2, r1: 2, y0: 0.2, y1: 2, color: "#5d665c" });
  });
}));
