// castel-savoia: il castello di pietra grigia con cinque torri tutte diverse dai tetti a punta di metallo, la veranda di legno e
// il muro tondo della terrazza, dentro il bosco. Il fronte è quello della terrazza.
import { box, column, drum, jitter, line, pane, plate, roof, shade, tree, wall, woodland, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("castel-savoia", {
  larghezza_m: 74, profondita_m: 70, altezza_m: 40, torri: 5, corpo_larghezza_m: 24, corpo_profondita_m: 26,
}, (p, fine, m) => {
  const STONE = "#c2c3be", BASE = "#8b8880", METAL = "#8796a8", SLATE = "#a9a59c", WOOD = "#7a4e34", GLASS = "#34302c", PINE = "#3f6138";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, W = m.corpo_larghezza_m / 2, D = m.corpo_profondita_m / 2, G = 6;

  // il corpo centrale: tre piani col tetto ripido di pietra e l'abbaino in mezzo
  box(p, [-W, W], [G, G + 13], [-D, D - 5], STONE, { low: shade(STONE, 0.82) });
  box(p, [-W, W], [0, G], [-D, D - 5], BASE);
  roof(p, [-W - 0.8, W + 0.8], [-D - 0.8, D - 4.2], [G + 13, G + 20], { axis: "z", hip: 5, color: SLATE, wall: STONE });
  const front = line([-W, D - 5], [W, D - 5]);
  for (const du of [-2.6, 0, 2.6]) arched(p, front, W + du, 0.95, G + 7, G + 9.6, { color: GLASS, seg: fine ? 4 : 2, w: 0.15 });
  for (const du of [-4, 4]) pane(p, front, W + du, 0.9, G + 1.5, G + 4.5, GLASS, 0.15);
  box(p, [-2, 2], [G + 13, G + 17], [D - 7, D - 4.6], STONE);
  roof(p, [-2.4, 2.4], [D - 7.4, D - 4.2], [G + 17, G + 20], { axis: "z", color: SLATE, wall: STONE });
  pane(p, line([-2, D - 4.6], [2, D - 4.6]), 2, 0.8, G + 13.8, G + 16, GLASS, 0.1);
  for (const [f, n] of [[line([W, D - 5], [W, -D]), 4], [line([-W, -D], [-W, D - 5]), 4], [line([W, -D], [-W, -D]), 4]]) {
    for (let k = 0; k < (fine ? n : 0); k++) for (const y of fine ? [G + 2, G + 7.5] : [G + 5]) pane(p, f, (k + 0.5) * f.span / (fine ? n : 2), 0.8, y, y + 2.8, GLASS, 0.15);
  }

  // le cinque torri: posto, raggio, facce, gronda, punta e forma del tetto
  const towers = [
    { x: -14.5, z: 7, r: 4.6, n: 12, eave: G + 15, tip: G + 24, roof: "cono" },          // davanti a sinistra, sulla veranda
    { x: -8.5, z: 12, r: 3.6, n: 12, eave: G + 13, tip: G + 21.5, roof: "cono" },        // la torretta accanto
    { x: 11.5, z: 9.5, r: 5.4, n: 8, eave: G + 17, tip: G + 25.5, roof: "bulbo" },       // l'ottagonale dell'ingresso
    { x: -12.5, z: -9, r: 4.4, n: 12, eave: G + 18, tip: G + 28, roof: "cono" },         // dietro a sinistra
    { x: 5, z: -15, r: 4.8, n: 12, eave: G + 20, tip: m.altezza_m, roof: "loggia" },     // la più alta, col terrazzo coperto
  ].slice(0, m.torri);
  for (const t of towers) {
    const n = fine ? t.n : 8, { x, z, r, eave, tip } = t, turn = t.n === 8 ? 0 : Math.PI / n;
    const tier = (r0, r1, y0, y1, color, top = null) => drum(p, { x, z, n, turn, r0, r1, y0, y1, color, low: shade(color, 0.85), top });
    tier(r * 1.12, r, 0, G, BASE);
    const neck = t.roof === "loggia" ? eave - 5 : eave;
    tier(r, r, G, neck, STONE);
    if (t.roof === "loggia") {
      tier(r - 1, r - 1, neck, eave, GLASS);
      tier(r + 0.5, r + 0.5, neck - 0.6, neck + 0.8, STONE, STONE);
      for (let k = 0; k < (fine ? 8 : 0); k++) {
        const a = k / (fine ? 8 : 4) * Math.PI * 2;
        column(p, x + r * 0.95 * Math.sin(a), z + r * 0.95 * Math.cos(a), { y0: neck, y1: eave, r0: 0.55, n: 4, color: STONE });
      }
    }
    if (fine) tier(r + 0.8, r + 0.8, eave - 0.9, eave, shade("#6a5f55", 1), "#6a5f55");
    if (t.roof === "bulbo") {
      tier(r + 0.5, r * 0.8, eave, eave + (tip - eave) * 0.4, METAL);
      tier(r * 0.8, r * 0.28, eave + (tip - eave) * 0.4, eave + (tip - eave) * 0.7, shade(METAL, 1.08));
      tier(r * 0.28, 0, eave + (tip - eave) * 0.7, tip, shade(METAL, 0.9));
    } else {
      tier(r + 0.7, r * 0.7, eave, eave + (tip - eave) * 0.2, shade(METAL, 0.92));
      tier(r * 0.7, 0, eave + (tip - eave) * 0.2, tip, METAL);
    }
    if (!fine) continue;
    for (const a of [-0.6, 0.6, 2.2, -2.2]) for (const y of [G + 3, eave - 4.6]) {
      const at = (u, h, out) => [x + (r + out) * Math.sin(a) + u * Math.cos(a), h, z + (r + out) * Math.cos(a) - u * Math.sin(a)];
      p.quad(at(-0.7, y, 0.15), at(0.7, y, 0.15), at(0.7, y + 2.4, 0.15), at(-0.7, y + 2.4, 0.15), GLASS);
    }
  }

  // la veranda di legno e vetro attorno alla torre di sinistra
  const verand = { x: -14.5, z: 7, n: fine ? 12 : 6 };
  drum(p, { ...verand, r0: 7.4, y0: 0, y1: G, color: BASE });
  drum(p, { ...verand, r0: 7, y0: G, y1: G + 1.4, color: WOOD, top: null });
  drum(p, { ...verand, r0: 6.8, y0: G + 1.4, y1: G + 4.6, color: GLASS, top: null });
  drum(p, { ...verand, r0: 7.4, y0: G + 4.6, y1: G + 5.6, color: WOOD, top: shade(WOOD, 1.15) });
  if (fine) for (let k = 0; k < 12; k++) {
    const a = (k + 0.5) / 12 * Math.PI * 2;
    column(p, -14.5 + 6.9 * Math.sin(a), 7 + 6.9 * Math.cos(a), { y0: G + 1.4, y1: G + 4.6, r0: 0.35, n: 4, color: WOOD });
  }

  // la terrazza col muro tondo di pietra scura e la ringhiera
  const arc = Array.from({ length: (fine ? 10 : 5) + 1 }, (_, k) => {
    const a = -1.15 + 2.3 * k / (fine ? 10 : 5);
    return [1 + 14 * Math.sin(a), 8 + 13 * Math.cos(a)];
  });
  plate(p, [[-11, 8], ...arc, [14, 8]], G, "#b9a98c");
  for (let k = 0; k + 1 < arc.length; k++) {
    const f = line(arc[k], arc[k + 1]);
    wall(p, f, { y0: 0, y1: G + 0.4, color: shade(BASE, 0.85), low: shade(BASE, 0.62) });
    p.quad(f(0, G + 1.4), f(f.span, G + 1.4), f(f.span, G + 1.9), f(0, G + 1.9), WOOD);
    if (fine) for (const u of [0.3, f.span / 2]) p.quad(f(u - 0.2, G + 0.4), f(u + 0.2, G + 0.4), f(u + 0.2, G + 1.4), f(u - 0.2, G + 1.4), WOOD);
  }

  // il prato e il bosco di abeti tutto attorno, più rado e basso davanti
  p.land(() => {
    const n = 16, ring = Array.from({ length: n }, (_, k) => {
      const a = k / n * Math.PI * 2, sq = v => Math.sign(v) * Math.abs(v) ** 0.7;
      return [X * sq(Math.sin(a)), Z * sq(Math.cos(a))];
    });
    plate(p, ring, 0.1, woodland(3, 0, 5));
    const count = fine ? 90 : 26;
    for (let k = 0; k < count; k++) {
      const a = (k + jitter(k * 3) * 0.6) / count * Math.PI * 2, deep = jitter(k * 7 + 1);
      const s = 0.72 + 0.23 * deep, front = Math.cos(a) > 0.5;
      const h = front ? 6 + 3 * jitter(k) : 11 + 7 * jitter(k);
      tree(p, [(X - 3) * s * Math.sin(a) * 1.02, 0, (Z - 3) * s * Math.cos(a) * 1.02], h, h * 0.24, shade(PINE, 0.8 + 0.45 * jitter(k * 11)), fine ? 6 : 4);
    }
  });
}, { turned: true });
