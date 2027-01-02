// basilica-di-santa-maria-di-collemaggio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  DARK, STONE, TAU, WINDOW, arcade, band, box, cross, disc, drum, frame, hall, light, line, moved, openwork, pane,
  rose, shade, sides, steps, tiled, wall, work,
} from "../parts.js";


// Santa Maria di Collemaggio: la facciata piana, più larga che alta, tessuta di croci bianche e rosa, coi tre portali, i tre
// rosoni e la torre ottagona mozza all'angolo; dietro, le tre navate e, sul fianco sinistro, la Porta Santa e il campanile a
// vela. Quella vera guarda a ovest: è girata.
export default work("basilica-di-santa-maria-di-collemaggio", {
  facciata_larga_m: 29, facciata_larghezza_percento: 139, lunghezza_m: 100, portali: 3, rosoni: 3, lati_della_torre: 8, archi_del_campanile_a_vela: 2,
}, (p, fine, m) => {
  const WHITE = "#f1e6d6", PINK = "#bf8479", PALE = "#fbf4e8", TORRE = "#e5d6be", TILES = "#ae745c", STONE = "#efe3cd";
  const W = m.facciata_larga_m, H = W * 100 / m.facciata_larghezza_percento, h = W / 2, F = m.lunghezza_m / 2;
  p.within(moved(0, 0, 0, 0.6), () => p.within(moved(-4, 0, -1.5), () => {
    // corpo delle navate, fino a 58 m dalla facciata
    const back = F - 58, LOW = shade(STONE, 0.78), DARK = shade(STONE, 0.58), strips = fine ? 28 : 1, side = h - 0.8, front = F - 1.4;
    box(p, [-side, side], [0, 8.6], [back, front], STONE, { low: LOW, top: null });
    hall(p, [-5.6, 5.6], [back, front], [8, 14.8, 18], { axis: "z", color: STONE, low: shade(STONE, 0.92), tile: TILES, strips, eave: 0.6 });
    for (const s of [-1, 1]) {
      tiled(p, [s * (side + 0.5), 8.3, back - 0.3], [s * (side + 0.5), 8.3, front], [s * 5.6, 11, front], [s * 5.6, 11, back - 0.3], strips, TILES);
      p.tri([s * side, 8.6, back], [s * 5.6, 8.6, back], [s * 5.6, 11, back], STONE);
      const f = s > 0 ? line([side, front], [side, back]) : line([-side, back], [-side, front]);
      wall(p, f, { y0: 7.5, y1: 8.3, w: 0.06, color: DARK });
      if (fine) wall(p, f, { y0: 0, y1: 1.1, w: 0.25, color: shade(STONE, 0.86) });
      // otto campate con le finestre a sesto acuto; a sinistra, nella quinta da est, la Porta Santa di pietra rosata
      const bay = f.span / 8, holy = 4.5 * bay;
      for (let k = 0; k < 8; k++) if (s > 0 || (k && k !== 4)) light(p, f, (k + 0.5) * bay, fine ? 0.65 : 0.9, 2.6, 5.4, { keen: true, rise: 1.2, seg: fine ? 4 : 2,
        frame: fine ? PALE : null, edge: 0.4 });
      if (fine) for (let k = 0; k <= 8; k++) pane(p, f, Math.max(0.5, Math.min(f.span - 0.5, k * bay)), 0.35, 1.1, 7.5, PALE, 0.12);
      if (s > 0) continue;
      for (const [q, tone, w] of fine ? [[2.5, PALE, 0.3], [2.1, PINK, 0.36], [1.7, PALE, 0.42], [1.35, "#8f6a55", 0.48]] : [[2.5, PINK, 0.3]]) light(p, f, holy, q, 0, 3.7, {
        rise: q, seg: fine ? 8 : 4, color: tone, w });
      pane(p, f, holy, fine ? 1.2 : 1.4, 0, 3.4, "#3a2b25", 0.55);
    }
    // transetto, coro profondo fra due corpi bassi (quello a sinistra sporge) e abside a più lati
    const c0 = F - 70, c1 = F - 94, ra = 7.6;
    hall(p, [-h, h], [c0, back], [0, 13.4, 16.6], { color: STONE, tile: TILES, low: LOW, strips: fine ? 14 : 0, eave: 0.6 });
    hall(p, [-7.7, 7.7], [c1, c0], [0, 12.6, 15.8], { axis: "z", color: STONE, tile: TILES, low: LOW, strips: fine ? 12 : 0, eave: 0.6 });
    hall(p, [-h - 5, -7.7], [F - 83.5, c0], [0, 8, 10.4], { color: STONE, tile: TILES, low: LOW });
    hall(p, [7.7, h], [c1, c0], [0, 8, 10.4], { axis: "z", color: STONE, tile: TILES, low: LOW });
    p.within(moved(0, 0, ra - F, TAU / 2), () => sides(8, ra / Math.cos(TAU / 16)).forEach((f, k) => {
      if (k > 2 && k < 6) return;
      wall(p, f, { y0: 0, y1: 11.6, color: STONE, low: LOW }); p.tri(f(0, 11.6, 0.3), f(f.span, 11.6, 0.3), [0, 14.6, -1], TILES);
      if (fine) light(p, f, f.span / 2, 0.6, 3.6, 8, { keen: true, rise: 1.2, frame: WHITE, edge: 0.3 });
    }));
    // campanile a vela: muro alto con due archi acuti, in capo al fianco sinistro, sopra un corpo basso
    const vela = line([-h - 6.2, back + 1.6], [-h + 0.8, back + 1.6]), n2 = m.archi_del_campanile_a_vela;
    box(p, [-h - 6.2, -side], [0, 6.4], [back - 2, back + 4], shade(STONE, 0.95), { low: LOW, top: null });
    tiled(p, [-h - 6.7, 6.2, back + 4.5], [-side, 6.2, back + 4.5], [-side, 7.6, back + 1], [-h - 6.7, 7.6, back + 1], fine ? 3 : 1, TILES);
    tiled(p, [-h - 6.7, 6.2, back - 2.4], [-side, 6.2, back - 2.4], [-side, 7.6, back + 1], [-h - 6.7, 7.6, back + 1], fine ? 3 : 1, TILES);
    wall(p, vela, { y0: 6, y1: 9.4, color: STONE, low: STONE });
    if (fine) openwork(p, vela, { n: n2, y0: 9.4, y1: 15, open: 0.52, spring: 12.4, rise: 1.6, keen: true, thick: 1.4, color: STONE, low: STONE, back: 0.9 });
    if (fine) for (let k = 0; k < n2; k++) drum(p, { x: -h - 6.2 + (k + 0.5) * vela.span / n2, z: back + 0.9, n: 6, r0: 0.75, r1: 0.4, y0: 11, y1: 12.5, color: "#5f5a4c" });
    else arcade(p, vela, { n: n2, y0: 9.4, y1: 15, open: 0.52, spring: 13.6, color: STONE, low: STONE, dark: "#4d4136" });
    box(p, [-h - 6.6, -h + 1.2], [15, 15.6], [back - 0.2, back + 2], PALE);
    for (const x of [-h - 6.2, -h + 0.8]) p.quad([x, 6, back + 1.6], [x, 6, back + 0.2], [x, 15, back + 0.2], [x, 15, back + 1.6], shade(STONE, 0.88));
    if (!fine) wall(p, line([-h + 0.8, back + 0.2], [-h - 6.2, back + 0.2]), { y0: 6, y1: 15, color: shade(STONE, 0.9) });
    else wall(p, line([-h + 0.8, back + 0.2], [-h - 6.2, back + 0.2]), { y0: 6, y1: 9.4, color: shade(STONE, 0.9) });
    // facciata: lastra col coronamento orizzontale
    box(p, [-h, h], [0, H - 0.8], [F - 1.6, F], WHITE, { low: shade(WHITE, 0.86), top: null });
    box(p, [-h - 0.6, h + 0.6], [H - 0.8, H], [F - 2.1, F + 0.6], PALE, { low: shade(PALE, 0.8) });
    const f = line([-h, F], [h, F]), Y1 = 8, Y2 = 12.4;
    const DOORS = [[-9.8, 2.05, 3.35, 1, 2.8], [-0.5, 3.75, 6.25, 1.4, 4.7], [8.9, 2.05, 3.35, 1, 2.8]].slice(0, m.portali);
      // [asse, raggio esterno, imposta, mezza porta, architrave]
    const ROSES = [[-9.8, 10.2, 1.4, 10], [-0.8, 16.4, 2.6, 18], [8.9, 10.2, 1.4, 10]].slice(0, m.rosoni);
    // croci rosa su fondo bianco, saltate dove ci sono portali, rosoni e cornici
    const pitch = fine ? 1.24 : 2.78, cols = Math.floor((W - 1.6) / pitch), a = pitch * 0.4, t = pitch * 0.15;
    const clear = (x, y) => DOORS.every(([c, r, s]) => Math.abs(x - c) > r + a || y > s + Math.sqrt(Math.max(0, r * r - (x - c) ** 2)) + a) && ROSES.every(([c, v,
      r]) => Math.hypot(x - c, y - v) > r + a * 0.9)
      && [Y1, Y2].every(v => Math.abs(y - v) > a + 0.25) && (y < Y2 || [-6.7, 4.9].every(v => Math.abs(x - v) > a + 0.2));
    for (const [lo, hi] of [[0.4, Y1 - 0.25], [Y1 + 0.25, Y2 - 0.3], [Y2 + 0.3, H - 0.8]]) {
      const rows = Math.floor((hi - lo) / pitch), py = (hi - lo) / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const u = 0.8 + (i + 0.5) * (W - 1.6) / cols, y = lo + (j + 0.5) * py;
        if (!clear(u - h, y)) continue;
        pane(p, f, u, a, y - t, y + t, PINK, 0.07); if (fine) for (const s of [-1, 1]) pane(p, f, u, t, y + (s < 0 ? -a : t), y + (s < 0 ? -t : a), PINK, 0.07);
        else pane(p, f, u, t, y - a, y + a, PINK, 0.08);
      }
    }
    // cornici e lesene
    for (const u of [0.45, W - 0.45]) wall(p, f, { u0: u - 0.45, u1: u + 0.45, y0: 0, y1: H - 0.8, w: 0.3, color: PALE });
    for (const x of [-6.7, 4.9]) wall(p, f, { u0: h + x - 0.2, u1: h + x + 0.2, y0: Y2, y1: H - 0.8, w: 0.25, color: PALE });
    band(p, f, { u0: -0.4, u1: W + 0.4, y0: Y2 - 0.25, y1: Y2 + 0.25, out: 0.6, color: PALE });
    for (const [u0, u1] of [[0, h - 0.5 - 3.75], [h - 0.5 + 3.75, W]]) band(p, f, { u0, u1, y0: Y1 - 0.15, y1: Y1 + 0.15, out: 0.3, color: PALE });
    for (const [c, r, spring, door, lintel] of DOORS) {
      const u = h + c, steps = fine ? 4 : 2, big = r > 3;
      for (let k = 0; k < steps; k++) {                   // strombatura: archi concentrici, chiari e rosati
        const q = r - (r - door - 0.2) * k / steps;
        light(p, f, u, q, 0, spring - (big ? 0.9 * k / steps : 0.3 * k / steps), { rise: q, seg: fine ? 10 : 4, color: k % 2 ? "#d3a694" : shade(PALE, 1 - k * 0.06),
          w: 0.2 + 0.08 * k });
      }
      light(p, f, u, door, lintel + 0.35, lintel + 0.5, { rise: door, seg: fine ? 8 : 3, color: "#8f6a55", w: 0.62 });
      pane(p, f, u, door, 0, lintel, "#3a2b25", 0.62);
      if (big && fine) for (const s of [-1, 1]) for (const y of [0.9, 3]) for (let k = 0; k < 3; k++) light(p, f, u + s * (door + 0.55 + k * 0.62), 0.2, y, y + 1.2, {
        rise: 0.3, seg: 2, color: "#9b7a66", w: 0.6 });
    }
    for (const [c, y, r, n] of ROSES) {
      if (fine) { rose(p, f, h + c, y, r, { n, stone: "#eadbc4", w: 0.18, seg: 20 }); if (r > 2) for (let k = 0; k < n; k++) disc(p, f,
        h + c + Math.cos((k + 0.5) / n * TAU) * r * 0.56, y + Math.sin((k + 0.5) / n * TAU) * r * 0.56, 0.16, "#eadbc4", 0.4, 5); }
      else { disc(p, f, h + c, y, r, "#eadbc4", 0.2, 8); disc(p, f, h + c, y, r * 0.72, WINDOW, 0.3, 8); }
    }
    cross(p, [-0.8, F - 0.8], H, H + 2.4, "#6e6a60", 0.6);
    // torre ottagona mozza, col coronamento su beccatelli
    const R = 4.9, TX = h + 3.2, TZ = F - 3.5, n = m.lati_della_torre;
    drum(p, { x: TX, z: TZ, n, r0: R + 0.25, r1: R, y0: 0, y1: 11, color: TORRE, low: shade(TORRE, 0.8), top: null });
    drum(p, { x: TX, z: TZ, n, r0: R, r1: R + 0.7, y0: 11, y1: 11.8, color: shade(TORRE, 0.7), top: null });
    drum(p, { x: TX, z: TZ, n, r0: R + 0.7, y0: 11.8, y1: 13, color: PALE, top: shade(TORRE, 0.92) });
    if (fine) p.within(moved(TX, 0, TZ), () => sides(n, R + 0.35).forEach(s => { for (let k = 0; k < 4; k++) light(p, s, (k + 0.5) / 4 * s.span, 0.3, 10.7, 11.2, {
      seg: 3, color: "#a08a72", w: 0.3 }); }));
  }));
}, { turned: true });
