// Terme di Caracalla in rovina: i due piloni altissimi del calidarium sul fronte, fra loro i grandi archi, e ai lati i
// muri di mattoni sbrecciati con le aperture ad arco.
import { arc, jitter, moved, pane, line, plate, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const BRICK = "#b98561", OLD = "#a57a5a", PALE = "#c9a07c", FLOOR = "#a89a76", DARK = "#4a3323";

export default work("terme-di-caracalla", {
  larghezza_m: 220, profondita_m: 140, altezza_m: 35, diametro_calidarium_m: 34, piloni: 2,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, B = Z - 26;   // B = il fronte del corpo centrale
  const tone = (base, h) => y => shade(base, 0.74 + 0.32 * Math.min(1, y / h));
  plate(p, [[-X, B], [X, B], [X, -Z], [-X, -Z]], 0.3, FLOOR);
  plate(p, [[-22, Z], [22, Z], [22, B], [-22, B]], 0.3, FLOOR);
  // muro sbrecciato: da x0 a x1, alto attorno a h, spesso t, con archi [centro, mezza larghezza, soglia, imposta]
  const ruin = (x0, x1, h, t, z, holes = [], seed = 1, color = BRICK, turn = 0) => {
    const n = fine ? Math.max(3, Math.round((x1 - x0) / 9)) : 2;
    const top = Array.from({ length: n + 1 }, (_, k) => [x1 - (x1 - x0) * k / n, h * (0.84 + 0.22 * jitter(seed * 17 + k * 3))]);
    const draw = () => {
      const seg = fine ? 6 : 1, kept = fine || holes.length < 3 ? holes : [holes[1]], ground = kept.filter(q => !q[2]).sort((a, b) => a[0] - b[0]);
      const outline = [[x0, 0]];
      for (const [u, r, , spring] of ground) outline.push([u - r, 0], ...arc(u - r, u + r, spring, r, seg), [u + r, 0]);
      outline.push([x1, 0], ...top);
      slab(p, { outline, holes: kept.filter(q => q[2]).map(([u, r, sill, spring]) => [[u - r, sill], ...arc(u - r, u + r, spring, r, seg), [u + r, sill]]),
        z: [z - t / 2, z + t / 2], color: tone(color, h), reveal: shade(color, 0.6), cut: (a, b) => a[1] > 0 || b[1] > 0 });
    };
    if (turn) p.within(moved(0, 0, 0, turn), draw); else draw();
  };
  // pilone: fusto a lati spezzati che si restringe in cima
  const pier = (x, z, w, d, h, color, seed) => {
    const levels = fine ? [[0, 1, 1], [0.34, 0.97, 0.98], [0.62, 0.86, 0.88], [0.86, 0.8, 0.76], [1, 0.62, 0.6]] : [[0, 1, 1], [0.62, 0.86, 0.88], [1, 0.62, 0.6]];
    const ring = ([t, sx, sz], k) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b], i) =>
      [x + a * w / 2 * sx, h * t * (t === 1 ? 1 - 0.07 * (i > 1 ? 1 : 0) : 1), z + b * d / 2 * sz + (k && fine ? (jitter(seed + k * 7 + i) - 0.5) * 1.2 : 0)]);
    for (let k = 0; k + 1 < levels.length; k++) {
      const a = ring(levels[k], k), b = ring(levels[k + 1], k + 1), dim = tone(color, h);
      for (let i = 0; i < 4; i++) p.quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], [dim(a[i][1]), dim(a[i][1]), dim(b[i][1]), dim(b[i][1])]);
    }
    p.quad(...ring(levels.at(-1), levels.length - 1), shade(color, 0.85));
    if (fine) {
      const f = line([x - w / 2, z + d / 2 + 0.7], [x + w / 2, z + d / 2 + 0.7]);
      arched(p, f, w / 2, 1.5, 0.3, 4, { color: DARK, w: 0 });
      arched(p, line([x - w * 0.4, z + d * 0.44 + 0.9], [x + w * 0.4, z + d * 0.44 + 0.9]), w * 0.4, 0.8, h * 0.55, h * 0.62, { color: DARK, w: 0 });
    }
  };
  // il calidarium: i due piloni alti, con le ali di muro più basse
  pier(-19, Z - 9, 15, 18, H, BRICK, 3);
  pier(19, Z - 9, 15, 18, H - 1, BRICK, 11);
  for (const s of [-1, 1]) pier(s * 30, Z - 21, 9, 10, 19, OLD, 20 + s);
  // dietro ai piloni i grandi archi verso il tepidarium, col pilastro rotto in mezzo
  ruin(-14, 14, 27, 5, B - 14, [[-6, 6.5, 0, 14], [8, 5, 0, 12]], 5, PALE);
  pier(3, B - 8, 7, 8, 29, OLD, 40);
  // il fronte ai due lati: muri grossi con le aperture alte ad arco
  ruin(-82, -25, 27, 9, B - 4.5, [[-70, 5.5, 5, 15], [-52, 4.5, 0, 10], [-36, 5.5, 7, 17]], 7);
  ruin(25, 82, 28, 9, B - 4.5, [[37, 5.5, 6, 16], [55, 4.5, 0, 10], [70, 5.5, 5, 15]], 9);
  // il frigidarium, la sala alta in mezzo, con gli archi delle volte cadute
  ruin(-31, 31, 29, 6, -12, [[-19, 7.5, 0, 14], [0, 8.5, 8, 17], [19, 7.5, 0, 14]], 13, PALE);
  ruin(-31, 31, 23, 6, -36, [[-18, 6.5, 0, 11], [0, 7, 0, 11], [18, 6.5, 0, 11]], 15);
  for (const [x, z] of [[-31, -12], [31, -12], [-31, -36], [31, -36], [-11, -36], [11, -36]]) if (fine || z > -20) pier(x, z, 9, 10, Math.abs(x) > 20 ? 29 : 25, BRICK, x + z);
  // i muri trasversali: girati di un quarto, la u del muro corre lungo z
  for (const [x, h, s] of [[-31, 27, 21], [31, 26, 23], [-82, 24, 29], [82, 23, 31]]) {
    ruin(-(B - 4), Z - 4, h, 7, x, fine ? [[-18, 6, 0, 11], [26, 5.5, 0, 10]] : [[-18, 6, 0, 11]], s, OLD, Math.PI / 2);
  }
  for (const s of [-1, 1]) ruin(...(s > 0 ? [31, 82] : [-82, -31]), 20, 6, -20, [[s * 56, 7, 0, 11]], 51 + s, OLD);
  // dietro, la facciata della piscina: un muro lungo con le nicchie
  ruin(-82, 82, 22, 6, -Z + 3, [[-14, 5, 0, 10], [0, 6, 0, 11], [14, 5, 0, 10]], 33);
  if (fine) for (const u of [-70, -56, -42, -30, 30, 42, 56, 70]) arched(p, line([82, -Z], [-82, -Z]), 82 - u, 3, 3, 9, { color: DARK, w: 0.1 });
  // le due palestre ai lati corti, con l'esedra
  for (const s of [-1, 1]) {
    ruin(-(B - 12), Z - 2, 15, 5, s * (X - 2.5), fine ? [[-20, 4, 0, 7], [12, 4, 0, 7], [40, 4, 0, 7]] : [], 35 + s, OLD, Math.PI / 2);
    ruin(...(s > 0 ? [82, X] : [-X, -82]), 17, 5, B - 10, fine ? [[s * 96, 4.5, 0, 8]] : [], 41 + s);
    ruin(...(s > 0 ? [82, X] : [-X, -82]), 16, 5, -Z + 12, fine ? [[s * 96, 4.5, 0, 8]] : [], 45 + s);
  }
}, { turned: true });
