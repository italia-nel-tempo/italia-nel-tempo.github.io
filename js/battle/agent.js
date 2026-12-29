// Un combattente: posizione, stato, posa, e la mischia (cerca l'avversario, si avvicina, colpisce, para, cade).
// Solo calcolo: ciò che accade dipende dal seme e dai passi, non da quante volte si disegna.
import { N, PACE, POSES, Q, STRIDE, solve, stoop } from "./rig.js";
import { clamp, mat, mul, place, smooth, turn } from "./util.js";

const FADE = 0.16, STEP = 0.14;                            // s: quanto dura il passaggio da una posa all'altra, e il passo con cui un piede va al suo posto
const GAIT = ["walk", "run", "flee"], STAND = ["idle", "ready", "aim", "fire", "thrust", "slash", "parry", "duck", "hit"];
const LEFT = [Q.flx, Q.fly, Q.flz], RIGHT = [Q.frx, Q.fry, Q.frz];

// o: crowd (Cast o Crowd) e k, il suo numero lì dentro; x, y, z, yaw, side, seed, hold, size… come qui sotto.
// frame = {m, plane()}: ciò su cui sta (il ponte di una nave), con x, y, z, yaw nel suo spazio; seat = matrice della sella;
// muzzle = [x, y, z] che riceve la punta dell'arma, a reach metri dalla mano, e pole la matrice dell'arma; raise, level e drift come in
// POSES; slope, bare e open come in solve; idle = stato di chi in mischia non ha avversari.
// went = m fatti coi propri passi da quando chi guida la scena l'ha azzerato.
// Per rivedere la scena gli Agent si creano di nuovo: nessuno torna allo stato iniziale.
export class Agent {
  constructor(o) {
    Object.assign(this, { x: 0, y: 0, z: 0, yaw: 0, hold: "musket", grip: 0.42, size: 1, side: 0, frame: null, alive: true, state: "idle", ts: 0, phase: 0, seed: 0,
      kneel: false, fallT: 0.5, dir: 1, foe: null, busy: 0, cool: 0, mode: "script", speed: 0, dark: 0, alpha: 1, bob: 0, cut: -1, cheer: false, moved: false, went: 0,
      pending: null, retry: 0, idle: "ready", shadow: 1, seat: null, muzzle: null, pole: null, raise: 0, level: 0, drift: [0, 0, 0], slope: null, bare: false, open: false }, o);
    this.phase = this.seed; this.q = new Float64Array(N); this.from = new Float64Array(N); this.world = mat(); this.blend = false;
  }
  // Passa a uno stato (chiave di POSES), che comincia a start; la posa di adesso sfuma nella nuova
  to(state, now, force = false, start = now) {
    if (this.state === state && !force) return;
    this.sample(now); this.from.set(this.q); this.blend = true; this.fx = this.x; this.fz = this.z; this.fyaw = this.yaw;
    this.state = state; this.ts = start;
  }
  sample(now) {
    const t = now - this.ts, q = this.q;
    POSES[this.state](q, t, this);
    if (!this.blend || t >= 2 * STEP) return;
    const { from } = this, k = smooth(0, FADE, t), feet = [...LEFT, ...RIGHT].map(c => q[c]);
    for (let c = 0; c < N; c++) q[c] = from[c] + (q[c] - from[c]) * k;
    this.tread(t, k, feet);
  }
  // I piedi nel passaggio di posa: ognuno resta dov'era sul suolo finché non fa un passo; chi si ferma li muove uno alla volta,
  // prima quello più lontano dal suo posto
  tread(t, k, feet) {
    const { q, from } = this, s = Math.sin(this.yaw), c = Math.cos(this.yaw), dx = this.fx - this.x, dz = this.fz - this.z, a = this.fyaw - this.yaw, still = STAND.includes(this.state);
    const was = [LEFT, RIGHT].map(([x, y, z]) => [(dx * c - dz * s) / this.size + from[x] * Math.cos(a) + from[z] * Math.sin(a), from[y], (dx * s + dz * c) / this.size - from[x] * Math.sin(a) + from[z] * Math.cos(a)]);
    const far = was.map((p, n) => Math.hypot(p[0] - feet[n * 3], p[2] - feet[n * 3 + 2])), first = far[0] + from[Q.fly] > far[1] + from[Q.fry] ? 0 : 1;
    [LEFT, RIGHT].forEach((foot, n) => {
      const u = still ? clamp((t - (n === first || far[first] < 0.05 ? 0 : STEP)) / STEP) : k, g = still ? smooth(0, 1, u) : k;
      foot.forEach((i, e) => { q[i] = was[n][e] + (feet[n * 3 + e] - was[n][e]) * g; });
      if (still) q[foot[1]] += Math.min(0.1, far[n] * 0.4) * Math.sin(u * Math.PI);
    });
    // chi parte stacca subito il piede che non porta il peso
    if (GAIT.includes(this.state)) q[(this.phase % 1 + 1) % 1 < 0.5 ? Q.fry : Q.fly] += 0.08 * Math.sin(k * Math.PI);
    if (!still && this.state !== "walk") return;
    // se non corre, un piede resta sempre a terra, e il bacino scende quanto serve perché le gambe ci arrivino
    const up = Math.min(q[Q.fly], q[Q.fry]), long = Math.max(Math.hypot(q[Q.flx] - 0.095, q[Q.flz] - q[Q.pz]), Math.hypot(q[Q.frx] + 0.095, q[Q.frz] - q[Q.pz]));
    q[Q.fly] -= up; q[Q.fry] -= up; q[Q.py] = Math.min(q[Q.py], stoop(long));
  }
  // Passo verso (x, z) alla velocità v; vero se è arrivato
  go(x, z, v, dt, now, state = v > 2.6 ? "run" : "walk") {
    const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz);
    if (d < 0.12) return true;
    const s = Math.min(d, v * dt), gait = v > 2.6 ? "run" : "walk";
    // chi parte da fermo comincia il passo coi piedi dove li ha, sul piede davanti
    if (!GAIT.includes(this.state)) { this.sample(now); const { q } = this, right = q[Q.frz] - q[Q.fry] > q[Q.flz] - q[Q.fly]; this.phase = (1 - clamp(q[right ? Q.frz : Q.flz] / STRIDE[gait], -1, 1)) / 4 + (right ? 0.5 : 0); }
    this.x += dx / d * s; this.z += dz / d * s;
    this.yaw = turn(this.yaw, Math.atan2(dx, dz), 9 * dt);
    this.phase += s / PACE[gait] / this.size;
    this.to(state, now); this.moved = true; this.went += s;
    return false;
  }
  face(x, z, dt, rate = 9) { this.yaw = turn(this.yaw, Math.atan2(x - this.x, z - this.z), rate * dt); }
  die(now, r, dir = r() < 0.6 ? -1 : 1) {
    if (!this.alive) return;
    this.alive = false; this.foe = null; this.dir = dir; this.fallT = r.in(0.42, 0.7); this.to("fall", now);
  }
  // Mette le ossa nella posa dell'istante now e aggiorna muzzle: si chiama anche prima di leggere da dove parte un colpo
  pose(now) {
    this.sample(now);
    if (this.seat) this.world.set(this.seat);
    else {
      place(this.world, this.x, this.y, this.z, 0, this.yaw, 0, this.size);
      if (this.frame) mul(this.world, this.frame.m, this.world);
    }
    solve(this.crowd, this.k, this.q, this.world, this);
    this.pole?.set(solve.weapon);
    if (this.muzzle) { this.muzzle[0] = solve.muzzle[0]; this.muzzle[1] = solve.muzzle[1]; this.muzzle[2] = solve.muzzle[2]; }
  }
  // Posa, stato e suolo per il disegno; ground(x, z) → [a, gx, gz], il piano del suolo in quel punto
  draw(now, ground) {
    this.pose(now);
    this.crowd.setState(this.k, this.alpha, this.dark, this.shadow);
    const g = this.frame ? this.frame.plane() : ground(this.world[3], this.world[11]);
    this.crowd.setGround(this.k, g[0], g[1], g[2]);
  }
}

// Chi è libero para un colpo che arriva a start
function parry(b, now, start = now) {
  if (now < b.busy) return;
  b.to("parry", now, true, start); b.busy = now + 0.62; b.cool = Math.max(b.cool, now + 0.62);
}

// Mischia tra due schiere (side 0 e 1), fra gli agenti in modo "melee". r = sorgente di casi; limits = caduti al più per
// schiera; odds = probabilità che un colpo di ogni schiera vada a segno: due valori uguali se la fonte non dà un vincitore.
// attack = stato del colpo; reach = distanza a cui si colpisce, m; room = spazio fra compagni; blow(a, b, morto) avvisa di
// ogni colpo a segno o parato; bounds(a) tiene ognuno al suo posto (il ponte di una nave).
export class Melee {
  constructor(r, { limits, odds, reach = 1.75, attack = "thrust", speed = 4.6, blow = () => {}, bounds = null, room = 0.85 }) {
    Object.assign(this, { r, reach, attack, speed, limits, odds, blow, bounds, dead: [0, 0], open: true, room });
  }
  step(agents, dt, now) {
    const { r } = this, live = agents.filter(a => a.alive && a.mode === "melee");
    if (r() < 0.5) live.reverse();                         // chi si muove per primo è un caso a ogni passo: nessuna schiera è favorita
    for (const a of live) {
      if (!a.alive) continue;                              // caduto in questo passo
      if (a.pending && now >= a.pending.at) {              // il colpo arriva
        const { foe } = a.pending, kill = a.pending.kill && this.dead[foe.side] < this.limits[foe.side];
        if (foe.alive && foe.mode === "melee") {          // chi ha lasciato la mischia non si colpisce
          this.blow(a, foe, kill);
          if (kill) { this.dead[foe.side]++; foe.die(now, r); a.foe = null; }
          else if (a.pending.kill) parry(foe, now);        // i caduti sono già quanti possono essere: il colpo va parato
        }
        a.pending = null;
      }
      if (now < a.busy) { if (a.foe) a.face(a.foe.x, a.foe.z, dt); continue; }
      if (!a.foe?.alive || a.foe.mode !== "melee" || a.retry < now) {
        let best = null, bd = 1e9;
        for (const b of live) {
          if (b.side === a.side || !b.alive || b.frame !== a.frame) continue;
          const crowded = live.reduce((n, c) => n + (c !== a && c.foe === b ? 1 : 0), 0), d = Math.hypot(b.x - a.x, b.z - a.z) + crowded * 2.2 - (b.foe === a ? 1.5 : 0);
          if (d < bd) { bd = d; best = b; }
        }
        a.foe = best; a.retry = now + 0.6 + r() * 0.5;
      }
      if (!a.foe) { a.to(a.idle, now); continue; }
      const b = a.foe, d = Math.hypot(b.x - a.x, b.z - a.z);
      if (d > this.reach + 0.15) { a.go(b.x, b.z, d > 3 ? this.speed : 2.4, dt, now); continue; }
      a.face(b.x, b.z, dt);
      if (now >= a.cool && this.open) {
        const free = this.dead[b.side] < this.limits[b.side], kill = free && r() < this.odds[a.side];
        a.to(this.attack, now, true); a.busy = now + 0.7; a.cool = now + 0.7 + r() * 0.35; a.pending = { at: now + 0.3, foe: b, kill };
        if (!kill) parry(b, now, now + 0.08);
      } else a.to("ready", now);
    }
    // nessuno sta dentro un altro
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j];
      if (a.frame !== b.frame) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, min = a.side === b.side ? this.room : this.reach * 0.86;
      if (d < min) { const p = (min - d) / d * Math.min(1, 7 * dt) * 0.5; a.x -= dx * p; a.z -= dz * p; b.x += dx * p; b.z += dz * p; }
    }
    if (this.bounds) for (const a of live) this.bounds(a);
  }
}
