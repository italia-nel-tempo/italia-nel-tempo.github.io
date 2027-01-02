// Stadio San Nicola a Bari: i ventisei petali di cemento dell'anello alto, staccati da vuoti netti, sotto la copertura bianca ondulata, sulla collinetta.
import { TAU, box, drum, line, pane, plate, round, shade, work } from "../parts.js";

const CONCRETE = "#bfb8a9", UNDER = "#8f897d", SEATS = "#a9a59c", ROOF = "#f5f3ee", GRASS = "#6f9149", PITCH = "#4f8a3a", TRACK = "#ad5843", LINE = "#eef1e6", STEEL = "#7d8387";

export default work("stadio-san-nicola", { larghezza_m: 290, profondita_m: 228, altezza_m: 44, petali: 26 }, (p, fine, m) => {
  const H = m.altezza_m, A = m.larghezza_m / 2, B = m.profondita_m / 2, a = A - 8, b = B - 8;      // l'ellisse dello stadio dentro la collinetta
  const n = fine ? 52 : 26;
  const at = (u, k, y) => [a * k * Math.sin(u * TAU), y, b * k * Math.cos(u * TAU)];
  const ring = (k0, y0, k1, y1, color, steps = n) => {
    for (let i = 0; i < steps; i++) p.quad(at(i / steps, k0, y0), at((i + 1) / steps, k0, y0), at((i + 1) / steps, k1, y1), at(i / steps, k1, y1), color);
  };
  // la collinetta
  p.land(() => {
    const steps = fine ? 48 : 24;
    for (let i = 0; i < steps; i++) {
      const q = (j, rx, rz, y) => [rx * Math.sin(j / steps * TAU), y, rz * Math.cos(j / steps * TAU)];
      p.quad(q(i, A, B, 0), q(i + 1, A, B, 0), q(i + 1, a, b, 3), q(i, a, b, 3), [shade(GRASS, 0.85), shade(GRASS, 0.85), GRASS, GRASS]);
    }
    ring(1, 3, 0.8, 3, GRASS, steps);
  });
  // il campo, la pista e l'anello basso
  plate(p, round(a * 0.62, b * 0.62, fine ? 32 : 16), 1, TRACK);
  box(p, [-52.5, 52.5], [1, 1.3], [-34, 34], PITCH);
  if (fine) {
    for (const x of [-52, -26, 0, 26, 52]) box(p, [x - 0.4, x + 0.4], [1.3, 1.4], [-34, 34], LINE);
    for (const z of [-33.6, 33.6]) box(p, [-52.5, 52.5], [1.3, 1.4], [z - 0.4, z + 0.4], LINE);
  }
  ring(0.62, 1, 0.8, 14, [shade(SEATS, 0.8), shade(SEATS, 0.8), SEATS, SEATS]);
  ring(0.8, 14, 0.8, 3, UNDER);
  // i petali: in basso stretti e rientrati, in alto larghi e sporgenti, coi vuoti fra l'uno e l'altro
  const N = m.petali, gap = 0.3 / N;
  for (let k = 0; k < N; k++) {
    const u0 = (k - 0.5) / N + gap / 2, u1 = (k + 0.5) / N - gap / 2, mid = k / N, tuck = 0.005;
    const parts = fine ? 3 : 1;
    for (let i = 0; i < parts; i++) {
      const t = j => j / parts, lo = j => mid + (u0 + (u1 - u0) * t(j) - mid) * 0.72, hi = j => u0 + (u1 - u0) * t(j);
      p.quad(at(lo(i), 0.94, 10), at(lo(i + 1), 0.94, 10), at(hi(i + 1), 1, 32), at(hi(i), 1, 32), [UNDER, UNDER, CONCRETE, CONCRETE]);
      if (fine) p.quad(at(hi(i), 1, 32), at(hi(i + 1), 1, 32), at(hi(i + 1), 0.96, 34), at(hi(i), 0.96, 34), shade(CONCRETE, 1.15));
      if (fine) p.quad(at(lo(i), 0.94 - tuck, 10), at(lo(i + 1), 0.94 - tuck, 10), at(hi(i + 1), 0.76, 17), at(hi(i), 0.76, 17), shade(UNDER, 0.8));
      p.quad(at(hi(i), 0.76, 17), at(hi(i + 1), 0.76, 17), at(hi(i + 1), fine ? 0.96 : 1, fine ? 34 : 32), at(hi(i), fine ? 0.96 : 1, fine ? 34 : 32), SEATS);
    }
    if (fine) for (const s of [0.3, 0.7]) {
      const u = mid + (u0 + (u1 - u0) * s - mid) * 0.62, [x, , z] = at(u, 0.92, 0);
      drum(p, { x, z, n: 5, r0: 1.8, y0: 3, y1: 10.5, color: CONCRETE, top: null });
    }
    // la copertura: una vela per petalo, col colmo in mezzo, sui puntoni
    const roof = (u, k2, y) => at(u, k2, y), w0 = (k - 0.5) / N, w1 = (k + 0.5) / N;
    for (const [s, t] of [[w0, mid], [mid, w1]]) {
      const ya = s === mid ? H : H - 4, yb = t === mid ? H : H - 4;
      if (!fine) { p.quad(roof(s, 0.93, ya), roof(t, 0.93, yb), roof(t, 0.66, yb - 3), roof(s, 0.66, ya - 3), ROOF); continue; }
      p.quad(roof(s, 0.93, ya - 3.5), roof(t, 0.93, yb - 3.5), roof(t, 0.83, yb), roof(s, 0.83, ya), ROOF);
      p.quad(roof(s, 0.83, ya), roof(t, 0.83, yb), roof(t, 0.66, yb - 3), roof(s, 0.66, ya - 3), shade(ROOF, 0.93));
    }
    if (fine) {
      const [x0, , z0] = at(mid, 0.93, 0), [x1, , z1] = at(mid + 0.06 / N, 0.93, 0), f = line([x1, z1], [x0, z0]);
      pane(p, f, f.span / 2, 0.8, 34, H - 3.5, STEEL, 0);
    }
  }
}, { turned: true });
