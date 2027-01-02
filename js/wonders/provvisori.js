// Volumi provvisori per tipo (V7.4): la forma generale del genere in pietra chiara, per l'anteprima di prova e per le
// prove dei posti. Vive qui solo per la preparazione: la pagina pubblicata non lo importa mai. Quando un'opera riceve il
// suo modello, il provvisorio non si usa più. Base e altezza in km alla scala 1, dentro l'ingombro massimo della plancia
// (raggio MODEL_R 1,4, altezza PIN_H 2,7): i rapporti r/h vengono dai modelli veri dello stesso tipo (misurati), per i
// tipi nuovi da proporzioni credibili (una torre è alta, uno stadio largo). Ogni geometria ha posizione e colore, base a 0.
import * as THREE from "three";

const WALL = "#d8d2c2", ROOF = "#c2b9a6", GROUND = "#cfc8b8";   // pietra chiara, tetto poco più scuro, suolo attorno
const P = [], C = [];                                          // vertici e colori della geometria che si costruisce
const col = new THREE.Color();
function paint(hex) { col.set(hex); return [col.r, col.g, col.b]; }
function tri(a, b, c, rgb) { P.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) C.push(...rgb); }
function box(w, h, d, x, z, hex, y = 0) {                       // blocco col centro in (x, z), base a y
  const rgb = paint(hex), X = [x - w / 2, x + w / 2], Z = [z - d / 2, z + d / 2], Y = [y, y + h];
  const v = (i, j, k) => [X[i], Y[j], Z[k]];
  for (const [a, b, c, d2] of [[v(0,1,0),v(1,1,0),v(1,1,1),v(0,1,1)], [v(0,0,0),v(0,0,1),v(1,0,1),v(1,0,0)],
    [v(0,0,0),v(1,0,0),v(1,1,0),v(0,1,0)], [v(0,0,1),v(0,1,1),v(1,1,1),v(1,0,1)],
    [v(0,0,0),v(0,1,0),v(0,1,1),v(0,0,1)], [v(1,0,0),v(1,0,1),v(1,1,1),v(1,1,0)]]) {
    tri(a, b, c, rgb); tri(a, c, d2, rgb);
  }
}
function cyl(r, h, x, z, hex, seg = 16, y = 0, rTop = r) {      // cilindro (o cono con rTop), base a y
  const rgb = paint(hex);
  for (let k = 0; k < seg; k++) {
    const a = k / seg * 2 * Math.PI, b = (k + 1) / seg * 2 * Math.PI;
    const p = (t, rr, yy) => [x + rr * Math.cos(t), yy, z + rr * Math.sin(t)];
    tri(p(a, r, y), p(b, r, y), p(b, rTop, y + h), rgb); tri(p(a, r, y), p(b, rTop, y + h), p(a, rTop, y + h), rgb);
    tri([x, y + h, z], p(a, rTop, y + h), p(b, rTop, y + h), rgb);
    tri([x, y, z], p(b, r, y), p(a, r, y), rgb);
  }
}
function done() {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P.splice(0), 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C.splice(0), 3));
  g.computeVertexNormals();
  return g;
}
// Le forme per famiglia: chiesa con campanile, torre alta, castello con torri, anfiteatro ad anello, ponte ad archi,
// tempio di colonne, cupola sul tamburo, nuraghe a cono, muro lungo, stadio largo, blocco con tetto.
const forms = {
  chiesa(h, r) { box(r * 1.2, h * 0.55, r * 1.5, 0, 0, WALL); box(r * 1.2, h * 0.12, r * 1.5, 0, 0, ROOF, h * 0.55);
    box(r * 0.3, h, r * 0.3, r * 0.45, -r * 0.55, WALL); box(r * 0.36, h * 0.08, r * 0.36, r * 0.45, -r * 0.55, ROOF, h); },
  torre(h, r) { box(r * 1.1, h, r * 1.1, 0, 0, WALL); box(r * 1.3, h * 0.06, r * 1.3, 0, 0, ROOF, h); },
  castello(h, r) { box(r * 1.3, h * 0.7, r * 1.3, 0, 0, WALL);
    for (const [sx, sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) cyl(r * 0.2, h, sx * r * 0.55, sz * r * 0.55, WALL); },
  anello(h, r) { cyl(r, h, 0, 0, WALL, 24); cyl(r * 0.72, h * 0.55, 0, 0, GROUND, 24); },
  ponte(h, r) { box(r * 1.9, h * 0.3, r * 0.5, 0, 0, WALL, h * 0.7);
    for (const x of [-r * 0.7, 0, r * 0.7]) box(r * 0.22, h * 0.7, r * 0.5, x, 0, WALL); },
  tempio(h, r) { box(r * 1.6, h * 0.15, r * 0.9, 0, 0, WALL);
    for (let k = 0; k < 6; k++) box(r * 0.12, h * 0.6, r * 0.12, -r * 0.65 + k * r * 0.26, 0, WALL, h * 0.15);
    box(r * 1.6, h * 0.25, r * 0.9, 0, 0, ROOF, h * 0.75); },
  cupola(h, r) { cyl(r * 0.8, h * 0.45, 0, 0, WALL, 20); cyl(r * 0.8, h * 0.5, 0, 0, ROOF, 20, h * 0.45, r * 0.1); },
  cono(h, r) { cyl(r, h, 0, 0, WALL, 20, 0, r * 0.25); },
  muro(h, r) { box(r * 1.9, h, r * 0.25, 0, 0, WALL); },
  acquedotto(h, r) { box(r * 1.9, h * 0.3, r * 0.3, 0, 0, WALL, h * 0.7);
    for (let k = 0; k < 5; k++) box(r * 0.2, h * 0.7, r * 0.3, -r * 0.8 + k * r * 0.4, 0, WALL); },
  blocco(h, r) { box(r * 1.5, h * 0.85, r * 1.1, 0, 0, WALL); box(r * 1.55, h * 0.15, r * 1.15, 0, 0, ROOF, h * 0.85); },
  monumento(h, r) { box(r * 1.3, h * 0.12, r * 1.3, 0, 0, WALL); cyl(r * 0.3, h * 0.88, 0, 0, WALL, 12, h * 0.12); },
  arco(h, r) { box(r * 0.5, h, r * 0.6, -r * 0.6, 0, WALL); box(r * 0.5, h, r * 0.6, r * 0.6, 0, WALL);
    box(r * 1.8, h * 0.25, r * 0.6, 0, 0, WALL, h * 0.75); },
  fontana(h, r) { cyl(r, h * 0.2, 0, 0, WALL, 20); cyl(r * 0.15, h * 0.8, 0, 0, WALL, 10, h * 0.2); },
};
// tipo -> [forma, altezza km, raggio km]. Per i tipi con modelli veri: medie generose (non minime, né il massimo assoluto),
// misurate sui modelli pronti alla loro scala (radius quasi sempre 1,40; altezza media fra parentesi): tempio 0,85 (0,81),
// anfiteatro 0,68 (0,65), acquedotto 1,30 (1,22), chiesa 1,65 (1,45; il 2,34 di Superga è un'eccezione; base 1,20 non 1,40:
// la navata rettangolare piena copriva il pendio e il gruppo di Aosta non trovava posto), torre 2,70 (r medio 0,79),
// castello 1,15 (1,11), palazzo 0,40 (0,37), cupola 2,20 (2,02), ponte 0,90 (0,84), diga 1,75 (1,54), porto 0,30 (0,25).
// Per i tipi nuovi proporzioni credibili, dichiarate: una torre è alta, uno stadio largo, un arco raccolto, una rovina bassa.
const MISURE = {
  tempio: ["tempio", 0.85, 1.40], anfiteatro: ["anello", 0.68, 1.40], acquedotto: ["acquedotto", 1.30, 1.40],
  chiesa: ["chiesa", 1.65, 1.20], torre: ["torre", 2.70, 1.00], castello: ["castello", 1.15, 1.40],
  palazzo: ["blocco", 0.40, 1.40], cupola: ["cupola", 2.20, 1.40], ponte: ["ponte", 0.90, 1.40],
  diga: ["muro", 1.75, 1.40], porto: ["blocco", 0.30, 1.3], monastero: ["chiesa", 1.10, 1.2],
  teatro: ["anello", 0.65, 1.4], arco: ["arco", 1.2, 0.9], monumento: ["monumento", 2.0, 0.6],
  "area archeologica": ["tempio", 0.4, 1.4], mausoleo: ["cupola", 1.4, 1.1], stadio: ["anello", 0.55, 1.4],
  stazione: ["blocco", 0.6, 1.3], fontana: ["fontana", 0.9, 0.9], borgo: ["blocco", 0.6, 1.2],
  villa: ["blocco", 0.7, 1.05], nuraghe: ["cono", 1.6, 1.1], mura: ["muro", 0.5, 1.4],
  terme: ["blocco", 0.8, 1.2], edificio: ["blocco", 1.0, 1.2], strada: ["muro", 0.2, 1.4],
  ferrovia: ["muro", 0.2, 1.4], canale: ["muro", 0.2, 1.4], galleria: ["torre", 0.8, 0.5],
};
export const PROVVISORI = Object.fromEntries(Object.entries(MISURE).map(([kind, [form, h, r]]) =>
  [kind, () => { forms[form](h, r); return done(); }]));
