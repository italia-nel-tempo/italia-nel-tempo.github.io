// Meraviglie sulla plancia: il modello proprio dell'opera (wonders/works.js) o quello del suo tipo (wonders/tipi.js), qui
// portato alla grandezza della plancia, messo al suo posto, disegnato e fatto salire nel tempo. Le opere lunghe (strade,
// ferrovie) hanno un tratto simbolico nel loro punto, non un tracciato. Tutti i modelli a colori stanno in una sola
// chiamata di disegno, le opere grigie in altre due; dove il browser non sa disegnare più copie insieme (WEBGL_multi_draw) le
// chiamate sono una per opera, tre per le grigie. Il modello sta nel punto dell'opera o nel posto
// che gli trova placing.js, in un raggio di MODEL_R, e non è più alto del segnalino delle battaglie. La base è piana, alla
// quota più alta del suolo sotto l'impronta (di un traforo, sotto la parte che resta fuori dal monte); da lì uno zoccolo di
// pietra scende fino al suolo.
// Ogni modello ha due forme con la stessa sagoma: la piena da vicino, per poche opere insieme, la semplice da lontano
// (DETAIL); posto, impronta e ingombro sono sempre quelli della forma piena, che però si costruisce solo quando la camera la
// vede da vicino. Per questo posti e misure arrivano già calcolati (planWonders), da wonder-spots.json.
// Quando il tempo, scorrendo, supera l'anno della meraviglia, il modello sale dal suolo in
// RISE_MS; con un salto nel tempo, o con il movimento ridotto, compare senza animazione. Negli anni in cui
// l'opera non c'era (lostAt) il modello resta al suo posto: l'opera tinta del grigio della pietra LOST_GREY e sfumata in
// trasparenza verso la cima, il paesaggio attorno (p.land in wonders/parts.js) e lo zoccolo opachi e coi loro colori.
// Dal suo anno, site(k, true) alza sopra il modello dell'opera k il cartiglio della città che lo coprirebbe; prima di
// quell'anno site(k, false) lo rimette alla sua quota.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PIN_H, PIN_R } from "./battlefx.js";
import { LABEL_Y, LABEL_H } from "./politics.js";
import { COVERED, groundUnder, groupsOf, hiddenShare, inside, MODEL_R, placeWorks, REACH_KM, shapeOf, SPACING_KM, hull, overlap, STEEP_KM } from "./placing.js";
import { FOV, START_POLAR } from "./scene.js";
import { lostAt } from "./marvels.js";
import { SEGNI } from "./wonders/segni.js";
import { createLoader } from "./wonders/loader.js";

export const RISE_MS = 1000;
export const MEDIUM_KM = 80;     // km: camera media, la distanza a cui il pannello porta la camera
// V7.4: la scala della grandezza della tabella (normale 112,5%, complesso 100%, densa 62,5%). Il posto si decide
// sull'ingombro massimo consentito alla grandezza (cilindro raggio scala×MODEL_R, altezza scala×PIN_H), così
// un'opera che riceve il modello non fa muovere le altre. Dentro un complesso la scala è una sola, in km per metro. La camera della scheda sta a MEDIUM_KM×scala, mai sotto 12.
export const GRAND_SCALE = { normale: 1.125, complesso: 1, densa: 0.625 };
export const cameraKm = scala => Math.max(12, MEDIUM_KM * scala);   // scala = quella dell'opera in wonder-spots.json
export const LOST_GREY = "#8c877d";   // pietra spenta: la tinta delle opere negli anni in cui non c'erano
export const LOST_ALPHA_BASE = 0.85;  // opacità di un'opera perduta alla base del modello
export const LOST_ALPHA_TOP = 0.35;   // opacità di un'opera perduta in cima al modello: in mezzo cresce con la quota
const PENDING_M = 40;            // m: raggio in pianta contato, nella scala di un complesso, per un membro senza modello
export const LIFT = 0.02;               // km: la base sta di tanto sopra il punto più alto del suolo sotto l'impronta
const FOOT_DEEP = 0.05;          // km: lo zoccolo entra di tanto nel suolo
const FOOT_TOP = -0.005;         // km: la cima dello zoccolo sta appena sotto i piani a quota 0 dei modelli, acqua e prati, e non ci si confonde
const VIEW_H = 720;              // pixel: altezza di finestra di riferimento per la misura dei cartigli
const OUTLINE_DIGITS = 3;        // cifre dopo la virgola dei contorni delle impronte, in km: un metro (piano V7 §2)
const SIZE_DIGITS = 5;           // cifre significative di scala, raggio e altezza dei modelli: un decimetro
const SPOT_DIGITS = 4;           // cifre di quota (y, low) in km: un decimetro (lo spostamento resta pieno: la prova lo rilegge)
const LABEL_MARGIN_PX = 4;       // pixel: spazio fra un cartiglio alzato e il modello sotto di lui

// Forma piena: per livello di resa (basso, medio, alto) i pixel del lato maggiore sullo schermo oltre i quali un modello la prende e
// quante opere possono averla insieme, le più vicine al centro della vista; la lascia sotto quei pixel divisi per DETAIL_MARGIN.
export const DETAIL = [{ px: 60, most: 3 }, { px: 55, most: 8 }, { px: 55, most: 8 }];
export const DETAIL_MARGIN = 1.15;
const FOOT = "#a8977a";
export const SOIL = "#5f7548";
const SOIL_KM = 0.15;   // zoccolo: pietra sotto il modello, che scendendo di tanto prende il colore del suolo
export const MODEL_PX = 28;      // pixel del lato maggiore oltre i quali un'opera nata chiede il suo modello
export const MODEL_LEAVE_PX = 24;  // sotto questi pixel il modello torna segno (isteresi)
const SIMPLE_SLOTS = 48;         // forme semplici insieme (24 al livello basso): posti fissi nel BatchedMesh, riusati
const SIMPLE_LOW = 24;

// Il registro dei modelli (works.js e tipi.js) serve solo alla preparazione e alle prove in node: la pagina non lo importa
// staticamente, carica il file di un'opera a richiesta. Lo si importa una volta e lo si ricorda.
let REGISTRY = null;
async function registryOf() {
  if (!REGISTRY) {
    const { WORKS, NUOVE } = await import("./wonders/works.js");
    const { TIPI } = await import("./wonders/tipi.js");
    REGISTRY = { WORKS, NUOVE, TIPI, OWN: new Map(Object.entries(WORKS).map(([q, { id }]) => [id, q])) };
  }
  return REGISTRY;
}

// Il modello condiviso di un'opera senza il suo: quello del tipo w.kind, e autostrada per le strade dal Novecento in poi.
export const typeOf = w => (w.kind === "strada" && w.t >= 1900 ? "autostrada" : w.kind);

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

// La forma piena (fine) o semplice di un modello di WORKS o TIPI, alla scala k e girata di giro gradi (work, parts.js);
// userData.land = i suoi tratti di paesaggio.
const RAD = Math.PI / 180;
const formAt = (model, fine, k) => { const g = model(fine)[0].scale(k, k, k); return model.giro ? g.rotateY(model.giro * RAD) : g; };

// Tinta di famiglia di un colore lineare: azzurro se il blu domina, altrimenti il settore di tinta (20 gradi) o grigio se
// poco saturo. Serve a raggruppare i colori di un modello senza fare la media di tutto, che darebbe fango.
function family([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (b > g && b > r && d > 0.02) return "water";
  if (d < 0.12) return "grey";
  let h;
  if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  return "h" + Math.round(h / 20);
}
const hexOf = ([r, g, b]) => "#" + new THREE.Color().setRGB(r, g, b).getHexString();
// Media pesata per area di una lista [area, colore]; null se vuota.
const meanOf = list => {
  if (!list.length) return null;
  const all = list.reduce((n, [a]) => n + a, 0);
  return hexOf([0, 1, 2].map(k => list.reduce((n, [a, c]) => n + a * c[k], 0) / all));
};
// Il gruppo di colore dominante (più area) di un insieme di facce: la media dentro il gruppo, non fra gruppi diversi.
const dominant = groups => {
  let best = null;
  for (const list of groups.values()) {
    const area = list.reduce((n, [a]) => n + a, 0);
    if (!best || area > best.area) best = { area, list };
  }
  return best ? meanOf(best.list) : null;
};

// I colori del segno di un modello, dalla sua forma semplice: wall = il gruppo dominante delle facce ripide dell'opera,
// roof = quello delle facce verso l'alto, ground = il paesaggio (userData.land; in mancanza il bosco e il prato attorno, o la pietra
// della base), water = le facce azzurre, se ci sono. In esadecimale, per wonder-spots.json.
export function signColors(g) {
  const pos = g.attributes.position, col = g.attributes.color, land = g.userData.land ?? [];
  const isLand = v => land.some(([first, n]) => v >= first && v < first + n);
  let height = 0;
  for (let v = 0; v < pos.count; v++) height = Math.max(height, pos.getY(v));
  const steep = new Map(), up = new Map(), ground = [], base = [], water = [], woods = [];
  const add = (map, key, area, c) => { if (!map.has(key)) map.set(key, []); map.get(key).push([area, c]); };
  for (let v = 0; v < pos.count; v += 3) {
    const [a, b, c] = [0, 1, 2].map(q => [pos.getX(v + q), pos.getY(v + q), pos.getZ(v + q)]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const size = Math.hypot(...n); if (size < 1e-9) continue;
    const area = size / 2, ny = n[1] / size;
    const c3 = [0, 1, 2].map(k => (col.getComponent(v, k) + col.getComponent(v + 1, k) + col.getComponent(v + 2, k)) / 3);
    if (isLand(v) && isLand(v + 1) && isLand(v + 2)) { ground.push([area, c3]); continue; }
    const fam = family(c3);
    if (fam === "water") { water.push([area, c3]); continue; }
    if (fam.startsWith("h") && +fam.slice(1) * 20 >= 60 && +fam.slice(1) * 20 <= 140) { woods.push([area, c3]); continue; }   // bosco e prato attorno all'opera
    if (ny > 0.5) {
      add(up, fam, area, c3);
      if (Math.max(a[1], b[1], c[1]) <= 0.15 * height) base.push([area, c3]);
    } else if (ny > -0.5) add(steep, fam, area, c3);
  }
  const areaOf = list => list.reduce((sum, [area]) => sum + area, 0);
  const groundCol = meanOf(ground) ?? meanOf(areaOf(woods) > 0.3 * areaOf(base) ? woods : base) ?? "#a8977a";
  const out = { wall: dominant(steep) ?? "#b3a184", roof: dominant(up) ?? "#9a8a72", ground: groundCol };
  const w = meanOf(water); if (w) out.water = w;
  return out;
}

// Rettangolo minimo che contiene il contorno convesso outline: i lati e l'angolo del lato lungo, ricavati a runtime.
export function minRect(outline) {
  let best = null;
  for (let k = 0; k < outline.length; k++) {
    const [ax, az] = outline[k], [bx, bz] = outline[(k + 1) % outline.length];
    const len = Math.hypot(bx - ax, bz - az); if (len < 1e-9) continue;
    const dx = (bx - ax) / len, dz = (bz - az) / len;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of outline) {
      const u = x * dx + z * dz, v = -x * dz + z * dx;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) best = { area, long: u1 - u0, short: v1 - v0, angle: Math.atan2(-dz, dx) };
  }
  return best ?? { long: 2, short: 2, angle: 0 };
}

// Il segno del genere di m, coi colori del suo modello: allungato sul rettangolo minimo che contiene l'impronta (l'asse
// lungo del segno sul lato lungo), girato col suo angolo, e ridotto quanto basta perché l'ingombro stia dentro
// l'impronta allargata del 10%. Per torri, cupole e anfiteatri tondi l'angolo non conta.
export function signGeometry(m) {
  const g = SEGNI[m.kind](m.colors), pos = g.attributes.position;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let v = 0; v < pos.count; v++) {
    x0 = Math.min(x0, pos.getX(v)); x1 = Math.max(x1, pos.getX(v));
    z0 = Math.min(z0, pos.getZ(v)); z1 = Math.max(z1, pos.getZ(v));
  }
  g.translate(-(x0 + x1) / 2, 0, -(z0 + z1) / 2).scale(2 / (x1 - x0), 1, 2 / (z1 - z0));
  const rect = minRect(m.outline);
  g.scale(rect.long / 2, m.height, rect.short / 2).rotateY(rect.angle);
  const cx = m.outline.reduce((n, p) => n + p[0], 0) / m.outline.length, cz = m.outline.reduce((n, p) => n + p[1], 0) / m.outline.length;
  const ring = m.outline.map(([x, z]) => [cx + (x - cx) * 1.1, cz + (z - cz) * 1.1]);
  const fits = s => {
    for (let v = 0; v < pos.count; v++) if (!inside(ring, pos.getX(v) * s, pos.getZ(v) * s)) return false;
    return true;
  };
  let lo = 0, hi = 1;
  if (fits(1)) lo = 1;
  else for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
  // il vincolo è sull'ingombro in pianta: l'altezza resta quella del modello, così il segno resta leggibile e la sfumatura
  // delle perdute arriva in cima; un millesimo di margine perché le posizioni in float32 non escano dal contorno
  g.scale(lo * 0.999, 1, lo * 0.999);
  g.computeVertexNormals();
  return g;
}

// La scala che porta la più grande delle due forme di model al raggio MODEL_R o all'altezza del segnalino, il primo dei due
// che si raggiunge, meno un millesimo perché le posizioni in float32 non lo superino (così ogni modello è il più leggibile
// possibile a camera media).
function scaleOf(model) {
  const [a, b] = [true, false].map(fine => extent(formAt(model, fine, 1)));
  return 0.999 * Math.min(MODEL_R / Math.max(a.radius, b.radius), PIN_H / Math.max(a.height, b.height));
}

// Geometria del modello dell'opera q (o del tipo kind) coi colori nei vertici, nella forma piena (fine) o semplice;
// height = altezza, radius = massima distanza orizzontale dal centro, in km. Per la preparazione e le prove in node.
export async function wonderGeometry(q, kind, fine = true) {
  const { WORKS, TIPI } = await registryOf();
  const model = WORKS[q] ?? TIPI[kind], geometry = formAt(model, fine, scaleOf(model));
  return { geometry, ...extent(geometry) };
}

// Posti e misure delle opere, senza ciò che si disegna: è il contenuto di wonder-spots.json. ground = suolo
// (placing.groundOf); list = opere in ordine di anno; towns = città con name, x, z e houses, le loro case (politics.housesOf): gli
// abitati non si spostano e i modelli non li coprono né ne sono coperti; battles = quelle col segnalino sulla plancia: i modelli
// gli fanno posto. Restituisce {models, works, lifts}:
// models = chiave del modello (l'opera di WORKS, o il tipo) -> k, la sua scala; radius e height, raggio e altezza in km; outline, il
// contorno dell'impronta; mouth, quello di ciò che di un traforo resta fuori dal versante, o null; fine e land, i vertici della
// forma piena e quelli del suo paesaggio, 0 se non ha più vertici della semplice; plain, i vertici della forma semplice;
// kind, il genere del segno; colors, i colori del segno (wall, roof, ground, water) dalla
// forma semplice;
// works = id -> posto sulla plancia: x, y, z della base, low = suolo più basso sotto l'impronta, moved, why e by come in
// placing.placeWorks (by = id dell'opera vicina), key = la chiave del modello in models;
// lifts = [[città, opera, y]], i cartigli da alzare (labelLifts).
// list = tutte le opere della tabella (in ordine di anno), coi campi grandezza, complesso, pronta e langs;
// complessi = mappa nome -> [{id, est, nord}] (metri dal centro del gruppo, tables/complessi.csv). Un complesso
// conta come una sola opera nei posti (uno zoccolo solo), i membri stanno nelle posizioni reciproche vere. Se i modelli dei
// membri hanno un giro, gira tutto il gruppo: anche le posizioni, dello stesso angolo.
// Precedenza: prima i complessi, poi le opere più note (edizioni di Wikipedia).
export async function planWonders(ground, list, towns = [], battles = [], complessi = new Map()) {
  const { WORKS, NUOVE, TIPI, OWN } = await registryOf();
  const keyOf = w => OWN.get(w.id) ?? typeOf(w);
  const ready = w => w.pronta !== false && !!(WORKS[keyOf(w)] ?? TIPI[typeOf(w)]);
  const scala = w => GRAND_SCALE[w.grandezza] ?? 1;
  const models = {}, forms = new Map();              // forms = chiave -> {fine, shape}: la forma piena delle opere pronte
  for (const w of list) {
    if (!ready(w)) continue;
    const key = keyOf(w), model = WORKS[key] ?? TIPI[key];
    if (forms.has(key)) continue;
    const k = scaleOf(model), fine = formAt(model, true, k), shape = shapeOf(fine.attributes.position.array, START_POLAR), { count } = fine.attributes.position;
    const plainG = formAt(model, false, k), plain = plainG.attributes.position.count, richer = count > plain;
    forms.set(key, { fine, shape });
    models[key] = { k, ...extent(fine), outline: shape.outline.map(p => p.map(v => Number(v.toFixed(OUTLINE_DIGITS))))
        .filter(([x, z], i, all) => { const [a, b] = all.at(i - 1); return x !== a || z !== b; }),
      mouth: model.mouth?.map(p => p.map(v => v * k)) ?? null,
      fine: richer ? count : 0, land: richer ? fine.userData.land.reduce((n, [, many]) => n + many, 0) : 0, plain, colors: signColors(plainG),
      foot: (model.foot ? model.foot()[0] : footGeometry(shape.outline, 1, model.soil ?? SOIL)).attributes.position.count,
      kind: w.kind };
  }
  // Le sagome dei posti (V7.4): le opere di NUOVE e quelle senza modello usano il provvisorio del loro tipo (provvisori.js,
  // solo preparazione), le altre la sagoma vera. Così un modello che arriva non fa muovere nessuno: se tocca un vicino si
  // riduce lui (più sotto).
  // Niente unione delle sagome del tipo: gonfierebbe tutto e toglierebbe posti. Il complesso è l'unione delle sagome dei
  // membri nelle posizioni reciproche vere; il suo punto è il centro del gruppo.
  const byId = new Map(list.map(w => [w.id, w]));
  const { PROVVISORI } = await import("./wonders/provvisori.js");
  const prov = new Map();
  const workShape = async (w, s, dx = 0, dz = 0) => {
    const key = `${w.id}:${s}:${dx}:${dz}`;
    if (!prov.has(key)) {
      const g = ready(w) && !NUOVE[keyOf(w)] ? forms.get(keyOf(w)).fine.clone() : PROVVISORI[typeOf(w)]();
      g.scale(s, s, s).translate(dx, 0, dz);
      prov.set(key, shapeOf(g.attributes.position.array, START_POLAR));
    }
    return prov.get(key);
  };
  // Unione conservativa delle sagome dei membri di un complesso: tutte le celle di ogni membro, già nella sua posizione
  // vera rispetto al centro, anche quelle che un altro membro nasconderebbe, allargate di un'altra cella. Il margine in
  // più copre l'arrotondamento della distanza fra i centri: così nessun membro tocca un'opera fuori dal gruppo nemmeno
  // alla vista della sua scheda, che misura la distanza fra i membri singoli, non fra i centri dei gruppi.
  const unionOf = shapes => {
    const cells = new Set(), front = [], ring = [];
    for (const shape of shapes) {
      for (const k of shape.cells) for (const d of [0, 1024, -1024, 1, -1, 1025, 1023, -1025, -1023]) cells.add(k + d);
      for (const p of shape.front) front.push(p);
      for (const [x, z] of shape.outline) ring.push([x, z]);
    }
    return { outline: hull(ring), front, cells };
  };
  // Scala di un membro in un gruppo a metre km per metro.
  const memberScale = (w, metre) => ready(w) ? metre / models[keyOf(w)].k : metre * PENDING_M / MODEL_R;
  const entries = [], memberOf = new Map();
  for (const [name, mapped] of complessi) {
    const ws = mapped.map(m => byId.get(m.id)).filter(Boolean);
    if (!ws.length) continue;
    const turns = new Set(ws.filter(ready).map(w => WORKS[keyOf(w)]?.giro ?? 0));
    if (turns.size > 1) throw new Error(`${name}: i modelli del gruppo hanno giri diversi`);
    const a = ([...turns][0] ?? 0) * RAD, members = mapped.map(({ id, est, nord }) =>
      ({ id, est: est * Math.cos(a) - nord * Math.sin(a), nord: est * Math.sin(a) + nord * Math.cos(a) }));
    const s = GRAND_SCALE.complesso;
    // Dentro il gruppo una scala sola, km per metro: opere e distanze fra loro in proporzione vera, e il gruppo intero sta
    // nel raggio di un'opera sola. Un membro senza modello conta PENDING_M di raggio.
    const reach = members.map(m => {
      const w = byId.get(m.id), f = w && ready(w) ? models[keyOf(w)] : null;
      return Math.hypot(m.est, m.nord) + (f ? f.radius / f.k : PENDING_M);
    });
    const metre = ws.length > 1 ? 0.999 * s * MODEL_R / Math.max(...reach) : null;
    const shapes = await Promise.all(members.map(m => workShape(byId.get(m.id), s, m.est / 1000, -m.nord / 1000)));
    const x = ws.reduce((n, w) => n + w.x, 0) / ws.length, z = ws.reduce((n, w) => n + w.z, 0) / ws.length;
    entries.push({ x, z, shape: unionOf(shapes), bridge: false, mouth: null, ids: ws.map(w => w.id), offsets: members, head: members[0].id, metre });
    for (const w of ws) memberOf.set(w.id, entries.length - 1);
  }
  for (const w of list) if (!memberOf.has(w.id)) {
    entries.push({ x: w.x, z: w.z, shape: await workShape(w, scala(w)), bridge: w.kind === "ponte",
      mouth: ready(w) ? models[keyOf(w)].mouth?.map(p => p.map(v => v * scala(w))) : null, ids: [w.id], holds: !(ready(w) && NUOVE[keyOf(w)]) });   // holds: la sagoma è quella vera; il portale alla scala della grandezza, come la sagoma
    memberOf.set(w.id, entries.length - 1);
  }
  // Le opere più note contano di più quando due si contendono un posto: da 1 a 3, secondo le edizioni di Wikipedia.
  for (const e of entries) e.weight = Math.min(3, Math.max(1, Math.max(...e.ids.map(id => byId.get(id).langs ?? 0)) / 30));
  const order = entries.map((_, k) => k).sort((a, b) => {
    const ea = entries[a], eb = entries[b];
    const ga = ea.ids.length > 1 ? 0 : 1, gb = eb.ids.length > 1 ? 0 : 1;
    const la = Math.max(...ea.ids.map(id => byId.get(id).langs ?? 0)), lb = Math.max(...eb.ids.map(id => byId.get(id).langs ?? 0));
    return ga - gb || lb - la || byId.get(ea.ids[0]).t - byId.get(eb.ids[0]).t || ea.ids[0].localeCompare(eb.ids[0]);
  });
  const homes = towns.map(c => ({ x: c.x, y: 0, z: c.z, shape: townShape(c, c.houses) }));
  const placed = placeWorks(order.map(k => entries[k]),
    homes, ground, START_POLAR, battles.map(({ x, z }) => ({ x, z, r: PIN_R })));
  const spotOf = new Map(order.map((k, j) => [k, placed[j]]));
  const works = {};
  for (const w of list) {
    const e = entries[memberOf.get(w.id)], spot = spotOf.get(memberOf.get(w.id));
    const off = e.offsets?.find(m => m.id === w.id);
    const x = spot.x + (off ? off.est * (e.metre ?? 0.001) : 0), z = spot.z - (off ? off.nord * (e.metre ?? 0.001) : 0);
    const by = spot.by === null ? null : entries[order[spot.by]].ids[0];
    works[w.id] = { x, y: Number((spot.y + LIFT).toFixed(SPOT_DIGITS)), z, low: Number(spot.low.toFixed(SPOT_DIGITS)),
      moved: Math.hypot(w.x - x, w.z - z), why: spot.why ?? (off && (w.x !== x || w.z !== z) ? "vicini" : null), by,   // il membro si scosta dagli altri anche se il gruppo sta fermo
      key: ready(w) ? keyOf(w) : typeOf(w), scala: e.metre ? memberScale(w, e.metre) : scala(w), group: e.ids.length > 1 ? e.head : null };
  }
  // La sagoma vera di ogni opera nel suo posto; un modello di NUOVE che ne tocca una fuori dal suo gruppo si riduce del 5% per
  // volta, l'opera meno nota per prima, finché non la tocca più; lo stesso se copre il segnalino di una battaglia.
  const trueShape = (w, s) => {
    const g = ready(w) ? forms.get(keyOf(w)).fine.clone() : PROVVISORI[typeOf(w)]();
    return shapeOf(g.scale(s, s, s).attributes.position.array, START_POLAR);
  };
  const seen = new Map(list.map(w => [w.id, { ...works[w.id], shape: trueShape(w, works[w.id].scala) }]));
  // La base di chi non ha deciso il posto con la propria sagoma sta sul punto più alto del suolo sotto la sua impronta.
  const settle = w => {
    const me = seen.get(w.id), [low, high] = groundUnder(ground, me.shape.outline, me.x, me.z);
    for (const o of [me, works[w.id]]) { o.y = Number((high + LIFT).toFixed(SPOT_DIGITS)); o.low = Number(low.toFixed(SPOT_DIGITS)); }
  };
  // Un gruppo che alle distanze disegnate finisce davanti o dietro le case di una città, o con un membro dietro un monte, si
  // sposta tutto insieme, del meno possibile, dove i suoi membri stanno all'asciutto, in vista, e non toccano né città né altre opere.
  const touches = (o, others) => others.some(b => Math.hypot(b.x - o.x, b.z - o.z) < 8 && (overlap(o, b, START_POLAR) || overlap(b, o, START_POLAR)));
  const around = [];
  for (let i = -24; i <= 24; i++) for (let j = -24; j <= 24; j++) if (Math.hypot(i, j) <= 24) around.push([i / 4, j / 4]);
  around.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  for (const e of entries.filter(e => e.metre)) {
    const mine = e.ids.map(id => seen.get(id)), others = [...homes, ...[...seen].filter(([id]) => !e.ids.includes(id)).map(([, o]) => o)];
    const at = ([dx, dz]) => mine.map(o => {
      const x = o.x + dx, z = o.z + dz, [low, high] = groundUnder(ground, o.shape.outline, x, z);
      return { ...o, x, z, y: high + LIFT, low };
    });
    const behind = o => hiddenShare(ground.surface, o.shape, o.x, o.y, o.z, START_POLAR) > COVERED;
    // i membri stanno scostati dal centro del gruppo: anche loro lontani quanto si deve dalle opere degli altri
    const tight = o => others.some(b => !homes.includes(b) && Math.hypot(b.x - o.x, b.z - o.z) < SPACING_KM);
    if (!mine.some(o => touches(o, homes) || tight(o)) && !at([0, 0]).some(behind)) continue;
    const free = around.find(d => { const all = at(d); return all.every((o, k) => Math.hypot(byId.get(e.ids[k]).x - o.x, byId.get(e.ids[k]).z - o.z) <= REACH_KM && ground.dry(o.x, o.z) && o.y - LIFT - o.low <= STEEP_KM && !touches(o, others) && !tight(o) && !behind(o)); });
    if (!free) throw new Error(`${e.ids[0]}: il gruppo non trova un posto in vista fuori dalle città`);
    at(free).forEach((o, k) => {
      const w = byId.get(e.ids[k]);
      for (const t of [mine[k], works[w.id]]) Object.assign(t, { x: o.x, z: o.z, moved: Math.hypot(w.x - o.x, w.z - o.z), why: "vicini" });
    });
  }
  for (const w of list) if (works[w.id].group || (ready(w) && NUOVE[keyOf(w)])) settle(w);
  const fresh = list.filter(w => ready(w) && NUOVE[keyOf(w)]).sort((a, b) => (a.langs ?? 0) - (b.langs ?? 0) || a.id.localeCompare(b.id));
  for (const w of fresh) {
    const me = seen.get(w.id), others = [...seen].filter(([id, o]) => id !== w.id && !(me.group && o.group === me.group) && Math.hypot(o.x - me.x, o.z - me.z) < 8).map(([, o]) => o).concat(homes.filter(o => Math.hypot(o.x - me.x, o.z - me.z) < 8));
    const full = { ...me }, all = [...homes, ...[...seen].filter(([id]) => id !== w.id).map(([, o]) => o)];
    const pinned = o => battles.some(b => inside(o.shape.outline, b.x - o.x, b.z - o.z, PIN_R));
    const shrink = most => {
      while (touches(me, others) || pinned(me)) {
        if (me.scala * 0.95 < most) return false;
        me.scala *= 0.95;
        me.shape = trueShape(w, me.scala);
        settle(w);
      }
      return true;
    };
    // Chi si ridurrebbe di oltre un quinto si sposta del meno possibile, a grandezza piena o, se non c'è posto, ridotto fino a un quinto.
    if (!shrink(me.group ? 0 : full.scala * 0.8)) {
      const at = (one, [dx, dz]) => {
        const x = full.x + dx, z = full.z + dz, [low, high] = groundUnder(ground, one.shape.outline, x, z);
        return { ...one, x, z, y: high + LIFT, low };
      };
      const fits = o => Math.hypot(w.x - o.x, w.z - o.z) <= REACH_KM && ground.dry(o.x, o.z) && o.y - LIFT - o.low <= STEEP_KM
        && all.every(b => Math.hypot(b.x - o.x, b.z - o.z) >= SPACING_KM) && !pinned(o) && !touches(o, all);
      let free = null;
      for (let s = full.scala; !free && s >= full.scala * 0.8; s *= 0.95) {
        const one = s === full.scala ? full : { ...full, scala: s, shape: trueShape(w, s) };
        for (const d of around) { const o = at(one, d); if (fits(o)) { free = o; break; } }
      }
      if (free) {
        Object.assign(me, free);
        Object.assign(works[w.id], { x: me.x, z: me.z, moved: Math.hypot(w.x - me.x, w.z - me.z), why: "vicini" });
        settle(w);
      } else if (!shrink(0.1)) throw new Error(`${w.id}: non sta nel suo posto`);
    }
    works[w.id].scala = me.scala;
  }
  const lifts = labelLifts(list.filter(ready).map(w => ({ id: w.id, ...works[w.id], points: forms.get(keyOf(w)).fine.attributes.position })), towns);
  for (const m of Object.values(models)) for (const key of ["k", "radius", "height"]) m[key] = Number(m[key].toPrecision(SIZE_DIGITS));
  return { models, works, lifts };
}

// Cartigli da alzare: per ogni città e ogni opera vicina di items, {id, x, y, z, points}, il cui modello, alla camera media
// della vista predefinita in una finestra alta VIEW_H, passerebbe sotto il cartiglio a LABEL_Y o a una delle quote a cui lo
// alzano le altre opere: [nome della città, id dell'opera, y], y = la quota sopra la casa centrale della città a cui il
// cartiglio sta sopra quel modello con LABEL_MARGIN_PX di spazio. Il cartiglio sta alla più alta fra le quote delle opere
// già costruite: così non ne copre nessuna in nessun anno.
function labelLifts(items, towns) {
  const kmPerPx = 2 * MEDIUM_KM * Math.tan(FOV / 2 * Math.PI / 180) / VIEW_H, out = [];
  // up(y, z) = quanto il punto sta in alto sullo schermo, in km
  const sp = Math.sin(START_POLAR), cp = Math.cos(START_POLAR), up = (y, z) => y * sp - z * cp;
  const halfH = (LABEL_H / 2 + LABEL_MARGIN_PX) * kmPerPx;
  for (const c of towns) {
    const halfW = (labelHalfPx(c.name) + LABEL_MARGIN_PX) * kmPerPx, base = c.houses[0].y, near = [];
    for (const { id, x, y, z, points } of items) {
      if (Math.abs(x - c.x) > halfW + MODEL_R) continue;
      let low = Infinity, high = -Infinity;
      for (let i = 0; i < points.count; i++) {
        if (Math.abs(points.getX(i) + x - c.x) >= halfW) continue;
        const u = up(points.getY(i) + y, points.getZ(i) + z);
        low = Math.min(low, u); high = Math.max(high, u);
      }
      near.push({ id, low, high, v: high + halfH });   // v = il centro del cartiglio appena sopra il modello
    }
    const heights = [up(base + LABEL_Y, c.z)], covered = new Set();
    for (const v of heights) {   // heights cresce mentre si scorre: una quota nuova può coprire altre opere
      for (const w of near) if (!covered.has(w) && w.high > v - halfH && w.low < v + halfH) { covered.add(w); heights.push(w.v); }
    }
    for (const w of near) if (covered.has(w)) out.push([c.name, w.id, (w.v + c.z * cp) / sp - base]);
  }
  return out;
}

const ease = p => 1 - (1 - p) ** 3;
const LUMA = "vec3(0.2126, 0.7152, 0.0722)";

// [ovest, est, nord, sud] del contorno ring.
const boxOf = ring => [0, 1].flatMap(axis => [Math.min, Math.max].map(f => f(...ring.map(p => p[axis]))));

// Zoccolo di un modello: il contorno convesso ring della sua impronta, che scende di deep km sotto la base, dalla pietra al
// colore soil, ed è chiuso in cima. Le pareti hanno la normale di un pendio di 45 gradi: prendono la luce come il terreno
// attorno, invece di restare in ombra.
function footGeometry(ring, deep, soil) {
  const out = [], levels = [0, -Math.min(deep, SOIL_KM), -deep];
  ring.forEach(([ax, az], k) => {
    const [bx, bz] = ring[(k + 1) % ring.length];
    for (const [high, low] of [levels.slice(0, 2), levels.slice(1)]) {
      if (high > low) out.push(ax, high, az, bx, high, bz, bx, low, bz, ax, high, az, bx, low, bz, ax, low, az);
    }
    if (k > 0 && k < ring.length - 1) out.push(...[ring[0], [bx, bz], [ax, az]].flatMap(([x, z]) => [x, FOOT_TOP, z]));
  });
  const [stone, low] = [FOOT, soil].map(c => new THREE.Color(c).toArray()), share = y => Math.min(1, -y / SOIL_KM);
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(out, 3))
    .setAttribute("color", new THREE.Float32BufferAttribute(out.map((_, k) => stone[k % 3] + (low[k % 3] - stone[k % 3]) * share(out[k - k % 3 + 1])), 3));
  g.computeVertexNormals();
  const { normal } = g.attributes;
  for (let k = 0; k < normal.count; k++) if (normal.getY(k) < 0.5) normal.setXYZ(k, normal.getX(k) * Math.SQRT1_2, Math.SQRT1_2, normal.getZ(k) * Math.SQRT1_2);
  return g;
}

// Materiale comune dei modelli: colore nei vertici; le facce sono piane perché hanno la normale del triangolo.
const solidMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });

// Materiale delle opere perdute: il colore illuminato diventa LOST_GREY con la luminosità che avrebbe il colore del
// vertice (la forma resta leggibile, la tinta è una sola per tutti i tipi e la luce calda del sole non la scalda), con
// un'opacità che scende da LOST_ALPHA_BASE alla base a LOST_ALPHA_TOP in cima, secondo l'attributo level (quota del
// vertice nel modello divisa per la sua altezza). depth = la variante che scrive solo la profondità: disegnata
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

// I vertici di geometry nei tratti ranges, [[primo, quanti], …], o fuori da quelli (outside): una geometria con gli stessi attributi.
function cutOut(geometry, ranges, outside = false) {
  const out = new THREE.BufferGeometry(), chosen = [];
  for (let v = 0; v < geometry.attributes.position.count; v++) if (ranges.some(([first, n]) => v >= first && v < first + n) !== outside) chosen.push(v);
  for (const [name, { array, itemSize }] of Object.entries(geometry.attributes)) {
    out.setAttribute(name, new THREE.Float32BufferAttribute(chosen.flatMap(v => [...array.subarray(v * itemSize, (v + 1) * itemSize)]), itemSize));
  }
  return out;
}

// Quota di ogni vertice della geometria divisa per height, l'altezza del modello: 0 alla base, 1 in cima.
function levels(geometry, height) {
  const pos = geometry.attributes.position, out = new Float32Array(pos.count);
  for (let v = 0; v < pos.count; v++) out[v] = pos.getY(v) / height;
  return new THREE.BufferAttribute(out, 1);
}

// Una chiamata di disegno sola per instances copie di geometrie diverse, con gli stessi attributi e in tutto vertices vertici.
// Le copie fuori dalla vista non si disegnano.
function batch(instances, vertices, material) {
  const mesh = new THREE.BatchedMesh(instances, vertices, 0, material);
  mesh.frustumCulled = false;
  mesh.sortObjects = false;
  return mesh;
}

// Sagoma dell'abitato di una città per placing.js: ogni casa di houses (politics.housesOf) è un blocco alto fino al colmo
// del tetto; le quote sono quelle vere, dal mare.
export function townShape(c, houses) {
  return shapeOf(houses.flatMap(h => [...new THREE.BoxGeometry(h.w, h.wall + h.roof, h.w).toNonIndexed()
    .translate(h.x - c.x, h.y + (h.wall + h.roof) / 2, h.z - c.z).attributes.position.array]), START_POLAR);
}

// Larghezza stimata del cartiglio di una città, in pixel: lettere da 13 px del suo carattere, margini e filetto.
const LABEL_CHAR_PX = 7.5, LABEL_PAD_PX = 16;
const labelHalfPx = name => (name.length * LABEL_CHAR_PX + LABEL_PAD_PX) / 2;

// scene = scena di three; ground, list, towns e battles come in planWonders; site(k, on) = chiamata quando l'opera k di list entra
// (on) o esce dai suoi anni; plan = posti e misure di wonder-spots.json (obbligatorio: la pagina non calcola i modelli all'apertura);
// later(job) = esegue job quando la pagina ha un momento libero: una forma piena si costruisce lì, una alla volta.
// load(file, attempt) = chiede il modulo di un modello: di default import() col nome relativo (passa dalla importmap di index.html,
// che dà il numero di versione); dopo un errore si riprova con un indirizzo diverso (attempt in coda), che il browser non ricorda.
// registry = mappa chiave -> modello già pronto, per la preparazione e le prove in node: coi modelli tutti presenti si disegna
// come prima, senza richieste. retryMs = attesa fra un tentativo fallito e il seguente.
export function createWonders(scene, ground, list, towns = [], site = null, battles = [], { plan, later = job => job(), load, registry = null, retryMs = 500 } = {}) {
  if (!plan) throw new Error("createWonders: serve plan (wonder-spots.json)");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ghost = ghostMaterial(), ghostDepth = ghostMaterial(true);
  const ask = load ?? ((file, attempt) => import(attempt ? `./${file}?r=${attempt}` : `./${file}`));
  // Un modello per opera con forma propria, uno per tipo per le altre: le misure di plan.models, con box = [ovest, est, nord,
  // sud] dell'impronta. Chi chiede, costruisce e libera il modello è il loader; qui restano solo i dati per disegnarlo.
  // Finché il modello non c'è (state segno) si disegna il segno del genere.
  const models = new Map();
  const modelOf = w => {
    const key = plan.works[w.id].key, sizes = plan.models[key];
    if (!models.has(key)) models.set(key, { ...sizes, key, footCount: sizes.foot, model: null,
      box: boxOf(sizes.outline), slot: -1, plainIds: null, full: null });
    return models.get(key);
  };
  const items = list.map(w => ({ w, m: modelOf(w), ...plan.works[w.id], s: plan.works[w.id].scala ?? 1, rise: null, at: null, lost: false, fine: false, near: !!registry }));
  const fading = items.filter(item => item.w.lost.length);
  const fadingKeys = [...models.values()].filter(m => fading.some(item => item.m === m));
  for (const m of models.values()) {
    m.deep = FOOT_DEEP + Math.max(...items.filter(item => item.m === m).map(({ y, low, s }) => (y - low) / s));
    m.fades = fadingKeys.includes(m);
    m.signFoot = footGeometry(m.outline, m.deep, m.colors?.ground ?? SOIL);   // lo zoccolo del segno prende il suolo del modello
    m.foot = makeFoot(m);
    m.signForm = signGeometry(m);
  }
  // Lo zoccolo del modello: quello suo se il modello lo porta, altrimenti quello di pietra del segno (stesso contorno e
  // profondità), ricostruito solo se il modello chiede un colore di suolo diverso.
  function makeFoot(m) {
    if (m.model?.foot) return m.model.foot()[0].scale(m.k, m.deep, m.k);
    return m.model?.soil && m.model.soil !== SOIL ? footGeometry(m.outline, m.deep, m.model.soil) : m.signFoot;
  }
  // La forma piena o semplice del modello m, alla sua scala; se il modello non c'è ancora, il segno. Si ricorda l'ultima.
  let last = {};
  function formOf(m, fine) {
    const geometry = m.model ? formAt(m.model, fine, m.k) : m.signForm;
    if (last.m !== m || last.fine !== fine || last.geometry !== geometry) last = { m, fine, geometry };
    return geometry;
  }
  // Ciò che si disegna di una forma del modello m: all = tutto, con lo zoccolo; se una sua opera ha anni di perdita, anche land =
  // il paesaggio e lo zoccolo da soli, e work = l'opera da sola.
  function drawn(m, fine) {
    const form = formOf(m, fine), all = mergeGeometries([form, m.foot]);
    if (!m.fades) return { all };
    const land = [...form.userData.land, [form.attributes.position.count, m.foot.attributes.position.count]], work = cutOut(all, land, true);
    return { all, land: cutOut(all, land), work: work.setAttribute("level", levels(work, m.height)) };
  }
  function signDrawn(m) {
    const all = mergeGeometries([m.signForm, m.signFoot]);
    if (!m.fades) return { all };
    const land = [[m.signForm.attributes.position.count, m.signFoot.attributes.position.count]], work = cutOut(all, land, true);
    return { all, land: cutOut(all, land), work: work.setAttribute("level", levels(work, m.height)) };
  }
  // Posti fissi nel BatchedMesh, riservati in partenza e riusati: i segni (uno per chiave, sempre presenti), le forme semplici
  // (SIMPLE_SLOTS, 24 al livello basso), le piene (rooms, quante se ne vedono insieme). Chi ha anni di perdita ha posti suoi per
  // il paesaggio e l'opera grigia. Memoria e chiamate di disegno non crescono andando in giro.
  const sum = (all, value) => all.reduce((n, v) => n + value(v), 0), size = g => (g ? g.attributes.position.count : 0);
  const richer = [...models.values()].filter(m => m.fine), fadingFine = fadingKeys.filter(m => m.fine);
  const slotCount = registry ? Math.max(SIMPLE_SLOTS, models.size) : SIMPLE_SLOTS;
  const largestPlain = Math.max(0, ...[...models.values()].map(m => m.plain + m.footCount));
  const largestFull = Math.max(0, ...richer.map(m => m.fine + m.footCount));
  const rooms = Array.from({ length: Math.min(richer.length || 1, Math.max(...DETAIL.map(d => d.most))) }, () => ({ m: null }));
  const solid = batch(items.length,
    sum([...models.values()], m => size(m.signForm) + size(m.signFoot) + (m.fades ? size(m.signFoot) : 0))
    + slotCount * largestPlain + sum(fadingKeys, m => m.plain + m.footCount)
    + rooms.length * largestFull + sum(fadingFine, m => m.land + m.footCount), solidMaterial());
  let grey = null, depth = null;
  if (fading.length) {
    const vertices = sum(fadingKeys, m => size(m.signForm) + m.plain) + sum(fadingFine, m => m.fine - m.land);
    [grey, depth] = [ghost.material, ghostDepth.material].map(material => batch(fading.length, vertices, material));
  }
  const inGrey = (g, reserve) => [grey, depth].map(mesh => mesh.addGeometry(g, reserve))[0];
  const blank = cutOut(mergeGeometries([SEGNI.tempio(), footGeometry([[0, 0], [1, 0], [1, 1]], 0.1, SOIL)]), [[0, 3]]);
  const blankG = blank.clone();                                        // stessa geometria, in più il level delle perdute
  blankG.setAttribute("level", new THREE.BufferAttribute(new Float32Array(3), 1));
  // i segni, fissi; le forme semplici e piene in posti riusabili; i posti delle perdute riservati col blank
  const simpleSlots = Array.from({ length: slotCount }, () => ({ id: solid.addGeometry(blank, largestPlain), m: null }));
  for (const room of rooms) room.all = solid.addGeometry(blank, largestFull);
  for (const m of models.values()) {
    const { all, land, work } = signDrawn(m);
    m.signIds = { all: solid.addGeometry(all), land: land && solid.addGeometry(land), work: work && inGrey(work, size(m.signForm)) };
    if (m.fades) m.plainLand = solid.addGeometry(blank, m.plain + m.footCount), m.plainWork = inGrey(blankG, m.plain);
    if (m.fades && m.fine) m.full = { land: solid.addGeometry(blank, m.land + m.footCount), work: inGrey(blankG, m.fine - m.land) };
  }
  for (const item of items) item.solid = solid.addInstance(item.m.signIds.all);
  scene.add(solid);
  if (grey) {
    for (const item of fading) for (const mesh of [grey, depth]) item.grey = mesh.addInstance(item.m.signIds.work);
    depth.renderOrder = 1;
    grey.renderOrder = -1;
    for (const mesh of [grey, depth]) { mesh.visible = false; scene.add(mesh); }
  }
  // Il caricatore decide chi vuole il modello, chi lo chiede, chi lo costruisce nei momenti liberi e chi si libera oltre
  // il tetto (loader.js, puro). Qui si disegna e basta: build posa la forma semplice in un posto libero, free la toglie.
  // Col registry (preparazione e prove node) i modelli sono pronti in partenza: load sincrono e costruzioni subito.
  // Il modulo di un modello prende il nome dall'opera che ne ha uno proprio (chiave = elemento di Wikidata), o dal tipo.
  const named = new Map(Object.entries(plan.works).map(([id, { key }]) => [key, id]));
  const fileOf = key => /^Q\d+$/.test(key) ? `wonders/opere/${named.get(key)}.js` : `wonders/tipi/${key}.js`;
  const loader = createLoader({
    most: registry ? slotCount : SIMPLE_SLOTS,
    load: registry ? key => registry[key] : (key, attempt) => ask(fileOf(key), attempt).then(mod => mod.default),
    build: (key, model) => arrive(key, model),
    free: key => release(key),
    later: registry ? job => job() : later,
    retryMs,
  });
  // Il modello key è arrivato (module = la sua funzione): lo zoccolo giusto, la forma semplice in un posto libero (il
  // loader ha già liberato le eccedenze), e si ridisegnano le sue opere.
  function arrive(key, model) {
    const m = models.get(key);
    m.model = model;
    m.foot = makeFoot(m);
    const slot = simpleSlots.find(s => !s.m);
    slot.m = m; m.slot = simpleSlots.indexOf(slot);
    const { all, land, work } = drawn(m, false);
    solid.setGeometryAt(slot.id, all);
    m.plainIds = { all: slot.id, land: null, work: null };
    if (m.fades) {
      solid.setGeometryAt(m.plainLand, land); m.plainIds.land = m.plainLand;
      for (const mesh of [grey, depth]) mesh.setGeometryAt(m.plainWork, work);
      m.plainIds.work = m.plainWork;
    }
    for (const item of items) if (item.m === m) write(item, item.at);
    if (lastView) setCamera(lastView.camera, lastView.heightPx, lastView.level);   // ricalcola le forme piene col modello appena arrivato
    else complete();
  }
  // Il loader libera key: il posto della forma semplice e l'eventuale forma piena tornano liberi, le opere tornano segno.
  // Il modulo resta ricordato dal loader: a rivederle si ricostruiscono senza rete.
  function release(key) {
    const m = models.get(key);
    if (m.slot < 0) return;
    simpleSlots[m.slot].m = null;
    m.slot = -1; m.plainIds = null;
    const room = roomOf(m); if (room) room.m = null;
    for (const item of items) if (item.m === m) { item.fine = false; write(item, item.at); }
  }
  // Prima opera del gruppo che la scheda mostra insieme (placing.groupsOf), per ogni opera.
  const order = new Map(items.map((item, k) => [item.w.id, k]));
  const groups = groupsOf(list.map(w => w.hex), items.map(({ by }) => ({ by: by === null ? null : order.get(by) })));
  // I membri di un complesso stanno insieme nella scheda, anche se le loro tessere o i loro spostamenti differiscono.
  const comp = new Map();
  list.forEach((w, k) => { if (w.complesso) (comp.get(w.complesso) ?? comp.set(w.complesso, []).get(w.complesso)).push(k); });
  for (const ks of comp.values()) {
    const roots = new Set(ks.map(k => groups[k])), root = Math.min(...roots);
    groups.forEach((g, k) => { if (roots.has(g)) groups[k] = root; });
  }
  let shown = 0;              // meraviglie con anno ≤ t: le prime shown di list
  let shownT = -Infinity;     // data mostrata
  let sitesUpTo = 0;
  function sites(k) {
    if (site) for (let i = Math.min(k, sitesUpTo); i < Math.max(k, sitesUpTo); i++) site(i, i < k);
    sitesUpTo = k;
  }
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sv = new THREE.Vector3(), ghosts = new Set();   // ghosts = meraviglie disegnate grigie e visibili

  // Campo di una battaglia in scena, area = {x, z, r} in km: k = quanto è libero, da 0 (le opere ci sono tutte) a 1 (nessuna).
  let field = null;
  const inField = ({ x, z, m }) => field !== null && Math.hypot(x - field.x, z - field.z) < field.r + m.radius;
  function clear(area, k) {
    if (k === (field?.k ?? 0) && (!field || (field.x === area.x && field.z === area.z))) return;
    field = { ...area, k };
    for (const item of items) if (inField(item)) write(item, item.at);
    if (!k) field = null;
    flush();
  }

  // progress null = nascosta; tra 0 e 1 = mentre sale; 1 = al suo posto. Quelle nel campo di una battaglia in scena rientrano nel
  // suolo (clear). Si vede il modello a colori o, per un'opera
  // perduta, il suo paesaggio a colori e l'opera grigia.
  function write(item, progress) {
    item.at = progress;
    const up = inField(item) ? progress * (1 - field.k) : progress, on = progress !== null && (up > 0 || !inField(item)), ghostly = on && item.lost, slots = [[solid, item.solid, on]];
    if (item.grey !== undefined) slots.push([grey, item.grey, ghostly], [depth, item.grey, ghostly]);
    if (on) {
      const below = (item.m.height * item.s + item.y - item.low) * (1 - ease(up));   // da tutto sotto il suolo
      m4.compose(sv.set(item.x, item.y - below, item.z), q0, new THREE.Vector3(item.s, item.s, item.s));   // la scala della grandezza
      dress(item);
    }
    for (const [mesh, slot, seen] of slots) {
      if (seen) mesh.setMatrixAt(slot, m4);
      mesh.setVisibleAt(slot, seen);
    }
    if (ghostly) ghosts.add(item); else ghosts.delete(item);
  }
  // Dà a item le geometrie della sua forma: il modello (pieno o semplice) se è vicino e arrivato, altrimenti il segno; per
  // un'opera perduta, il paesaggio e l'opera grigia.
  function dress(item) {
    const { m } = item, useModel = item.near && m.plainIds;
    const ids = item.fine && useModel && roomOf(m) ? { all: roomOf(m).all, ...m.full } : useModel ? m.plainIds : m.signIds;
    solid.setGeometryIdAt(item.solid, item.lost ? ids.land : ids.all);
    if (item.grey !== undefined) for (const mesh of [grey, depth]) mesh.setGeometryIdAt(item.grey, ids.work);
  }
  // Forma piena (fine) o semplice.
  function setFine(item, fine) {
    if (item.fine === fine) return;
    item.fine = fine;
    dress(item);
  }
  const roomOf = m => rooms.find(room => room.m === m);
  // Costruisce la forma piena del modello m, al posto di quella che non si vede da più tempo.
  function build(m) {
    const { all, land, work } = drawn(m, true), room = rooms.find(room => !wanted.some(item => item.m === room.m));
    room.m = m;
    solid.setGeometryAt(room.all, all);
    if (!m.fades) return;
    solid.setGeometryAt(m.full.land, land);
    for (const mesh of [grey, depth]) mesh.setGeometryAt(m.full.work, work);
  }
  // Le opere da mostrare nella forma piena (wanted) la prendono appena è costruita: la prima che manca si costruisce al primo
  // momento libero, poi si passa alla seguente.
  let wanted = [], waiting = false, lastView = null;
  function complete() {
    for (const item of wanted) if (roomOf(item.m)) setFine(item, true);
    if (waiting || wanted.every(item => item.fine)) return;
    waiting = true;
    later(() => {
      waiting = false;
      const item = wanted.find(item => !item.fine);
      if (!item) return;
      build(item.m);
      complete();
    });
  }
  // Tinta delle meraviglie mostrate alla data t: grigie e sfumate negli anni in cui l'opera non c'era.
  function paint(t) {
    for (let i = 0; i < shown; i++) {
      const item = items[i], lost = lostAt(item.w, t);
      if (lost !== item.lost) { item.lost = lost; write(item, item.at); }
    }
  }
  function flush() {
    if (grey) grey.visible = depth.visible = ghosts.size > 0;
  }

  // Quante meraviglie hanno anno ≤ t.
  function upTo(t) {
    let lo = 0, hi = items.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (items[mid].w.t <= t) lo = mid + 1; else hi = mid; }
    return lo;
  }
  // Si vedono le meraviglie con anno ≤ t, ognuna con la tinta di t; restituisce quante sono. flowing: il tempo
  // sta scorrendo, e quelle appena superate salgono dal suolo; altrimenti (un salto) ognuna è al suo posto o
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

  // Misure sullo schermo, in pixel, della scatola che contiene il modello di item al suo posto, vista da camera in una
  // finestra alta heightPx: tall = altezza, major = lato maggiore; 0 se è fuori dalla vista.
  const corner = new THREE.Vector3();
  function boxPx({ x, y, z, s: sc, m: { box, height } }, camera, heightPx) {
    const [w, e, n, s] = box;
    let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
    for (let k = 0; k < 8; k++) {
      corner.set(x + (k & 1 ? w : e) * sc, y + (k & 2 ? height : 0) * sc, z + (k & 4 ? n : s) * sc).project(camera);
      if (corner.z > 1) return { tall: 0, major: 0 };
      left = Math.min(left, corner.x); right = Math.max(right, corner.x); low = Math.min(low, corner.y); high = Math.max(high, corner.y);
    }
    if (left > 1 || right < -1 || low > 1 || high < -1) return { tall: 0, major: 0 };
    const tall = (high - low) / 2 * heightPx, wide = (right - left) / 2 * heightPx * camera.aspect;
    return { tall, major: Math.max(tall, wide), off: Math.hypot((left + right) * camera.aspect, high + low) };   // off = quanto è lontana dal centro della vista
  }
  // Da vicino (MODEL_PX) un'opera nata vuole il suo modello e lo mostra quando arriva; da lontano (MODEL_LEAVE_PX) torna il
  // segno; un complesso passa tutto insieme, quando ci passa il suo membro più grande. Chi chiedere, costruire e liberare lo
  // decide il loader, con le chiavi delle opere inquadrate e vicine, la più grande sullo schermo per prima. La forma piena alle
  // opere più vicine al centro secondo DETAIL e il livello di resa level; il livello cambia anche il tetto delle forme semplici
  // insieme, senza errori.
  function setCamera(camera, heightPx, level) {
    const { px, most } = DETAIL[level];
    camera.updateMatrixWorld();
    lastView = { camera, heightPx, level };
    const seen = items.filter(item => item.at !== null).map(item => ({ item, ...boxPx(item, camera, heightPx) }));
    const widest = new Map();                             // pixel del membro più grande di ogni complesso
    for (const { item: { group }, major } of seen) if (group) widest.set(group, Math.max(major, widest.get(group) ?? 0));
    for (const { item, major: own } of seen) {
      const was = item.near, major = item.group ? widest.get(item.group) : own;
      if (major > MODEL_PX) item.near = true;
      else if (major < MODEL_LEAVE_PX) item.near = false;
      if (item.near !== was) dress(item);                 // passa dal segno al modello o viceversa
    }
    const near = seen.filter(({ item, tall }) => item.near && tall > 0).sort((a, b) => b.major - a.major);
    const keys = registry ? [...models.keys()] : [...new Set(near.map(({ item }) => item.m.key))];
    loader.setMost(registry ? slotCount : (level === 0 ? SIMPLE_LOW : SIMPLE_SLOTS));
    loader.want(keys);
    wanted = seen.filter(({ item }) => item.near && item.m.plainIds && item.m.fine)
      .filter(({ item, major }) => major * (item.fine ? DETAIL_MARGIN : 1) > px)
      .map(({ item, off }) => ({ item, off: off / (item.fine ? DETAIL_MARGIN : 1) })).sort((a, b) => a.off - b.off).slice(0, most).map(({ item }) => item);
    for (const item of items) if (!wanted.includes(item)) setFine(item, false);
    for (const { m } of wanted) { const room = roomOf(m); if (room) rooms.push(...rooms.splice(rooms.indexOf(room), 1)); }
    complete();
  }

  // Coi modelli del registry (preparazione e prove node), le forme semplici sono pronte in partenza.
  if (registry) loader.want([...models.keys()]);
  for (const item of items) write(item, null);
  flush();
  // visible = meraviglie mostrate (anche quelle che stanno salendo), rise = avanzamento di quelle che salgono.
  const stats = () => ({ visible: shown, rise: items.filter(i => i.rise !== null).map(i => i.rise) });
  // Id delle meraviglie mostrate e grigie alla data mostrata.
  const lost = () => items.slice(0, shown).filter(i => lostAt(i.w, shownT)).map(i => i.w.id);
  // Id delle meraviglie disegnate nella forma piena.
  const detailed = () => items.filter(i => i.fine).map(i => i.w.id);
  // Aspetto dell'opera id, senza il suo paesaggio, letto dalle mesh: grey = disegnata grigia, con alpha = [opacità alla base,
  // opacità in cima] date dalle uniformi del materiale al minimo e al massimo dell'attributo level del modello;
  // {grey: false, alpha: [1, 1]} se è disegnata a colori; null se non è disegnata.
  const seenIn = (mesh, n) => mesh.visible && mesh.getVisibleAt(n);
  function look(id) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    if (item.grey !== undefined && seenIn(grey, item.grey)) {
      const { level } = grey.geometry.attributes, { start, count } = grey.getGeometryRangeAt(grey.getGeometryIdAt(item.grey));
      const base = ghost.alpha.base.value, top = ghost.alpha.top.value;
      let lo = Infinity, hi = -Infinity;
      for (let v = start; v < start + count; v++) { lo = Math.min(lo, level.getX(v)); hi = Math.max(hi, level.getX(v)); }
      const at = l => Number((base + (top - base) * THREE.MathUtils.clamp(l, 0, 1)).toFixed(3));   // l'altezza del posto è arrotondata
      return { grey: true, alpha: [at(lo), at(hi)] };
    }
    return seenIn(solid, item.solid) ? { grey: false, alpha: [1, 1] } : null;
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
  // Posto di ogni meraviglia, in km: centro, quota della base (y) e del suolo più basso sotto l'impronta (low), raggio r, contorno
  // dell'impronta attorno al centro (outline) e, di un traforo, della parte fuori dal versante (mouth, altrimenti null); moved, why e by come in planWonders; group = id della prima opera del gruppo che la
  // scheda mostra insieme.
  const spots = () => items.map((i, k) => ({ id: i.w.id, x: i.x, y: i.y, z: i.z, low: i.low, scala: i.s, r: i.m.radius * i.s,
    outline: i.m.outline.map(p => p.map(v => v * i.s)), mouth: i.m.mouth?.map(p => p.map(v => v * i.s)) ?? null, moved: i.moved, scala: i.s,
    why: i.why, by: i.by, group: items[groups[k]].w.id }));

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
  // diviso quelli che avrebbe se niente lo coprisse. Due disegni fuori schermo con renderer, il modello in un colore
  // pieno: uno con la prova di profondità, uno sopra tutto; gli oggetti di hide, e con
  // alone anche le altre opere dello stesso complesso, restano spenti nei due disegni. null se
  // l'id non c'è o il modello non è sullo schermo.
  function seen(id, renderer, scene, camera, hide = [], alone = false) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y);
    const flat = new THREE.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, side: THREE.DoubleSide });
    const solo = new THREE.Mesh(formOf(item.m, item.fine), flat);
    const slots = item.lost ? [[solid, item.solid], [grey, item.grey], [depth, item.grey]] : [[solid, item.solid]];
    solid.getMatrixAt(item.solid, solo.matrix);
    solo.matrixAutoUpdate = false;
    solo.renderOrder = 1e6;
    const mates = !alone || !item.group ? [] : items.filter(i => i !== item && i.group === item.group)
      .flatMap(i => [solid, grey, depth].map((mesh, n) => [mesh, n ? i.grey : i.solid])).filter(([mesh, slot]) => mesh && slot >= 0 && mesh.getVisibleAt(slot));
    for (const [mesh, slot] of [...slots, ...mates]) mesh.setVisibleAt(slot, false);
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
    const visible = count(true), uncovered = count(false);
    hide.forEach((o, k) => { o.visible = was[k]; });
    renderer.setRenderTarget(null);
    scene.remove(solo);
    for (const [mesh, slot] of [...slots, ...mates]) mesh.setVisibleAt(slot, true);
    target.dispose();
    flat.dispose();
    solo.geometry.dispose();
    return uncovered ? visible / uncovered : null;
  }
  // Cartigli da alzare (planWonders): [{town, work, y}], indici in towns e in list.
  const lifts = () => plan.lifts.map(([name, id, y]) => ({ town: towns.findIndex(c => c.name === name), work: order.get(id), y }));

  // Punti del modello della meraviglia id sullo schermo, come screenBox: [[x, y]] in pixel; null se l'id non c'è.
  function screenPoints(id, camera, widthPx, heightPx) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    camera.updateMatrixWorld();
    const pos = formOf(item.m, true).attributes.position, out = [];
    for (let v = 0; v < pos.count; v++) {
      v3.set(pos.getX(v) * item.s + item.x, pos.getY(v) * item.s + item.y, pos.getZ(v) * item.s + item.z).project(camera);
      out.push([(v3.x + 1) / 2 * widthPx, (1 - v3.y) / 2 * heightPx]);
    }
    return out;
  }
  // ready(id) = il modello dell'opera è costruito e disegnato (non è più il segno); per le prove che misurano il modello.
  const ready = id => { const item = items.find(i => i.w.id === id); return !!item && loader.state(item.m.key) === "modello"; };
  // I contatori del caricatore (richieste, costruzioni, liberazioni, stati, tetto), per le prove e le misure.
  const loaderStats = () => loader.stats();
  return { show, update, setCamera, stats, detailed, screenBox, screenPoints, lost, look, hide, spots, seen, clear, ready, loaderStats, labelLifts: lifts };
}
