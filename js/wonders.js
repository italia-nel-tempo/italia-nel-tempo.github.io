// Meraviglie sulla plancia: un modellino originale a pochi poligoni per tipo (tempio, anfiteatro,
// acquedotto, basilica, torre, castello, palazzo, cupola, ponte, strada, diga, ferrovia, porto, galleria,
// canale), costruito qui con forme semplici e i colori nei vertici, come le case delle città. Le opere lunghe
// (strade, ferrovie) hanno un tratto simbolico nel loro punto, non un tracciato. Un InstancedMesh per tipo:
// una chiamata di disegno per tipo, qualunque sia il numero di meraviglie. Il modello sta a lato del centro
// della tessera, dove c'è il segnalino delle battaglie, in uno dei posti di SPOTS (marvels.js): a nord-est,
// dietro il segnalino (la camera guarda verso nord), o in un altro se lì lo coprirebbe il rilievo alla vista
// predefinita, l'abitato di una città o un'altra meraviglia; sta in un raggio di MODEL_R e non è più alto del
// segnalino. Più opere sulla stessa tessera si dividono i posti con layoutTile, rimpicciolite quanto serve
// perché non si tocchino, mai sotto MIN_SHARED_SCALE.
// Quando il tempo, scorrendo, supera l'anno della meraviglia, il modello sale dalla tessera in
// RISE_MS; con un salto nel tempo, o con il movimento ridotto, compare senza animazione. Negli anni in cui
// l'opera non c'era (lostAt) il modello resta al suo posto, tinto del grigio della pietra LOST_GREY e sfumato in
// trasparenza verso la cima.
// Dall'anno della prima opera di una tessera, site(hex, true) la sgombra (rilievo sotto i modelli, cartiglio della
// città che li coprirebbe sopra di loro); prima di quell'anno site(hex, false) la rimette com'era.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PIN_H } from "./battlefx.js";
import { HOUSES, HOUSE_SCALE, LABEL_Y, LABEL_H } from "./politics.js";
import { FOV, START_POLAR } from "./scene.js";
import { KINDS, layoutTile, lostAt } from "./marvels.js";
export const RISE_MS = 1000;
export const MODEL_R = 1.4;      // km: massima distanza orizzontale di un modello dal suo centro
export const MEDIUM_KM = 80;     // km: camera media, la distanza a cui il pannello porta la camera
export const LOST_GREY = "#8c877d";   // pietra spenta: la tinta delle opere negli anni in cui non c'erano
export const LOST_ALPHA_BASE = 0.85;  // opacità di un'opera perduta alla base del modello
export const LOST_ALPHA_TOP = 0.35;   // opacità di un'opera perduta in cima al modello: in mezzo cresce con la quota
const SIGHT_KM = 9;              // km: oltre questa distanza verso la camera il rilievo non copre più un modello
const SIGHT_STEP = 0.25;         // km: passo con cui si percorre la linea di vista
const VIEW_H = 720;              // pixel: altezza di finestra di riferimento per la misura dei cartigli
const LABEL_MARGIN_PX = 4;       // pixel: spazio fra un cartiglio alzato e il modello sotto di lui

// Una parte del modello: geometria ruotata attorno a y, spostata, col colore nei vertici.
function part(geo, color, [x, y, z], ry = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3);
  for (let k = 0; k < a.length; k += 3) { a[k] = c.r; a[k + 1] = c.g; a[k + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, s = 8) => new THREE.CylinderGeometry(r1, r2, h, s);
// Tetto a due falde lungo l'asse z: sezione triangolare larga w e alta h, lunga d.
function gable(w, h, d) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
// Merli su un quadrato di lato a, alla quota y, n per lato.
function merlons(a, y, n, size, color) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const u = -a / 2 + (k + 0.5) * a / n;
    for (const [x, z] of [[u, -a / 2], [u, a / 2], [-a / 2, u], [a / 2, u]]) out.push(part(box(size, size, size), color, [x, y, z]));
  }
  return out;
}

// Timpano d'arco: il pieno sopra un arco a tutto sesto tra x = a e x = b, impostato alla quota y0, fino alla
// quota y1; profondo d lungo z.
function archSpan(a, b, y0, y1, d) {
  const r = (b - a) / 2, s = new THREE.Shape();
  s.moveTo(a, y0); s.absarc((a + b) / 2, y0, r, Math.PI, 0, true); s.lineTo(b, y1); s.lineTo(a, y1); s.lineTo(a, y0);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -d / 2);
}
// Lastra orizzontale: il poligono pts = [[x, z], …] alzato da y = 0 a y = h.
function slab(pts, h) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2);
}
// Prisma lungo x, lungo len, con la sezione pts = [[z, y], …] (per massicciate e argini).
function prism(pts, len) {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
  return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2).rotateY(Math.PI / 2);
}
// Ricolora i vertici di una parte secondo la posizione: f(x, y, z) → colore.
function tint(g, f) {
  const pos = g.attributes.position, col = g.attributes.color, c = new THREE.Color();
  for (let v = 0; v < pos.count; v++) {
    c.set(f(pos.getX(v), pos.getY(v), pos.getZ(v)));
    col.setXYZ(v, c.r, c.g, c.b);
  }
  return g;
}
// Ruota con l'asse lungo z, raggio r e spessore w.
const wheel = (r, w) => cyl(r, r, w, 10).rotateX(Math.PI / 2);
// Numero tra 0 e 1, sempre lo stesso per k: piccole variazioni di colore senza caso.
const jitter = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

const MARBLE = "#efe4c8", TERRACOTTA = "#b4533a", STONE = "#cbb58c", DARK = "#4a3b2c";
const WATER = "#4b8fc4", RAIL = "#8a8d93", GRASS = "#7f9b52";

const MODELS = {
  // tempio: crepidoma a due gradini, peristasi di colonne col lato lungo di traverso allo schermo, cella, trabeazione e
  // frontone
  tempio() {
    const p = [part(box(2.1, 0.12, 0.84), "#d8cba8", [0, 0.06, 0]), part(box(1.96, 0.1, 0.72), MARBLE, [0, 0.17, 0])];
    for (let k = 0; k < 7; k++) {
      const x = -0.87 + k * 0.29;
      for (const z of [-0.29, 0.29]) p.push(part(cyl(0.065, 0.075, 0.64, 7), MARBLE, [x, 0.54, z]));
    }
    for (const x of [-0.87, 0.87]) p.push(part(cyl(0.065, 0.075, 0.64, 7), MARBLE, [x, 0.54, 0]));
    p.push(part(box(1.3, 0.5, 0.4), "#e2d3ae", [0, 0.47, 0]));     // cella
    p.push(part(box(1.98, 0.14, 0.74), MARBLE, [0, 0.93, 0]));
    p.push(part(gable(0.74, 0.26, 2.0), TERRACOTTA, [0, 1.0, 0], Math.PI / 2));
    return p;
  },
  // anfiteatro: anello ellittico con le arcate scure, gradinate inclinate e arena di sabbia
  anfiteatro() {
    const ring = new THREE.LatheGeometry([[0, 0.1], [0.5, 0.1], [0.52, 0.16], [0.9, 0.52], [1.0, 0.62], [1.0, 0]]
      .map(([r, y]) => new THREE.Vector2(r, y)), 22);
    const p = [part(ring, "#dcc9a0", [0, 0, 0])];
    const pos = p[0].attributes.position, col = p[0].attributes.color;
    for (let v = 0; v < pos.count; v++) {
      const r = Math.hypot(pos.getX(v), pos.getZ(v)), y = pos.getY(v);
      const c = new THREE.Color(r < 0.53 && y < 0.17 ? "#e2c88e" : r < 0.97 ? "#bfa77e" : "#e6d6af");
      col.setXYZ(v, c.r, c.g, c.b);
    }
    for (let k = 0; k < 22; k++) {
      const a = (k + 0.5) / 22 * Math.PI * 2;
      for (const y of [0.2, 0.44]) p.push(part(box(0.15, 0.14, 0.03), DARK, [Math.sin(a) * 1.01, y, Math.cos(a) * 1.01], a));
    }
    for (const g of p) g.scale(1, 1, 0.78);
    return p;
  },
  // acquedotto: due ordini di arcate e lo speco in cima, di traverso alla tessera
  acquedotto() {
    const p = [], ry = 0.45;
    const at = (x, y, z) => [x * Math.cos(ry), y, -x * Math.sin(ry) + z];
    for (let k = 0; k < 7; k++) {
      const x = -0.9 + k * 0.3;
      p.push(part(box(0.13, 0.72, 0.2), STONE, at(x, 0.36, 0), ry));
      p.push(part(box(0.09, 0.34, 0.16), STONE, at(x, 0.95, 0), ry));
    }
    p.push(part(box(2.0, 0.1, 0.22), "#bca27a", at(0, 0.77, 0), ry));
    p.push(part(box(2.0, 0.14, 0.24), "#bca27a", at(0, 1.18, 0), ry));
    return p;
  },
  // basilica: navata col tetto a due falde, navate laterali, abside a nord e campanile
  basilica() {
    const walls = "#efe6d2";
    return [
      part(box(1.0, 0.36, 1.4), "#e3d7bf", [0, 0.18, 0.05]),
      part(box(0.5, 0.62, 1.5), walls, [0, 0.31, 0.05]),
      part(gable(0.58, 0.26, 1.54), TERRACOTTA, [0, 0.62, 0.05]),
      part(box(1.06, 0.05, 1.42), "#9c4a30", [0, 0.385, 0.05]),
      part(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 10, 1, false, Math.PI / 2, Math.PI), walls, [0, 0.25, -0.7]),
      part(box(0.22, 1.3, 0.22), "#d9b48a", [0.62, 0.65, -0.45]),
      part(new THREE.ConeGeometry(0.17, 0.24, 4), TERRACOTTA, [0.62, 1.42, -0.45], Math.PI / 4),
    ];
  },
  // torre: fusto alto a sezione quadrata, ballatoio sporgente e merli
  torre() {
    return [
      part(box(0.56, 0.22, 0.56), "#a9876a", [0, 0.11, 0]),
      part(box(0.42, 1.8, 0.42), "#c27a4f", [0, 1.0, 0]),
      part(box(0.42, 0.06, 0.43), "#efe4c8", [0, 1.3, 0]),
      part(box(0.56, 0.16, 0.56), "#a86440", [0, 1.98, 0]),
      ...merlons(0.5, 2.12, 3, 0.1, "#a86440"),
    ];
  },
  // castello: cinta ottagonale merlata con una torre ottagonale col tetto a cono a ogni spigolo, il portale e
  // il cortile
  castello() {
    const grey = "#aaa293", slate = "#55505c", R = 0.85, side = 2 * R * Math.sin(Math.PI / 8);
    const apothem = R * Math.cos(Math.PI / 8), p = [part(cyl(0.78, 0.78, 0.02, 8), "#c9bfa9", [0, 0.01, 0], Math.PI / 8)];
    for (let k = 0; k < 8; k++) {
      const f = k * Math.PI / 4, [sx, cz] = [Math.sin(f), Math.cos(f)];
      p.push(part(box(side, 0.5, 0.14), grey, [sx * apothem, 0.25, cz * apothem], f));
      for (let m = 0; m < 3; m++) {
        const u = (m - 1) * side / 3;
        p.push(part(box(0.08, 0.08, 0.08), grey, [sx * apothem + cz * u, 0.54, cz * apothem - sx * u], f));
      }
      const t = f + Math.PI / 8, [tx, tz] = [Math.sin(t) * R, Math.cos(t) * R];
      p.push(part(cyl(0.17, 0.19, 0.76, 8), "#9f9789", [tx, 0.38, tz]));
      p.push(part(new THREE.ConeGeometry(0.21, 0.32, 8), slate, [tx, 0.92, tz]));
    }
    p.push(part(box(0.14, 0.24, 0.02), DARK, [0, 0.12, apothem + 0.075]));
    return p;
  },
  // palazzo: corpo largo e basso con l'avancorpo centrale, cornicione, tetto e file di finestre
  palazzo() {
    const p = [
      part(box(1.8, 0.62, 0.9), "#e2bf7c", [0, 0.31, 0]),
      part(box(0.6, 0.8, 0.98), "#eedcae", [0, 0.4, 0]),
      part(box(1.86, 0.06, 0.96), "#f6f0e2", [0, 0.64, 0]),
      part(box(1.7, 0.1, 0.8), "#a5543a", [0, 0.72, 0]),
      part(box(0.66, 0.06, 1.02), "#f6f0e2", [0, 0.83, 0]),
    ];
    for (let k = 0; k < 9; k++) {
      const x = -0.8 + k * 0.2;
      if (Math.abs(x) < 0.25) continue;
      for (const y of [0.2, 0.44]) p.push(part(box(0.08, 0.12, 0.02), "#5a4632", [x, y, 0.455]));
    }
    for (const y of [0.24, 0.5]) for (const x of [-0.15, 0.15]) p.push(part(box(0.09, 0.14, 0.02), "#5a4632", [x, y, 0.495]));
    return p;
  },
  // cupola: basamento, tamburo ottagonale, calotta a spicchi e lanterna
  cupola() {
    return [
      part(box(1.3, 0.5, 1.3), "#ece3cf", [0, 0.25, 0]),
      part(cyl(0.55, 0.55, 0.34, 8), "#e3d6bc", [0, 0.67, 0]),
      part(new THREE.SphereGeometry(0.55, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.2, 1), "#b85c3c", [0, 0.84, 0]),
      part(cyl(0.09, 0.1, 0.22, 8), "#f1ead9", [0, 1.62, 0]),
      part(new THREE.ConeGeometry(0.1, 0.18, 8), "#d6b25c", [0, 1.82, 0]),
    ];
  },
  // ponte: ponte in muratura a tre arcate su un fiume che scorre verso la camera, con le pile e i rostri, le
  // spallette e le sponde
  ponte() {
    const stone = "#d6c197", pier = "#c9b289", W = 0.3, top = 0.52, spring = 0.13;
    const p = [
      part(box(1.5, 0.03, 1.3), WATER, [0, 0.015, 0]),
      part(box(0.07, 0.1, 1.3), "#a99878", [-0.785, 0.05, 0]), part(box(0.07, 0.1, 1.3), "#a99878", [0.785, 0.05, 0]),
      part(box(0.2, 0.08, 0.76), GRASS, [-0.92, 0.04, 0]), part(box(0.2, 0.08, 0.76), GRASS, [0.92, 0.04, 0]),
    ];
    // spalle, pile e arcate: luci da 0,5 tra pile da 0,12
    for (const [a, b] of [[-1.08, -0.87], [-0.37, -0.25], [0.25, 0.37], [0.87, 1.08]]) {
      p.push(part(box(b - a, top, W), pier, [(a + b) / 2, top / 2, 0]));
    }
    for (const [a, b] of [[-0.87, -0.37], [-0.25, 0.25], [0.37, 0.87]]) p.push(part(archSpan(a, b, spring, top, W), stone, [0, 0, 0]));
    for (const x of [-0.31, 0.31]) {
      p.push(part(cyl(0.085, 0.085, 0.32, 3), pier, [x, 0.16, W / 2]));
      p.push(part(cyl(0.085, 0.085, 0.32, 3), pier, [x, 0.16, -W / 2], Math.PI));
    }
    p.push(part(box(2.16, 0.012, W - 0.06), "#8f8170", [0, top + 0.006, 0]));
    for (const z of [-W / 2 + 0.02, W / 2 - 0.02]) p.push(part(box(2.16, 0.07, 0.04), "#e6d7b4", [0, top + 0.035, z]));
    return p;
  },
  // strada: tratto di selciato basolato tra i marciapiedi, di sbieco, con un miliario e due pini a ombrello sul lato
  strada() {
    const p = [part(box(2.12, 0.05, 0.54), "#4a4744", [0, 0.025, 0])];
    const greys = ["#7a766f", "#6b6761", "#86817a", "#605c57"], nx = 13, L = 2.08, Wd = 0.5;
    for (let j = 0; j < 3; j++) {
      const n = j === 1 ? nx - 1 : nx, x0 = j === 1 ? -L / 2 + L / nx : -L / 2 + L / nx / 2;
      for (let i = 0; i < n; i++) {
        const c = greys[Math.floor(jitter(i * 7 + j * 31) * greys.length)];
        p.push(part(box(L / nx - 0.022, 0.03, Wd / 3 - 0.022), c, [x0 + i * L / nx, 0.065, -Wd / 3 + j * Wd / 3]));
      }
    }
    for (const z of [-0.31, 0.31]) p.push(part(box(2.12, 0.1, 0.09), "#d3c7a9", [0, 0.05, z]));
    p.push(part(box(0.17, 0.08, 0.17), "#d9d0b9", [-0.6, 0.04, -0.5]));
    p.push(part(cyl(0.065, 0.075, 0.5, 10), "#efe8d4", [-0.6, 0.33, -0.5]));
    for (const [x, z] of [[0.08, -0.55], [0.62, -0.52]]) {
      p.push(part(cyl(0.025, 0.035, 0.46, 5), "#6b4f35", [x, 0.23, z]));
      p.push(part(new THREE.SphereGeometry(0.2, 8, 4).scale(1, 0.42, 1), "#4d7039", [x, 0.5, z]));
    }
    for (const g of p) g.rotateY(0.45);           // di sbieco: la strada si allontana verso nord-est
    return p;
  },
  // diga: diga ad arco in calcestruzzo tra i fianchi rocciosi della valle, col lago a monte (a nord) alto fino
  // al coronamento, la centrale e il fiume a valle
  diga() {
    const c = 0.62, R = 0.95, a = 0.72, n = 8, H = 0.8, dz = 0.2, p = [];
    const at = (r, th) => [r * Math.sin(th), c - r * Math.cos(th)];
    for (let k = 0; k < n; k++) {
      const th = -a + (k + 0.5) * 2 * a / n, len = 2 * R * Math.sin(a / n) + 0.012;
      const [x, z] = at(R, th), [xi, zi] = at(R - 0.06, th);
      p.push(part(box(len, H, 0.11), "#e2dfd6", [x, H / 2, z], -th));
      p.push(part(box(len, H * 0.45, 0.13), "#d4d1c7", [xi, H * 0.225, zi], -th));
      p.push(part(box(len, 0.035, 0.16), "#a9a59b", [x, H + 0.017, z], -th));
    }
    const front = [], back = [];
    for (let k = 0; k <= 10; k++) front.push(at(R + 0.04, -a + k * 2 * a / 10));
    for (let k = 0; k <= 8; k++) back.push(at(1.75, 0.42 - k * 0.105));
    p.push(part(slab([...front, ...back], H - 0.07), WATER, [0, 0, 0]));
    for (const sx of [-1, 1]) {
      // fianco della valle: cresta lungo il lago, a picco sull'acqua e in pendio verso l'esterno
      const section = new THREE.Shape([[0.64, 0], [0.96, 0], [0.84, 0.5], [0.7, 0.98], [0.64, 0.98]]
        .map(([x, y]) => new THREE.Vector2(sx * x, y)));
      const rock = part(new THREE.ExtrudeGeometry(section, { depth: 0.8, bevelEnabled: false }).translate(0, 0, -0.75),
        "#b3a68f", [0, 0, 0]);
      const foot = part(cyl(0.1, 0.18, 0.32, 6), "#b3a68f", [sx * 0.93, 0.16, -0.15]);
      for (const g of [rock, foot]) p.push(tint(g, (x, y) => (y < 0.3 ? "#7f9b52" : y < 0.8 ? "#b3a68f" : "#d3cbbd")));
    }
    p.push(part(box(0.1, 0.02, 0.85), WATER, [0, 0.01, 0.16]));
    p.push(part(box(0.24, 0.15, 0.15), "#cbbfa6", [0.22, 0.075, -0.1]));
    p.push(part(box(0.26, 0.025, 0.17), "#8c5a43", [0.22, 0.16, -0.1]));
    for (const g of p) g.translate(0, 0, dz);
    return p;
  },
  // ferrovia: tratto di binario su massicciata con le traversine, una locomotiva a vapore, il tender e una
  // carrozza
  ferrovia() {
    const red = "#8e2a20", black = "#26282c", p = [
      part(prism([[-0.21, 0], [0.21, 0], [0.15, 0.07], [-0.15, 0.07]], 2.16), "#8f877b", [0, 0, 0]),
    ];
    for (let k = 0; k < 17; k++) p.push(part(box(0.05, 0.025, 0.3), "#5e4834", [-1.04 + k * 0.13, 0.0825, 0]));
    for (const z of [-0.07, 0.07]) p.push(part(box(2.16, 0.03, 0.022), RAIL, [0, 0.11, z]));
    const wheels = (xs, r) => { for (const x of xs) for (const z of [-0.105, 0.105]) p.push(part(wheel(r, 0.03), red, [x, 0.125 + r, z])); };
    // locomotiva, verso est
    wheels([0.2, 0.36, 0.52], 0.07);
    p.push(part(box(0.62, 0.05, 0.24), red, [0.38, 0.24, 0]));
    p.push(part(cyl(0.1, 0.1, 0.44, 12).rotateZ(Math.PI / 2), black, [0.46, 0.36, 0]));
    p.push(part(cyl(0.108, 0.108, 0.07, 12).rotateZ(Math.PI / 2), "#3b3d42", [0.69, 0.36, 0]));
    p.push(part(cyl(0.035, 0.05, 0.17, 8), black, [0.62, 0.535, 0]));
    p.push(part(cyl(0.065, 0.065, 0.03, 8), black, [0.62, 0.63, 0]));
    p.push(part(cyl(0.045, 0.05, 0.07, 8), "#b8923e", [0.44, 0.49, 0]));
    p.push(part(box(0.03, 0.07, 0.26), red, [0.72, 0.25, 0]));
    p.push(part(box(0.2, 0.3, 0.26), red, [0.14, 0.41, 0]));
    p.push(part(box(0.24, 0.03, 0.3), black, [0.14, 0.575, 0]));
    for (const z of [-0.131, 0.131]) p.push(part(box(0.1, 0.08, 0.004), "#1c1a18", [0.14, 0.47, z]));
    // tender
    wheels([-0.08, -0.22], 0.06);
    p.push(part(box(0.3, 0.2, 0.25), black, [-0.15, 0.335, 0]));
    p.push(part(box(0.26, 0.04, 0.21), "#121212", [-0.15, 0.445, 0]));
    // carrozza
    wheels([-0.52, -0.84], 0.06);
    p.push(part(box(0.5, 0.26, 0.26), "#3f6d50", [-0.68, 0.38, 0]));
    p.push(part(box(0.54, 0.035, 0.29), "#5b5d60", [-0.68, 0.528, 0]));
    for (let k = 0; k < 4; k++) for (const z of [-0.131, 0.131]) {
      p.push(part(box(0.07, 0.08, 0.004), "#e9dfb8", [-0.86 + k * 0.12, 0.42, z]));
    }
    return p;
  },
  // porto: bacino con due moli e l'antemurale, il faro bianco e rosso in testa al molo, la banchina coi
  // magazzini e due barche a vela
  porto() {
    const quay = "#c9b48c", mole = "#b3a385", p = [part(cyl(1.0, 1.0, 0.03, 20), WATER, [0, 0.015, 0])];
    const land = [[-0.885, -0.42], [0.885, -0.42]];
    for (let k = 0; k <= 10; k++) { const f = 1.13 - k * 0.226; land.push([0.98 * Math.sin(f), -0.98 * Math.cos(f)]); }
    p.push(part(slab(land, 0.09), quay, [0, 0, 0]));
    for (const [x, z] of [[-0.42, -0.66], [0.06, -0.68]]) {
      p.push(part(box(0.36, 0.18, 0.22), "#e3d3ad", [x, 0.18, z]));
      p.push(part(gable(0.24, 0.1, 0.38), TERRACOTTA, [x, 0.27, z], Math.PI / 2));
    }
    p.push(part(box(0.12, 0.1, 0.78), mole, [-0.78, 0.05, -0.04]));
    p.push(part(box(0.5, 0.1, 0.12), mole, [-0.59, 0.05, 0.38]));
    p.push(part(box(0.12, 0.1, 0.62), mole, [0.78, 0.05, -0.12]));
    p.push(part(box(0.62, 0.1, 0.12), mole, [0.12, 0.05, 0.64]));
    // faro in testa al molo di levante
    const fx = 0.78, fz = 0.24;
    p.push(part(cyl(0.13, 0.15, 0.1, 10), mole, [fx, 0.1, fz]));
    p.push(part(cyl(0.075, 0.1, 0.78, 10), "#f2eee6", [fx, 0.54, fz]));
    for (const y of [0.4, 0.68]) p.push(part(cyl(0.091, 0.095, 0.09, 10), "#b5372b", [fx, y, fz]));
    p.push(part(cyl(0.12, 0.12, 0.03, 10), "#2e2f33", [fx, 0.945, fz]));
    p.push(part(cyl(0.06, 0.06, 0.1, 8), "#ffd25e", [fx, 1.01, fz]));
    p.push(part(new THREE.ConeGeometry(0.08, 0.1, 8), "#b5372b", [fx, 1.11, fz]));
    // barche a vela
    for (const [x, z, k] of [[-0.25, 0.1, 1], [0.32, -0.12, 0.75]]) {
      p.push(part(box(0.3 * k, 0.06 * k, 0.1 * k), "#7b5534", [x, 0.05, z]));
      p.push(part(cyl(0.008, 0.008, 0.36 * k, 4), "#4a3b2c", [x + 0.02, 0.06 + 0.18 * k, z]));
      const sail = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.17 * k, 0), new THREE.Vector2(0, 0.3 * k)]);
      p.push(part(new THREE.ExtrudeGeometry(sail, { depth: 0.006, bevelEnabled: false }), "#f6f1e4", [x + 0.03, 0.1 * k, z]));
    }
    return p;
  },
  // galleria: il portale in pietra di una galleria nel fianco di un monte, con l'imbocco buio, i muri d'ala
  // e la strada che ne esce verso la camera
  galleria() {
    const portal = "#ddd2bb", p = [];
    // le vette tirate verso nord: il fianco col portale, verso la camera, è meno ripido e prende il sole
    const lean = new THREE.Matrix4().makeShear(0, 0, 0, 0, 0, -0.45);
    const mount = part(new THREE.ConeGeometry(0.95, 1.4, 7).scale(1.15, 1, 0.62).translate(0, 0.7, 0).applyMatrix4(lean),
      "#a39580", [0, 0, -0.22]);
    const side = part(new THREE.ConeGeometry(0.42, 0.95, 6).scale(1, 1, 0.8).translate(0, 0.475, 0).applyMatrix4(lean),
      "#a39580", [0.5, 0, -0.45], 0.3);
    for (const g of [mount, side]) p.push(tint(g, (x, y) => (y < 0.5 ? "#93b05e" : y < 0.95 ? "#d2c6ad" : "#f2eee6")));
    const z0 = 0.42, d = 0.26, zc = z0 - d / 2, spring = 0.27, top = 0.64;
    p.push(part(box(0.11, top, d), portal, [-0.255, top / 2, zc]), part(box(0.11, top, d), portal, [0.255, top / 2, zc]));
    p.push(part(archSpan(-0.2, 0.2, spring, top, d), portal, [0, 0, zc]));
    p.push(part(box(0.66, 0.06, d + 0.04), "#c6b99e", [0, top + 0.03, zc]));
    p.push(part(box(0.4, spring + 0.2, 0.02), "#141210", [0, (spring + 0.2) / 2, z0 - 0.07]));
    for (const sx of [-1, 1]) p.push(part(box(0.34, 0.3, 0.07), portal, [sx * 0.44, 0.15, z0 - 0.12], sx * 0.55));
    p.push(part(box(0.3, 0.02, 0.6), "#5d5955", [0, 0.01, z0 + 0.3]));
    return p;
  },
  // canale: canale navigabile di sbieco tra argini erbosi, con una chiusa a due porte (acqua più alta a monte, a
  // ovest), la casa del guardiano, una chiatta e i pioppi sull'argine
  canale() {
    const bank = "#b8a78a", gate = "#5c4330", p = [];
    for (const sz of [-1, 1]) {
      p.push(part(prism([[0.14, 0], [0.38, 0], [0.34, 0.15], [0.14, 0.15]].map(([z, y]) => [sz * z, y]), 2.14), GRASS, [0, 0, 0]));
      p.push(part(box(2.14, 0.15, 0.03), bank, [0, 0.075, sz * 0.135]));
      p.push(part(box(0.66, 0.21, 0.07), "#d2c5a8", [0, 0.105, sz * 0.15]));
    }
    p.push(part(box(0.76, 0.12, 0.25), WATER, [-0.69, 0.06, 0]));
    p.push(part(box(0.62, 0.08, 0.25), WATER, [0, 0.04, 0]));
    p.push(part(box(0.76, 0.045, 0.25), WATER, [0.69, 0.0225, 0]));
    for (const x of [-0.31, 0.31]) {
      p.push(part(box(0.04, 0.2, 0.27), gate, [x, 0.1, 0]));
      for (const z of [-0.24, 0.24]) p.push(part(box(0.3, 0.03, 0.035), gate, [x - 0.15 * Math.sign(x), 0.2, z]));
    }
    p.push(part(box(0.24, 0.2, 0.2), "#e6d3ad", [0.02, 0.1, -0.52]));
    p.push(part(gable(0.24, 0.11, 0.26), TERRACOTTA, [0.02, 0.2, -0.52], Math.PI / 2));
    p.push(part(box(0.34, 0.05, 0.13), "#6b4a30", [0.66, 0.07, 0]));
    p.push(part(box(0.2, 0.05, 0.1), "#c9a46a", [0.64, 0.12, 0]));
    for (const x of [-0.92, -0.62, 0.42, 0.7, 0.96]) {
      p.push(part(cyl(0.015, 0.02, 0.1, 5), "#6b4f35", [x, 0.2, -0.27]));
      p.push(part(new THREE.ConeGeometry(0.06, 0.46, 6), "#4f7a3a", [x, 0.48, -0.27]));
    }
    for (const g of p) g.rotateY(-0.4);           // di sbieco: il canale si allontana verso nord-ovest
    return p;
  },
};

// Raggio orizzontale e altezza di una geometria, in km.
function extent(g) {
  const pos = g.attributes.position;
  let radius = 0, height = 0;
  for (let v = 0; v < pos.count; v++) {
    radius = Math.max(radius, Math.hypot(pos.getX(v), pos.getZ(v)));
    height = Math.max(height, pos.getY(v));
  }
  return { radius, height };
}

// Geometria del tipo kind coi colori nei vertici, ingrandita quanto la tessera permette: fino al raggio MODEL_R
// o all'altezza del segnalino, il primo dei due che si raggiunge, meno un millesimo perché le posizioni in
// float32 non lo superino (così ogni tipo è il più leggibile possibile a camera media); height = altezza,
// radius = massima distanza orizzontale dal centro, in km.
export function wonderGeometry(kind) {
  const g = mergeGeometries(MODELS[kind]());
  const own = extent(g), k = 0.999 * Math.min(MODEL_R / own.radius, PIN_H / own.height);
  g.scale(k, k, k);
  return { geometry: g, ...extent(g) };
}

const ease = p => 1 - (1 - p) ** 3;
const LUMA = "vec3(0.2126, 0.7152, 0.0722)";

// Materiale comune dei modelli: colore nei vertici.
const solidMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true,
  side: THREE.DoubleSide });

// Materiale delle opere perdute: il colore illuminato diventa LOST_GREY con la luminosità che avrebbe il colore del
// vertice (la forma resta leggibile, la tinta è una sola per tutti i tipi e la luce calda del sole non la scalda), con
// un'opacità che scende da LOST_ALPHA_BASE alla base a LOST_ALPHA_TOP in cima, secondo l'attributo level (quota del
// vertice nel modello divisa per l'altezza del tipo). depth = la variante che scrive solo la profondità: disegnata
// prima, lascia alla variante a colori solo la superficie più vicina alla camera, così le facce interne e quelle dietro
// non si sommano in macchie più scure. Restituisce anche le uniformi dell'opacità, lette da look.
function ghostMaterial(depth = false) {
  const material = solidMaterial();
  const alpha = { base: { value: LOST_ALPHA_BASE }, top: { value: LOST_ALPHA_TOP } };
  if (depth) material.colorWrite = false;
  else Object.assign(material, { transparent: true, depthWrite: false, forceSinglePass: true });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { lostGrey: { value: new THREE.Color(LOST_GREY) },
      lostAlphaBase: alpha.base, lostAlphaTop: alpha.top });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float level;\nvarying float vLevel;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLevel = level;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>",
        "#include <common>\nuniform vec3 lostGrey;\nuniform float lostAlphaBase;\nuniform float lostAlphaTop;\nvarying float vLevel;")
      .replace("#include <opaque_fragment>", `outgoingLight = lostGrey * dot(outgoingLight, ${LUMA}) / dot(lostGrey, ${LUMA});
        diffuseColor.a = mix(lostAlphaBase, lostAlphaTop, clamp(vLevel, 0.0, 1.0));
        #include <opaque_fragment>`);
  };
  return { material, alpha };
}

// Quota di ogni vertice della geometria divisa per height, l'altezza del tipo: 0 alla base, 1 in cima.
function levels(geometry, height) {
  const pos = geometry.attributes.position, out = new Float32Array(pos.count);
  for (let v = 0; v < pos.count; v++) out[v] = pos.getY(v) / height;
  return new THREE.BufferAttribute(out, 1);
}

// Abitato di una città visto come rilievo: le case di politics.js, ognuna un blocco alto fino al colmo del tetto,
// in km dal punto della città: [x0, x1, z0, z1, altezza]. TOWN_R: oltre questa distanza dal punto non c'è casa.
const TOWN = HOUSES.map(([x, z, w, h]) => [x - w / 2, x + w / 2, z - w / 2, z + w / 2, h + 0.7 * w]
  .map(v => v * HOUSE_SCALE));
const TOWN_R = Math.max(...TOWN.map(([x0, x1, z0, z1]) => Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1))));

// Larghezza stimata del cartiglio di una città, in pixel: lettere da 13 px del suo carattere, margini e filetto.
const LABEL_CHAR_PX = 7.5, LABEL_PAD_PX = 16;
const labelHalfPx = name => (name.length * LABEL_CHAR_PX + LABEL_PAD_PX) / 2;

// Quota del modello (raggio r, altezza h, grandezza scale, base alla quota y, centro in x, z) nascosta alla camera
// della vista predefinita, a sud con l'inclinazione START_POLAR: su nove punti del fronte del modello (tre colonne
// per tre altezze, a FRONT del raggio verso la camera), quelli per cui covered(x, y, z) è vero.
const FRONT = 0.6;
function hiddenShare(covered, y, r, h, x, z, scale) {
  const front = z + FRONT * r * scale;
  let n = 0;
  for (const dx of [-0.5, 0, 0.5]) {
    for (const f of [0.25, 0.55, 0.85]) if (covered(x + dx * r * scale, y + f * h * scale, front)) n++;
  }
  return n / 9;
}
// Vero se la linea dal punto (x, y, z) verso la camera della vista predefinita passa sotto la superficie
// surface(x, z) entro SIGHT_KM, compreso il punto stesso (un modello sepolto nel rilievo).
function under(surface, x, y, z) {
  const rise = Math.cos(START_POLAR) / Math.sin(START_POLAR);   // km di salita per km verso la camera
  for (let d = 0; d <= SIGHT_KM; d += SIGHT_STEP) if (surface(x, z + d) > y + d * rise) return true;
  return false;
}

// towns = città con name, x, z e hex (cities.json): i loro abitati sono ingombri e coprono ciò che sta dietro, i
// cartigli delle altre tessere coprono ciò che sta sotto (meglio un posto libero che un cartiglio alzato, vedi
// labelLifts; quello della stessa tessera si alza comunque sopra i modelli che coprirebbe);
// relief(x, z, clearing) = quota della superficie (terrain.relief), per non mettere i modelli dove il rilievo o le
// case li coprono; senza, contano solo gli ingombri;
// site(hex, on) = chiamata quando la tessera hex di una meraviglia entra (on) o esce dagli anni delle sue opere.
export function createWonders(scene, grid, top, list, towns = [], relief = null, site = null) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const material = solidMaterial(), ghost = ghostMaterial(), ghostDepth = ghostMaterial(true);
  // Per tipo: mesh, il modello a colori; per i tipi con opere che hanno anni di perdita anche ghost, lo stesso modello
  // grigio e trasparente, e depth, che ne scrive prima la sola profondità e condivide con ghost le matrici. Ogni
  // meraviglia ha un posto in mesh e, se ha anni di perdita, uno in ghost: si disegna in uno dei due, nell'altro ha
  // grandezza zero. ghost e depth si accendono solo con un'opera perduta da mostrare: senza, nessuna chiamata di
  // disegno in più. depth si disegna dopo gli altri oggetti opachi (renderOrder), perché il terreno dietro ci sia
  // già; ghost per primo fra gli oggetti trasparenti. Le opere perdute non fanno ombra.
  const meshes = new Map();
  for (const kind of KINDS) {
    const count = list.filter(w => w.kind === kind).length;
    if (!count) continue;
    const { geometry, height, radius } = wonderGeometry(kind);
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    const m = { mesh, height, radius, geometry, next: 0, ghost: null, depth: null, nextGhost: 0 };
    const lostCount = list.filter(w => w.kind === kind && w.lost.length).length;
    if (lostCount) {
      geometry.setAttribute("level", levels(geometry, height));
      m.ghost = new THREE.InstancedMesh(geometry, ghost.material, lostCount);
      m.depth = new THREE.InstancedMesh(geometry, ghostDepth.material, lostCount);
      m.depth.instanceMatrix = m.ghost.instanceMatrix;
      m.depth.renderOrder = 1;
      m.ghost.renderOrder = -1;
      m.ghost.receiveShadow = true;
      for (const g of [m.ghost, m.depth]) {
        g.frustumCulled = false;
        g.visible = false;
        scene.add(g);
      }
    }
    meshes.set(kind, m);
  }
  // Una voce per meraviglia, nello stesso ordine di list: tipo, posto nel suo InstancedMesh, punto, grandezza.
  // Le tessere si sistemano nell'ordine della loro prima meraviglia; una tessera con più opere le sistema tutte
  // insieme con layoutTile, e ognuna ha quel posto fin dal suo anno.
  const obstacles = towns.map(c => ({ x: c.x, z: c.z }));
  const townTop = towns.map(c => (c.hex >= 0 ? top(c.hex) : 0));
  // quota degli abitati nel punto (x, z), fra quelli delle città di ks
  const townAt = (ks, px, pz) => ks.reduce((y, k) => {
    const u = px - towns[k].x, v = pz - towns[k].z;
    for (const [x0, x1, z0, z1, h] of TOWN) if (u > x0 && u < x1 && v > z0 && v < z1) y = Math.max(y, townTop[k] + h);
    return y;
  }, 0);
  // Vero se il cartiglio di una delle città di ks copre il punto (x, y, z) alla camera media della vista predefinita,
  // in una finestra alta VIEW_H (la stessa disposizione su ogni schermo): il cartiglio sta sopra la plancia, a LABEL_Y
  // dal punto della città, e misura gli stessi pixel a ogni distanza. up(y, z) = quanto il punto sta in alto sullo
  // schermo, in km.
  const kmPerPx = 2 * MEDIUM_KM * Math.tan(FOV / 2 * Math.PI / 180) / VIEW_H;
  const sp = Math.sin(START_POLAR), cp = Math.cos(START_POLAR), up = (y, z) => y * sp - z * cp;
  const labelOver = (ks, px, py, pz) => ks.some(k => {
    const c = towns[k], v = up(townTop[k] + LABEL_Y, c.z);
    return Math.abs(px - c.x) < labelHalfPx(c.name) * kmPerPx && Math.abs(up(py, pz) - v) < LABEL_H / 2 * kmPerPx;
  });
  // at = avanzamento scritto nelle matrici (come progress di write), lost = disegnata grigia in ghost.
  const items = list.map(w => ({ w, m: meshes.get(w.kind), y: top(w.hex), rise: null, at: null, lost: false }));
  for (const item of items) {
    item.slot = item.m.next++;
    item.ghostSlot = item.w.lost.length ? item.m.nextGhost++ : null;
  }
  const byHex = new Map();
  for (const item of items) byHex.set(item.w.hex, [...(byHex.get(item.w.hex) ?? []), item]);
  for (const [hex, group] of byHex) {
    const [cx, cz] = grid.center(hex);
    const close = towns.map((c, k) => k)
      .filter(k => Math.hypot(towns[k].x - cx, towns[k].z - cz) < SIGHT_KM + 2 * TOWN_R + 5);
    const others = close.filter(k => towns[k].hex !== hex);
    const hidden = relief && ((k, x, z, scale) => {
      const { y, m } = group[k], clearing = { i: hex, x, z, r: m.radius * scale };
      const share = covered => hiddenShare(covered, y, m.radius, m.height, x, z, scale);
      return {
        relief: share((px, py, pz) => under((qx, qz) => relief(qx, qz, clearing), px, py, pz)),
        towns: share((px, py, pz) =>
          under((qx, qz) => townAt(close, qx, qz), px, py, pz) || labelOver(others, px, py, pz)),
      };
    });
    let spots;
    try {
      spots = layoutTile(cx, cz, group.map(i => i.m.radius), obstacles, hidden);
    } catch (e) {
      throw new Error(`tessera ${hex}: ${e.message}`);
    }
    group.forEach((item, k) => {
      Object.assign(item, spots[k]);
      obstacles.push({ x: item.x, z: item.z });
    });
  }
  let shown = 0;              // meraviglie con anno ≤ t: le prime shown di list
  let shownT = -Infinity;     // data mostrata
  // Tessere in ordine di prima meraviglia, con l'indice in list della prima: la tessera è nei suoi anni da quando
  // shown lo supera.
  const firsts = [...byHex].map(([hex, group]) => [hex, items.indexOf(group[0])]);
  let sitesUpTo = 0;
  function sites(k) {
    if (!site || k === sitesUpTo) return;
    for (const [hex, first] of firsts) if ((first < k) !== (first < sitesUpTo)) site(hex, first < k);
    sitesUpTo = k;
  }
  const m4 = new THREE.Matrix4(), s4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const touched = new Set(), ghosts = new Set();   // ghosts = meraviglie disegnate grigie e visibili

  // progress null = nascosta; tra 0 e 1 = mentre sale; 1 = al suo posto. La matrice va nel modello a colori o, per
  // un'opera perduta, in quello grigio; l'altro ha grandezza zero.
  function write(item, progress) {
    item.at = progress;
    if (progress === null) m4.copy(zero);
    else {
      const below = item.m.height * item.scale * (1 - ease(progress));
      m4.makeTranslation(item.x, item.y - below, item.z).multiply(s4.makeScale(item.scale, item.scale, item.scale));
    }
    item.m.mesh.setMatrixAt(item.slot, item.lost ? zero : m4);
    touched.add(item.m.mesh);
    if (item.ghostSlot === null) return;
    item.m.ghost.setMatrixAt(item.ghostSlot, item.lost ? m4 : zero);
    touched.add(item.m.ghost);
    if (item.lost && progress !== null) ghosts.add(item); else ghosts.delete(item);
  }
  // Tinta delle meraviglie mostrate alla data t: grigie e sfumate negli anni in cui l'opera non c'era.
  function paint(t) {
    for (let i = 0; i < shown; i++) {
      const item = items[i], lost = lostAt(item.w, t);
      if (lost !== item.lost) { item.lost = lost; write(item, item.at); }
    }
  }
  function flush() {
    for (const mesh of touched) mesh.instanceMatrix.needsUpdate = true;
    for (const { ghost, depth } of meshes.values()) {
      if (!ghost || !touched.has(ghost)) continue;
      ghost.visible = depth.visible = [...ghosts].some(i => i.m.ghost === ghost);
    }
    touched.clear();
  }

  // Quante meraviglie hanno anno ≤ t.
  function upTo(t) {
    let lo = 0, hi = items.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (items[mid].w.t <= t) lo = mid + 1; else hi = mid; }
    return lo;
  }
  // Si vedono le meraviglie con anno ≤ t, ognuna con la tinta di t; restituisce quante sono. flowing: il tempo
  // sta scorrendo, e quelle appena superate salgono dalla tessera; altrimenti (un salto) ognuna è al suo posto o
  // nascosta, senza animazione.
  function show(t, flowing) {
    const k = upTo(t);
    if (flowing && !still && k > shown) {
      for (let i = shown; i < k; i++) { items[i].rise = 0; write(items[i], 0); }
    } else if (!flowing || k < shown || (still && k !== shown)) {
      for (let i = 0; i < items.length; i++) {
        items[i].rise = null;
        write(items[i], i < k ? 1 : null);
      }
    }
    sites(k);
    shown = k;
    shownT = t;
    paint(t);
    flush();
    return k;
  }

  // Avanza di dtMs le meraviglie che stanno salendo.
  function update(dtMs) {
    for (const item of items) {
      if (item.rise === null) continue;
      item.rise = Math.min(1, item.rise + dtMs / RISE_MS);
      write(item, item.rise);
      if (item.rise >= 1) item.rise = null;
    }
    flush();
  }

  for (const item of items) write(item, null);
  flush();
  // visible = meraviglie mostrate (anche quelle che stanno salendo), rise = avanzamento di quelle che salgono.
  const stats = () => ({ visible: shown, rise: items.filter(i => i.rise !== null).map(i => i.rise) });
  // Id delle meraviglie mostrate e grigie alla data mostrata.
  const lost = () => items.slice(0, shown).filter(i => lostAt(i.w, shownT)).map(i => i.w.id);
  // Aspetto del modello della meraviglia id, letto dalle mesh: grey = disegnato nel modello grigio (acceso, con una
  // matrice non nulla nel suo posto), con alpha = [opacità alla base, opacità in cima] date dalle uniformi del
  // materiale al minimo e al massimo dell'attributo level del tipo; {grey: false, alpha: [1, 1]} se è disegnato nel
  // modello a colori; null se non è disegnato.
  const e4 = new THREE.Matrix4();
  const drawn = (mesh, slot) => mesh.visible && (mesh.getMatrixAt(slot, e4), !e4.equals(zero));
  function look(id) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    if (item.ghostSlot !== null && drawn(item.m.ghost, item.ghostSlot)) {
      const level = item.m.geometry.attributes.level, base = ghost.alpha.base.value, top = ghost.alpha.top.value;
      let lo = Infinity, hi = -Infinity;
      for (let v = 0; v < level.count; v++) { lo = Math.min(lo, level.getX(v)); hi = Math.max(hi, level.getX(v)); }
      const at = l => base + (top - base) * THREE.MathUtils.clamp(l, 0, 1);
      return { grey: true, alpha: [at(lo), at(hi)] };
    }
    return drawn(item.m.mesh, item.slot) ? { grey: false, alpha: [1, 1] } : null;
  }
  // Interruttore per le prove: hidden = true toglie dalla plancia il modello della meraviglia id (per leggere il
  // terreno che sta dietro alla stessa data), false lo rimette com'era.
  function hide(id, hidden) {
    const item = items.find(i => i.w.id === id);
    if (!item) return;
    const at = item.at;
    write(item, hidden ? null : at);
    item.at = at;
    flush();
  }
  // Posto di ogni meraviglia: centro e impronta (raggio del modello per la sua grandezza), in km.
  const spots = () => items.map(i => ({ id: i.w.id, x: i.x, z: i.z, r: i.m.radius * i.scale }));

  // Riquadro sullo schermo del modello della meraviglia id, al suo posto, visto da camera in una finestra di
  // widthPx × heightPx: {x, y} il centro, {w, h} i lati, in pixel; null se l'id non c'è.
  const v3 = new THREE.Vector3();
  function screenBox(id, camera, widthPx, heightPx) {
    const pts = screenPoints(id, camera, widthPx, heightPx);
    if (!pts) return null;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }


  // Quota visibile del modello della meraviglia id, al suo posto, visto da camera: i pixel del modello che si vedono
  // diviso quelli che avrebbe se niente lo coprisse. Due disegni fuori schermo con renderer (senza
  // post-produzione), il modello in un colore pieno: uno con la prova di profondità, uno sopra tutto; gli oggetti di
  // hide restano spenti nei due disegni. null se l'id non c'è o il modello non è sullo schermo.
  function seen(id, renderer, scene, camera, hide = []) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y);
    const flat = new THREE.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, side: THREE.DoubleSide });
    const solo = new THREE.Mesh(item.m.geometry, flat);
    const [mesh, slot] = item.lost ? [item.m.ghost, item.ghostSlot] : [item.m.mesh, item.slot];
    mesh.getMatrixAt(slot, solo.matrix);
    solo.matrixAutoUpdate = false;
    solo.renderOrder = 1e6;
    mesh.setMatrixAt(slot, zero);
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(solo);
    const pixels = new Uint8Array(size.x * size.y * 4);
    const count = depth => {
      flat.depthTest = depth;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, size.x, size.y, pixels);
      let k = 0;
      for (let j = 0; j < pixels.length; j += 4) if (pixels[j] > 240 && pixels[j + 1] < 16 && pixels[j + 2] > 240) k++;
      return k;
    };
    const was = hide.map(o => o.visible);
    for (const o of hide) o.visible = false;
    const visible = count(true), whole = count(false);
    hide.forEach((o, k) => { o.visible = was[k]; });
    renderer.setRenderTarget(null);
    scene.remove(solo);
    mesh.setMatrixAt(slot, solo.matrix);
    mesh.instanceMatrix.needsUpdate = true;
    target.dispose();
    flat.dispose();
    return whole ? visible / whole : null;
  }
  // Cartigli da alzare: per ogni città e ogni tessera di meraviglie vicina i cui modelli, alla camera media della
  // vista predefinita, passerebbero sotto il cartiglio a LABEL_Y, la quota sopra il punto della città a cui il
  // cartiglio sta sopra quei modelli con LABEL_MARGIN_PX di spazio: [{k, hex, y}], k = indice in towns.
  function labelLifts() {
    const out = [], halfH = (LABEL_H / 2 + LABEL_MARGIN_PX) * kmPerPx;
    towns.forEach((c, k) => {
      const halfW = (labelHalfPx(c.name) + LABEL_MARGIN_PX) * kmPerPx, v = up(townTop[k] + LABEL_Y, c.z);
      for (const [hex, group] of byHex) {
        let low = Infinity, high = -Infinity;
        for (const item of group) {
          if (Math.abs(item.x - c.x) > halfW + MODEL_R) continue;
          const pos = item.m.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            if (Math.abs(pos.getX(i) * item.scale + item.x - c.x) >= halfW) continue;
            const u = up(pos.getY(i) * item.scale + item.y, pos.getZ(i) * item.scale + item.z);
            low = Math.min(low, u); high = Math.max(high, u);
          }
        }
        if (high > v - halfH && low < v + halfH) out.push({ k, hex, y: (high + halfH + c.z * cp) / sp - townTop[k] });
      }
    });
    return out;
  }

  // Punti del modello della meraviglia id sullo schermo, come screenBox: [[x, y]] in pixel; null se l'id non c'è.
  function screenPoints(id, camera, widthPx, heightPx) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    camera.updateMatrixWorld();
    const pos = item.m.geometry.attributes.position, out = [];
    for (let v = 0; v < pos.count; v++) {
      v3.set(pos.getX(v) * item.scale + item.x, pos.getY(v) * item.scale + item.y, pos.getZ(v) * item.scale + item.z)
        .project(camera);
      out.push([(v3.x + 1) / 2 * widthPx, (1 - v3.y) / 2 * heightPx]);
    }
    return out;
  }
  return { show, update, stats, screenBox, screenPoints, lost, look, hide, spots, seen, labelLifts };
}
