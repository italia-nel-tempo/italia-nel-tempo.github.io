// Modelli delle battaglie: soldatini, navi, mura e macchine d'assedio, una foggia per epoca. Modelli originali
// fatti di forme semplici, rivolti verso +z, coi colori nei vertici: rappresentano il tipo di battaglia e
// l'epoca, non i mezzi di una battaglia precisa.
// Ogni modello è {cloth, gear}: cloth le parti nel colore del gruppo (bianche nel modello), gear le altre, coi
// loro colori; mura e macchine d'assedio non hanno cloth, perché i dati non dicono chi assedia e chi difende.
import * as THREE from "three";

// Una parte del modello: geometria spostata (e ruotata attorno a z o a x), coi colori nei vertici.
export function part(geo, color, [x, y, z], { rz = 0, rx = 0 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3);
  for (let k = 0; k < a.length; k += 3) { a[k] = c.r; a[k + 1] = c.g; a[k + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

const SKIN = "#d6a27a", STEEL = "#aeb3b8", WOOD = "#7a5532", DARK = "#2e2a27", WHITE = "#ece6d6", LEATHER = "#6a4a2c";
const BRONZE = "#b0813e", CREST = "#8e2a1f";
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (r1, r2, h, s = 7) => new THREE.CylinderGeometry(r1, r2, h, s);
const head = () => part(new THREE.SphereGeometry(0.095, 8, 6), SKIN, [0, 0.86, 0]);
const legs = color => [part(box(0.09, 0.34, 0.1), color, [-0.06, 0.17, 0]), part(box(0.09, 0.34, 0.1), color, [0.06, 0.17, 0])];
const torso = () => part(cyl(0.12, 0.17, 0.44), "#ffffff", [0, 0.56, 0]);

// Fogge dei soldatini, modelli originali fatti di forme semplici e rivolti verso +z.
// cloth: le parti nel colore del gruppo; gear: le altre, coi loro colori.
export const SOLDIERS = {
  // antica: elmo tondo di bronzo con la cresta, grande scudo rotondo con bordo e umbone di bronzo, lancia,
  // gambe scoperte con gli schinieri
  0: () => ({
    cloth: [torso(), part(cyl(0.25, 0.25, 0.04, 14), "#ffffff", [-0.17, 0.56, 0.12], { rz: Math.PI / 2 })],
    gear: [head(), part(box(0.07, 0.34, 0.08), SKIN, [-0.06, 0.17, 0]), part(box(0.07, 0.34, 0.08), SKIN, [0.06, 0.17, 0]),
      part(box(0.085, 0.17, 0.095), BRONZE, [-0.06, 0.12, 0.005]), part(box(0.085, 0.17, 0.095), BRONZE, [0.06, 0.12, 0.005]),
      part(new THREE.SphereGeometry(0.115, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), BRONZE, [0, 0.87, 0]),
      part(box(0.035, 0.1, 0.24), CREST, [0, 1.0, -0.01]),
      part(cyl(0.275, 0.275, 0.03, 14), BRONZE, [-0.155, 0.56, 0.12], { rz: Math.PI / 2 }),
      part(new THREE.SphereGeometry(0.05, 6, 4), BRONZE, [-0.2, 0.56, 0.12]),
      part(cyl(0.017, 0.017, 1.55, 5), WOOD, [0.2, 0.72, 0.05]), part(new THREE.ConeGeometry(0.035, 0.16, 5), BRONZE, [0.2, 1.57, 0.05])],
  }),
  // medievale: elmo conico, scudo a mandorla, lancia
  1: () => ({
    cloth: [torso(), part(box(0.04, 0.34, 0.24), "#ffffff", [-0.19, 0.55, 0.06])],
    gear: [head(), ...legs("#4a3a2a"), part(new THREE.ConeGeometry(0.11, 0.2, 7), STEEL, [0, 0.98, 0]),
      part(cyl(0.018, 0.018, 1.3, 5), WOOD, [0.2, 0.62, 0.05]), part(new THREE.ConeGeometry(0.04, 0.13, 5), STEEL, [0.2, 1.33, 0.05])],
  }),
  // moderna: cappello a tesa larga, corsaletto, picca lunga
  2: () => ({
    cloth: [torso()],
    gear: [head(), ...legs("#3b3631"), part(cyl(0.13, 0.155, 0.2), STEEL, [0, 0.66, 0]),
      part(cyl(0.19, 0.19, 0.025, 10), DARK, [0, 0.95, 0]), part(cyl(0.08, 0.1, 0.12, 8), DARK, [0, 1.02, 0]),
      part(cyl(0.016, 0.016, 1.9, 5), WOOD, [0.2, 0.86, 0]), part(new THREE.ConeGeometry(0.035, 0.12, 5), STEEL, [0.2, 1.87, 0])],
  }),
  // ottocentesca: colbacco alto col pennacchio, bandoliere bianche incrociate, fucile con baionetta
  3: () => ({
    cloth: [torso()],
    gear: [head(), ...legs(WHITE), part(cyl(0.075, 0.085, 0.2, 8), DARK, [0, 1.0, 0]),
      part(new THREE.SphereGeometry(0.035, 6, 4), WHITE, [0, 1.13, 0.05]),
      part(box(0.03, 0.5, 0.02), WHITE, [0, 0.57, 0.15], { rz: 0.6 }), part(box(0.03, 0.5, 0.02), WHITE, [0, 0.57, 0.15], { rz: -0.6 }),
      part(box(0.03, 1.0, 0.03), WOOD, [0.19, 0.62, 0.02]), part(new THREE.ConeGeometry(0.015, 0.2, 4), STEEL, [0.19, 1.22, 0.02])],
  }),
  // novecentesca: elmetto tondo con la tesa, zaino, fucile puntato in avanti
  4: () => ({
    cloth: [torso()],
    gear: [head(), ...legs("#4b4c3e"),
      part(new THREE.SphereGeometry(0.125, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), "#585d4b", [0, 0.9, 0]),
      part(cyl(0.16, 0.16, 0.02, 10), "#585d4b", [0, 0.9, 0]), part(box(0.18, 0.22, 0.09), LEATHER, [0, 0.62, -0.16]),
      part(box(0.03, 0.85, 0.03), WOOD, [0.14, 0.66, 0.2], { rx: 1.0 })],
  }),
};

// Superficie fatta di quadrilateri e triangoli: faces = [[punto, punto, punto(, punto)], …].
function faces(list) {
  const v = [];
  for (const [a, b, c, d] of list) {
    v.push(...a, ...b, ...c);
    if (d) v.push(...a, ...c, ...d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2));
  g.computeVertexNormals();
  return g;
}

// Scafo per sezioni da poppa a prua: [z, mezza larghezza, altezza del ponte]; il fondo sta appena sotto il pelo
// dell'acqua (y = 0), più stretto del ponte.
function hull(sections, from = -0.12) {
  const list = [];
  const at = ([z, w, h]) => ({ l: [-w, h, z], r: [w, h, z], bl: [-w * 0.7, from, z], br: [w * 0.7, from, z] });
  for (let k = 1; k < sections.length; k++) {
    const a = at(sections[k - 1]), b = at(sections[k]);
    list.push([a.l, b.l, b.r, a.r], [a.bl, b.bl, b.l, a.l], [a.r, b.r, b.br, a.br]);
  }
  const s = at(sections[0]), e = at(sections.at(-1));
  list.push([s.bl, s.l, s.r, s.br], [e.br, e.r, e.l, e.bl]);
  return faces(list);
}

// Vela latina: triangolo spesso nel piano y-z, dai tre vertici [z, y].
function lateen(points, x = 0) {
  const t = 0.012, L = points.map(([z, y]) => [x - t, y, z]), R = points.map(([z, y]) => [x + t, y, z]);
  const list = [[L[0], L[1], L[2]], [R[0], R[2], R[1]]];
  for (let k = 0; k < 3; k++) { const n = (k + 1) % 3; list.push([L[k], R[k], R[n], L[n]]); }
  return faces(list);
}

// Vela quadra gonfia verso prua: larga w, alta h, col piede all'altezza y.
function square(w, h, y, z) {
  const row = (f, out) => [-1, -0.4, 0.4, 1].map(u => [u * w / 2 * (1 - 0.12 * f), y + h * f, z + out * (1 - u * u * 0.8)]);
  const rows = [row(0, 0.02), row(0.45, 0.1), row(1, 0)], list = [];
  for (let r = 1; r < rows.length; r++) {
    for (let k = 1; k < 4; k++) {
      const [a, b, c, d] = [rows[r - 1][k - 1], rows[r - 1][k], rows[r][k], rows[r][k - 1]];
      const back = p => [p[0], p[1], p[2] - 0.02];
      list.push([a, b, c, d], [back(b), back(a), back(d), back(c)]);
    }
  }
  return faces(list);
}

const TIMBER = "#6d4526", PLANK = "#a5794a", TAR = "#33261c", IRON = "#3d4349", GREY = "#7f8a92", GREY_DARK = "#5b666e";
const mast = (h, z, y = 0, r = 0.02) => part(cyl(r * 0.7, r, h, 5), WOOD, [0, y + h / 2, z]);
// pennoni e vele quadre sono bracciati di traverso, perché si vedano anche di fianco
const BRACE = 0.6;
const yard = (w, y, z) => part(cyl(0.012, 0.012, w, 4).rotateZ(Math.PI / 2).rotateY(BRACE), WOOD, [0, y, z]);
// bandiera al vento verso poppa, in cima a un'asta
const flag = (y, z, w = 0.3, h = 0.17) => part(box(0.015, h, w), "#ffffff", [0, y, z - w / 2]);
// remi: n per lato, inclinati verso l'acqua
function oars(n, from, to, half, y) {
  const list = [];
  for (let k = 0; k < n; k++) {
    const z = from + (to - from) * k / (n - 1);
    for (const side of [-1, 1]) list.push(part(box(0.36, 0.014, 0.022), PLANK, [side * (half + 0.15), y, z], { rz: side * -0.42 }));
  }
  return list;
}
// alberatura a vele quadre: tiers = [[larghezza, altezza, piede], …]
const rig = (z, tiers) => tiers.map(([w, h, y]) => part(square(w, h, y, 0.03).rotateY(BRACE), "#ffffff", [0, 0, z]));

export const SHIPS = {
  // antica: galea a remi col rostro di bronzo, poppa ricurva e una vela quadra
  trireme: () => ({
    cloth: [...rig(0.05, [[0.72, 0.5, 0.42]]), part(box(0.3, 0.05, 1.25), "#ffffff", [0, 0.235, -0.05])],
    gear: [part(hull([[-0.95, 0.04, 0.42], [-0.75, 0.11, 0.24], [-0.3, 0.14, 0.2], [0.45, 0.13, 0.2], [0.8, 0.05, 0.27]]), TIMBER, [0, 0, 0]),
      part(new THREE.ConeGeometry(0.055, 0.34, 6).rotateX(Math.PI / 2), BRONZE, [0, 0.0, 0.95]),
      part(box(0.05, 0.3, 0.05), TIMBER, [0, 0.52, -0.98], { rx: 0.45 }), part(box(0.05, 0.2, 0.05), CREST, [0, 0.69, -0.86], { rx: 1.0 }),
      ...oars(9, -0.65, 0.55, 0.13, 0.08), mast(0.95, 0.05, 0.1), yard(0.78, 0.92, 0.05)],
  }),
  // medievale: galea sottile con lo sperone, i remi e una grande vela latina
  galea: () => ({
    cloth: [part(lateen([[0.72, 0.42], [-0.42, 0.34], [-0.25, 1.32]], 0.03), "#ffffff", [0, 0, 0]),
      part(box(0.22, 0.13, 0.3), "#ffffff", [0, 0.36, -0.78]), flag(0.68, -0.95, 0.22, 0.12)],
    gear: [part(hull([[-1.0, 0.08, 0.32], [-0.6, 0.13, 0.22], [0.4, 0.12, 0.18], [0.8, 0.04, 0.22]]), TAR, [0, 0, 0]),
      part(box(0.03, 0.03, 0.42), WOOD, [0, 0.24, 0.98]), part(box(0.3, 0.03, 1.25), PLANK, [0, 0.2, -0.02]),
      ...oars(11, -0.6, 0.62, 0.13, 0.1), mast(0.95, 0.12, 0.12), mast(0.4, -0.95, 0.32, 0.012),
      part(cyl(0.014, 0.014, 1.38, 4), WOOD, [0, 0.87, 0.235], { rx: -0.82 })],
  }),
  // prima metà del Seicento: galeone col castello di poppa alto, il bompresso e tre alberi
  galeone: () => ({
    cloth: [...rig(0.42, [[0.52, 0.32, 0.46], [0.4, 0.24, 0.84]]), ...rig(0.0, [[0.62, 0.38, 0.46], [0.46, 0.28, 0.9]]),
      part(lateen([[-0.18, 0.55], [-0.78, 0.62], [-0.6, 1.08]], 0.02), "#ffffff", [0, 0, 0]), flag(1.38, 0.0, 0.26, 0.14)],
    gear: [part(hull([[-0.82, 0.13, 0.62], [-0.5, 0.18, 0.5], [-0.49, 0.18, 0.32], [0.35, 0.19, 0.28], [0.36, 0.17, 0.4], [0.72, 0.05, 0.42]]), TIMBER, [0, 0, 0]),
      part(box(0.395, 0.045, 0.8), "#c79a45", [0, 0.2, -0.08]), part(box(0.27, 0.12, 0.03), "#c79a45", [0, 0.5, -0.83]),
      ...[-0.35, -0.12, 0.11, 0.3].map(z => part(box(0.46, 0.04, 0.05), DARK, [0, 0.13, z])),
      part(cyl(0.012, 0.018, 0.5, 4), WOOD, [0, 0.52, 0.88], { rx: 1.15 }),
      mast(0.95, 0.42, 0.25), mast(1.25, 0.0, 0.2), mast(0.75, -0.48, 0.4, 0.016), yard(0.56, 0.78, 0.42), yard(0.66, 0.84, 0.0)],
  }),
  // dal 1650 al 1850: vascello di linea, due ponti di cannoni a fasce chiare, tre alberi a tre ordini di vele
  vascello: () => ({
    cloth: [...rig(0.52, [[0.54, 0.28, 0.44], [0.44, 0.24, 0.77], [0.32, 0.17, 1.05]]),
      ...rig(0.02, [[0.62, 0.32, 0.44], [0.5, 0.27, 0.81], [0.36, 0.2, 1.12]]),
      ...rig(-0.48, [[0.48, 0.24, 0.5], [0.38, 0.2, 0.79], [0.27, 0.15, 1.03]]), flag(0.82, -0.92, 0.28, 0.17)],
    gear: [part(hull([[-0.95, 0.14, 0.46], [-0.6, 0.18, 0.38], [0.45, 0.18, 0.34], [0.9, 0.04, 0.42]]), DARK, [0, 0, 0]),
      part(box(0.372, 0.045, 1.0), "#e4c56a", [0, 0.13, -0.08]), part(box(0.376, 0.045, 1.0), "#e4c56a", [0, 0.25, -0.08]),
      ...[-0.5, -0.32, -0.14, 0.04, 0.22, 0.38].map(z => part(box(0.42, 0.03, 0.04), DARK, [0, 0.19, z])),
      part(cyl(0.012, 0.02, 0.62, 4), WOOD, [0, 0.52, 1.08], { rx: 1.15 }), mast(0.42, -0.93, 0.44, 0.012),
      mast(1.0, 0.52, 0.3), mast(1.12, 0.02, 0.3), mast(0.92, -0.48, 0.35)],
  }),
  // seconda metà dell'Ottocento: corazzata a vapore, scafo di ferro basso col rostro, fumaiolo e due alberi
  corazzata: () => ({
    cloth: [part(cyl(0.092, 0.092, 0.12, 10), "#ffffff", [0, 0.72, 0.05]), part(box(0.36, 0.05, 1.3), "#ffffff", [0, 0.3, -0.05]),
      ...rig(0.5, [[0.42, 0.2, 0.74]]), ...rig(-0.45, [[0.42, 0.2, 0.74]]), flag(0.74, -0.92, 0.32, 0.19)],
    gear: [part(hull([[-0.95, 0.09, 0.32], [-0.7, 0.17, 0.27], [0.55, 0.17, 0.27], [0.88, 0.05, 0.3]]), IRON, [0, 0, 0]),
      part(new THREE.ConeGeometry(0.07, 0.3, 6).rotateX(Math.PI / 2), IRON, [0, 0.02, 0.95]),
      part(box(0.3, 0.12, 0.55), GREY_DARK, [0, 0.36, 0.0]), part(cyl(0.08, 0.085, 0.5, 10), DARK, [0, 0.6, 0.05]),
      ...[-0.35, -0.12, 0.11, 0.34].map(z => part(box(0.48, 0.045, 0.05), DARK, [0, 0.19, z])),
      mast(0.95, 0.5, 0.25, 0.018), mast(0.95, -0.45, 0.25, 0.018), mast(0.5, -0.92, 0.3, 0.01), yard(0.46, 0.94, 0.5), yard(0.46, 0.94, -0.45)],
  }),
  // novecentesca: nave da guerra grigia con torri binate, ponte alto e due fumaioli
  novecento: () => ({
    cloth: [part(cyl(0.077, 0.077, 0.07, 9), "#ffffff", [0, 0.56, -0.04]), part(cyl(0.072, 0.072, 0.07, 9), "#ffffff", [0, 0.52, -0.3]),
      part(box(0.27, 0.035, 1.35), "#ffffff", [0, 0.2, -0.1]), flag(0.62, -0.98, 0.34, 0.2)],
    gear: [part(hull([[-1.05, 0.08, 0.2], [-0.7, 0.13, 0.19], [0.45, 0.14, 0.21], [1.1, 0.015, 0.32]]), GREY, [0, 0, 0]),
      part(box(0.19, 0.14, 0.72), GREY_DARK, [0, 0.27, -0.1]), part(box(0.17, 0.3, 0.16), GREY, [0, 0.42, 0.18]), part(box(0.22, 0.05, 0.12), GREY_DARK, [0, 0.55, 0.19]),
      part(cyl(0.065, 0.07, 0.3, 9), GREY_DARK, [0, 0.45, -0.04]), part(cyl(0.06, 0.065, 0.26, 9), GREY_DARK, [0, 0.42, -0.3]),
      ...[[0.62, 0.24, 1], [0.42, 0.33, 1], [-0.64, 0.24, -1]].flatMap(([z, y, d]) => [part(box(0.17, 0.08, 0.17), GREY, [0, y, z]),
        ...[-0.04, 0.04].map(x => part(cyl(0.013, 0.013, 0.26, 5).rotateX(Math.PI / 2), DARK, [x, y + 0.015, z + d * 0.2]))]),
      part(cyl(0.008, 0.014, 0.42, 4), DARK, [0, 0.75, 0.14]), part(cyl(0.01, 0.01, 0.5, 4), DARK, [0, 0.45, -0.98])],
  }),
};

const STONE = "#b9ab8e", STONE_DARK = "#94876c", BRICK = "#a8694a", EARTH = "#7f8a52";
const merlons = (n, w, y, z, color) => Array.from({ length: n }, (_, k) =>
  part(box(w / n * 0.55, 0.13, 0.1), color, [-w / 2 + w / n * (k + 0.5), y, z]));

// Mura: un tratto largo circa tre soldatini per gruppo, col fronte verso +z.
const curtain = (roof) => [part(box(2.5, 0.85, 0.24), STONE, [0, 0.425, 0]), ...merlons(9, 2.5, 0.915, 0.06, STONE),
  part(box(0.42, 0.55, 0.05), TIMBER, [0, 0.275, 0.12]),
  ...[-1.35, 1.35].flatMap(x => roof(x))];
export const WALLS = {
  // antiche: cortina di pietra, porta e torri quadrate merlate
  antiche: () => ({ gear: curtain(x => [part(box(0.55, 1.35, 0.55), STONE_DARK, [x, 0.675, 0]),
    ...[-0.18, 0.18].flatMap(dx => [-0.2, 0.2].map(dz => part(box(0.14, 0.14, 0.12), STONE_DARK, [x + dx, 1.42, dz])))]) }),
  // medievali: cortina, porta e torri tonde col tetto a cono
  medievali: () => ({ gear: curtain(x => [part(cyl(0.31, 0.35, 1.45, 10), STONE_DARK, [x, 0.725, 0]),
    part(new THREE.ConeGeometry(0.4, 0.5, 10), BRICK, [x, 1.7, 0])]) }),
  // moderne: bastioni bassi a scarpa, a punta verso chi attacca, col terrapieno verde
  moderne: () => ({ gear: [part(box(2.3, 0.5, 0.45), BRICK, [0, 0.25, -0.1]), part(box(2.3, 0.06, 0.4), EARTH, [0, 0.53, -0.1]),
    ...[-1.2, 1.2].flatMap(x => [part(cyl(0.52, 0.7, 0.6, 5).rotateY(Math.PI), BRICK, [x, 0.3, 0.1]),
      part(cyl(0.45, 0.5, 0.06, 5).rotateY(Math.PI), EARTH, [x, 0.63, 0.1])]),
    part(box(0.36, 0.4, 0.05), TIMBER, [0, 0.2, 0.14])] }),
};

const wheel = (x, z, r) => part(cyl(r, r, 0.05, 10), TIMBER, [x, r, z], { rz: Math.PI / 2 });
export const ENGINES = {
  // antica: ariete sotto una tettoia su ruote, con la testa di bronzo
  ariete: () => ({ gear: [...[-0.3, 0.3].flatMap(x => [-0.35, 0.35].map(z => wheel(x, z, 0.14))),
    part(box(0.62, 0.05, 1.1), WOOD, [0, 0.2, 0]), ...[-0.27, 0.27].flatMap(x => [-0.45, 0.45].map(z => part(box(0.05, 0.5, 0.05), WOOD, [x, 0.45, z]))),
    part(box(0.42, 0.04, 1.2), LEATHER, [-0.17, 0.79, 0], { rz: 0.55 }), part(box(0.42, 0.04, 1.2), LEATHER, [0.17, 0.79, 0], { rz: -0.55 }),
    part(cyl(0.06, 0.06, 1.5, 7).rotateX(Math.PI / 2), TIMBER, [0, 0.42, 0.3]),
    part(new THREE.ConeGeometry(0.1, 0.24, 7).rotateX(Math.PI / 2), BRONZE, [0, 0.42, 1.15])] }),
  // medievale: trabucco, col contrappeso e il braccio lungo
  trabucco: () => ({ gear: [part(box(0.08, 0.08, 1.3), WOOD, [-0.25, 0.06, 0]), part(box(0.08, 0.08, 1.3), WOOD, [0.25, 0.06, 0]),
    part(box(0.6, 0.07, 0.07), WOOD, [0, 0.06, 0.5]), part(box(0.6, 0.07, 0.07), WOOD, [0, 0.06, -0.5]),
    ...[-0.25, 0.25].flatMap(x => [-0.32, 0.32].map(a => part(box(0.06, 1.05, 0.06), WOOD, [x, 0.55, -Math.sign(a) * 0.22], { rx: a }))),
    part(cyl(0.03, 0.03, 0.62, 6), DARK, [0, 1.02, 0], { rz: Math.PI / 2 }),
    part(box(0.07, 0.07, 1.9), TIMBER, [0, 1.12, -0.35], { rx: 0.62 }), part(box(0.34, 0.34, 0.3), STONE_DARK, [0, 0.62, 0.52])] }),
  // moderna: cannone di bronzo sull'affusto a ruote
  cannone: () => ({ gear: [wheel(-0.24, 0.05, 0.24), wheel(0.24, 0.05, 0.24), part(box(0.14, 0.1, 0.95), WOOD, [0, 0.24, -0.35], { rx: -0.22 }),
    part(cyl(0.062, 0.1, 1.05, 9).rotateX(Math.PI / 2 - 0.12), BRONZE, [0, 0.42, 0.22]), part(cyl(0.03, 0.03, 0.5, 6), DARK, [0, 0.24, 0.05], { rz: Math.PI / 2 })] }),
};
