// Alberobello: un pezzo di rione di trulli, coni di pietra grigia col pinnacolo bianco sopra muri a calce, lungo un vicolo in salita.
import { ball, box, drum, faces, jitter, moved, shade, work } from "../parts.js";
import { DOOR, arched } from "../parts-chiese.js";

const LIME = "#f1ede2", CONE = "#a59d90", PAVE = "#c9bfa8", STEP = "#b6ac95", DARK = "#4a3c30", WHITE = "#f7f5ee";

// trulli: x, z, mezzo lato del muro, altezza del cono, giro
const TRULLI = [[-6.4, 10.6, 3.9, 5.6, 0.1], [-13.4, 9.6, 3.6, 5, -0.08], [6.6, 11, 3.7, 5.2, -0.1], [13.5, 10, 3.6, 5.6, 0.08],
  [-6.6, 0.6, 3.7, 5.2, -0.1], [-13.4, -0.6, 3.7, 5.8, 0.08], [6.3, 1, 4, 6, 0.1], [13.4, 0, 3.6, 5, -0.08],
  [-6.3, -9.6, 4, 6.2, 0.1], [-13.5, -10.6, 3.6, 5.2, -0.08], [6.6, -9.4, 3.7, 5.4, -0.1], [13.4, -10.4, 3.7, 5.4, 0.08]];

export default work("alberobello", { larghezza_m: 36, profondita_m: 34, altezza_m: 16, trulli: 12, salita_m: 5 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  // il pendio a gradoni: sale verso il fondo
  const rows = 5, ground = z => m.salita_m * Math.min(rows - 1, Math.max(0, Math.floor((D - z) / (2 * D) * rows))) / (rows - 1);
  for (let k = 0; k < rows; k++) {
    const z1 = D - 2 * D * k / rows, z0 = D - 2 * D * (k + 1) / rows, y = 0.5 + m.salita_m * k / (rows - 1);
    box(p, [-W, W], [0, y], [z0, z1], STEP, { low: shade(STEP, 0.75), top: k % 2 ? PAVE : shade(PAVE, 1.06) });
  }
  const many = TRULLI.slice(0, m.trulli);
  // il più alto arriva alla cima del modello
  const peak = many.reduce((best, t, i) => ground(t[1]) + t[3] > ground(many[best][1]) + many[best][3] ? i : best, 0);
  many.forEach(([cx, cz, r, h, turn], k) => p.within(moved(cx, 0, cz, turn), () => {
    const x = 0, z = 0;
    const y = 0.5 + ground(cz), wall = 3.4 + jitter(k) * 0.5, tone = shade(CONE, 0.94 + jitter(k * 3) * 0.12);
    const top = k === peak ? H - 1.7 : y + wall + h;
    box(p, [x - r, x + r], [y, y + wall], [z - r, z + r], LIME, { low: shade(LIME, 0.8), top: shade(CONE, 0.75) });
    const n = fine ? 12 : 6, R = r * 1.06, y0 = y + wall, tall = top - y0;
    // il cono a filari: due gradini appena sporgenti
    const tiers = fine ? [[R, R * 0.68, 0, 0.34], [R * 0.72, R * 0.4, 0.34, 0.66], [R * 0.43, 0.4, 0.66, 1]] : [[R, 0.4, 0, 1]];
    for (const [a, b, s, t] of tiers) drum(p, { x, z, n, r0: a, r1: b, y0: y0 + tall * s, y1: y0 + tall * t, color: tone, low: shade(tone, 0.8), top: null });
    // il pinnacolo bianco
    if (fine) {
      drum(p, { x, z, n: 6, r0: 0.95, r1: 0.5, y0: top - 0.5, y1: top + 0.8, color: WHITE });
      ball(p, [x, top + 1.2, z], 0.5, WHITE, 5);
    } else drum(p, { x, z, n: 3, r0: 1.1, r1: 0, y0: top - 0.4, y1: top + 1.7, color: WHITE });
    // la porta sul vicolo e una finestrella
    const f = faces([x - r, x + r], [z - r, z + r]), side = cx < 0 ? f.e : f.w;
    arched(p, side, side.span / 2, 0.8, y, y + 1.8, { seg: fine ? 4 : 2, color: DOOR, w: 0.15 });
    if (fine) arched(p, f.s, f.s.span * 0.5, 0.55, y + (k % 2 ? 0 : 1), y + 2.1, { seg: fine ? 3 : 2, color: DARK, w: 0.15 });
    // il timpano bianco sulla porta
    if (k % 3 === 0) {
      const u = side.span / 2;
      p.tri(side(u - 2, y + wall, 0.3), side(u + 2, y + wall, 0.3), side(u, y + wall + 2, 0.3), LIME);
    }
  }));
  // i corpi a calce che legano i trulli a due a due
  for (const [k, [a, b]] of [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]].entries()) {
    const [q, t] = [many[a], many[b]], y = 0.5 + ground(Math.max(q[1], t[1])), z = (q[1] + t[1]) / 2, x = [q[0], t[0]].sort((i, j) => i - j);
    box(p, x, [y, y + 2.3 + (k % 2) * 0.5], [z - 2.4, z + 1.6], LIME, { low: shade(LIME, 0.82), top: shade(CONE, 1.15) });
  }
  // i gradini del vicolo e i muretti a secco
  if (fine) for (let k = 0; k < 13; k++) {
    const z = D - 1 - k * 2.4;
    box(p, [-2.4, 2.4], [0.5 + ground(z), 0.7 + ground(z)], [z - 0.5, z], shade(STEP, 0.92), { top: shade(PAVE, 1.1) });
  }
  if (fine) for (const s of [-1, 1]) box(p, [s * 17.4 - 0.5, s * 17.4 + 0.5], [0.5, 1.6], [6, D - 1], shade(LIME, 0.92), { top: CONE });
}, { turned: true });
