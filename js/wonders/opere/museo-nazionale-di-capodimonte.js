// museo-nazionale-di-capodimonte: il lungo palazzo rosso rosato scandito dalle paraste di piperno grigio, coi vasi sul
// cornicione e tre cortili in fila. Le regole di WORKS (works.js).
import { ball, box, faces, line, moved, pane, plate, shade, wall, work } from "../parts.js";

export default work("museo-nazionale-di-capodimonte", {
  larghezza_m: 170, lunghezza_m: 87, altezza_m: 30, cortili: 3,
}, (p, fine, m) => {
  const RED = "#c9756a", GREY = "#86817a", DARK = "#433833", GLASS = "#dcd8cc", ROOF = "#a9715a", PAVE = "#a89e8c";
  const X = m.larghezza_m / 2 - 1, Z = m.lunghezza_m / 2 - 1, H = 26, end = 21.5, inner = 32.5, TOP = m.altezza_m;
  // il contorno: due testate più sporgenti e il corpo centrale
  const OUT = [[-X, Z], [-X + end, Z], [-X + end, inner], [X - end, inner], [X - end, Z], [X, Z], [X, -Z], [X - end, -Z], [X - end, -inner], [-X + end, -inner], [-X + end, -Z], [-X, -Z]];
  const yards = [-46, 0, 46].slice(0, m.cortili), half = [15, 14];

  plate(p, [[-62, 14], [62, 14], [62, -14], [-62, -14]], 0.05, PAVE);
  // il tetto: la lastra del contorno forata dai cortili, fatta a strisce
  const roof = (x0, x1, z0, z1) => plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], H - 0.5, ROOF);
  roof(-X, -X + end, -Z, Z); roof(X - end, X, -Z, Z);
  roof(-X + end, X - end, half[1], inner); roof(-X + end, X - end, -inner, -half[1]);
  let from = -X + end;
  for (const x of yards) { roof(from, x - half[0], -half[1], half[1]); from = x + half[0]; }
  roof(from, X - end, -half[1], half[1]);

  // un fronte: muro rosso, zoccolo grigio, cornici, paraste e tre file di finestre
  const front = (a, b, windows = true) => {
    const f = line(a, b);
    wall(p, f, { y0: 0, y1: H + 1.8, color: RED, low: shade(RED, 0.82) });
    pane(p, f, f.span / 2, f.span / 2, 0, 2.2, GREY, 0.08);
    for (const [y0, y1] of [[10, 11.4], [19, 19.8], [H - 0.6, H + 0.6]]) pane(p, f, f.span / 2, f.span / 2, y0, y1, GREY, 0.22);
    const n = Math.max(1, Math.round(f.span / (fine ? 7.6 : 19)));
    const bay = f.span / n;
    for (let i = 0; i <= n; i++) {
      const u = Math.min(f.span - 0.7, Math.max(0.7, i * bay));
      pane(p, f, u, fine ? 0.75 : 1.4, 0, H, GREY, 0.3);
      if (fine) ball(p, f(u, H + 2.6, -0.4), TOP - H - 2.6, GREY, 4);
    }
    if (!windows) return;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * bay;
      if (!fine) { pane(p, f, u, 1.8, 12.4, 17.4, DARK, 0.12); continue; }
      pane(p, f, u, 1.9, 2.6, 8.4, GREY, 0.1); pane(p, f, u, 1.2, 2.6, 7.6, DARK, 0.18);
      pane(p, f, u, 2, 11.4, 18, GREY, 0.1); pane(p, f, u, 1.3, 11.6, 16.8, GLASS, 0.18);
      pane(p, f, u, 1.5, 20.8, 24.6, GREY, 0.1); pane(p, f, u, 1, 21.2, 24, GLASS, 0.18);
    }
  };
  // ogni tratto guarda fuori: il contorno gira in modo che l'esterno sia a sinistra di chi va da a a b
  OUT.forEach((a, k) => front(a, OUT[(k + 1) % OUT.length]));
  // i cortili, guardati da dentro
  for (const x of yards) for (const f of faces([x - half[0], x + half[0]], [-half[1], half[1]])) {
    const a = f(f.span, 0), b = f(0, 0);
    const g = line([a[0], a[2]], [b[0], b[2]]);
    wall(p, g, { y0: 0, y1: H, color: shade(RED, 0.9), low: shade(RED, 0.65) });
    if (fine) for (let u = 4; u < g.span - 2; u += 6.5) for (const [y0, y1] of [[2.6, 7.6], [11.6, 16.8], [21, 24]]) pane(p, g, u, 1.1, y0, y1, DARK, 0.1);
  }
  // pinnacoli anche da lontano: portano la sagoma all'altezza piena
  if (!fine) for (const [x, z] of [[-X + 0.7, Z - 0.4], [X - 0.7, Z - 0.4], [X - 0.7, -Z + 0.4], [-X + 0.7, -Z + 0.4]]) box(p, [x - 0.7, x + 0.7], [H + 1.8, TOP], [z - 0.7, z + 0.7], GREY);
}, { turned: true });
