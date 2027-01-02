// Segni da lontano delle meraviglie: SEGNI[tipo](colori) → geometria (position, normal, color), base a quota 0.
// Un segno per genere, semplice e leggibile a 24 px, nei colori del modello che sostituisce (wonder-spots.json: wall, roof,
// ground, water); senza colori usa la pietra sobria di oggi. Le tinte in ombra e in luce si ricavano da wall e roof.
// wonders.js lo allunga sul rettangolo minimo dell'impronta e lo scala, così il passaggio non salta. Sta in 60 triangoli.
// Non importa parts.js: la pagina lo carica all'apertura senza scaricare i modelli.
import * as THREE from "three";

const TAU = Math.PI * 2;
const tone = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const mul = (c, k) => c.map(v => Math.min(1, v * k));

// La tavolozza del segno: dai colori del modello, o dalla pietra di oggi. LIGHT/DARK/SHADOW sono wall in luce e in ombra.
function pal(c = {}) {
  const STONE = tone(c.wall ?? "#b3a184"), ROOF = tone(c.roof ?? "#9a8a72");
  return {
    STONE, ROOF, GROUND: tone(c.ground ?? "#5f7548"), WATER: tone(c.water ?? "#3d6787"),
    LIGHT: mul(STONE, 1.18), DARK: mul(STONE, 0.72), SHADOW: mul(STONE, 0.45),
    ROOFL: mul(ROOF, 1.15), GREY: tone("#8c877d"),
  };
}

// Penna minima: triangoli e quad coi colori nei vertici, normali di faccia; P = la tavolozza del segno.
function glyph(P, draw) {
  const pos = [], col = [];
  const put = (p, c) => { pos.push(p[0], p[1], p[2]); col.push(c[0], c[1], c[2]); };
  const tri = (a, b, c, color) => { put(a, color); put(b, color); put(c, color); };
  const quad = (a, b, c, d, color) => { tri(a, b, c, color); tri(a, c, d, color); };
  // scatola senza base, collo chiaro e fianchi in ombra; top = null lascia aperta in cima
  const box = (x0, x1, y0, y1, z0, z1, color = P.STONE, top = P.LIGHT) => {
    const low = color === P.STONE ? P.DARK : color;
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], low);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], low);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], low);
    if (top) quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top);
  };
  // prisma su poligono [[x,z],…], senza base; top = colore della faccia superiore
  const prism = (pts, y0, y1, color = P.STONE, top = P.LIGHT) => {
    pts.forEach((a, k) => { const b = pts[(k + 1) % pts.length]; quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color); });
    for (let k = 1; k + 1 < pts.length; k++) tri([pts[0][0], y1, pts[0][1]], [pts[k][0], y1, pts[k][1]], [pts[k + 1][0], y1, pts[k + 1][1]], top);
  };
  // torre/cono di n lati, r0 in basso e r1 in cima (0 = a punta); top = null lascia aperto in cima
  const cyl = (x, z, r0, r1, y0, y1, n, color = P.STONE, top = P.LIGHT) => {
    const at = (k, r, y) => [x + r * Math.sin(k / n * TAU), y, z + r * Math.cos(k / n * TAU)];
    for (let k = 0; k < n; k++) {
      if (r1) quad(at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(k, r1, y1), color);
      else tri(at(k, r0, y0), at(k + 1, r0, y0), [x, y1, z], color);
      if (r1 && top && k > 1) tri(at(0, r1, y1), at(k - 1, r1, y1), at(k, r1, y1), top);
    }
  };
  // tetto a due falde lungo x, col colmo a y1
  const roof = (x0, x1, z0, z1, y0, y1, color = P.ROOF) => {
    const m = (z0 + z1) / 2;
    quad([x0, y0, z0], [x1, y0, z0], [x1, y1, m], [x0, y1, m], color);
    quad([x1, y0, z1], [x0, y0, z1], [x0, y1, m], [x1, y1, m], color);
    tri([x0, y0, z0], [x0, y0, z1], [x0, y1, m], P.DARK);
    tri([x1, y0, z1], [x1, y0, z0], [x1, y1, m], P.DARK);
  };
  // arco dipinto (vano scuro) sul fronte z, da x0 a x1, imposta spring, cima top, seg tratti del giro
  const arch = (x0, x1, z, spring, top, color = P.SHADOW, seg = 4) => {
    const cx = (x0 + x1) / 2, r = (x1 - x0) / 2;
    tri([x0, 0, z], [x1, 0, z], [x1, spring, z], color);
    tri([x0, 0, z], [x1, spring, z], [x0, spring, z], color);
    for (let k = 0; k < seg; k++) {
      const a = Math.PI * k / seg, b = Math.PI * (k + 1) / seg;
      tri([cx, spring, z], [cx + r * Math.cos(a), spring + (top - spring) * Math.sin(a), z], [cx + r * Math.cos(b), spring + (top - spring) * Math.sin(b), z], color);
    }
  };
  draw({ tri, quad, box, prism, cyl, roof, arch }, P);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.userData.land = [];
  return g;
}
const sign = draw => c => glyph(pal(c), draw);

export const SEGNI = {
  // tempio: stilobate, cella e frontone, tre colonne davanti
  tempio: sign(({ box, roof }, P) => {
    box(-1, 1, 0, 0.12, -0.6, 0.6);
    box(-0.7, 0.7, 0.12, 0.62, -0.42, 0.42);
    roof(-0.85, 0.85, -0.5, 0.5, 0.62, 0.95);
    for (const x of [-0.6, 0, 0.6]) box(x - 0.07, x + 0.07, 0.12, 0.62, 0.5, 0.62, P.LIGHT);
  }),
  // anfiteatro: anello ellittico di gradinate, aperto in cima
  anfiteatro: sign(({ quad }, P) => {
    const ring = (rx, rz, y0, y1, color) => {
      const n = 10, at = (k, y) => [rx * Math.sin(k / n * TAU), y, rz * Math.cos(k / n * TAU)];
      for (let k = 0; k < n; k++) quad(at(k, y0), at(k + 1, y0), at(k + 1, y1), at(k, y1), color);
    };
    ring(1, 0.72, 0, 0.7, P.STONE);
    ring(0.72, 0.5, 0, 0.42, P.DARK);
  }),
  // chiesa: navata col tetto e il campanile alto accanto
  chiesa: sign(({ box, roof }, P) => {
    box(-0.9, 0.5, 0, 0.5, -0.4, 0.4);
    roof(-0.95, 0.55, -0.45, 0.45, 0.5, 0.72);
    box(0.55, 0.85, 0, 1, -0.18, 0.18);
    box(0.5, 0.9, 0.92, 1, -0.23, 0.23, P.LIGHT);
  }),
  // torre: fusto alto e sottile coi merli in cima
  torre: sign(({ box }, P) => {
    box(-0.28, 0.28, 0, 0.9, -0.28, 0.28);
    box(-0.34, 0.34, 0.86, 0.94, -0.34, 0.34, P.LIGHT);
    for (const x of [-0.28, -0.09, 0.09, 0.28]) box(x - 0.05, x + 0.05, 0.94, 1, -0.3, 0.3);
  }),
  // castello: mura con quattro torri agli angoli e il cortile più scuro dentro
  castello: sign(({ box, cyl, quad }, P) => {
    box(-0.7, 0.7, 0, 0.5, -0.7, 0.7);
    quad([-0.5, 0.52, -0.5], [0.5, 0.52, -0.5], [0.5, 0.52, 0.5], [-0.5, 0.52, 0.5], P.DARK);
    for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) cyl(x, z, 0.2, 0.2, 0, 0.85, 4);
  }),
  // palazzo: blocco largo e basso, cornice e tetto
  palazzo: sign(({ box, roof }, P) => {
    box(-1, 1, 0, 0.55, -0.5, 0.5);
    box(-1.05, 1.05, 0.5, 0.6, -0.55, 0.55, P.LIGHT);
    roof(-1, 1, -0.5, 0.5, 0.6, 0.78);
  }),
  // cupola: tamburo basso, calotta alta e lanternino: la calotta è la parte che si riconosce, e prende più superficie
  cupola: sign(({ box, cyl }, P) => {
    box(-0.6, 0.6, 0, 0.2, -0.6, 0.6, P.STONE, null);
    cyl(0, 0, 0.62, 0.62, 0.2, 0.3, 6, P.STONE, null);
    cyl(0, 0, 0.62, 0.08, 0.3, 0.95, 6, P.ROOF, null);
    cyl(0, 0, 0.1, 0.1, 0.95, 1, 4, P.LIGHT);
  }),
  // ponte: piano stradale su un arco solo
  ponte: sign(({ box, arch }, P) => {
    box(-1, 1, 0.6, 0.75, -0.3, 0.3);
    box(-1, -0.7, 0, 0.6, -0.3, 0.3);
    box(0.7, 1, 0, 0.6, -0.3, 0.3);
    arch(-0.7, 0.7, 0.31, 0.25, 0.6);
  }),
  // acquedotto: due ordini di arcate dipinte sul muro pieno, canale in cima
  acquedotto: sign(({ box, arch }, P) => {
    box(-1, 1, 0, 0.9, -0.2, 0.2);
    box(-1, 1, 0.9, 1, -0.22, 0.22, P.LIGHT);
    for (const x of [-0.6, 0, 0.6]) { arch(x - 0.22, x + 0.22, 0.21, 0.18, 0.42, P.SHADOW, 2); arch(x - 0.22, x + 0.22, 0.21, 0.6, 0.84, P.SHADOW, 2); }
  }),
  // diga: muro curvo spesso, più largo alla base
  diga: sign(({ quad }, P) => {
    const n = 6, at = (k, y, r) => [r * Math.sin((k / n - 0.5) * 1.6), y, r * Math.cos((k / n - 0.5) * 1.6) - 0.4];
    for (let k = 0; k < n; k++) {
      quad(at(k, 0, 1), at(k + 1, 0, 1), at(k + 1, 1, 0.85), at(k, 1, 0.85), P.STONE);
      quad(at(k + 1, 0, 0.7), at(k, 0, 0.7), at(k, 1, 0.6), at(k + 1, 1, 0.6), P.DARK);
    }
    quad(at(0, 1, 0.85), at(n, 1, 0.85), at(n, 1, 0.6), at(0, 1, 0.6), P.LIGHT);
  }),
  // porto: un bacino d'acqua con la riva di terra, la banchina e la lanterna
  porto: sign(({ box, cyl, quad }, P) => {
    quad([-1, 0.05, -1], [1, 0.05, -1], [1, 0.05, 1], [-1, 0.05, 1], P.GROUND);
    quad([-0.75, 0.15, -0.75], [0.75, 0.15, -0.75], [0.75, 0.15, 0.75], [-0.75, 0.15, 0.75], P.WATER);
    box(-1, -0.6, 0, 0.35, -1, 1);
    cyl(0.8, 0.8, 0.12, 0.09, 0, 1, 6, P.LIGHT);
  }),
  // strada: una striscia grigia coi cordoli chiari sul verde della campagna
  strada: sign(({ box, prism }, P) => {
    prism([[-1, -1], [1, -1], [1, 1], [-1, 1]], 0, 0.05, P.GROUND, P.GROUND);
    box(-1, 1, 0.05, 0.22, -0.28, 0.28, P.GREY);
    box(-1, 1, 0.05, 0.26, -0.34, -0.28, P.LIGHT);
    box(-1, 1, 0.05, 0.26, 0.28, 0.34, P.LIGHT);
  }),
  // canale: acqua fra le sponde e il ponte a schiena d'asino
  canale: sign(({ box, quad }, P) => {
    box(-1, 1, 0, 0.3, -0.5, -0.2);
    box(-1, 1, 0, 0.3, 0.2, 0.5);
    quad([-1, 0.12, -0.2], [1, 0.12, -0.2], [1, 0.12, 0.2], [-1, 0.12, 0.2], P.WATER);
    box(-0.25, 0.25, 0.3, 0.55, -0.5, 0.5, P.ROOF);
  }),
  // ferrovia: una striscia di viadotto ad arcate sul verde, col binario sopra
  ferrovia: sign(({ box, arch, prism }, P) => {
    prism([[-1, -1], [1, -1], [1, 1], [-1, 1]], 0, 0.05, P.GROUND, P.GROUND);
    box(-1, 1, 0.05, 0.6, -0.2, 0.2);
    for (const x of [-0.6, 0, 0.6]) arch(x - 0.16, x + 0.16, 0.21, 0.2, 0.5, P.SHADOW, 2);
    box(-1, 1, 0.6, 0.68, -0.08, 0.08, P.DARK);
  }),
  // galleria: il monte col portale buio davanti
  galleria: sign(({ cyl, arch, box }, P) => {
    cyl(0, -0.2, 1, 0.1, 0, 0.8, 7, P.DARK);
    box(-0.4, 0.4, 0, 0.5, 0.5, 0.7);
    arch(-0.3, 0.3, 0.71, 0.15, 0.45);
  }),
  // monastero: quattro ali col tetto chiudono il chiostro verde; il campanile su un angolo
  monastero: sign(({ box, cyl, quad }, P) => {
    for (const [x0, x1, z0, z1] of [[-1, 1, -1, -0.6], [-1, 1, 0.6, 1], [-1, -0.6, -0.6, 0.6], [0.6, 1, -0.6, 0.6]]) box(x0, x1, 0, 0.35, z0, z1, P.STONE, P.ROOF);
    quad([-0.6, 0.05, -0.6], [0.6, 0.05, -0.6], [0.6, 0.05, 0.6], [-0.6, 0.05, 0.6], P.GROUND);
    box(-1, -0.65, 0.35, 0.82, -1, -0.65);
    cyl(-0.825, -0.825, 0.25, 0, 0.82, 1, 4, P.ROOF);
  }),
  // teatro: gradinate a mezzo cerchio davanti alla scena alta
  teatro: sign(({ box, quad }, P) => {
    const n = 6, at = (k, r, y) => { const a = Math.PI * (k / n); return [r * Math.cos(a), y, -0.5 + 1.5 * r * Math.sin(a)]; };
    for (let k = 0; k < n; k++) {
      quad(at(k, 1, 0), at(k + 1, 1, 0), at(k + 1, 1, 0.55), at(k, 1, 0.55), P.STONE);
      quad(at(k, 1, 0.55), at(k + 1, 1, 0.55), at(k + 1, 0.35, 0.08), at(k, 0.35, 0.08), k % 2 ? P.LIGHT : P.STONE);
    }
    box(-1, 1, 0, 0.8, -0.85, -0.55, P.DARK);
  }),
  // arco: due piloni, il grande vano passante a tutto sesto, l'attico e il gruppo di statue in cima
  arco: sign(({ box, tri }, P) => {
    box(-1, -0.5, 0, 0.6, -0.3, 0.3);
    box(0.5, 1, 0, 0.6, -0.3, 0.3);
    box(-1, 1, 0.6, 0.82, -0.3, 0.3, P.LIGHT);
    box(-0.25, 0.25, 0.82, 1, -0.12, 0.12, P.DARK);
    for (const z of [-0.3, 0.3]) for (const s of [-1, 1]) {
      const at = a => [s * 0.5 * Math.cos(a), 0.1 + 0.5 * Math.sin(a), z];
      for (let k = 0; k < 2; k++) tri([s * 0.5, 0.6, z], at(Math.PI * k / 4), at(Math.PI * (k + 1) / 4), P.STONE);
    }
  }),
  // monumento: obelisco su due gradini
  monumento: sign(({ box, cyl }, P) => {
    box(-1, 1, 0, 0.08, -1, 1, P.STONE, P.STONE);
    box(-0.7, 0.7, 0.08, 0.22, -0.7, 0.7, P.STONE, P.DARK);
    cyl(0, 0, 0.45, 0.3, 0.22, 0.8, 4, P.LIGHT, null);
    cyl(0, 0, 0.3, 0, 0.8, 1, 4, P.STONE);
  }),
  // area archeologica: due colonne con l'architrave, una mozza e un muretto sul terreno
  "area archeologica": sign(({ box }, P) => {
    box(-1, 1, 0, 0.06, -1, 1, P.GROUND, P.GROUND);
    for (const x of [-0.75, -0.15]) box(x - 0.11, x + 0.11, 0.06, 0.86, -0.4, -0.18, P.LIGHT);
    box(-0.9, 0, 0.86, 1, -0.42, -0.16);
    box(0.5, 0.74, 0.06, 0.5, -0.1, 0.14, P.LIGHT);
    box(-0.2, 0.9, 0.06, 0.22, 0.55, 0.75);
  }),
  // mausoleo: basamento quadrato, grande tamburo tondo, secondo tamburo e copertura bassa a punta
  mausoleo: sign(({ box, cyl }, P) => {
    box(-1, 1, 0, 0.22, -1, 1);
    cyl(0, 0, 0.82, 0.82, 0.22, 0.66, 8);
    cyl(0, 0, 0.45, 0.45, 0.66, 0.84, 6, P.DARK);
    cyl(0, 0, 0.45, 0, 0.84, 1, 6, P.ROOF);
  }),
  // stadio: catino ovale con le gradinate chiare, il campo verde e quattro torri faro
  stadio: sign(({ quad, tri }, P) => {
    const n = 8, at = (k, r, y) => [r * Math.sin((k + 0.5) / n * TAU), y, 0.75 * r * Math.cos((k + 0.5) / n * TAU)];
    for (let k = 0; k < n; k++) {
      quad(at(k, 1, 0), at(k + 1, 1, 0), at(k + 1, 1, 0.45), at(k, 1, 0.45), P.STONE);
      quad(at(k, 1, 0.45), at(k + 1, 1, 0.45), at(k + 1, 0.6, 0.1), at(k, 0.6, 0.1), P.LIGHT);
    }
    for (let k = 1; k + 1 < n; k++) tri(at(0, 0.6, 0.1), at(k, 0.6, 0.1), at(k + 1, 0.6, 0.1), P.GROUND);
    for (const [x, z] of [[-0.85, -0.7], [0.85, -0.7], [-0.85, 0.7], [0.85, 0.7]]) {
      quad([x - 0.04, 0, z], [x + 0.04, 0, z], [x + 0.04, 0.85, z], [x - 0.04, 0.85, z], P.DARK);
      quad([x - 0.14, 0.82, z], [x + 0.14, 0.82, z], [x + 0.14, 1, z], [x - 0.14, 1, z], P.LIGHT);
    }
  }),
  // stazione: grande tettoia a botte col lunettone a vetri, l'orologio in facciata e i binari che escono
  stazione: sign(({ quad, tri, box }, P) => {
    const n = 6, at = (k, z) => [0.8 * Math.cos(Math.PI * k / n), 0.3 + 0.55 * Math.sin(Math.PI * k / n), z];
    for (let k = 0; k < n; k++) {
      quad(at(k, -1), at(k + 1, -1), at(k + 1, 0.35), at(k, 0.35), P.ROOF);
      tri([0, 0.3, 0.35], at(k, 0.35), at(k + 1, 0.35), P.SHADOW);
    }
    box(-0.8, 0.8, 0, 0.3, -1, 0.35);
    box(-0.13, 0.13, 0.3, 1, 0.3, 0.5, P.LIGHT);
    for (const x of [-0.4, 0.4]) quad([x - 0.09, 0.02, 0.35], [x + 0.09, 0.02, 0.35], [x + 0.09, 0.02, 1], [x - 0.09, 0.02, 1], P.DARK);
  }),
  // fontana: vasca tonda piena d'acqua, lo stelo, il catino in alto e lo zampillo
  fontana: sign(({ cyl, tri }, P) => {
    cyl(0, 0, 1, 1, 0, 0.22, 8, P.STONE, null);
    const at = k => [0.96 * Math.sin(k / 8 * TAU), 0.17, 0.96 * Math.cos(k / 8 * TAU)];
    for (let k = 1; k < 7; k++) tri(at(0), at(k), at(k + 1), P.WATER);
    cyl(0, 0, 0.14, 0.14, 0.17, 0.55, 4);
    cyl(0, 0, 0.14, 0.52, 0.5, 0.66, 6, P.LIGHT, P.WATER);
    cyl(0, 0, 0.16, 0, 0.66, 1, 4, P.WATER);
  }),
  // borgo: quattro case coi tetti, di altezze diverse, strette fra loro
  borgo: sign(({ box, roof }, P) => {
    for (const [x0, x1, z0, z1, h] of [[-1, -0.15, 0.1, 0.9, 0.38], [0.05, 1, 0.25, 0.95, 0.28], [-0.75, 0.15, -0.95, -0.15, 0.55], [0.3, 0.9, -0.7, 0.05, 0.75]]) {
      box(x0, x1, 0, h, z0, z1, P.STONE, null);
      roof(x0, x1, z0, z1, h, h + 0.25);
    }
  }),
  // villa: corpo centrale col frontone, due ali basse, il prato davanti e due cipressi
  villa: sign(({ box, roof, tri, cyl, quad }, P) => {
    box(-0.42, 0.42, 0, 0.6, -0.8, 0, P.STONE, null);
    roof(-0.46, 0.46, -0.85, 0.05, 0.6, 0.82);
    tri([-0.42, 0.6, 0.02], [0.42, 0.6, 0.02], [0, 0.85, 0.02], P.LIGHT);
    for (const x of [-0.71, 0.71]) box(x - 0.29, x + 0.29, 0, 0.3, -0.65, -0.15, P.STONE, P.ROOF);
    quad([-1, 0.02, 0], [1, 0.02, 0], [1, 0.02, 1], [-1, 0.02, 1], P.GROUND);
    for (const x of [-0.78, 0.78]) cyl(x, 0.55, 0.16, 0, 0, 1, 5, mul(P.GROUND, 0.6));
  }),
  // nuraghe: la grande torre tronca di pietra con due torri basse ai fianchi
  nuraghe: sign(({ cyl }, P) => {
    cyl(0, -0.15, 0.68, 0.42, 0, 1, 7);
    for (const x of [-0.65, 0.65]) cyl(x, 0.35, 0.36, 0.25, 0, 0.45, 6, P.DARK);
  }),
  // mura: una lunga cortina merlata con la porta
  mura: sign(({ box, arch }, P) => {
    box(-1, 1, 0, 0.7, -0.18, 0.18);
    for (const x of [-0.85, -0.28, 0.28, 0.85]) box(x - 0.15, x + 0.15, 0.7, 1, -0.18, 0.18);
    arch(-0.25, 0.25, 0.19, 0.25, 0.55, P.SHADOW, 3);
  }),
  // terme: la vasca d'acqua davanti alla grande sala voltata col finestrone e alle due sale basse
  terme: sign(({ box, quad, tri }, P) => {
    for (const x of [-0.7, 0.7]) box(x - 0.3, x + 0.3, 0, 0.4, -0.9, -0.35);
    box(-0.4, 0.4, 0, 0.6, -0.9, -0.35, P.STONE, null);
    const at = (k, z) => [0.4 * Math.cos(Math.PI * k / 4), 0.6 + 0.4 * Math.sin(Math.PI * k / 4), z];
    for (let k = 0; k < 4; k++) {
      quad(at(k, -0.9), at(k + 1, -0.9), at(k + 1, -0.35), at(k, -0.35), P.ROOF);
      tri([0, 0.6, -0.35], at(k, -0.35), at(k + 1, -0.35), P.LIGHT);
    }
    tri([-0.25, 0.6, -0.34], [0.25, 0.6, -0.34], [0, 0.85, -0.34], P.SHADOW);
    quad([-0.85, 0.08, -0.15], [0.85, 0.08, -0.15], [0.85, 0.08, 0.85], [-0.85, 0.08, 0.85], P.WATER);
    for (const [x0, x1, z0, z1] of [[-1, 1, 0.85, 1], [-1, -0.85, -0.2, 0.85], [0.85, 1, -0.2, 0.85]]) quad([x0, 0.12, z0], [x1, 0.12, z0], [x1, 0.12, z1], [x0, 0.12, z1], P.LIGHT);
  }),
  // edificio: blocco alto a tetto piano con le file di finestre
  edificio: sign(({ box, quad }, P) => {
    box(-0.8, 0.8, 0, 0.9, -0.5, 0.5);
    box(-0.3, 0.3, 0.9, 1, -0.25, 0.25, P.DARK);
    for (const y of [0.12, 0.38, 0.64]) quad([-0.68, y, 0.51], [0.68, y, 0.51], [0.68, y + 0.14, 0.51], [-0.68, y + 0.14, 0.51], P.SHADOW);
  }),
};
