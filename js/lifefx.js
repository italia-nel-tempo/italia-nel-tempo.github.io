// Segni della vita del personaggio della scheda aperta sulla plancia: attorno al luogo di nascita un contorno
// esagonale, attorno a quello di morte un anello rotondo, stesi sul rilievo, di misura fissa in km, nei colori di LIFE_COLORS (gli
// stessi della scheda e della linea del tempo), ognuno su un'ombra scura che lo stacca da ogni tinta e con un fascio di
// luce sottile che sale dalla tessera (si vede anche dove il cartiglio della città copre la tessera). Il rilievo
// non li copre; da lontano crescono insieme fino a una misura minima sullo schermo. Quando i due
// centri distano meno del raggio dei segni (la stessa tessera, o tessere vicine viste da lontano) l'anello si stringe e
// sta dentro il contorno, senza toccarlo.
import * as THREE from "three";
import { drape, flatRing } from "./drape.js";
import { LIFE_COLORS } from "./people.js";

const SIGN_KM = 5 / Math.sqrt(3);     // raggio dei segni, in km
const BORN = [0.82, 1.0];             // contorno della nascita: raggio interno ed esterno, in raggi dei segni
const DIED = [0.78, 1.0];             // anello della morte da solo
const DIED_IN = [0.34, 0.56];         // anello della morte vicino alla nascita, dentro il contorno
const SHADE_PAD = 0.1;                // l'ombra sporge di tanto per parte
const MIN_PX = 15;                    // da lontano il contorno della nascita non scende sotto 15 px di raggio
const GLOW = 1.3;                     // i colori passano per la resa dei toni della scena: accesi perché restino vivi
const BEAM_H = 0.12, BEAM_R = 0.0025; // fascio: altezza e raggio in frazione della distanza dalla camera
const LIFT = 0.13;                    // km sopra il suolo
const SHADE = "#071a22";

// scene: la scena; grid: makeGrid(board); surface(x, z): quota del suolo in km (terrain.surfaceAt).
export function createLifeMarks(scene, grid, surface) {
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
  // Un segno: ombra sotto e anello sopra, una coppia per ogni misura di sizes, e il fascio; hexagon = contorno esagonale
  // con la punta a nord e a sud, altrimenti rotondo. lay(at, scale) lo stende attorno al punto, ingrandito scale volte.
  function sign(sizes, hex, hexagon) {
    const color = new THREE.Color(hex).multiplyScalar(GLOW), group = new THREE.Group();
    const rings = sizes.map(r => {
      const pair = new THREE.Group();
      const lying = ([inner, outer], paint, opacity, order) => {
        const part = drape(flatRing(inner * SIGN_KM, outer * SIGN_KM, 48, hexagon), material(paint, opacity), surface, LIFT);
        part.mesh.renderOrder = order;
        pair.add(part.mesh);
        return part;
      };
      const parts = [lying([r[0] - SHADE_PAD, r[1] + SHADE_PAD], SHADE, 0.75, 14), lying(r, color, 1, 15)];
      group.add(pair);
      return { pair, parts };
    });
    const light = beam(color);
    group.add(light);
    group.visible = false;
    scene.add(group);
    const lay = (at, scale) => { for (const { pair, parts } of rings) if (pair.visible) for (const p of parts) p.lay(at, scale); };
    return { group, rings, beam: light, lay };
  }
  const marks = { born: sign([BORN], LIFE_COLORS.born, true), died: sign([DIED, DIED_IN], LIFE_COLORS.died, false) };
  const radii = { born: BORN, died: DIED };
  let shown = { born: null, died: null }, camera = null, heightPx = 720, scale = 1;

  // Il punto del segno: il centro della tessera del luogo; fuori dalle tessere il punto stesso.
  function place(ev) {
    if (ev?.x == null || ev?.z == null) return null;
    const i = grid.hexAt(ev.x, ev.z);
    const [x, z] = i < 0 ? [ev.x, ev.z] : grid.center(i);
    return { x, y: surface(x, z), z };
  }

  // Grandezza comune dei due segni: SIGN_KM, o di più da lontano.
  const at = new THREE.Vector3();
  function layout() {
    scale = 1;
    if (camera) {
      for (const k of ["born", "died"]) {
        if (!shown[k]) continue;
        at.set(shown[k].x, shown[k].y, shown[k].z);
        const km = MIN_PX / heightPx * 2 * camera.position.distanceTo(at) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
        scale = Math.max(scale, km / (BORN[1] * SIGN_KM));
      }
    }
    // centri più vicini del raggio dei segni: l'anello della morte si stringe
    const { born, died } = shown;
    const inside = !!born && !!died && Math.hypot(born.x - died.x, born.z - died.z) < BORN[1] * SIGN_KM * scale;
    radii.died = inside ? DIED_IN : DIED;
    marks.died.rings[0].pair.visible = !inside;
    marks.died.rings[1].pair.visible = inside;
    for (const k of ["born", "died"]) {
      const m = marks[k];
      m.group.visible = !!shown[k];
      if (!shown[k]) continue;
      m.group.position.set(shown[k].x, shown[k].y, shown[k].z);
      m.lay(shown[k], scale);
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
      ? { x: shown[k].x, z: shown[k].z, r: radii[k].map(f => f * SIGN_KM * scale) }
      : null);
    return { born: one("born"), died: one("died") };
  }

  return { show, setCamera, stats };
}
