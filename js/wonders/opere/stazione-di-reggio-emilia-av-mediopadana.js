// stazione-di-reggio-emilia-av-mediopadana: l'onda bianca di Calatrava, una fila di portali d'acciaio che salgono, si
// allargano, si inclinano e scendono ogni venticinque metri, per quasi mezzo chilometro.
import { moved, TAU, box, mix, work } from "../parts.js";

const STEEL = "#ffffff", FLANK = "#d3d8da", GLASS = "#e0eaee", HOLLOW = "#99afbb", END = "#c3d3da", WALL = "#dddbd4", DECK = "#a9a8a2";

export default work("stazione-di-reggio-emilia-av-mediopadana", {
  lunghezza_m: 483, larghezza_m: 48, altezza_media_m: 20, altezza_m: 22.5, modulo_m: 25.4, moduli: 19, portali_modulo: 7,
}, (p, fine, m) => p.within(moved(0, 0, 0, -0.28), () => {
  const L = m.lunghezza_m / 2, step = m.lunghezza_m / m.moduli, T = m.larghezza_m / 2, H = m.altezza_m;
  const RELIEF = 1.2;                      // quanto l'acciaio sporge dal fondo
  // il fondo è chiarissimo sulle creste e un poco più fondo nei cavi: così l'onda si legge anche dall'alto
  const glass = x => mix(HOLLOW, GLASS, (1 + Math.cos(TAU * (x + L) / step)) / 2);
  // il portale alla progressiva x: piede [z, y] e punta [z, y] da un lato (l'altro è lo specchio) e quanto la punta si
  // inclina lungo l'asse
  const shape = x => {
    const a = TAU * (x + L) / step, c = Math.cos(a), s = Math.sin(a);
    return { foot: [17 - 1.5 * c + 1.5 * s, 4.2 - 3.2 * c], tip: [T - 3.5 + 3.5 * c, H - 3.5 + 3.5 * c], lean: 1.4 * s };
  };
  // profilo [x, y, z] da un piede all'altro; back arretra verso l'interno
  const profile = (x, back = 0) => {
    const { foot: [zf, yf], tip: [zt, yt], lean } = shape(x);
    // la forma semplice salta la piega accanto alla punta
    const half = [[x, yf, zf - back], [x + lean, yt - back, zt - back], ...(fine ? [[x + lean * 0.7, yt - 2.2 - back, zt - 4]] : []),
      [x + lean * 0.3, yt - 1.2 + Math.cos(TAU * (x + L) / step) * 0.8 - back, 0]];
    return [...half.map(([a, b, z]) => [a, b, -z]), ...half.slice(0, -1).reverse()];
  };
  const strip = (a, b, color) => {
    for (let j = 0; j + 1 < a.length; j++) p.quad(a[j], b[j], b[j + 1], a[j + 1], color);
  };

  // piano terra e solaio dei binari
  box(p, [-L + 2, L - 2], [0, 5.4], [-12.5, 12.5], WALL);
  box(p, [-L, L], [5.4, 7], [-14, 14], DECK, { top: DECK });

  if (fine) {
    // il fondo chiarissimo, arretrato dietro i portali, e la soletta inclinata che lo regge sotto
    const n = m.moduli * 8, dx = m.lunghezza_m / n;
    for (let k = 0; k < n; k++) {
      const x0 = -L + k * dx, x1 = x0 + dx;
      strip(profile(x0, RELIEF), profile(x1, RELIEF), glass((x0 + x1) / 2));
      const a = profile(x0, RELIEF), b = profile(x1, RELIEF);
      for (const [j, s] of [[0, -1], [a.length - 1, 1]]) p.quad([x0, 5.6, s * 13], [x1, 5.6, s * 13], b[j], a[j], WALL);
    }
    // i portali: la faccia e i due fianchi fino al fondo
    const count = m.moduli * m.portali_modulo, gap = m.lunghezza_m / count;
    for (let k = 0; k < count; k++) {
      // larghi sulle creste, più sottili nei cavi: il bianco si addensa dove l'onda sale
      const x = -L + (k + 0.5) * gap, half = gap * (0.3 + 0.1 * Math.cos(TAU * (x + L) / step)), [x0, x1] = [x - half, x + half];
      const a = profile(x0), b = profile(x1);
      strip(a, b, STEEL);
      strip(a, profile(x0, RELIEF), FLANK);
      strip(b, profile(x1, RELIEF), FLANK);
    }
  } else {
    const n = m.moduli * 4, dx = m.lunghezza_m / n;
    for (let k = 0; k < n; k++) strip(profile(-L + k * dx), profile(-L + (k + 1) * dx), k % 4 === 0 || k % 4 === 3 ? STEEL : glass(-L + (k + 0.5) * dx));
  }
  // le due testate di vetro
  for (const x of [-L + (fine ? 0.8 : 0), L - (fine ? 0.8 : 0)]) {
    const q = profile(x, fine ? RELIEF : 0), mid = [x, 7, 0];
    for (let j = 0; j + 1 < q.length; j++) p.tri(mid, q[j], q[j + 1], END);
    p.tri(mid, q[0], [x, 5.6, -13], END);
    p.tri(mid, q.at(-1), [x, 5.6, 13], END);
  }
}));
