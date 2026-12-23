// Dal punto della finestra alla plancia e ritorno, solo col calcolo: raggio della camera, tessera
// sotto il puntatore, punto della finestra di una tessera.
import * as THREE from "three";

const PLANE_STEP = 0.1;   // passo in altezza dei piani con cui il raggio cerca la tessera colpita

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

  // Tessera sotto il punto (cx, cy), -1 sul mare: il raggio scende per piani orizzontali dalla cima
  // della tessera più alta a quella della più bassa; la prima tessera la cui cima sta sopra il
  // piano è quella colpita. Solo calcolo, senza interrogare la scena.
  let topMax = -Infinity, topMin = Infinity;
  for (let i = 0; i < board.n; i++) {
    topMax = Math.max(topMax, terrain.top(i));
    topMin = Math.min(topMin, terrain.top(i));
  }
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function hexUnder(cx, cy) {
    const r = rayAt(cx, cy);
    for (let y = topMax; ; y = Math.max(topMin, y - PLANE_STEP)) {
      plane.constant = -y;
      if (!r.intersectPlane(plane, hit)) return -1;
      const i = grid.hexAt(hit.x, hit.z);
      if (i >= 0 && terrain.top(i) >= y) return i;
      if (y === topMin) return -1;
    }
  }

  // Punto {x, y} della finestra, in pixel, del punto (x, y, z) della scena.
  const p = new THREE.Vector3();
  function project(x, y, z) {
    p.set(x, y, z).project(view.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  }
  // … e della cima della tessera i.
  const screenOf = i => project(board.x[i], terrain.top(i), board.z[i]);

  return { rayAt, hexUnder, project, screenOf };
}
