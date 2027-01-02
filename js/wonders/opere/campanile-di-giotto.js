// campanile-di-giotto: la torre quadrata a fasce bianche, verdi e rosa, coi contrafforti ottagoni agli spigoli, le
// finestre che crescono salendo e il coronamento sporgente a terrazza. Le regole di WORKS (works.js); sta come nel mondo. I
// pezzi comuni sono in parts.js.
import { corbels, drum, light, line, pane, plate, shade, wall, band, work } from "../parts.js";

export default work("campanile-di-giotto", {
  lato_m: 14.45, altezza_m: 84.7, ordini_finestre: 3,
}, (p, fine, m) => {
  const WHITE = "#f0ebdf", GREEN = "#617a6b", PINK = "#d29a8a", DARK = "#352e29";
  const S = m.lato_m / 2, H = m.altezza_m, r = 1.7, c = S - r * Math.cos(Math.PI / 8) - 0.35, half = c;
  const faces4 = s => [line([-s, s], [s, s]), line([s, s], [s, -s]), line([s, -s], [-s, -s]), line([-s, -s], [-s, s])];
  // le cornici fra un ordine e l'altro
  const floors = [0, 12, 28, 42, 56, 77.5];
  const strip = (f, u0, u1, y0, y1, color, w = 0.08) => p.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), color);

  // i contrafforti agli spigoli
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const x = sx * c, z = sz * c, tier = (y0, y1, color, rr = r) => drum(p, { x, z, n: 8, r0: rr, y0, y1, color, low: shade(color, 0.86), top: null });
    if (!fine) { tier(0, 77.5, WHITE); continue; }
    for (let k = 0; k + 1 < floors.length; k++) {
      const [a, b] = [floors[k], floors[k + 1]];
      tier(a, b, WHITE);
      tier(b - 1.3, b - 0.4, GREEN, r + 0.15);
      if (k) tier(a + 3.5, b - 5, k % 2 ? "#e0b6a6" : "#e7c3b3", r + 0.04);
    }
  }
  faces4(half).forEach(f => {
    const L = f.span, mid = L / 2;
    wall(p, f, { y0: 0, y1: 77.5, color: WHITE, low: shade(WHITE, 0.8) });
    for (let k = 1; k < floors.length; k++) {
      const y = floors[k];
      strip(f, 0, L, y - 1.3, y - 0.4, GREEN, 0.15);
      if (fine) { strip(f, 0, L, y - 2.4, y - 1.8, PINK, 0.12); band(p, f, { y0: y - 0.4, y1: y + 0.2, out: 0.5, color: WHITE }); }
    }
    // il basamento: fasce, formelle ed edicole
    if (fine) {
      for (const y of [1, 5.6, 13.4]) strip(f, 0, L, y, y + 0.6, GREEN);
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) * L / 4;
        strip(f, u - 0.9, u + 0.9, 2.4, 4.8, PINK); strip(f, u - 0.9, u + 0.9, 7.4, 9.4, PINK, 0.1);
        light(p, f, u, 0.75, 15.4, 19, { keen: true, rise: 1.3, color: shade(GREEN, 0.75), frame: PINK, edge: 0.3, seg: 2 });
        strip(f, u - 0.8, u + 0.8, 22, 25, PINK);
      }
    } else { strip(f, 1.5, L - 1.5, 2.4, 9, shade(PINK, 0.95)); strip(f, 1.5, L - 1.5, 15, 25, shade(PINK, 1.05)); }
    // riquadri colorati attorno alle finestre
    for (const [y0, y1] of [[28, 42], [42, 56], [56, 77.5]]) {
      for (const u of [0.9, L - 0.9]) strip(f, u - 0.55, u + 0.55, y0 + 1.6, y1 - 3, PINK, 0.1);
      if (fine) for (const u of [2, L - 2]) strip(f, u - 0.18, u + 0.18, y0 + 0.6, y1 - 2.6, GREEN, 0.14);
    }
    if (!fine) for (const [y0, y1] of [[28, 42], [42, 56], [56, 77.5]]) { strip(f, 0.4, L - 0.4, y0 + 0.4, y0 + 2.6, PINK, 0.12); strip(f, 0.4, L - 0.4, y1 - 3.8, y1 - 2, GREEN, 0.12); }
    // le finestre: due bifore, due bifore, un'unica trifora grande
    for (const y of [28, 42]) for (const s of [-1, 1]) {
      const u = mid + s * 2.1;
      light(p, f, u, 1.35, y + 3, y + 8, { keen: true, rise: 1.9, color: DARK, frame: WHITE, edge: 0.45, w: 0.2, seg: fine ? 4 : 2 });
      if (!fine) continue;
      pane(p, f, u, 0.14, y + 3, y + 8.6, WHITE, 0.4);
      p.tri(f(u - 1.9, y + 10.1, 0.3), f(u + 1.9, y + 10.1, 0.3), f(u, y + 12.4, 0.3), PINK);
    }
    light(p, f, mid, 3, 59, 69, { keen: true, rise: 3.6, color: DARK, frame: WHITE, edge: 0.8, w: 0.2, seg: fine ? 6 : 2 });
    if (fine) {
      for (const d of [-1, 1]) pane(p, f, mid + d, 0.16, 59, 69.4, WHITE, 0.4);
      p.tri(f(mid - 3.6, 73.4, 0.3), f(mid + 3.6, 73.4, 0.3), f(mid, 76.3, 0.3), PINK);
    }
  });
  // coronamento: mensole, parapetto sporgente e terrazza
  const out = S - half;
  for (const f of faces4(half)) {
    const q = { u0: -out, u1: f.span + out };
    corbels(p, f, { ...q, n: fine ? 11 : 3, y0: 77.5, y1: 81.2, out, color: WHITE, dark: "#6d5f52" });
    wall(p, f, { ...q, y0: 81.2, y1: H, w: out, color: WHITE });
    strip(f, q.u0, q.u1, 81.6, 82.4, PINK, out + 0.06);
    strip(f, q.u0, q.u1, 83.4, 84, GREEN, out + 0.06);
  }
  plate(p, [[-S, S], [S, S], [S, -S], [-S, -S]], H - 0.6, "#b9ab97");
}, { turned: false });
