// Segni della vita del personaggio della scheda aperta sulla plancia: sulla tessera del luogo di nascita un contorno
// esagonale, su quella del luogo di morte un anello rotondo, grandi quanto la tessera, nei colori di LIFE_COLORS (gli
// stessi della scheda e della linea del tempo), ognuno su un'ombra scura che lo stacca da ogni tinta e con un fascio di
// luce sottile che sale dalla tessera (si vede anche dove il cartiglio della città copre la tessera). Stanno sopra il
// terreno (non li coprono le alture); da lontano crescono insieme fino a una misura minima sullo schermo. Quando i due
// centri distano meno del raggio dei segni (la stessa tessera, o tessere vicine viste da lontano) l'anello si stringe e
// sta dentro il contorno, senza toccarlo.
import * as THREE from "three";
import { LIFE_COLORS } from "./people.js";

const S_HEX = 5 / Math.sqrt(3);       // raggio della tessera (dal centro a un vertice), in km
const BORN = [0.82, 1.0];             // contorno della nascita: raggio interno ed esterno, in raggi di tessera
const DIED = [0.78, 1.0];             // anello della morte su una tessera sua
const DIED_IN = [0.34, 0.56];         // anello della morte vicino alla nascita, dentro il contorno
const SHADE_PAD = 0.1;                // l'ombra sporge di tanto per parte
const MIN_PX = 15;                    // da lontano il contorno della nascita non scende sotto 15 px di raggio
const GLOW = 1.3;                     // i colori passano per la resa dei toni della scena: accesi perché restino vivi
const BEAM_H = 0.12, BEAM_R = 0.0025; // fascio: altezza e raggio in frazione della distanza dalla camera
const LIFT = 0.13;                    // km sopra il piano della tessera
const SHADE = "#071a22";

// scene: la scena; grid: makeGrid(board); top(i): quota del piano della tessera i.
export function createLifeMarks(scene, grid, top) {
  const flat = (r, segments, start) =>
    new THREE.RingGeometry(r[0] * S_HEX, r[1] * S_HEX, segments, 1, start).rotateX(-Math.PI / 2);
  const material = (color, opacity) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  });
  // Fascio: cilindro aperto, acceso in basso e spento in cima (colori nei vertici, somma additiva).
  function beam(color) {
    const geo = new THREE.CylinderGeometry(0.6, 1, 1, 12, 6, true).translate(0, 0.5, 0);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    for (let k = 0; k < pos.count; k++) {
      const f = (1 - pos.getY(k)) ** 2;
      col[3 * k] = color.r * f; col[3 * k + 1] = color.g * f; col[3 * k + 2] = color.b * f;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
      side: THREE.DoubleSide,
    }));
    mesh.renderOrder = 13;
    return mesh;
  }
  // Un segno: ombra sotto e anello sopra (flat, che cresce da lontano), una coppia per ogni misura di sizes, e il fascio;
  // segments 6 con la punta a nord e a sud per l'esagono, 48 per l'anello.
  function sign(sizes, hex, segments) {
    const color = new THREE.Color(hex).multiplyScalar(GLOW);
    const start = segments === 6 ? Math.PI / 2 : 0;
    const group = new THREE.Group(), flatGroup = new THREE.Group();
    const rings = sizes.map(r => {
      const pair = new THREE.Group();
      const shade = new THREE.Mesh(flat([r[0] - SHADE_PAD, r[1] + SHADE_PAD], segments, start), material(SHADE, 0.75));
      const ring = new THREE.Mesh(flat(r, segments, start), material(color, 1));
      shade.renderOrder = 14;
      ring.renderOrder = 15;
      pair.add(shade, ring);
      flatGroup.add(pair);
      return pair;
    });
    const light = beam(color);
    group.add(flatGroup, light);
    group.visible = false;
    scene.add(group);
    return { group, flat: flatGroup, rings, beam: light };
  }
  const marks = { born: sign([BORN], LIFE_COLORS.born, 6), died: sign([DIED, DIED_IN], LIFE_COLORS.died, 48) };
  const radii = { born: BORN, died: DIED };
  let shown = { born: null, died: null }, camera = null, heightPx = 720, scale = 1;

  // Il punto del segno: il centro della tessera del luogo, sul suo piano; fuori dalle tessere il punto stesso sul mare.
  function place(ev) {
    if (ev?.x == null || ev?.z == null) return null;
    const i = grid.hexAt(ev.x, ev.z);
    if (i < 0) return { x: ev.x, y: LIFT, z: ev.z };
    const [x, z] = grid.center(i);
    return { x, y: top(i) + LIFT, z };
  }

  // Grandezza comune dei due segni: quella della tessera, o di più da lontano.
  const at = new THREE.Vector3();
  function layout() {
    scale = 1;
    if (camera) {
      for (const k of ["born", "died"]) {
        if (!shown[k]) continue;
        at.set(shown[k].x, shown[k].y, shown[k].z);
        const km = MIN_PX / heightPx * 2 * camera.position.distanceTo(at) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
        scale = Math.max(scale, km / (BORN[1] * S_HEX));
      }
    }
    // centri più vicini del raggio dei segni: l'anello della morte si stringe
    const { born, died } = shown;
    const inside = !!born && !!died && Math.hypot(born.x - died.x, born.z - died.z) < BORN[1] * S_HEX * scale;
    radii.died = inside ? DIED_IN : DIED;
    marks.died.rings[0].visible = !inside;
    marks.died.rings[1].visible = inside;
    for (const k of ["born", "died"]) {
      const m = marks[k];
      m.group.visible = !!shown[k];
      if (!shown[k]) continue;
      m.group.position.set(shown[k].x, shown[k].y, shown[k].z);
      m.flat.scale.setScalar(scale);
      const d = camera ? camera.position.distanceTo(m.group.position) : 200;
      m.beam.scale.set(BEAM_R * d, BEAM_H * d, BEAM_R * d);
      m.group.updateMatrixWorld();
    }
  }

  // I segni della persona p di people.json (nascita e morte sulla plancia); null li toglie.
  function show(p) {
    shown = { born: p ? place(p.born) : null, died: p ? place(p.died) : null };
    layout();
  }

  // Camera e altezza della finestra in pixel, per la misura minima da lontano.
  function setCamera(cam, h) {
    camera = cam;
    heightPx = h;
    if (shown.born || shown.died) layout();
  }

  // I segni come sono nella scena: {x, z} del punto e r = [raggio interno, raggio esterno] in km, null se spento.
  function stats() {
    const one = k => (shown[k] && marks[k].group.visible
      ? { x: shown[k].x, z: shown[k].z, r: radii[k].map(f => f * S_HEX * scale) }
      : null);
    return { born: one("born"), died: one("died") };
  }

  return { show, setCamera, stats };
}
