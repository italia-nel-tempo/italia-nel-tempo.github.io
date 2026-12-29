// Motore grafico: renderer, luci dei modelli, camera e suoi comandi, livelli di resa.
// La camera segue il rilievo: il punto guardato sta sulla superficie e la camera le resta sempre sopra.
// Livelli di resa: 0, 1 e 2 = pixel della tela per pixel della pagina, fino a 1, 1,5 e 2.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { BACKGROUND } from "./ground.js";

const RATIOS = [1, 1.5, 2];
export const SUN_DIR = new THREE.Vector3(-0.6, 0.62, -0.5).normalize();    // da nord-ovest, come la luce di rilievo.webp
const BOARD = { min: 12, clear: 1.5 };   // limiti della camera sulla plancia, km: distanza dal punto guardato, e quanto sta sopra la superficie…
const MAX_POLAR = 1.25;             // rad dalla verticale: la camera resta sopra la plancia
const AROUND = 2 / 3;               // …in un cerchio attorno a lei, largo tanto in frazioni di clear
const NEAR = 1;                     // km: il piano vicino sulla plancia; con limiti più stretti si avvicina in proporzione
const SMOOTH = 0.05;                // il punto guardato sta alla quota media di un cerchio largo tanto, in frazioni della distanza
export const FOV = 30;              // gradi: apertura verticale della camera
export const SCENE_FOV = 42;        // … e sulla scena di una battaglia
export const START_POLAR = 0.76;    // rad dalla verticale: inclinazione della vista predefinita
const FLY_MS = 1300;

const UP = new THREE.Vector3(0, 1, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Punti di un cerchio di raggio 1: il centro e otto attorno.
const RING = [[0, 0], ...Array.from({ length: 8 }, (_, q) => [Math.cos(q * Math.PI / 4), Math.sin(q * Math.PI / 4)])];

// La camera e i suoi comandi, sulla tela canvas: bounds come in createScene, maxDist = distanza massima in km, surfaceAt(x, z) =
// quota della superficie in km.
export function createRig(canvas, { bounds: [xmin, xmax, zmin, zmax], maxDist, surfaceAt }) {
  const camera = new THREE.PerspectiveCamera(FOV, 1, 5, 9000);
  const controls = new OrbitControls(camera, canvas);
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.maxPolarAngle = MAX_POLAR;
  controls.maxDistance = maxDist;

  // Limiti della camera: {min, clear} in km; senza argomenti quelli della plancia.
  let floor = BOARD;
  function limits(next = BOARD) {
    floor = { min: next.min, clear: next.clear };
    controls.minDistance = floor.min;
  }
  limits();

  // Quota del punto guardato da una camera a dist km: la media di un cerchio che da lontano è largo, perché spostando
  // la camera l'inquadratura non sobbalzi a ogni cima.
  function groundY(x, z, dist) {
    const r = SMOOTH * dist;
    return RING.reduce((sum, [a, b]) => sum + surfaceAt(clamp(x + a * r, xmin, xmax), clamp(z + b * r, zmin, zmax)), 0) / RING.length;
  }

  // Il punto guardato resta nel riquadro, sulla superficie, e la camera lo segue; poi, se sta troppo bassa sul rilievo
  // sotto di lei, si alza da sola.
  function settle() {
    const t = controls.target, dist = camera.position.distanceTo(t), x = clamp(t.x, xmin, xmax), z = clamp(t.z, zmin, zmax);
    const move = new THREE.Vector3(x, groundY(x, z, dist), z).sub(t);
    t.add(move);
    const eye = camera.position.add(move);
    eye.y = Math.max(eye.y, floor.clear + Math.max(...RING.map(([a, b]) => surfaceAt(eye.x + a * AROUND * floor.clear, eye.z + b * AROUND * floor.clear))));
    camera.lookAt(t);
    const far = eye.distanceTo(t);
    camera.near = Math.max(NEAR * Math.min(1, floor.clear / BOARD.clear), far * 0.02);
    camera.far = far * 6 + 800;
    camera.updateProjectionMatrix();
  }
  controls.addEventListener("change", settle);

  return { camera, controls, groundY, settle, limits, floor: () => floor };
}

// bounds = [xmin, xmax, zmin, zmax] della plancia: la camera guarda sempre un punto al suo interno. level = livello di resa.
export function createScene(canvas, { bounds, level }) {
  const [xmin, xmax, zmin, zmax] = bounds;
  const span = Math.max(xmax - xmin, zmax - zmin);
  const maxDist = 2 * span;

  // stencil: le ombre delle folle (battle/crowd.js) che si sovrappongono non si sommano
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  const gl = renderer.getContext(), coverage = gl.getParameter(gl.SAMPLES) > 1;    // la tela ha più campioni per pixel?

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BACKGROUND);
  let terrain = null;
  const surfaceAt = (x, z) => (terrain ? terrain.surfaceAt(x, z) : 0);
  const { camera, controls, groundY, settle, limits, floor } = createRig(canvas, { bounds, maxDist, surfaceAt });

  // Il sole sta dietro i modelli per chi guarda da sud: la luce diffusa ne schiarisce le facce in vista.
  scene.add(new THREE.HemisphereLight("#e6f0ff", "#8f7d5c", 1.9));
  const sun = new THREE.DirectionalLight("#fff0cf", 2.2);
  sun.position.copy(SUN_DIR);
  scene.add(sun);

  let calls = 0, triangles = 0, fly = null;
  canvas.addEventListener("webglcontextrestored", () => terrain?.tint.renew());
  // La plancia (createTerrain): da qui la camera ne segue la superficie.
  function setTerrain(t) {
    terrain = t;
    scene.add(t.mesh);
    settle();
  }

  controls.addEventListener("start", () => { fly = null; });

  function place(x, z, dist, dir) {
    controls.target.set(x, groundY(x, z, dist), z);
    camera.position.copy(controls.target).addScaledVector(dir, dist);
  }

  // Scarto dal punto guardato al punto alto y km che, con la camera a d km nel verso dir, si vede nel punto
  // at = {x, y} della finestra (frazioni da 0 a 1); nullo se lì si vede il cielo.
  const probe = new THREE.PerspectiveCamera(), ray = new THREE.Raycaster(), ground = new THREE.Plane(UP.clone(), 0);
  function offsetAt(at, y, d, dir) {
    probe.copy(camera, false);
    probe.fov = FOV;
    probe.clearViewOffset();                               // l'obiettivo della plancia, anche da una scena (lens)
    probe.position.copy(dir).multiplyScalar(d);
    probe.lookAt(0, 0, 0);
    probe.updateMatrixWorld(true);
    ray.setFromCamera(new THREE.Vector2(at.x * 2 - 1, 1 - at.y * 2), probe);
    ground.constant = -y;
    return ray.ray.intersectPlane(ground, new THREE.Vector3());
  }

  // La vista da cui si guarda il punto (x, z), alto y km sulla plancia, a dist km, nel verso della vista from. Con at il punto sta
  // lì nella finestra invece che al centro; se per farlo la camera dovesse guardare fuori dal riquadro, si avvicina quanto basta.
  function aim(x, z, dist, { at = null, y = 0, from = view() } = {}) {
    let d = clamp(dist, BOARD.min, maxDist);
    const dir = new THREE.Vector3().setFromSphericalCoords(1, from.pol, from.az), to = new THREE.Vector3(x, 0, z);
    if (at) {
      for (;;) {
        // la quota del punto guardato dipende da dove si finisce: bastano pochi passi
        let off = null;
        to.set(x, 0, z);
        for (let k = 0; k < 6; k++) {
          off = offsetAt(at, y - groundY(to.x, to.z, d), d, dir);
          to.set(x - (off?.x ?? 0), 0, z - (off?.z ?? 0));
        }
        if (off && to.x >= xmin && to.x <= xmax && to.z >= zmin && to.z <= zmax || d <= BOARD.min) break;
        d = Math.max(BOARD.min, d * 0.85);
      }
    }
    return { x: clamp(to.x, xmin, xmax), z: clamp(to.z, zmin, zmax), dist: d, az: from.az, pol: from.pol };
  }

  // Vola alla vista che dà aim; now = ci salta.
  function flyTo(x, z, dist, { now = false, at = null, y = 0 } = {}) {
    const v = aim(x, z, dist, { at, y });
    if (now) { setView(v); return; }
    fly = { from: controls.target.clone(), fromDist: camera.position.distanceTo(controls.target), to: new THREE.Vector3(v.x, 0, v.z), d: v.dist,
      dir: new THREE.Vector3().setFromSphericalCoords(1, v.pol, v.az), ms: 0 };
  }

  // Avanza di dtMs il volo della camera e lo smorzamento dei comandi.
  function update(dtMs) {
    if (fly) {
      fly.ms += dtMs;
      const e = smooth(0, 1, fly.ms / FLY_MS);
      const p = fly.from.clone().lerp(fly.to, e);
      place(p.x, p.z, Math.exp(THREE.MathUtils.lerp(Math.log(fly.fromDist), Math.log(fly.d), e)), fly.dir);
      if (e >= 1) fly = null;
    }
    controls.update(dtMs / 1000);
    settle();
  }

  const size = new THREE.Vector2();
  function render() {
    renderer.getDrawingBufferSize(size);
    terrain?.setView({ dist: camera.position.distanceTo(controls.target), width: size.x, height: size.y,
      fov: THREE.MathUtils.degToRad(camera.fov), ratio: renderer.getPixelRatio() });
    renderer.render(scene, camera);
    ({ calls, triangles } = renderer.info.render);
  }

  // Obiettivo: k = 0 quello della plancia, 1 quello della scena di una battaglia; at = {x, y}, dove il punto guardato sta nella
  // finestra, in frazioni.
  const lensNow = { k: 0, x: 0.5, y: 0.5 };
  function lens(k = 0, { x, y } = { x: 0.5, y: 0.5 }) {
    Object.assign(lensNow, { k, x, y });
    camera.fov = THREE.MathUtils.lerp(FOV, SCENE_FOV, k);
    if (k) camera.setViewOffset(innerWidth, innerHeight, (0.5 - x) * k * innerWidth, (0.5 - y) * k * innerHeight, innerWidth, innerHeight);
    else camera.clearViewOffset();
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    lens(lensNow.k, lensNow);
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }

  function setQuality(level) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, RATIOS[level]));
    resize();
  }

  // Vista come la scrive l'indirizzo: punto guardato, distanza, azimut e inclinazione.
  const arm = new THREE.Vector3(), polar = new THREE.Spherical();
  function view() {
    const t = controls.target;
    polar.setFromVector3(arm.copy(camera.position).sub(t));
    return { x: t.x, z: t.z, dist: polar.radius, az: polar.theta, pol: polar.phi };
  }

  // Uno shader che non compila: l'errore del driver in console, poi told(). A contesto perso ogni programma risulta
  // guasto, e l'avviso è un altro.
  function onShaderError(told) {
    renderer.debug.onShaderError = (gl, program, ...shaders) => {
      if (gl.isContextLost()) return;
      const logs = [gl.getProgramInfoLog(program), ...shaders.map(s => gl.getShaderInfoLog(s))].filter(s => s?.trim());
      console.error(`Uno shader non compila: ${logs.join("\n")}`);
      told();
    };
  }

  // Porta la camera alla vista v = {x, z, dist, az, pol} (come view()), dentro i limiti.
  function setView(v) {
    fly = null;
    const dir = new THREE.Vector3().setFromSphericalCoords(1, clamp(v.pol, 0, MAX_POLAR), v.az);
    place(clamp(v.x, xmin, xmax), clamp(v.z, zmin, zmax), clamp(v.dist, floor().min, maxDist), dir);
    controls.update();
    settle();
  }

  const stats = () => ({ calls, triangles, ratio: renderer.getPixelRatio(), camera: camera.position.toArray() });

  place((xmin + xmax) / 2, (zmin + zmax) / 2, 1.3 * span, new THREE.Vector3().setFromSphericalCoords(1, START_POLAR, 0));
  controls.update();
  setQuality(level);

  return { renderer, scene, camera, controls, coverage, setTerrain, render, setQuality, resize, aim, flyTo, update, view, setView, limits, floor, lens, onShaderError, stats };
}
