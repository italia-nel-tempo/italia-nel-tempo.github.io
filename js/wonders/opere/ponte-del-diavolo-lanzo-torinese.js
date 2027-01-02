// ponte-del-diavolo-lanzo-torinese: la sola grande arcata di pietra a schiena d'asino sulla Stura, fra due speroni di roccia, e
// la porta ad arco in mezzo al ponte. Il ponte corre da sinistra a destra. I pezzi comuni sono in parts.js.
import { WATER, arc, box, jitter, line, pane, plate, roof, shade, slab, slope, smooth, tree, work, woodland } from "../parts.js";

export default work("ponte-del-diavolo-lanzo-torinese", {
  larghezza_m: 88, profondita_m: 44, altezza_m: 23, luce_m: 37, lunghezza_ponte_m: 65, altezza_ponte_m: 16, larghezza_ponte_m: 5,
}, (p, fine, m) => {
  const STONE = "#b09a7c", RING = "#d8cbb0", PAVE = "#a89c88", ROCK = "#8d7a66", RUST = "#b98760", PEBBLE = "#b9b6ac", SLATE = "#6f7276";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, L = m.lunghezza_ponte_m / 2, H = m.altezza_ponte_m, C = m.luce_m / 2, W = m.larghezza_ponte_m / 2;
  const SPRING = 2.5, RISE = 10.5;
  const top = x => H - Math.abs(x) * 0.15;                  // la schiena d'asino

  // l'arcata con la ghiera chiara, le spalle piene e il piano selciato col parapetto
  const n = fine ? 20 : 10;
  const pts = arc(-C, C, SPRING, RISE, n);
  for (const s of [-1, 1]) {
    const z = s * W;
    for (const [a, b] of [[-L, -C], [C, L]]) p.quad([a, 0, z], [b, 0, z], [b, top(b), z], [a, top(a), z], [shade(STONE, 0.72), shade(STONE, 0.72), STONE, STONE]);
    for (let i = 0; i < n; i++) {
      const [q, t] = [pts[i], pts[i + 1]];
      p.quad([...q, z], [...t, z], [t[0], top(t[0]), z], [q[0], top(q[0]), z], shade(STONE, fine ? 0.9 + jitter(i * 3 + s) * 0.18 : 0.98));
      const up = ([x, y]) => [x * 1.07, y + 1.4, z + s * 0.2];
      p.quad([q[0], q[1], z + s * 0.2], [t[0], t[1], z + s * 0.2], up(t), up(q), shade(RING, fine && i % 2 ? 0.88 : 1));
    }
  }
  for (let i = 0; i < n; i++) p.quad([...pts[i], -W], [...pts[i], W], [...pts[i + 1], W], [...pts[i + 1], -W], shade(STONE, 0.5));
  for (const s of [-1, 1]) {
    p.quad([s * C, 0, -W], [s * C, 0, W], [s * C, SPRING, W], [s * C, SPRING, -W], shade(STONE, 0.5));
    p.quad([s * L, 0, -W], [s * L, 0, W], [s * L, top(L), W], [s * L, top(L), -W], shade(STONE, 0.8));
    const [a, b] = s < 0 ? [-L, 0] : [0, L];
    p.quad([a, top(a), -W], [b, top(b), -W], [b, top(b), W], [a, top(a), W], PAVE);
    for (const z of [-W, W - 0.6]) {
      p.quad([a, top(a), z], [b, top(b), z], [b, top(b) + 1, z], [a, top(a) + 1, z], shade(STONE, 1.08));
      p.quad([a, top(a), z + 0.6], [b, top(b), z + 0.6], [b, top(b) + 1, z + 0.6], [a, top(a) + 1, z + 0.6], shade(STONE, 0.94));
      p.quad([a, top(a) + 1, z], [b, top(b) + 1, z], [b, top(b) + 1, z + 0.6], [a, top(a) + 1, z + 0.6], RING);
    }
  }

  // la porta ad arco di traverso al ponte, più larga del piano e ingrandita
  const gx = -5, foot = top(gx) - 0.2, cap = m.altezza_m - 1, half = W + 0.6, hole = W - 0.7, seg = fine ? 8 : 4;
  const outline = [[-half, foot], [-half, cap], [half, cap], [half, foot], [hole, foot],
    ...Array.from({ length: seg + 1 }, (_, i) => [hole * Math.cos(Math.PI * i / seg), foot + 3.4 + hole * Math.sin(Math.PI * i / seg)]), [-hole, foot]];
  p.within(([x, y, z]) => [gx + z, y, x], () => slab(p, { outline, z: [-0.9, 0.9], color: shade(STONE, 1.05), reveal: shade(STONE, 0.6) }));
  box(p, [gx - 1.3, gx + 1.3], [cap, cap + 0.4], [-half - 0.3, half + 0.3], SLATE);
  box(p, [gx - 0.8, gx + 0.8], [cap + 0.4, m.altezza_m], [-0.8, 0.8], shade(STONE, 0.9));

  // la Stura, il greto, gli speroni di roccia alle due spalle, il bosco e la cappella di San Rocco
  p.land(() => {
    plate(p, [[-C - 3, Z], [C + 3, Z], [C + 3, -Z], [-C - 3, -Z]], 0.15, WATER);
    for (const [x, z, rx, rz] of [[5, 13, 12, 7], [-9, -13, 9, 6], [12, -6, 7, 5]]) {
      plate(p, Array.from({ length: 10 }, (_, k) => [x + rx * Math.sin(k / 10 * 6.283) * (0.8 + 0.3 * jitter(k + x)), z + rz * Math.cos(k / 10 * 6.283) * 0.9]), 0.3, PEBBLE);
    }
    const nx = fine ? 10 : 5, nz = fine ? 10 : 6;
    // le sponde salgono dall'acqua agli speroni e ridiscendono a terra verso i bordi, più basse dalla parte di chi guarda
    const high = (u, z) => {
      const along = smooth(u / 0.3) * (1 - 0.9 * smooth((u - 0.62) / 0.38));
      const across = Math.abs(z) < W + 2 ? 1 : (1 - smooth((Math.abs(z) - 6) / (Z - 6))) * (z > 0 ? 0.5 : 1.3);
      return 13 * along * across;
    };
    for (const s of [-1, 1]) slope(p, {
      nx, nz, color: (x, y, z) => (Math.abs(x) < C + 8 ? shade(s < 0 ? RUST : ROCK, 0.85 + 0.3 * jitter(Math.round(x + z * 3))) : woodland(x, y, z)),
      at: (i, j) => {
        const u = i / nx, z = -Z + 2 * Z * j / nz, x = C + 0.5 + (X - C - 0.5) * u;
        const bump = fine && i && i < nx && j && j < nz ? (jitter(i * 17 + j * 5 + s) - 0.5) * 2 : 0;
        const y = i === nx || !j || j === nz ? 0 : Math.max(0, high(u, z) + bump);
        return [s * x, Math.abs(z) < W + 2 && x <= L ? Math.min(y, top(x) - 1.5) : y, z];
      },
    });
    for (let k = 0; k < (fine ? 90 : 0); k++) {
      const s = k % 2 ? 1 : -1, u = 0.25 + 0.7 * jitter(k * 3 + 1), z = (jitter(k * 5 + 2) - 0.5) * (2 * Z - 5);
      const x = C + 0.5 + (X - C - 0.5) * u, h = 4 + 3 * jitter(k);
      if (Math.abs(z) < W + 4 || (z > 0 && u < 0.6)) continue;
      const y = high(u, z) - 1.5;
      tree(p, [s * x, Math.max(0, y), z], h, 2.2, shade("#4f7440", 0.85 + 0.4 * jitter(k * 11)), 5);
    }
  });
  const cx = L - 1.5, y = top(cx) - 1;
  box(p, [cx - 3, cx + 3], [6, y + 5], [-W - 6, -W - 0.5], "#cfc4ab");
  roof(p, [cx - 3.4, cx + 3.4], [-W - 6.4, -W - 0.1], [y + 5, y + 7.5], { hip: 2.6, color: SLATE });
  if (fine) pane(p, line([cx - 3, -W - 0.5], [cx + 3, -W - 0.5]), 3, 1, y + 1, y + 3.6, "#3f342a");
}, { turned: true });
