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
import { groupsOf, MODEL_R, placeWorks, shapeOf } from "./placing.js";
import { FOV, START_POLAR } from "./scene.js";
import { lostAt } from "./marvels.js";
import { TIPI } from "./wonders/tipi.js";
import { WORKS } from "./wonders/works.js";

export const RISE_MS = 1000;
export const MEDIUM_KM = 80;     // km: camera media, la distanza a cui il pannello porta la camera
export const LOST_GREY = "#8c877d";   // pietra spenta: la tinta delle opere negli anni in cui non c'erano
export const LOST_ALPHA_BASE = 0.85;  // opacità di un'opera perduta alla base del modello
export const LOST_ALPHA_TOP = 0.35;   // opacità di un'opera perduta in cima al modello: in mezzo cresce con la quota
const LIFT = 0.02;               // km: la base sta di tanto sopra il punto più alto del suolo sotto l'impronta
const FOOT_DEEP = 0.05;          // km: lo zoccolo entra di tanto nel suolo
const VIEW_H = 720;              // pixel: altezza di finestra di riferimento per la misura dei cartigli
const OUTLINE_DIGITS = 5;        // cifre dopo la virgola dei contorni delle impronte, in km: un centimetro
const LABEL_MARGIN_PX = 4;       // pixel: spazio fra un cartiglio alzato e il modello sotto di lui

// Forma piena: per livello di resa (basso, medio, alto) i pixel d'altezza sullo schermo oltre i quali un modello la prende e
// quante opere possono averla insieme, le più grandi; la lascia sotto quei pixel divisi per DETAIL_MARGIN.
export const DETAIL = [{ px: 160, most: 3 }, { px: 90, most: 8 }, { px: 90, most: 8 }];
export const DETAIL_MARGIN = 1.15;
const FOOT = "#a8977a", SOIL = "#5f7548", SOIL_KM = 0.15;   // zoccolo: pietra sotto il modello, che scendendo di tanto prende il verde del suolo
const OWN = new Map(Object.entries(WORKS).map(([q, { id }]) => [id, q]));   // id dell'opera -> la sua chiave in WORKS

// Il modello condiviso di un'opera senza il suo: quello del tipo w.kind, e autostrada per le strade dal Novecento in poi.
export const typeOf = w => (w.kind === "strada" && w.t >= 1900 ? "autostrada" : w.kind);
// La chiave del modello di un'opera: la sua in WORKS o, se non ne ha uno proprio, il tipo in TIPI.
const keyOf = w => OWN.get(w.id) ?? typeOf(w);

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

// La forma piena (fine) o semplice di un modello di WORKS o TIPI, alla scala k; userData.land = i suoi tratti di paesaggio.
const formAt = (model, fine, k) => model(fine)[0].scale(k, k, k);

// La scala che porta la più grande delle due forme di model al raggio MODEL_R o all'altezza del segnalino, il primo dei due
// che si raggiunge, meno un millesimo perché le posizioni in float32 non lo superino (così ogni modello è il più leggibile
// possibile a camera media).
function scaleOf(model) {
  const [a, b] = [true, false].map(fine => extent(formAt(model, fine, 1)));
  return 0.999 * Math.min(MODEL_R / Math.max(a.radius, b.radius), PIN_H / Math.max(a.height, b.height));
}

// Geometria del modello dell'opera q (o del tipo kind) coi colori nei vertici, nella forma piena (fine) o semplice;
// height = altezza, radius = massima distanza orizzontale dal centro, in km.
export function wonderGeometry(q, kind, fine = true) {
  const model = WORKS[q] ?? TIPI[kind], geometry = formAt(model, fine, scaleOf(model));
  return { geometry, ...extent(geometry) };
}

// Posti e misure delle opere, senza ciò che si disegna: è il contenuto di wonder-spots.json. ground = suolo
// (placing.groundOf); list = opere in ordine di anno; towns = città con name, x, z e houses, le loro case (politics.housesOf): gli
// abitati non si spostano e i modelli non li coprono né ne sono coperti; battles = quelle col segnalino sulla plancia: i modelli
// gli fanno posto. Restituisce {models, works, lifts}:
// models = chiave del modello (l'opera di WORKS, o il tipo) -> k, la sua scala; radius e height, raggio e altezza in km; outline, il
// contorno dell'impronta; mouth, quello di ciò che di un traforo resta fuori dal versante, o null; fine e land, i vertici della
// forma piena e quelli del suo paesaggio, 0 se non ha più vertici della semplice;
// works = id -> posto sulla plancia: x, y, z della base, low = suolo più basso sotto l'impronta, moved, why e by come in
// placing.placeWorks (by = id dell'opera vicina);
// lifts = [[città, opera, y]], i cartigli da alzare (labelLifts).
export function planWonders(ground, list, towns = [], battles = []) {
  const models = {}, forms = new Map();              // forms = chiave -> {fine, shape}: la forma piena e come serve a placing.js
  for (const w of list) {
    const key = keyOf(w), model = WORKS[key] ?? TIPI[key];
    if (forms.has(key)) continue;
    const k = scaleOf(model), fine = formAt(model, true, k), shape = shapeOf(fine.attributes.position.array, START_POLAR), { count } = fine.attributes.position;
    const richer = count > formAt(model, false, k).attributes.position.count;
    forms.set(key, { fine, shape });
    models[key] = { k, ...extent(fine), outline: shape.outline.map(p => p.map(v => Number(v.toFixed(OUTLINE_DIGITS)))), mouth: model.mouth?.map(p => p.map(v => v * k)) ?? null,
      fine: richer ? count : 0, land: richer ? fine.userData.land.reduce((n, [, many]) => n + many, 0) : 0 };
  }
  const placed = placeWorks(list.map(w => ({ x: w.x, z: w.z, shape: forms.get(keyOf(w)).shape, bridge: w.kind === "ponte", mouth: models[keyOf(w)].mouth })),
    towns.map(c => ({ x: c.x, y: 0, z: c.z, shape: townShape(c, c.houses) })), ground, START_POLAR, battles.map(({ x, z }) => ({ x, z, r: PIN_R })));
  const works = Object.fromEntries(list.map((w, k) => {
    const { x, y, z, low, moved, why, by } = placed[k];
    return [w.id, { x, y: y + LIFT, z, low, moved, why, by: by === null ? null : list[by].id }];
  }));
  return { models, works, lifts: labelLifts(list.map(w => ({ id: w.id, ...works[w.id], points: forms.get(keyOf(w)).fine.attributes.position })), towns) };
}

// Cartigli da alzare: per ogni città e ogni opera vicina di items, {id, x, y, z, points}, il cui modello, alla camera media
// della vista predefinita in una finestra alta VIEW_H, passerebbe sotto il cartiglio a LABEL_Y: [nome della città, id
// dell'opera, y], y = la quota sopra la casa centrale della città a cui il cartiglio sta sopra quel modello con
// LABEL_MARGIN_PX di spazio.
function labelLifts(items, towns) {
  const kmPerPx = 2 * MEDIUM_KM * Math.tan(FOV / 2 * Math.PI / 180) / VIEW_H, out = [];
  // up(y, z) = quanto il punto sta in alto sullo schermo, in km
  const sp = Math.sin(START_POLAR), cp = Math.cos(START_POLAR), up = (y, z) => y * sp - z * cp;
  const halfH = (LABEL_H / 2 + LABEL_MARGIN_PX) * kmPerPx;
  for (const c of towns) {
    const halfW = (labelHalfPx(c.name) + LABEL_MARGIN_PX) * kmPerPx, base = c.houses[0].y, v = up(base + LABEL_Y, c.z);
    for (const { id, x, y, z, points } of items) {
      if (Math.abs(x - c.x) > halfW + MODEL_R) continue;
      let low = Infinity, high = -Infinity;
      for (let i = 0; i < points.count; i++) {
        if (Math.abs(points.getX(i) + x - c.x) >= halfW) continue;
        const u = up(points.getY(i) + y, points.getZ(i) + z);
        low = Math.min(low, u); high = Math.max(high, u);
      }
      if (high > v - halfH && low < v + halfH) out.push([c.name, id, (high + halfH + c.z * cp) / sp - base]);
    }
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
    if (k > 0 && k < ring.length - 1) out.push(...[ring[0], [bx, bz], [ax, az]].flatMap(([x, z]) => [x, 0, z]));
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
function townShape(c, houses) {
  return shapeOf(houses.flatMap(h => [...new THREE.BoxGeometry(h.w, h.wall + h.roof, h.w).toNonIndexed()
    .translate(h.x - c.x, h.y + (h.wall + h.roof) / 2, h.z - c.z).attributes.position.array]), START_POLAR);
}

// Larghezza stimata del cartiglio di una città, in pixel: lettere da 13 px del suo carattere, margini e filetto.
const LABEL_CHAR_PX = 7.5, LABEL_PAD_PX = 16;
const labelHalfPx = name => (name.length * LABEL_CHAR_PX + LABEL_PAD_PX) / 2;

// scene = scena di three; ground, list, towns e battles come in planWonders; site(k, on) = chiamata quando l'opera k di list entra
// (on) o esce dai suoi anni; plan = posti e misure: quelli di wonder-spots.json, o calcolati qui; later(job) = esegue job quando
// la pagina ha un momento libero: una forma piena si costruisce lì, una alla volta, e fino ad allora si vede la semplice.
export function createWonders(scene, ground, list, towns = [], site = null, battles = [], { plan = planWonders(ground, list, towns, battles), later = job => job() } = {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ghost = ghostMaterial(), ghostDepth = ghostMaterial(true);
  // Un modello per opera con forma propria, uno per tipo per le altre: le misure di plan.models, con box = [ovest, est, nord,
  // sud] dell'impronta.
  const models = new Map();
  const modelOf = w => {
    const key = keyOf(w), sizes = plan.models[key];
    if (!models.has(key)) models.set(key, { ...sizes, model: WORKS[key] ?? TIPI[key], box: boxOf(sizes.outline) });
    return models.get(key);
  };
  // La forma piena o semplice del modello m, alla sua scala: si ricorda l'ultima.
  let last = {};
  function formOf(m, fine) {
    if (last.m !== m || last.fine !== fine) last = { m, fine, geometry: formAt(m.model, fine, m.k) };
    return last.geometry;
  }
  // Una voce per meraviglia, nello stesso ordine di list: modello m, posto sulla plancia (x, y, z della base, low = suolo
  // più basso sotto l'impronta); at = avanzamento con cui è disegnata (come progress di write), lost = disegnata grigia, fine =
  // nella forma piena.
  const items = list.map(w => ({ w, m: modelOf(w), ...plan.works[w.id], rise: null, at: null, lost: false, fine: false }));

  // solid disegna i modelli a colori e, di un'opera perduta, il paesaggio e lo zoccolo. grey disegna l'opera perduta, grigia e
  // trasparente, senza il suo paesaggio, e depth ne scrive prima la sola profondità: si accendono solo con un'opera perduta da mostrare. depth si disegna dopo gli altri
  // oggetti opachi (renderOrder), perché il terreno dietro ci sia già; grey per primo fra gli oggetti trasparenti.
  // In ognuno un'opera ha una copia sola, il modello col suo zoccolo (m.foot), lungo quanto serve all'opera di quel modello che ha
  // il suolo più basso (sotto le altre finisce nel terreno): item.solid e item.grey = i loro numeri.
  const fading = items.filter(item => item.w.lost.length);
  for (const m of models.values()) {
    const deep = FOOT_DEEP + Math.max(...items.filter(item => item.m === m).map(({ y, low }) => y - low));
    m.foot = m.model.foot ? m.model.foot()[0].scale(m.k, deep, m.k) : footGeometry(m.outline, deep, m.model.soil ?? SOIL);
    m.fades = fading.some(item => item.m === m);
  }
  // Ciò che si disegna di una forma del modello m: all = tutto, con lo zoccolo; se una sua opera ha anni di perdita, anche land =
  // il paesaggio e lo zoccolo da soli, e work = l'opera da sola.
  function drawn(m, fine) {
    const form = formOf(m, fine), all = mergeGeometries([form, m.foot]);
    if (!m.fades) return { all };
    const land = [...form.userData.land, [form.attributes.position.count, m.foot.attributes.position.count]], work = cutOut(all, land, true);
    return { all, land: cutOut(all, land), work: work.setAttribute("level", levels(work, m.height)) };
  }
  // La semplice sta sempre nelle mesh. Per la piena ci sono rooms, i posti dove se ne scrive una quando serve, tanti quante se ne
  // vedono insieme e grandi quanto la più grande: m = il modello che ci sta, dal posto usato meno di recente all'ultimo. Il
  // paesaggio e l'opera grigia di chi ha anni di perdita hanno un posto loro.
  const plain = new Map([...models.values()].map(m => [m, drawn(m, false)])), sum = (all, value) => all.reduce((n, v) => n + value(v), 0);
  const richer = [...models.values()].filter(m => m.fine), fadingFine = richer.filter(m => m.fades), footOf = m => m.foot.attributes.position.count;
  const rooms = Array.from({ length: Math.min(richer.length, Math.max(...DETAIL.map(d => d.most))) }, () => ({ m: null }));
  const largest = Math.max(0, ...richer.map(m => m.fine + footOf(m))), size = g => (g ? g.attributes.position.count : 0);
  const solid = batch(items.length, sum([...plain.values()], ({ all, land }) => size(all) + size(land)) + rooms.length * largest + sum(fadingFine, m => m.land + footOf(m)), solidMaterial());
  let grey = null, depth = null;
  if (fading.length) {
    const vertices = sum([...plain.values()], ({ work }) => size(work)) + sum(fadingFine, m => m.fine - m.land);
    [grey, depth] = [ghost.material, ghostDepth.material].map(material => batch(fading.length, vertices, material));
  }
  // Il numero nel suo BatchedMesh di ognuna di queste geometrie; grey e depth hanno gli stessi.
  const inGrey = (g, room) => [grey, depth].map(mesh => mesh.addGeometry(g, room))[0];
  for (const [m, { all, land, work }] of plain) m.plain = { all: solid.addGeometry(all), land: land && solid.addGeometry(land), work: work && inGrey(work) };
  // una geometria qualunque tiene il posto finché non arriva quella vera
  const some = richer.length ? plain.get(richer[0]).all : null, blank = some && cutOut(some, [[0, 3]]);
  for (const room of rooms) room.all = solid.addGeometry(blank, largest);
  for (const m of fadingFine) m.full = { land: solid.addGeometry(blank, m.land + footOf(m)), work: inGrey(cutOut(plain.get(m).work, [[0, 3]]), m.fine - m.land) };
  for (const item of items) item.solid = solid.addInstance(item.m.plain.all);
  scene.add(solid);
  if (grey) {
    for (const item of fading) for (const mesh of [grey, depth]) item.grey = mesh.addInstance(item.m.plain.work);
    depth.renderOrder = 1;
    grey.renderOrder = -1;
    for (const mesh of [grey, depth]) { mesh.visible = false; scene.add(mesh); }
  }
  // Prima opera del gruppo che la scheda mostra insieme (placing.groupsOf), per ogni opera.
  const order = new Map(items.map((item, k) => [item.w.id, k]));
  const groups = groupsOf(list.map(w => w.hex), items.map(({ by }) => ({ by: by === null ? null : order.get(by) })));
  let shown = 0;              // meraviglie con anno ≤ t: le prime shown di list
  let shownT = -Infinity;     // data mostrata
  let sitesUpTo = 0;
  function sites(k) {
    if (site) for (let i = Math.min(k, sitesUpTo); i < Math.max(k, sitesUpTo); i++) site(i, i < k);
    sitesUpTo = k;
  }
  const m4 = new THREE.Matrix4(), ghosts = new Set();   // ghosts = meraviglie disegnate grigie e visibili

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
      const below = (item.m.height + item.y - item.low) * (1 - ease(up));            // da tutto sotto il suolo
      m4.makeTranslation(item.x, item.y - below, item.z);
      dress(item);
    }
    for (const [mesh, slot, seen] of slots) {
      if (seen) mesh.setMatrixAt(slot, m4);
      mesh.setVisibleAt(slot, seen);
    }
    if (ghostly) ghosts.add(item); else ghosts.delete(item);
  }
  // Dà a item le geometrie della sua forma, piena o semplice: il modello intero o, se l'opera è perduta, il paesaggio e l'opera.
  function dress(item) {
    const { m } = item, ids = item.fine ? { all: roomOf(m).all, ...m.full } : m.plain;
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
  let wanted = [], waiting = false;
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

  // Altezza sullo schermo, in pixel, della scatola che contiene il modello di item al suo posto, vista da camera in una
  // finestra alta heightPx; 0 se è fuori dalla vista.
  const corner = new THREE.Vector3();
  function tallPx({ x, y, z, m: { box, height } }, camera, heightPx) {
    const [w, e, n, s] = box;
    let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
    for (let k = 0; k < 8; k++) {
      corner.set(x + (k & 1 ? w : e), y + (k & 2 ? height : 0), z + (k & 4 ? n : s)).project(camera);
      if (corner.z > 1) return 0;
      left = Math.min(left, corner.x); right = Math.max(right, corner.x); low = Math.min(low, corner.y); high = Math.max(high, corner.y);
    }
    return left > 1 || right < -1 || low > 1 || high < -1 ? 0 : (high - low) / 2 * heightPx;
  }
  // La forma piena alle opere mostrate più grandi sullo schermo, la semplice alle altre, secondo DETAIL e il livello di
  // resa level.
  function setCamera(camera, heightPx, level) {
    const { px, most } = DETAIL[level];
    camera.updateMatrixWorld();
    wanted = items.filter(item => item.at !== null && item.m.fine)
      .map(item => ({ item, tall: tallPx(item, camera, heightPx) * (item.fine ? DETAIL_MARGIN : 1) }))
      .filter(({ tall }) => tall > px).sort((a, b) => b.tall - a.tall).slice(0, most).map(({ item }) => item);
    for (const item of items) if (!wanted.includes(item)) setFine(item, false);
    for (const { m } of wanted) { const room = roomOf(m); if (room) rooms.push(...rooms.splice(rooms.indexOf(room), 1)); }
    complete();
  }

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
      const at = l => base + (top - base) * THREE.MathUtils.clamp(l, 0, 1);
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
  const spots = () => items.map((i, k) => ({ id: i.w.id, x: i.x, y: i.y, z: i.z, low: i.low, r: i.m.radius, outline: i.m.outline, mouth: i.m.mouth, moved: i.moved,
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
  // pieno: uno con la prova di profondità, uno sopra tutto; gli oggetti di hide restano spenti nei due disegni. null se
  // l'id non c'è o il modello non è sullo schermo.
  function seen(id, renderer, scene, camera, hide = []) {
    const item = items.find(i => i.w.id === id);
    if (!item) return null;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y);
    const flat = new THREE.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, side: THREE.DoubleSide });
    const solo = new THREE.Mesh(formOf(item.m, item.fine), flat);
    const slots = item.lost ? [[solid, item.solid], [grey, item.grey]] : [[solid, item.solid]];
    solid.getMatrixAt(item.solid, solo.matrix);
    solo.matrixAutoUpdate = false;
    solo.renderOrder = 1e6;
    for (const [mesh, slot] of slots) mesh.setVisibleAt(slot, false);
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
    for (const [mesh, slot] of slots) mesh.setVisibleAt(slot, true);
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
      v3.set(pos.getX(v) + item.x, pos.getY(v) + item.y, pos.getZ(v) + item.z).project(camera);
      out.push([(v3.x + 1) / 2 * widthPx, (1 - v3.y) / 2 * heightPx]);
    }
    return out;
  }
  return { show, update, setCamera, stats, detailed, screenBox, screenPoints, lost, look, hide, spots, seen, clear, labelLifts: lifts };
}
