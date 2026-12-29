// Dal punto della finestra alla plancia e ritorno, solo col calcolo: raggio della camera, tessera
// sotto il puntatore, punto della finestra di una tessera.
import * as THREE from "three";

const RAY_STEP = 0.25, RAY_HALVES = 8;   // km: passo del raggio sopra il suolo, e dimezzamenti per trovare dove lo tocca

// view = createScene, canvas = la tela della plancia, grid = makeGrid, terrain = createTerrain,
// board = board.json.
export function createPick({ view, canvas, grid, terrain, board }) {
  // Raggio della camera per il punto (cx, cy) della finestra.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function rayAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    view.camera.updateMatrixWorld();
    ray.setFromCamera(ndc, view.camera);
    return ray.ray;
  }

  // Punto del suolo sotto il punto (cx, cy) della finestra, null se il raggio non lo tocca. Il raggio avanza dalla quota
  // più alta della plancia fino al mare; dove il suolo gli sta sopra l'ha toccato, e il punto si affina a metà a metà.
  const highest = board.corners.reduce((a, b) => Math.max(a, b), board.h.reduce((a, b) => Math.max(a, b), 0)) / 1000 * board.exag;
  const hit = new THREE.Vector3();
  function groundUnder(cx, cy) {
    const { origin, direction } = rayAt(cx, cy);
    if (direction.y >= 0) return null;
    const at = d => hit.copy(direction).multiplyScalar(d).add(origin);
    const below = d => terrain.surfaceAt(at(d).x, hit.z) >= hit.y;
    const end = -origin.y / direction.y;
    let out = Math.max(0, (highest - origin.y) / direction.y), inner = end;
    for (let d = out; d < end; d += RAY_STEP) {
      if (below(d)) { inner = d; break; }
      out = d;
    }
    for (let k = 0; k < RAY_HALVES; k++) { const mid = (out + inner) / 2; if (below(mid)) inner = mid; else out = mid; }
    at(inner);
    return { x: hit.x, z: hit.z };
  }

  // Cella sotto il punto (cx, cy), -1 sul mare. Una briciola di terra senza cella vale la cella più vicina.
  function hexUnder(cx, cy) {
    const p = groundUnder(cx, cy);
    if (!p) return -1;
    const i = grid.hexAt(p.x, p.z);
    return i >= 0 || terrain.surfaceAt(p.x, p.z) === 0 ? i : grid.nearest(p.x, p.z, board.d);
  }

  // Punto {x, y} della finestra, in pixel, del punto (x, y, z) della scena.
  const p = new THREE.Vector3();
  function project(x, y, z) {
    p.set(x, y, z).project(view.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  }
  // … e del centro della tessera i.
  const screenOf = i => project(board.x[i], terrain.top(i), board.z[i]);

  return { rayAt, hexUnder, project, screenOf };
}
