// muse-museo: i tetti inclinati e spezzati come un profilo di montagne, le pareti chiare a punta fra le vetrate coi marcapiani
// rossi, le griglie che sporgono oltre le cime e la serra di vetro appuntita a ovest. Il fianco del giardino, a nord, guarda
// +z: la serra è a destra. I pezzi comuni sono in parts.js e parts-chiese.js.
import { mass } from "../parts-chiese.js";
import { box, mix, shade, work } from "../parts.js";

const WHITE = "#e3e1da", GLASS = "#55758a", SKY = "#a9c6d4", FRAME = "#c9d0d2", RED = "#b25f3d", ROOF = "#6a747c", STEEL = "#b4bdc3";

// quadrilatero a → b in basso, c → d in alto: il punto (s, t)
const on = (a, b, c, d, s, t) => a.map((v, i) => (v + (b[i] - v) * s) * (1 - t) + (d[i] + (c[i] - d[i]) * s) * t);

// griglia di listelli sopra il quadrilatero: nu lungo a → b, nv di traverso, larghi w in frazioni del passo
function lattice(p, q, nu, nv, color, w = 0.28) {
  for (let i = 0; i <= nu; i++) {
    const s = i / nu * (1 - w / nu);
    p.quad(on(...q, s, 0), on(...q, s + w / nu, 0), on(...q, s + w / nu, 1), on(...q, s, 1), color);
  }
  for (let j = 0; j <= nv; j++) {
    const t = j / nv * (1 - w / nv);
    p.quad(on(...q, 0, t), on(...q, 1, t), on(...q, 1, t + w / nv), on(...q, 0, t + w / nv), shade(color, 1.1));
  }
}

export default work("muse-museo", {
  lunghezza_m: 130, larghezza_m: 35, altezza_m: 28, cime: 3,
}, (p, fine, m) => {
  const HALF = m.lunghezza_m / 2, D = m.larghezza_m / 2, TOP = m.altezza_m;
  // vetrata sul piano z, fra x0 e x1, alta y0 → y1 ai due capi (anche in pendenza), coi montanti e i marcapiani
  const glazing = (x0, x1, h0, h1, z, floors = true) => {
    const low = shade(GLASS, 0.7);
    p.quad([x0, 0, z], [x1, 0, z], [x1, h1, z], [x0, h0, z], [low, low, mix(GLASS, SKY, 0.5), mix(GLASS, SKY, 0.5)]);
    const s = Math.sign(z);
    if (fine) for (let x = x0 + 2.4; x < x1 - 0.5; x += 2.4) {
      const y = h0 + (h1 - h0) * (x - x0) / (x1 - x0);
      p.quad([x, 0, z + s * 0.1], [x + 0.22, 0, z + s * 0.1], [x + 0.22, y, z + s * 0.1], [x, y, z + s * 0.1], FRAME);
    }
    if (floors) for (let y = 4.6; y < Math.max(h0, h1) - 1; y += fine ? 4.3 : 8.6) {
      // il marcapiano si ferma dove incontra la falda
      const cut = (y + 0.6 - h0) / (h1 - h0 || 1) * (x1 - x0) + x0;
      const a = y + 0.6 > h0 ? cut : x0, b = y + 0.6 > h1 ? cut : x1;
      if (b - a > 1) p.quad([a, y, z + s * 0.2], [b, y, z + s * 0.2], [b, y + 0.55, z + s * 0.2], [a, y + 0.55, z + s * 0.2], RED);
    }
  };
  // falda scura col bordo, da (x0, y0) a (x1, y1), fra z0 e z1
  const slope = (x0, y0, x1, y1, z0, z1, color = ROOF) => {
    p.quad([x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], color);
    for (const z of [z0, z1]) p.quad([x0, y0 - 0.8, z], [x1, y1 - 0.8, z], [x1, y1, z], [x0, y0, z], shade(ROOF, 0.6));
  };
  // corpo col profilo spezzato: vetro ai fianchi sotto la falda, falda sopra
  const body = (x0, h0, x1, h1, z0, z1, floors) => {
    glazing(x0, x1, h0, h1, z1, floors); glazing(x0, x1, h0, h1, z0, floors);
    for (const [x, h] of [[x0, h0], [x1, h1]]) p.quad([x, 0, z0], [x, 0, z1], [x, h, z1], [x, h, z0], shade(GLASS, 0.85));
    slope(x0, h0, x1, h1, z0 - 0.5, z1 + 0.5);
  };
  // parete chiara a punta davanti alle vetrate, sollevata sul piano terra vetrato
  const blade = (outline, z0, z1) => mass(p, outline, [z0, z1], WHITE, { fade: 6, low: shade(WHITE, 0.86) });

  // il blocco a est e la prima punta
  body(-HALF, 12, -53, 25, -14, 14);
  body(-53, 25, -38, 9, -14, 14);
  blade([[-55, 4.6], [-39, 4.6], [-39, 10], [-53, 24.6]], 13.8, D - 1.5);
  // l'atrio di vetro, basso fra le punte
  body(-38, 9, -26, 11, -11, 10);
  // la punta più alta: la parete a triangolo e la torre di vetro
  body(-26, 6, -6, TOP - 1, -15.5, 15.5);
  body(-6, TOP - 3, 8, 10, -14.5, 14);
  blade([[-25, 4.6], [-6.5, 4.6], [-6.5, TOP - 1.2], [-25, 7]], 15.4, D);
  blade([[-23, 4.6], [-8, 4.6], [-8, TOP - 4], [-23, 8]], -D, -15.4);
  // la terza punta verso ovest e la parete bassa
  body(8, 10, 21, 23, -13, 12);
  body(21, 23, 44, 11, -D, 14);
  blade([[11, 4.6], [43, 4.6], [43, 11], [21, 22.6]], 13.9, D - 0.5);
  box(p, [11, 43], [4.6, 5.2], [14, D - 0.5], shade(WHITE, 0.8));

  // le griglie chiare che sporgono oltre le punte
  const wing = (x0, y0, x1, y1, z0, z1, nu, nv) => lattice(p, [[x0, y0, z1], [x0, y0, z0], [x1, y1, z0], [x1, y1, z1]], fine ? nu : 3, fine ? nv : 3, STEEL);
  wing(-46, 17.5, -57, 27, -13, 13, 11, 5);
  wing(-14, 18.5, -2, TOP, -14, 14, 11, 6);
  wing(5, 15, -4, 24.5, -12, 11, 9, 4);
  wing(15, 18.2, 25, 25.5, -11, 10, 8, 4);

  // la serra: falda di vetro che scende fino a terra, appuntita in alto
  const a = [HALF, 0.6, 8], b = [HALF - 2, 0.6, -10], c = [43, 19, -10], d = [43, 17, 10];
  p.quad(a, b, c, d, [shade(SKY, 0.9), shade(SKY, 0.9), SKY, SKY]);
  lattice(p, [a, b, c, d].map(q => [q[0] + 0.1, q[1] + 0.2, q[2]]), fine ? 7 : 2, fine ? 6 : 2, FRAME, 0.1);
  for (const [e, f] of [[a, d], [b, c]]) {
    p.quad([43, 0, f[2]], [e[0], 0, e[2]], e, f, shade(GLASS, 1.1));
    if (fine) for (let k = 1; k < 7; k++) {
      const s = k / 7, x = 43 + (e[0] - 43) * s, z = f[2] + (e[2] - f[2]) * s, y = f[1] + (e[1] - f[1]) * s, o = Math.sign(e[2]) * 0.12;
      p.quad([x, 0, z + o], [x + 0.25, 0, z + o], [x + 0.25, y, z + o], [x, y, z + o], FRAME);
    }
  }
}, { turned: true });
