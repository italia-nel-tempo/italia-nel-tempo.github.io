// ponte-di-rialto: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  LEAD, STONE, along, arc, archway, beam, drum, flat, jitter, line, mix, moved, oval, pane, river, roof, round, shade,
  slab, voussoirs, wall, work,
} from "../parts.js";


// Ponte di Rialto: un arco ribassato solo, tre rampe di gradini e, fra l'una e l'altra, due file di botteghe ad arcate che salgono verso
// il portico al centro col suo timpano; tutto di pietra d'Istria, sull'acqua del Canal Grande.
export default work("ponte-di-rialto", {
  luce_m: 28, altezza_arco_m: 7.5, lunghezza_m: 48, larghezza_m: 22, botteghe: 24, botteghe_per_fila: 12, rampe: 3,
}, (p, fine, m) => {
  const STONE = "#efe9dc", LOW = "#b3ab9a", LEAD = "#b9b5a8", L = m.lunghezza_m / 2, Z = m.larghezza_m / 2, W = m.luce_m / 2, END = 30, QUAY = 1.7;
  const flat = 3.6, floor = x => along([[flat, 8.6], [L, 2.2]], Math.abs(x)), ROW = [Z - 7.2, Z - 3];   // z delle botteghe: facciata interna ed esterna
  p.within(moved(0, 0, 0, -0.3), () => {
    river(p, { water: [-W - 2, W + 2], end: END, deep: oval(END, 21, 0.72), shadow: Z, high: QUAY, n: fine ? 10 : 4, quay: "#c9bda6", ground: "#c8bca4" });
    const pts = archway(-W, W, { base: 0, spring: 0.9, rise: m.altezza_arco_m - 0.9, seg: fine ? 20 : 8 });
    slab(p, { outline: [[-L, 0], ...pts, [L, 0], [L, floor(L)], [flat, floor(0)], [-flat, floor(0)], [-L, floor(L)]], z: [-Z, Z],
      color: y => mix(LOW, STONE, Math.min(1, y / 5)), reveal: "#8b8372", cut: (a, b) => (b[0] >= a[0] && Math.abs(a[0]) <= W && Math.abs(b[0]) <= W) || (a[0] === b[0] && Math.abs(a[0]) === L) });
    const legs = [[-L, -flat], [-flat, flat], [flat, L]];
    for (const s of [-1, 1]) {
      const side = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      if (fine) voussoirs(p, pts.slice(1, -1), s * (Z + 0.08), 1.1, ["#f8f3e8", "#dfd7c5"]);
      for (const [a, b] of legs) {
        beam(p, { from: a, to: b, z: side(Z - 0.1, Z + 0.5), y0: x => floor(x) - 0.35, y1: x => floor(x) + 0.05, color: "#f7f2e6" });
        // balaustrata: corrimano pieno da lontano, colonnine da vicino
        if (!fine) { beam(p, { from: a, to: b, z: side(Z - 0.05, Z + 0.3), y0: floor, y1: x => floor(x) + 1.2, color: STONE }); continue; }
        beam(p, { from: a, to: b, z: side(Z - 0.05, Z + 0.35), y0: x => floor(x) + 0.9, y1: x => floor(x) + 1.2, color: "#f7f2e6" });
        const count = Math.round((b - a) / 0.8);
        for (let k = 0; k < count; k++) {
          const x = a + (k + 0.5) / count * (b - a), big = k % 6 === 0 ? 0.3 : 0.13;
          p.quad([x - big, floor(x), s * (Z + 0.2)], [x + big, floor(x), s * (Z + 0.2)], [x + big, floor(x) + 1, s * (Z + 0.2)], [x - big, floor(x) + 1, s * (Z + 0.2)], STONE);
        }
      }
    }
    // tre rampe di gradini, una fra le botteghe e due lungo i parapetti
    for (const [z0, z1] of [[-Z, -ROW[1]], [-ROW[0], ROW[0]], [ROW[1], Z]]) {
      p.quad([-flat, floor(0), z0], [flat, floor(0), z0], [flat, floor(0), z1], [-flat, floor(0), z1], "#d5ccb9");
      for (const s of [-1, 1]) {
        const n = fine ? 16 : 1, x = k => s * (L + (flat - L) * k / n), y = k => floor(x(k));
        for (let k = 0; k < n; k++) {
          const lift = n > 1 ? 0.02 : 0;
          if (n === 1) { p.quad([x(0), y(0) + lift, z0], [x(1), y(1), z0], [x(1), y(1), z1], [x(0), y(0) + lift, z1], "#cfc6b2"); continue; }
          p.quad([x(k), y(k), z0], [x(k), y(k), z1], [x(k), y(k + 1), z1], [x(k), y(k + 1), z0], "#a39a87");
          p.quad([x(k), y(k + 1), z0], [x(k + 1), y(k + 1), z0], [x(k + 1), y(k + 1), z1], [x(k), y(k + 1), z1], "#d9d1be");
        }
      }
    }
    // le due file di botteghe: sei arcate per parte, che salgono di gradino in gradino sotto un tetto inclinato
    const each = m.botteghe_per_fila / 2, wide = 2.9, start = flat + 0.5, TALL = 4.7;
    for (const s of [-1, 1]) {
      const [zi, zo] = [s * ROW[0], s * ROW[1]];
      for (const q of [-1, 1]) {
        const a = start, b = start + each * wide, eave = x => floor(x) + TALL + 0.9;
        for (const [z, out] of [[zo, s], [zi, -s]]) {
          const f = out > 0 ? line([Math.min(q * a, q * b), z], [Math.max(q * a, q * b), z]) : line([Math.max(q * a, q * b), z], [Math.min(q * a, q * b), z]);
          const X = u => f(u, 0, 0)[0];
          p.quad(f(0, floor(X(0)) - 0.4), f(f.span, floor(X(f.span)) - 0.4), f(f.span, eave(X(f.span))), f(0, eave(X(0))), STONE);
          for (let k = 0; k < each; k++) {
            const u = (k + 0.5) * wide, y = floor(X(u)), half = 0.95;
            pane(p, f, u, half, y + 0.35, y + 2.7, "#4b3f36", 0.06);
            const cap = arc(u - half, u + half, y + 2.7, half, fine ? 6 : 2);
            for (let i = 1; i + 1 < cap.length; i++) p.tri(f(cap[0][0], cap[0][1], 0.06), f(cap[i][0], cap[i][1], 0.06), f(cap[i + 1][0], cap[i + 1][1], 0.06), "#4b3f36");
            if (fine) {
              pane(p, f, u, 0.45, y + 0.35, y + 2.1, jitter(k * 3 + s + q) < 0.5 ? "#8c5a3c" : "#6d6a5c", 0.1);
              pane(p, f, k * wide + 0.14, 0.24, y + 0.2, y + 4.3, "#fbf7ec", 0.12);
            }
          }
        }
        const [zo2, zi2, zm] = [zo + s * 0.45, zi - s * 0.45, (zo + zi) / 2];
        for (const z of [zo2, zi2]) p.quad([q * a, eave(a), z], [q * b, eave(b), z], [q * b, eave(b) + 1, zm], [q * a, eave(a) + 1, zm], [shade(LEAD, 0.85), shade(LEAD, 0.85), LEAD, LEAD]);
        p.quad([q * b, floor(b) - 0.4, zo], [q * b, floor(b) - 0.4, zi], [q * b, eave(b), zi], [q * b, eave(b), zo], shade(STONE, 0.93));
        p.tri([q * b, eave(b), zo], [q * b, eave(b), zi], [q * b, eave(b) + 1, zm], shade(STONE, 0.93));
      }
    }
    // il portico al centro: quattro arconi, due per fila, col timpano sulle due facce lunghe
    const y0 = floor(0), spring = y0 + 3.4, half = 2.4, up = spring + half + 1.3, out = flat + 0.5;
    for (const s of [-1, 1]) {
      const [z0, z1] = s > 0 ? ROW : [-ROW[1], -ROW[0]];
      slab(p, { outline: [[-out, y0], ...archway(-half, half, { base: y0, spring, rise: half, seg: fine ? 12 : 4 }), [out, y0], [out, up], [-out, up]], z: [z0, z1],
        color: STONE, reveal: "#a59c8a", cut: (a, b) => b[0] >= a[0] && Math.abs(a[0]) <= half && Math.abs(b[0]) <= half });
      beam(p, { from: -out - 0.4, to: out + 0.4, z: [z0 - 0.4, z1 + 0.4], y0: up, y1: up + 0.5, color: "#f8f4ea" });
      roof(p, [-out - 0.4, out + 0.4], [z0 - 0.4, z1 + 0.4], [up + 0.5, up + 2.3], { axis: "z", color: LEAD, wall: "#f4efe3" });
      for (const x of [-out, out]) p.quad([x, y0, z0], [x, y0, z1], [x, up, z1], [x, up, z0], shade(STONE, 0.92));
      if (fine) for (const [z, o] of [[z0, -0.12], [z1, 0.12]]) for (const x of [-out + 0.55, out - 0.55]) p.quad([x - 0.4, y0, z + o],
        [x + 0.4, y0, z + o], [x + 0.4, up, z + o], [x - 0.4, up, z + o], "#fdfaf0");
    }
    // gondole e pali d'ormeggio
    if (fine) {
      for (const [x, z, a] of [[-5, 15.5, 1.2], [4.5, 17, 1.75], [6, -15, 1.4]]) p.within(moved(x, 0.3, z, a), () => {
        const hull = [[-5, 0], [-2.6, 0.62], [2.6, 0.62], [5, 0], [2.6, -0.62], [-2.6, -0.62]], y = [1.5, 0.55, 0.5, 1.2, 0.5, 0.55];
        hull.forEach(([u, v], k) => { const j = (k + 1) % 6, [c, d] = hull[j]; p.quad([u * 0.8, 0, v * 0.6], [c * 0.8, 0, d * 0.6], [c, y[j], d], [u, y[k], v], "#1f1d1c"); });
        p.quad([-2.6, 0.5, 0.6], [2.6, 0.45, 0.6], [2.6, 0.45, -0.6], [-2.6, 0.5, -0.6], "#6d2f2a");
      });
      for (const [x, z] of [[-14.6, 14.5], [-14.8, 16.8], [14.6, 15.5], [14.8, 13.2], [-14.6, -14], [14.7, -16]]) drum(p,
        { x, z, n: 5, r0: 0.22, y0: 0.3, y1: 4.2, color: "#e8e1d0", low: "#38618c" });
    }
  });
}, { turned: true });
