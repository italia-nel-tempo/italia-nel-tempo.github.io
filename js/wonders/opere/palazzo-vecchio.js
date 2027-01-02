// palazzo-vecchio: il blocco di pietra forte bugnata col ballatoio a sbalzo su beccatelli e i merli, e la torre di Arnolfo
// fuori asse, col suo ballatoio e la cella a quattro colonne. Dietro, più bassi, il salone di mattoni e le ali. Sta come nel
// mondo (la facciata guarda a ovest). Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, corbels, drum, light, line, merlons, moved, pane, plate, prism, shade, wall, work } from "../parts.js";

export default work("palazzo-vecchio", {
  est_ovest_m: 125.5, nord_sud_m: 88.4, facciata_m: 45, corpo_m: 51, altezza_m: 94, ordini_bifore: 2,
}, (p, fine, m) => p.within(moved(-54.75, 0, -5.15), () => {
  const STONE = "#bb9b6e", HIGH = "#c8aa7e", BRICK = "#a87a58", OCHRE = "#c7ab80", TILE = "#9d6a55", DARK = "#3d3128", PALE = "#d9ccb0", WHITE = "#eee8da";
  const H = m.corpo_m;
  // il blocco antico, da nord-ovest in giro: la facciata è il primo lato
  const A = [1.9, -38.1], D = [-7.2, 5.9], C = [20, 17.4], B = [30.1, -32];
  const old = [line(A, D), line(D, C), line(C, B), line(B, A)];

  // bifora: arco chiaro, vetro scuro e la colonnina
  const bifora = (f, u, y) => {
    light(p, f, u, 1.25, y, y + 2.6, { rise: 1.25, color: DARK, frame: PALE, edge: 0.4, w: 0.12, seg: fine ? 4 : 2 });
    if (fine) pane(p, f, u, 0.16, y, y + 3.4, WHITE, 0.3);
  };
  // merli guelfi, quadrati
  const teeth = (f, y, h, w, color) => merlons(p, f, { n: Math.max(2, Math.round(f.span / (fine ? 3.4 : 9))), y, h, w, color, plain: !fine });

  old.forEach((f, k) => {
    wall(p, f, { y0: 0, y1: 36, color: STONE, low: shade(STONE, 0.72) });
    if (fine) for (const y of [13, 23]) p.quad(f(0, y, 0.08), f(f.span, y, 0.08), f(f.span, y + 0.5, 0.08), f(0, y + 0.5, 0.08), shade(STONE, 1.15));
    const n = Math.max(3, Math.round(f.span / (fine ? 5.4 : 11)));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * f.span / n;
      for (const y of [15, 25].slice(0, m.ordini_bifore)) bifora(f, u, y);
      if (fine) { pane(p, f, u, 0.6, 5.5, 8.5, DARK); if (k === 0 && i === Math.floor(n / 2)) light(p, f, u, 2, 0, 6, { color: DARK, frame: PALE, edge: 0.7, w: 0.25 }); }
    }
    // il ballatoio: beccatelli, muro con le finestrelle ad arco e i merli
    const out = 1.2, q = { u0: -out, u1: f.span + out };
    corbels(p, f, { ...q, n: Math.max(3, Math.round(f.span / (fine ? 3.3 : 7))), y0: 35, y1: 40, out, color: HIGH, dark: "#4a3b2c" });
    wall(p, f, { ...q, y0: 40, y1: H - 3, w: out, color: HIGH, low: shade(HIGH, 0.9) });
    const g = Math.max(3, Math.round(f.span / (fine ? 4.4 : 9)));
    for (let i = 0; i < g; i++) light(p, f, (i + 0.5) * f.span / g, 0.85, 42, 44.2, { color: DARK, w: out + 0.1, seg: 2 });
    teeth(f, H - 3, 3, out, HIGH);
  });
  plate(p, [A, D, C, B], H - 3.4, shade(TILE, 0.9));

  // --- dietro: il salone dei Cinquecento, di mattoni, e le ali più basse coi tetti di cotto ---
  const E = [66.8, -31.3], F = [53.3, 31.8], G = [37.3, 11.7];
  const hallSide = [B, C, G, [34.3, 23.9], F, E];
  prism(p, hallSide, 0, 32, { color: BRICK, low: shade(BRICK, 0.7), top: null });
  prism(p, [E, F, [76.4, 50.3], [93.9, 28.1], [118.3, -24.3]], 0, 25, { color: OCHRE, low: shade(OCHRE, 0.7), top: null });
  // tetto a padiglione sopra ognuno dei due corpi
  const hood = (pts, y, h) => {
    const mid = [0, 1].map(i => pts.reduce((s, q) => s + q[i], 0) / pts.length);
    pts.forEach((a, k) => { const b = pts[(k + 1) % pts.length]; p.tri([a[0], y, a[1]], [b[0], y, b[1]], [mid[0], y + h, mid[1]], [shade(TILE, 0.82), shade(TILE, 0.82), TILE]); });
  };
  hood(hallSide, 32, 3.2);
  hood([E, F, [76.4, 50.3], [93.9, 28.1], [118.3, -24.3]], 25, 2.6);
  const north = line(E, B);
  for (let i = 0; i < (fine ? 5 : 3); i++) light(p, north, (i + 0.5) * north.span / (fine ? 5 : 3), 1.9, 19, 25, { color: DARK, frame: PALE, edge: 0.5, seg: fine ? 4 : 2 });
  if (fine) for (const [a, b] of [[F, [76.4, 50.3]], [[76.4, 50.3], [93.9, 28.1]], [[93.9, 28.1], [118.3, -24.3]], [[118.3, -24.3], E]]) {
    const f = line(a, b), n = Math.round(f.span / 7);
    for (let i = 0; i < n; i++) for (const y of [5, 13, 19]) pane(p, f, (i + 0.5) * f.span / n, 0.8, y, y + 3, DARK);
  }

  // --- la torre di Arnolfo: sul filo della facciata, spostata verso sud rispetto al centro del tetto ---
  p.within(moved(-0.2, 0, -10.4, -0.204), () => {
    const faces4 = (x, z) => [line([-x, z], [x, z]), line([x, z], [x, -z]), line([x, -z], [-x, -z]), line([-x, -z], [-x, z])];
    const crown = (x, z, y0, out, y1, y2, y3) => {
      for (const f of faces4(x, z)) {
        const q = { u0: -out, u1: f.span + out };
        corbels(p, f, { ...q, n: fine ? Math.round(f.span / 1.8) : 2, y0, y1, out, color: HIGH, dark: "#4a3b2c" });
        wall(p, f, { ...q, y0: y1, y1: y2, w: out, color: HIGH });
        // merli a coda di rondine
        const n = Math.max(2, Math.round((f.span + 2 * out) / (fine ? 2.6 : 5))), step = (f.span + 2 * out) / n;
        for (let i = 0; i < n; i++) {
          const a = -out + (i + 0.18) * step, b = a + step * 0.64, c = (a + b) / 2;
          p.quad(f(a, y2, out), f(b, y2, out), f(b, y3 - 0.8, out), f(a, y3 - 0.8, out), HIGH);
          p.tri(f(a, y3 - 0.8, out), f(c, y3 - 0.8, out), f(a, y3, out), HIGH);
          p.tri(f(c, y3 - 0.8, out), f(b, y3 - 0.8, out), f(b, y3, out), HIGH);
        }
      }
      plate(p, [[-x - out, z + out], [x + out, z + out], [x + out, -z - out], [-x - out, -z - out]], y2 - 0.1, shade(HIGH, 0.8));
    };
    box(p, [-3.5, 3.5], [H - 3.4, 70], [-4.6, 4.6], STONE, { low: shade(STONE, 0.9), top: null });
    // l'orologio e le feritoie
    const west = faces4(3.5, 4.6)[3];
    const clock = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4);
    for (const a of clock) p.tri(west(4.6, 58, 0.15), west(4.6 + 2.4 * Math.cos(a), 58 + 2.4 * Math.sin(a), 0.15), west(4.6 + 2.4 * Math.cos(a + Math.PI / 4), 58 + 2.4 * Math.sin(a + Math.PI / 4), 0.15), WHITE);
    if (fine) for (const f of faces4(3.5, 4.6)) pane(p, f, f.span / 2, 0.45, 63, 65.5, DARK);
    crown(3.5, 4.6, 69, 1.5, 74, 79, 81.3);
    if (fine) for (const f of faces4(5, 6.1)) for (const u of [0.3, 0.7]) pane(p, f, u * f.span, 0.55, 75.2, 77.4, DARK, 0.1);
    // la cella: quattro colonne grosse, vuota in mezzo
    for (const [x, z] of [[-2.1, -3], [2.1, -3], [2.1, 3], [-2.1, 3]]) drum(p, { x, z, n: fine ? 8 : 4, r0: 1.15, y0: 79, y1: 86, color: HIGH, top: null });
    if (fine) box(p, [-0.5, 0.5], [79, 85], [-0.5, 0.5], "#5d5348");
    for (const f of faces4(3, 4)) wall(p, f, { y0: 84.6, y1: 86, color: HIGH });
    crown(3, 4, 86, 0.5, 87, 88, 89.8);
    // la banderuola col giglio
    drum(p, { n: 4, r0: 1.6, r1: 0, y0: 88, y1: 91.5, color: shade(HIGH, 0.85) });
    box(p, [-0.25, 0.25], [90, m.altezza_m], [-0.25, 0.25], "#c79a3f");
  });
}), { turned: false, giro: 135 });
