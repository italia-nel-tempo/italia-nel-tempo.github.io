// palazzo-del-lavoro: sedici grandi pilastri a fungo, ognuno col suo tetto quadrato separato dagli altri da lucernari, dentro un
// recinto di vetro con le lame verticali. Le regole di WORKS (works.js). Il lato di vetro più chiaro, da cui si vedono i pilastri,
// guarda +z. I pezzi comuni sono in parts.js.
import { TAU, box, drum, line, pane, plate, shade, work } from "../parts.js";

export default work("palazzo-del-lavoro", {
  larghezza_m: 158, lunghezza_m: 158, altezza_m: 25, pilastri: 16, modulo_m: 38, lame: 32,
}, (p, fine, m) => {
  const S = m.larghezza_m / 2, H = m.altezza_m, CONC = "#d8d4c8", ROOF = "#c9c6bd", LIGHT = "#e6e2d6", SKY = "#42596b", BLADE = "#b9763f", GLASS = "#3c4c58",
    FRAME = "#c9cbc8", FLOOR = "#5f5a54", BASE = "#5c5a57";
  const side = Math.round(Math.sqrt(m.pilastri)), step = 39, half = m.modulo_m / 2;

  // --- il pavimento, il piano terra arretrato e il soppalco ------------------------------------------------------------------------
  plate(p, [[-S + 5, S - 5], [S - 5, S - 5], [S - 5, -S + 5], [-S + 5, -S + 5]], 0.3, FLOOR);
  box(p, [-S + 5, S - 5], [0, 6], [-S + 5, -S + 9], BASE, { top: null });
  for (const x of [-S + 5, S - 7]) box(p, [x, x + 2], [0, 6], [-S + 9, S - 5], BASE, { top: null });
  const porch = line([-S + 5, S - 5], [S - 5, S - 5]);
  for (let k = 0; k <= 8; k++) pane(p, porch, 1.2 + (porch.span - 2.4) * k / 8, 1.2, 0, 6, CONC, 0.1);
  p.quad([-S, 6.4, S], [S, 6.4, S], [S, 6.4, S - 6], [-S, 6.4, S - 6], CONC);

  // --- i sedici funghi: pilastro rastremato, raggiera e tetto quadrato -------------------------------------------------------------
  let left = m.pilastri;
  for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
    if (left-- <= 0) break;
    const x = (i - (side - 1) / 2) * step, z = (j - (side - 1) / 2) * step;
    drum(p, { x, z, n: fine ? 8 : 4, r0: 3.4, r1: 1.7, y0: 0, y1: 19, color: CONC, low: shade(CONC, 0.72), top: null });
    // la fila davanti è senza copertura, per mostrare il pilastro e le travi a raggiera
    const open = j === side - 1, n = fine ? 5 : open ? 2 : 1, edge = [];
    for (let s = 0; s < 4; s++) for (let k = 0; k < n; k++) {
      const t = -1 + 2 * k / n, q = [[t, 1], [1, -t], [-t, -1], [-1, t]][s];
      edge.push([x + q[0] * half, z + q[1] * half]);
    }
    edge.forEach((a, k) => {
      const b = edge[(k + 1) % edge.length];
      const at = c => { const t = Math.atan2(c[0] - x, c[1] - z); return [x + 1.7 * Math.sin(t), 18.6, z + 1.7 * Math.cos(t)]; };
      p.quad([a[0], H - 1, a[1]], [b[0], H - 1, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], LIGHT);
      if (open) {
        // una trave: larga mezzo metro e più alta al pilastro
        const d = [(a[0] - x) / half, (a[1] - z) / half], w = [-d[1] * 0.45, d[0] * 0.45], q = at(a);
        p.quad([q[0] + w[0], 21.5, q[2] + w[1]], [q[0] - w[0], 21.5, q[2] - w[1]], [a[0] - w[0], H - 0.1, a[1] - w[1]], [a[0] + w[0], H - 0.1, a[1] + w[1]], LIGHT);
        if (fine) p.quad(q, [q[0], 21.5, q[2]], [a[0], H - 0.1, a[1]], [a[0], H - 1, a[1]], shade(CONC, 0.86));
        return;
      }
      p.quad(at(a), at(b), [b[0], H - 1, b[1]], [a[0], H - 1, a[1]], shade(CONC, k % 2 ? 0.8 : 1.05));
      p.tri([x, H, z], [a[0], H, a[1]], [b[0], H, b[1]], shade(ROOF, k % 2 ? 0.86 : 1.1));
    });
    if (open) drum(p, { x, z, n: fine ? 8 : 4, r0: 1.7, r1: 3, y0: 19, y1: 22, color: CONC, top: LIGHT });
  }
  // i lucernari fra un quadrato e l'altro
  for (const c of [-step, 0, step]) {
    p.quad([c - 0.5, H - 0.6, -S], [c + 0.5, H - 0.6, -S], [c + 0.5, H - 0.6, S - step], [c - 0.5, H - 0.6, S - step], SKY);
    if (c < step) p.quad([-S, H - 0.6, c - 0.5], [S, H - 0.6, c - 0.5], [S, H - 0.6, c + 0.5], [-S, H - 0.6, c + 0.5], SKY);
  }

  // --- le pareti: davanti solo il telaio, sugli altri lati il vetro; le lame su tutti e quattro ------------------------------------
  const walls = [line([-S, S], [S, S]), line([S, S], [S, -S]), line([S, -S], [-S, -S]), line([-S, -S], [-S, S])];
  walls.forEach((f, s) => {
    if (s) p.quad(f(0, 6.4, -0.3), f(f.span, 6.4, -0.3), f(f.span, H - 1.2, -0.3), f(0, H - 1.2, -0.3), s % 2 ? GLASS : shade(GLASS, 1.15));
    for (const [y0, y1] of [[6, 7], [H - 1.4, H - 0.6]]) pane(p, f, f.span / 2, f.span / 2, y0, y1, FRAME, 0);
    if (fine) for (const y of [10, 13, 16, 19]) pane(p, f, f.span / 2, f.span / 2, y, y + 0.25, FRAME, 0);
    const n = fine ? m.lame : 7;
    for (let k = 0; k < n; k++) {
      const u = 0.8 + (f.span - 1.6) * k / (n - 1);
      // lama a punta in basso, larga in cima
      p.quad(f(u - 0.15, 7, 0), f(u + 0.15, 7, 0), f(u + 0.8, H - 0.6, 0), f(u - 0.8, H - 0.6, 0), s ? BLADE : shade(BLADE, 1.1));
    }
  });
}, { turned: true });
