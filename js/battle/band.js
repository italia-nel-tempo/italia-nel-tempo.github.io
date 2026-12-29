// I drappelli delle battaglie sulla plancia (battlefx.js): sei uomini per lato, o tre navi, coi modelli della scena animata, che si
// vengono incontro e si scontrano finché chi li guida non li toglie. Nessuno cade e i due lati fanno le stesse cose: quando il tempo
// scorre l'esito non si racconta. Una sola chiamata di disegno per drappello.
//
// Misure in metri della figura attorno al centro (0, 0), quota 0 al suolo del centro; la mesh porta ai chilometri della plancia.
import * as THREE from "three";
import { Agent, Melee } from "./agent.js";
import { dress } from "./cast.js";
import { Crowd, shared } from "./crowd.js";
import { troop } from "./figures.js";
import { tintsOf } from "./naval.js";
import { HULL, TYPES as T, eraOf, shipsOf, troopsAt } from "./script.js";
import { poseShip, shipOf } from "./ships.js";
import { angle, clamp, hex, lerp, mat, place, random, smooth } from "./util.js";

const PER_SIDE = 6, SHIPS_PER_SIDE = 3, READY = 3;         // READY = drappelli pronti per modello: quanti ne scorrono insieme
export const MAN_KM = 1.15;                                // altezza di un uomo sulla plancia
const KM = MAN_KM / 1.8, RAM_KM = 0.108, LINE_KM = 0.066;  // km per metro: uomini, navi che si speronano, navi in linea
export const CONTACT = 1.4;                                // s: i due lati si toccano
const START = 0.15, STILL = 1.9, STEP = 1 / 60;            // s: partenza; istante a cui si ferma chi non si muove; passo
const RUN = 3.4, ROW = 1.1, FILE = 1.15, REACH = 3;        // m: corsa fino al contatto, fra le righe, fra gli uomini, quanto ci si allontana dal centro
const RAMMING = [T.TRIREME, T.QUINQUEREME, T.DROMONE, T.GALEA];
// km dal centro della scena: prue contro prue a file sfalsate, oppure due linee affiancate che si incrociano
const RAM = { from: 3.4, to: 1.4, file: 1.2 }, LINE = { from: 2.1, to: 0.85, file: 1.8 };
const TORN = new Map(), TUCK = { 1: 0, [-1]: 0 };

// La fanteria dell'anno, anche negli assedi, o la nave: un tipo di TYPES
export const typeOf = b => (b.kind === "naval" ? shipsOf(b.t)[0] : troopsAt(b.t)[0]);
export const rams = b => RAMMING.includes(typeOf(b));

// scene = scena di three. I drappelli sciolti lasciano la loro folla a quelli che verranno con lo stesso modello.
export function createBands(scene) {
  const models = new Map(), idle = new Map();
  let crowds = 0;
  // Il modello della battaglia b: naval = una nave, key = il suo nome, count = quante figure ha il drappello, kit = l'uomo (figures.js)
  function kindOf(b) {
    const type = typeOf(b);
    if (HULL[type]) return { key: type, naval: true, count: SHIPS_PER_SIDE * 2, make: () => { const ship = shipOf(type, false); return { ship, model: ship.model }; } };
    const kit = troop(type, b.t);
    return { key: kit.name, naval: false, count: PER_SIDE * 2, kit, make: () => ({ model: kit.make() }) };
  }
  // {ship, model}, costruito una volta sola: tutte le sue folle hanno la stessa geometria.
  function built({ key, make }) {
    if (!models.has(key)) {
      const { ship, model } = make(), { attributes } = model.geometry();
      models.set(key, { ship, model: { bones: model.bones, geometry: () => Object.entries(attributes).reduce((g, [name, a]) => g.setAttribute(name, a), new THREE.InstancedBufferGeometry()) } });
    }
    return models.get(key);
  }
  function recruit(kind) {
    crowds++;
    const crowd = new Crowd(built(kind).model, kind.count, { shadow: false, uniforms: { uTime: { value: 0 }, uFade: { value: 1 }, uSun: shared.uSun } });
    crowd.mesh.material.transparent = true;                // opaco, ma nell'elenco dei trasparenti: si disegna dopo il segno della battaglia
    crowd.mesh.visible = false;
    scene.add(crowd.mesh);
    return crowd;
  }
  const pool = key => { if (!idle.has(key)) idle.set(key, []); return idle.get(key); };
  function enlist(kind) {
    const free = pool(kind.key).pop();
    free?.clear();
    return free ?? recruit(kind);
  }
  // Costruisce prima del bisogno il modello della battaglia b e le folle di READY drappelli; false se il modello c'era già.
  function prepare(b) {
    const kind = kindOf(b);
    if (models.has(kind.key)) return false;
    pool(kind.key).push(...Array.from({ length: READY }, () => recruit(kind)));
    return true;
  }

  // Gli uomini: a = verso dello scontro, rad. Ogni passo dipende solo dal seme.
  function infantry(b, colors, a, seed, kind) {
    const { kit } = kind, crowd = enlist(kind), ux = Math.cos(a), uz = Math.sin(a);
    const tints = dress(eraOf(b.t), colors, b.uniforms), { grip, low, reach } = kit;
    let now, agents, melee;
    function reset() {
      const q = random(seed);
      now = 0;
      agents = Array.from({ length: PER_SIDE * 2 }, (_, k) => {
        const side = k < PER_SIDE ? 0 : 1, n = k % PER_SIDE, s = side ? 1 : -1, d = s * (kit.fight / 2 + RUN + Math.floor(n / 3) * ROW), lat = (n % 3 - 1) * FILE + q.in(-0.12, 0.12);
        return new Agent({ crowd, k, side, seed: q(), hold: kit.hold, grip, low, reach, size: q.in(0.96, 1.04), x: ux * d - uz * lat, z: uz * d + ux * lat, yaw: Math.atan2(-s * ux, -s * uz), idle: "ready" });
      });
      for (const p of agents) p.goal = [p.x + (p.side ? -1 : 1) * ux * RUN, p.z + (p.side ? -1 : 1) * uz * RUN];
      melee = new Melee(q, { reach: kit.fight, attack: kit.attack, limits: [0, 0], odds: [0, 0], room: 1.05, bounds(p) {
        const far = Math.hypot(p.x, p.z), most = REACH + kit.fight / 2;
        if (far > most) { p.x *= most / far; p.z *= most / far; }
      } });
    }
    reset();
    for (const p of agents) { const t = tints[p.side]; crowd.add(hex(t.coat), hex(t.legs), hex(t.trim), p.seed, hex(t.mark)); }
    return { crowd, km: KM, pose(t, ground) {
      if (t < now - STEP) reset();
      while (now < t - 1e-6) {
        now += STEP;
        if (now >= CONTACT) { for (const p of agents) p.mode = "melee"; melee.step(agents, STEP, now); }
        else if (now >= START) for (const p of agents) p.go(...p.goal, RUN / (CONTACT - START), STEP, now, "run");
      }
      for (const p of agents) { p.y = ground(p.x, p.z); p.pose(now); }
    } };
  }

  // Le navi: rotte, vogata e bordate dipendono solo dall'istante. shot(x, z, y, period, shift) = una bocca da fuoco che spara.
  function fleet(b, colors, a, seed, kind) {
    const { ship } = built(kind), crowd = enlist(kind);
    const ram = rams(b), km = ram ? RAM_KM : LINE_KM, path = ram ? RAM : LINE, q = random(seed), tints = tintsOf(b.t, colors), m = mat(), ux = Math.cos(a), uz = Math.sin(a);
    const all = Array.from({ length: SHIPS_PER_SIDE * 2 }, (_, n) => ({ side: Math.floor(n / SHIPS_PER_SIDE), file: n % SHIPS_PER_SIDE - 1, seed: q(), turrets: ship.turrets.map(() => ({ yaw: 0, up: 0.12, back: 0 })) }));
    for (const { side, seed } of all) { const t = tints[side]; crowd.add(hex(t.hull), hex(t.wood), hex(t.trim), seed, hex(t.mark)); }
    return { crowd, km, pose(t, ground, shot) {
      const near = smooth(START, CONTACT, t), clash = near >= 1;
      all.forEach(({ side, file, seed, turrets }, n) => {
        const s = side ? 1 : -1, turn = seed * 6, foe = Math.atan2(-s * ux, -s * uz);
        let d = lerp(path.from, path.to, near), lat, yaw;
        if (ram) {
          d += Math.abs(file) * 0.3 - (clash ? 0.1 * Math.max(0, Math.sin(t * 2.4 + turn)) : 0);
          lat = file * path.file + s * 0.16;
          yaw = foe + 0.08 * Math.sin(t * 0.9 + turn);
        } else {
          lat = file * path.file - s * (1 - near) * 1.2 + s * 0.2 * Math.sin(t * 0.5);
          yaw = Math.atan2(-s * uz, s * ux);
        }
        const x = (ux * s * d - uz * lat) / km, z = (uz * s * d + ux * lat) / km;
        if (clash && !ram) shot((ux * s * (d - 0.24) - uz * lat) / km, (uz * s * (d - 0.24) + ux * lat) / km, 2.6, 1900, seed);
        turrets.forEach((g, k) => { g.yaw = angle(foe - yaw - ship.turrets[k].rest); });
        place(m, x, ground(x, z) + 0.25 * Math.sin(t * 1.7 + turn), z, 0, yaw, 0.05 * Math.sin(t * 1.3 + turn));
        poseShip(ship, crowd, n, m, { yaw, wind: a + 1.2, now: t, seed, phase: t * 0.8 + seed * 0.2, row: clash ? 0.35 : 1, tuck: TUCK, torn: TORN, struck: 0, turrets, lay: angle(foe - yaw) });
      });
    } };
  }

  // Il drappello della battaglia b coi colori "#rrggbb" dei due lati.
  function raise(b, colors, a, seed) {
    const kind = kindOf(b), { crowd, km, pose } = (kind.naval ? fleet : infantry)(b, colors, a, seed, kind), { mesh } = crowd;
    return {
      type: typeOf(b), count: crowd.count, crowd,
      // I colori dei due lati com'è disegnato il loro segno, [r, g, b]
      marks: [0, crowd.count / 2].map(k => [...crowd.tints[3].slice(k * 3, k * 3 + 3)]),
      // Si mette in (x, y, z) km, ingrandito k volte, com'è a sec secondi (still: fermo a scontro cominciato), visibile per fade (0–1),
      // disegnato all'ordine order; ground(x, z) = km del suolo sopra y nel punto (x, z) km dal centro; shot(x, z, y, period, shift),
      // in km dal centro, dà un colpo di cannone.
      draw({ x, y, z, k, sec, still, fade, order, ground, shot }) {
        const size = km * k, { uniforms } = mesh.material;
        pose(still ? STILL : sec, (px, pz) => ground(px * size, pz * size) / size, (px, pz, h, ...when) => shot(px * size, pz * size, h * size, ...when));
        mesh.position.set(x, y, z);
        mesh.scale.setScalar(size);
        mesh.renderOrder = order;
        mesh.visible = fade > 0;
        uniforms.uTime.value = still ? 0 : sec;
        uniforms.uFade.value = clamp(fade);
        crowd.flush();
      },
      hide() { mesh.visible = false; },
      dismiss() {
        mesh.visible = false;
        pool(kind.key).push(crowd);
      },
    };
  }
  return { raise, prepare, models: () => models.size, crowds: () => crowds };
}
