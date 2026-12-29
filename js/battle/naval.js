// La recita per mare e sui fiumi: ogni nave (ships.js) segue la sua rotta entro il raggio del luogo, gli armati stanno sui ponti fino
// al 1914, poi si vedono solo le navi. Remi, vele, bandiere, torri e fumo seguono la rotta, il vento e i gesti del copione.
import { Agent, Melee } from "./agent.js";
import { apart, dress, lossesOf } from "./cast.js";
import { Crowd } from "./crowd.js";
import { troop } from "./figures.js";
import { Fx } from "./fx.js";
import { PROPELLER, plane } from "./mounts.js";
import { bolt, dart } from "./props.js";
import { END, HULL, TYPES as T, WHAT as W, eraOf, troopsAt } from "./script.js";
import { FOLD, poseShip, shipOf, strokeOf, sweepOf } from "./ships.js";
import { SAIL, SWING } from "./site.js";
import { angle, apply, clamp, hex, lerp, mat, mul, place, random, smooth, turn } from "./util.js";
import { createWater, waveAt } from "./water.js";

const LIFT = 1;                                            // m sopra il livello del mare: le onde non scendono sotto l'acqua piatta della plancia
const HIT = 3.1;                                           // istante dello speronamento, s
const TURN = SWING * Math.PI / 180, CRUISE = SAIL / END * 0.9;
const LEAP = 3.6;                                          // m che un uomo salta al più da una nave all'altra
const BOARDERS = 16;                                       // m che una nave fa al più per accostarsi a quella che vuole abbordare
const SHOTS = 40;                                          // dardi in volo o piantati
const FLIGHT = 11.5, SPEED = 26;                           // aerei: m sopra il mare e m/s
const MISSILE = { javelin: { make: dart, speed: 17, wait: 0.15, size: 1 }, bow: { make: bolt, speed: 26, wait: 0.03, size: 1.1 }, crossbow: { make: bolt, speed: 30, wait: 0, size: 0.9 } };
const STEAM = [T.CORAZZATA, T.INCROCIATORE, T.CACCIATORPEDINIERE], CANVAS = [T.GALEONE, T.VASCELLO];

const mix = (a, b, t) => "#" + hex(a).map((v, k) => Math.round(lerp(v, hex(b)[k], t) * 255).toString(16).padStart(2, "0")).join("");
// Il fondo delle navi, chiaro per il lato che ha il colore più chiaro nella scheda e scuro per l'altro: legni e vele, ferro dell'Ottocento, grigi dal 1914
const WOOD = ["#ffffff", "#a3968a"], IRON = ["#8d959a", "#26292d"], GREY = ["#c0c7c9", "#5f6a70"];
// Le tinte dei due lati nell'anno t, da quelle della scheda: quelle di dress (cast.js) per l'equipaggio, senza le uniformi della tabella,
// che sono della fanteria; mark su bandiere, vele, fasce e scudi; hull per gli scafi di ferro, wood per i legni
export function tintsOf(t, colors) {
  const marks = apart(colors), bright = marks.map(c => hex(c).reduce((a, v, k) => a + v * [0.21, 0.72, 0.07][k], 0)), pale = bright[0] >= bright[1] ? 0 : 1, at = side => (side === pale ? 0 : 1);
  return dress(eraOf(t), marks).slice(0, 2).map((d, side) => ({ ...d, wood: WOOD[at(side)], hull: mix((t < 1914 ? IRON : GREY)[at(side)], marks[side], 0.05) }));
}

// Quanto lo scafo a, allargato di more, o il suo sperone entra in b, m: i punti del suo bordo nella pianta di b
function depth(a, b, more) {
  const s = Math.sin(a.yaw), c = Math.cos(a.yaw), l = a.half, L = b.half;
  let deep = 0;
  const point = (x, z) => { const [u, w] = b.local(a.x + s * z + c * x, a.z + c * z - s * x); if (Math.abs(w) < L) deep = Math.max(deep, Math.min(b.spec.beam(w) - Math.abs(u), L - Math.abs(w))); };
  for (let k = -10; k <= 10; k++) for (const side of [-1, 1]) point(side * (a.spec.beam(k / 10 * l) + more), k / 10 * (l + more));
  for (let z = l; z < a.reach + more; z += 0.5) point(0, Math.min(z + 0.5, a.reach + more));
  return deep;
}

export function createNaval(script, site, look) {
  const { units, beats, end: win, t: year } = script, low = look.level === "basso", tints = tintsOf(year, look.colors), modern = year >= 1914;
  const hulls = units.filter(u => HULL[u.type]), crews = units.filter(u => u.type === T.EQUIPAGGIO), flyers = units.filter(u => u.type === T.AEREO), per = hulls.filter(u => u.side === 0).length;
  const sailing = CANVAS.includes(hulls[0].type), gunners = sailing || hulls[0].type === T.CORAZZATA;
  const chase = beats.some(e => e.what === W.INSEGUE), boarding = beats.some(e => e.what === W.ABBORDA);

  // Il vento: di traverso alle flotte, un poco da poppa se vanno dalla stessa parte; dei due versi quello che porta il fumo lontano da chi guarda
  const wind = (() => {
    const [a, b] = [0, 1].map(side => hulls.find(u => u.side === side).yaw), off = Math.cos(a - b) > 0.3 ? (chase ? 0.85 : 1.15) : 1.45;
    return [a + off, a - off].sort((p, q) => Math.cos(p) - Math.cos(q))[0];
  })();
  const fx = new Fx({ unit: site.scale, wind: [Math.sin(wind), Math.cos(wind)] });

  const river = site.pools.length > 0, level = river ? site.ground(0, 0)[0] + 0.05 : LIFT;
  const wave = (x, z, t) => level + (river ? 0 : waveAt(x, z, t));
  const water = river ? null : createWater({ ground: look.ground, center: site.center, unit: site.scale, hulls: hulls.map(u => ({ length: HULL[u.type][0], beam: HULL[u.type][1] })) });
  if (water) water.mesh.position.y = LIFT;

  // Modelli: uno per tipo di nave; sui ponti chi combatte da vicino e chi tira, dalla fanteria dell'anno. Con i cannoni tirano tutti.
  const specs = Object.fromEntries([...new Set(hulls.map(u => u.type))].map(type => [type, shipOf(type, !low)]));
  const [foot, shot] = troopsAt(year), GUNNER = troop(gunners && year >= 1700 ? foot : shot, year), FIGHTER = gunners ? GUNNER : troop(foot, year);
  const men = [0, 1].map(side => crews.find(u => u.side === side)?.count ?? 0), marks = side => (gunners ? men[side] : Math.floor(men[side] / 3)), total = men[0] + men[1], tirers = marks(0) + marks(1);
  const missile = MISSILE[GUNNER.hold], fleet = {}, crowds = {};
  for (const type in specs) fleet[type] = new Crowd(specs[type].model, hulls.filter(u => u.type === type).length);
  if (total > tirers) crowds.fighters = new Crowd(FIGHTER.make(), total - tirers);
  if (tirers) crowds.tirers = new Crowd(GUNNER.make(), tirers);
  if (tirers && missile) crowds.darts = new Crowd(missile.make(), SHOTS, { shadow: false });
  const squadron = flyers.reduce((s, u) => s + u.count, 0);
  if (squadron) crowds.planes = new Crowd(plane(year), squadron);
  const all = [...Object.values(fleet), ...Object.values(crowds)];

  let now, q, eye, ships, agents, darts, melee, events, over, planes, bumps;
  const heard = (side, ...whats) => beats.find(e => e.side === side && whats.includes(e.what));
  const sort = () => events.sort((a, b) => a.t - b.t), later = (t, f) => { events.push({ t, f }); sort(); };

  // Lo scafo di type in (x, z), con la prua a yaw, sta tutto nel campo, e sul fiume tutto in acqua
  function fits(type, x, z, yaw) {
    const [L, B] = HULL[type], s = Math.sin(yaw), c = Math.cos(yaw);
    for (let f = -1; f <= 1; f += 0.25) for (const w of [-B, B]) {
      const px = x + s * f * L + c * w, pz = z + c * f * L - s * w;
      if (Math.hypot(px, pz) > site.radius || (river && !site.water(px, pz))) return false;
    }
    return true;
  }

  class Ship {
    constructor(u, order) {
      const spec = specs[u.type], tint = tints[u.side];
      Object.assign(this, { unit: u, type: u.type, spec, side: u.side, order, x: u.x, z: u.z, yaw: u.yaw, seed: q(), half: spec.half, reach: spec.ram ?? spec.half, m: mat(), pl: [0, 0, 0], gone: 0, speed: CRUISE, v: 0, row: 1, phase: q(), push: 0, pushed: 0, drift: 0, kick: 0, list: 0, burn: 0, away: 0,
        foe: null, mate: null, rammed: false, plan: null, stop: false, slow: 0, rush: false, tuck: { 1: 0, [-1]: 0 }, near: 0, torn: new Map(), leak: 0, struck: 0,
        turrets: spec.turrets.map(() => ({ yaw: 0, up: 0.05, back: 0 })), aim: 0, lay: 0, puff: q() });
      this.crowd = fleet[u.type]; this.n = this.crowd.add(hex(tint.hull), hex(tint.wood), hex(mix(tint.mark, "#1d1a18", 0.3)), this.seed, hex(tint.mark));
    }
    // Si porta in (x, z) con la prua a yaw, se lì lo scafo ci sta; altrimenti prova senza accostare, o resta dov'è
    to(x, z, yaw = this.yaw) {
      for (const a of [yaw, this.yaw]) if (fits(this.type, x, z, a)) { this.x = x; this.z = z; this.yaw = a; return true; }
      return false;
    }
    get pace() { return this.stop || this.mate ? 0 : this.slow || (this.rush ? CRUISE * 1.1 : CRUISE); }
    update(dt) {
      const x0 = this.x, z0 = this.z, p = this.plan;
      if (p && now < p.to) {
        // rotta fino all'incontro, dalla velocità di crociera: sempre più svelta se vuole speronare, frenata fino a fermarsi se si accosta
        const u = clamp((now - p.from) / (p.to - p.from)), v = CRUISE * (p.to - p.from) / Math.hypot(p.x1 - p.x0, p.z1 - p.z0);
        const e = p.ram ? lerp(u * u, u, Math.min(1, v)) : Math.min(3, v) * u * (1 - u) ** 2 + u * u * (3 - 2 * u);
        if (!p.ram) this.speed = 0;
        this.to(lerp(p.x0, p.x1, e), lerp(p.z0, p.z1, e), p.yaw0 + angle(p.yaw1 - p.yaw0) * smooth(0, 1, p.ram ? 2 * u : u));
      } else {
        this.speed += clamp(this.pace - this.speed, -1.6 * dt, 1.2 * dt);
        const yaw = this.away && !this.mate ? clamp(turn(this.yaw, this.unit.yaw + this.away, 0.2 * dt), this.unit.yaw - TURN, this.unit.yaw + TURN) : this.yaw, d = Math.max(0, Math.min(this.speed * dt, SAIL - this.gone));
        this.gone += d; this.to(this.x + Math.sin(yaw) * d, this.z + Math.cos(yaw) * d, yaw);
      }
      if (this.push > 0.02) { const d = this.push * dt * smooth(0, 0.5, now - this.pushed); this.to(this.x + Math.sin(this.drift) * d, this.z + Math.cos(this.drift) * d); if (now > this.pushed + 0.5) this.push *= Math.exp(-dt * 2.2); }
      this.v = dt > 1e-4 ? Math.hypot(this.x - x0, this.z - z0) / dt : 0; this.kick *= Math.exp(-dt * 1.4);
      this.row += clamp((this.mate || this.stop ? 0 : this.rush || p ? 1.5 : 1) - this.row, -2.5 * dt, 2 * dt); this.phase += dt * this.row * 0.72;
      this.settle();
    }
    // Sulle onde: quota, beccheggio e rollio dai punti attorno allo scafo; a vela sbanda sottovento, colpita si inclina dalla parte della falla
    settle() {
      const s = Math.sin(this.yaw), c = Math.cos(this.yaw), a = this.half * 0.6, [bow, stern, l, r] = [[s * a, c * a], [-s * a, -c * a], [c * 2, -s * 2], [-c * 2, s * 2]].map(([x, z]) => wave(this.x + x, this.z + z, now));
      const heel = -0.055 * Math.sin(angle(wind - this.yaw)) * (sailing ? 1 : 0.35) * (STEAM.includes(this.type) || river ? 0 : 1);
      place(this.m, this.x, (bow + stern + l + r) / 4, this.z, -Math.atan((bow - stern) / (2 * a)), this.yaw, Math.atan((l - r) / 5) * 0.7 + heel + this.list + this.kick * Math.sin(now * 5.5));
    }
    plane() {                                              // il ponte come piano, per le ombre
      const m = this.m, ny = m[5], p = apply(m, 0, this.spec.deck(0) + 0.05, 0), g = this.pl;
      g[1] = -m[1] / ny; g[2] = -m[9] / ny; g[0] = p[1] - g[1] * p[0] - g[2] * p[2];
      return g;
    }
    local(x, z) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), dx = x - this.x, dz = z - this.z; return [dx * c - dz * s, dx * s + dz * c]; }
    draw() {
      const { crowd, n } = this;
      poseShip(this.spec, crowd, n, this.m, { ...this, wind, now, struck: this.struck && now - this.struck });
      const w = wave(this.x, this.z, now);
      crowd.setGround(n, w + 0.1, 0, 0); crowd.setState(n, 1, 0.3 * this.burn);
      if (water) { const k = ships.indexOf(this); water.ship[k].set(this.x, this.z, Math.sin(this.yaw), Math.cos(this.yaw)); water.way[k].set((modern ? 2.4 : 1.7) * Math.min(this.v, 2.6) + this.kick * 4, 1, 0, 0); }
    }
    stroke(o) { return strokeOf(o, this.phase); }
    sweep(o) { return sweepOf(o, this); }
    splash() {                                             // spruzzi dei remi che entrano in acqua
      if (this.row < 0.3) return;
      this.spec.oars.forEach((o, k) => {
        if (o.bank) return;
        const u = Math.cos(this.stroke(o)), old = (this.last ??= [])[k] ?? 1; this.last[k] = u;
        if (u > 0.2 && old <= 0.2 && !this.torn.has(o) && this.tuck[o.s] < 0.2 && eye() < (low ? 0.25 : 0.5)) { const p = apply(this.m, o.s * (o.x + o.long * 0.9), 0, o.z); fx.splash(eye, [p[0], wave(p[0], p[2], now), p[2]], 0.4, 4); }
      });
    }
    smoke(dt) {                                            // fumaioli: carbone nero nell'Ottocento, più chiaro nel Novecento
      this.puff += dt * (low ? 3 : 6); if (this.puff < 1) return; this.puff -= 1;
      for (const [x, y, z] of this.spec.funnels) { const g = modern ? eye.in(0.3, 0.42) : eye.in(0.16, 0.26), k = this.half / 13; fx.put(apply(this.m, x, y, z), [eye.in(-0.2, 0.2), eye.in(1.5, 2.2), eye.in(-0.2, 0.2)], { life: eye.in(2.6, 4), s0: 0.4 * k, s1: eye.in(1.5, 2.2) * k, g: -0.1, drag: 1.1, c: [g, g, g * 1.02], a: modern ? 0.3 : 0.42, spin: eye(), wind: 2.4 }); }
    }
  }
  const towards = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), far = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  const nearest = s => ships.filter(o => o.side !== s.side).reduce((a, b) => (far(s, b) < far(s, a) ? b : a));
  const flank = s => (Math.sin(towards(s, s.foe) - s.yaw) > 0 ? 1 : -1);          // da che parte ha il nemico: +1 il fianco a +x
  const alive = f => agents.filter(a => a.alive && !a.fling && f(a));

  function man(ship, x, z, shooter) {
    const crowd = shooter ? crowds.tirers : crowds.fighters, kit = shooter ? GUNNER : FIGHTER, d = tints[ship.side], k = q.in(0.92, 1.05), dye = c => hex(c).map(v => Math.min(1, v * k));
    agents.push(new Agent({ crowd, k: crowd.add(dye(d.coat), dye(d.legs), dye(d.trim), q(), hex(d.mark)), ...kit, side: ship.side, x, z, y: ship.spec.deck(z), yaw: flank(ship) * Math.PI / 2, frame: ship, ship, seed: q(), size: q.in(0.97, 1.05), muzzle: [0, 0, 0], shooter, state: shooter ? "aim" : "ready" }));
    keep(agents.at(-1));
  }

  // Il punto a u (0–1) lungo i tratti di ponte liberi [[z, z], …]
  function spot(free, u) {
    let left = u * free.reduce((sum, [a, b]) => sum + b - a, 0);
    for (const [a, b] of free) { if (left <= b - a) return a + left; left -= b - a; }
    return free.at(-1)[1];
  }

  function reset() {
    for (const c of all) c.clear();
    fx.clear(); fx.now = now = 0; over = false; q = random(script.seed); eye = random(script.seed ^ 5); agents = []; events = []; bumps = [];
    darts = crowds.darts ? Array.from({ length: SHOTS }, () => ({ k: crowds.darts.add(), life: 0 })) : [];
    const order = [0, 0];
    ships = hulls.map(u => new Ship(u, order[u.side]++));
    // chi si abborda ha di fronte la nave della stessa corsia: la prima di un lato e l'ultima dell'altro; chi fugge ha dietro la sua pari
    for (const s of ships) s.foe = (boarding || chase) && ships.find(o => o.side !== s.side && o.order === (chase ? s.order : per - 1 - s.order)) || nearest(s);
    for (const { side } of crews) {
      const own = ships.filter(s => s.side === side), each = Math.ceil(men[side] / own.length);
      for (let k = 0; k < men[side]; k++) {
        const s = own[k % own.length], n = Math.floor(k / own.length), { walk, posts, edge } = s.spec;
        if (posts) { const z = spot(posts, (n + 0.5) / each); man(s, flank(s) * (edge(z) - 0.62), z, true); }
        else { const row = Math.floor(n / 2), z = lerp(walk[1] - 0.8, walk[0] + 1, row / Math.max(1, Math.ceil(each / 2) - 1)) + q.in(-0.2, 0.2); man(s, (n % 2 ? 0.95 : -0.95) + q.in(-0.15, 0.15), z, k >= men[side] - marks(side)); }
      }
    }
    planes = flyers.flatMap(u => Array.from({ length: u.count }, (_, n) => { const d = tints[u.side]; return { u, n, side: u.side, k: crowds.planes.add(hex(d.coat), hex(d.legs), hex(d.trim), q(), hex(d.mark)), from: null, seed: q() }; }));
    const { limits, odds } = lossesOf(win, men);
    melee = new Melee(q, { reach: FIGHTER.fight, attack: FIGHTER.attack, speed: 3.8, limits, odds, room: 1.05, bounds: a => a.frame && keep(a), blow(a, b, kill) {
      if (!kill) fx.sparks(eye, apply(a.frame.m, (a.x + b.x) / 2, a.y + 1.2, (a.z + b.z) / 2), 6);
      else if (Math.abs(b.x) > b.frame.spec.edge(b.z) - 1.1 && q() < 0.7) overboard(b);
    } });
    const rams = side => heard(side, W.SPERONA), across = s => Math.abs(Math.cos(towards(s, s.foe) - s.yaw)) < 0.5 && Math.abs(Math.sin(s.foe.yaw - s.yaw)) > 0.7;
    for (const s of ships) {
      if (rams(1 - s.side) && across(s)) s.slow = 0.35;                      // offre il fianco al rostro
      if (rams(s.side) && !s.order && !across(s) && across(s.foe)) ram(s, s.foe);
      else if (boarding && !rams(0) && !rams(1) && !s.side) alongside(s, s.foe, heard(0, W.ABBORDA).t);
      else if (boarding && !s.slow && !s.plan) s.slow = CRUISE * 0.7;
    }
    for (const s of ships) s.settle();
    for (const e of beats) events.push({ t: e.t, f: () => act(e) });
    sort();
  }
  const route = (s, to, ram, x1, z1, yaw1) => { s.plan = { from: 0, to, ram, x0: s.x, z0: s.z, yaw0: s.yaw, x1, z1, yaw1 }; };
  // Contro il fianco di foe: al momento dell'urto la punta del rostro è dentro di reach metri (o ne passa il bordo)
  function ram(s, foe) {
    const f = { x: foe.x + Math.sin(foe.yaw) * foe.slow * HIT, z: foe.z + Math.cos(foe.yaw) * foe.slow * HIT }, yaw = towards(s, f), d = far(s, f) - s.spec.ram - foe.spec.wide + s.spec.reach;
    foe.near = Math.sin(towards(foe, s) - foe.yaw) > 0 ? 1 : -1;
    route(s, HIT, true, s.x + Math.sin(yaw) * d, s.z + Math.cos(yaw) * d, yaw);
  }
  // Le due navi si vengono incontro e si fermano di fianco, su rotte contrarie, coi remi ripiegati fra le due murate
  function alongside(a, b, to) {
    const yaw = Math.atan2(Math.sin(a.yaw) - Math.sin(b.yaw), Math.cos(a.yaw) - Math.cos(b.yaw)), s = Math.sin(yaw), c = Math.cos(yaw), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, dx = a.x - mx, dz = a.z - mz;
    const out = (o, k) => o.spec.oars.reduce((w, r) => Math.max(w, r.x + k * r.long * Math.cos(FOLD)), o.spec.wide), side = dx * c - dz * s >= 0 ? 1 : -1, gap = (Math.max(out(a, 1) + out(b, 0), out(a, 0) + out(b, 1)) + 0.15) / 2, along = dx * s + dz * c, rest = Math.min(-4.2, along + BOARDERS);
    route(a, to, false, mx + s * rest + c * gap * side, mz + c * rest - s * gap * side, yaw); route(b, to, false, mx - s * rest - c * gap * side, mz - c * rest + s * gap * side, yaw + Math.PI);
    a.near = b.near = -side;                               // su rotte contrarie si toccano con la stessa murata
  }

  // Chi è sul ponte ci resta, fuori dagli alberi e da ciò che ingombra; bow = z fin dove va verso prua
  function keep(a, bow = a.frame.spec.walk[1]) {
    const { walk, deck, edge, blocks } = a.frame.spec, side = () => { const w = Math.max(0, edge(a.z) - 0.45); a.x = clamp(a.x, -w, w); };
    a.z = clamp(a.z, walk[0], bow); side();
    for (const [x, z, r] of blocks) { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz), min = r + 0.3; if (d < min) { a.x = x + (d ? dx / d : 1) * min; a.z = z + (d ? dz / d : 0) * min; } }
    side(); a.y = deck(a.z);
  }
  function overboard(a) {
    const M = a.frame.m, [x, y, z] = apply(M, a.x, a.y, a.z), s = Math.sign(a.x) || 1;
    Object.assign(a, { frame: null, x, y, z, shadow: 0, fling: [M[0] * s * 3, 3.2, M[8] * s * 3], dir: 1 }); a.yaw = Math.atan2(a.fling[0], a.fling[2]);
  }
  const kill = a => { if (!a || melee.dead[a.side] >= melee.limits[a.side]) return; melee.dead[a.side]++; a.die(now, q); };
  const falls = side => (win < 0 ? 1 : side === win ? 2 : 1);
  // Le perdite di chi riceve il tiro di side
  const suffer = (side, wait) => { for (let k = 0; k < falls(side); k++) later(now + wait + k * 0.2, () => { const f = alive(a => a.side !== side && a.frame && a.mode !== "melee" && a.mode !== "board"); if (f.length) kill(f[Math.floor(q() * f.length)]); }); };
  // Uno che tira: un dardo che vola e si pianta sulla nave nemica, o un colpo di moschetto
  function loose(a) {
    if (!a.alive || !a.frame || a.mode !== "script") return;
    const to = nearest(a.frame), g = apply(to.m, eye.in(-1.4, 1.4), to.spec.deck(0) + eye.in(0.2, 1.4), eye.in(-6, 6));
    a.to("fire", now, true); a.pose(now);
    if (GUNNER.gun) { const d = g.map((v, k) => v - a.muzzle[k]), l = Math.hypot(...d); fx.shot(eye, a.muzzle, d.map(v => v / l), low ? 0.3 : 0.45); return; }
    later(now + missile.wait, () => {
      const b = darts.find(c => c.life <= 0) ?? darts.find(c => c.stuck); if (!b || !a.alive || !a.frame) return;
      a.pose(now);
      const p = [...a.muzzle], t = Math.max(0.35, Math.hypot(g[0] - p[0], g[2] - p[2]) / missile.speed);
      Object.assign(b, { life: 1, p, v: [(g[0] - p[0]) / t, (g[1] - p[1]) / t + 4.9 * t, (g[2] - p[2]) / t], end: now + t, to, stuck: null });
    });
  }
  // Una colonna d'acqua alta k volte 5 m
  function column(x, z, k) {
    const y = wave(x, z, now);
    for (let n = 0; n < (low ? 10 : 20); n++) fx.put([x + eye.in(-0.3, 0.3) * k, y, z + eye.in(-0.3, 0.3) * k], [eye.in(-0.7, 0.7) * k, eye.in(5, 12) * k, eye.in(-0.7, 0.7) * k], { life: eye.in(1.1, 1.8), s0: 0.22 * k, s1: 0.75 * k, g: 9.5 * k, drag: 0.35, c: [0.92, 0.97, 1], a: 0.6, spin: eye() });
    fx.splash(eye, [x, y, z], 1.3 * k, low ? 6 : 12);
  }
  // La vampa di un pezzo a polvere nera in p verso d, e n sbuffi di fumo fitto che restano davanti al fianco e vanno col vento. I granelli
  // sono contati: due bordate di quattro navi stanno insieme nei CAP di fx.js.
  function blast(p, d, n) {
    fx.put(p, [d[0] * 3, 0, d[2] * 3], { life: 0.13, s0: 1.1, s1: 0.4, c: [1.7, 1.05, 0.45], type: 1 }); fx.put(p, [d[0] * 9, 0.4, d[2] * 9], { life: 0.2, s0: 0.35, s1: 0.1, c: [1.8, 1.2, 0.5], type: 1, drag: 3 });
    for (let k = 0; k < n; k++) { const u = eye.in(3, 5 + k * 3.5), g = eye.in(0.84, 0.97); fx.put(p, [d[0] * u + eye.in(-0.8, 0.8), eye.in(0.2, 1.1), d[2] * u + eye.in(-0.8, 0.8)], { life: eye.in(2.8, 4.4), s0: 0.7, s1: eye.in(2.1, 3.2), g: -0.12, drag: 2.3, c: [g, g, g * 0.98], a: 0.78, spin: eye(), wind: 0.8 }); }
  }
  // Un colpo di cannone dal punto [x, y, z] dello scafo di s, dalla parte dir, e dove arriva: sul fianco di foe (hit) o in acqua (miss)
  function cannon(s, at, dir, foe, hit, miss = !hit) {
    const p = apply(s.m, ...at), [lx] = foe.local(p[0], p[2]), side = lx > 0 ? 1 : -1, g = apply(foe.m, side * (hit ? foe.spec.wide * 0.9 : foe.spec.wide + eye.in(1.2, 4.5)), 1.3, eye.in(-0.7, 0.7) * foe.half), l = Math.hypot(g[0] - p[0], g[2] - p[2]);
    const d = [s.m[0] * dir[0] + s.m[2] * dir[1], 0.03, s.m[8] * dir[0] + s.m[10] * dir[1]];
    blast(p, d, low ? 2 : 3);
    later(now + 0.12 + l / 90, () => { if (hit) { fx.splinters(eye, g, 0.7, 10); for (let k = 0; k < 2; k++) fx.dust(eye, g, 1.6, [0.7, 0.68, 0.64]); } else if (miss) fx.splash(eye, [g[0], wave(g[0], g[2], now), g[2]], 1.2, 7); });
  }
  // La bordata: i pezzi del fianco verso il nemico, da prua a poppa in 0,8 s. Chi ha il nemico a prua o a poppa ha solo i due pezzi di caccia.
  function broadside(s) {
    const foe = chase ? s.foe : nearest(s), rel = angle(towards(s, foe) - s.yaw), side = Math.sin(rel) > 0 ? 1 : -1, { guns, half, deck } = s.spec;
    if (Math.abs(Math.sin(rel)) < 0.55) { const e = Math.cos(rel) > 0 ? 1 : -1; for (const [k, x] of [-0.7, 0.7].entries()) later(now + 0.1 + k * 0.35, () => cannon(s, [x, deck(e * (half - 1.5)) + 0.7, e * (half - 0.2)], [0, e], foe, !k)); return; }
    const own = guns.filter((_, k) => !low || k % 2 === 0).sort((a, b) => b[2] - a[2]);
    own.forEach(([x, y, z], k) => later(now + k / own.length * 0.8, () => { cannon(s, [side * x, y, z], [side, 0], foe, k % 5 === 2, k % 2 === 1); s.kick = Math.max(s.kick, 0.02); }));
  }
  // La torre k di s può battere foe se non deve girarsi oltre le sovrastrutture
  const REACH = 2.35, bears = (s, k, foe) => Math.abs(angle(towards(s, foe) - s.yaw - s.spec.turrets[k].rest)) < REACH;
  function salvo(s) {
    const foe = nearest(s);
    s.spec.turrets.forEach((t, k) => {
      if (!bears(s, k, foe)) return;
      later(now + 0.25 + k * 0.17, () => {
        const a = s.turrets[k], yaw = t.rest + a.yaw, big = s.type === T.INCROCIATORE ? 1 : 0.62, d = [s.m[0] * Math.sin(yaw) + s.m[2] * Math.cos(yaw), a.up + 0.05, s.m[8] * Math.sin(yaw) + s.m[10] * Math.cos(yaw)];
        a.back = 0.35 * big;
        for (const x of t.barrels) { const reach = t.pivot[2] + t.long; fx.shot(eye, apply(s.m, t.at[0] + Math.cos(yaw) * x + Math.sin(yaw) * reach, t.at[1] + t.pivot[1] + a.up * t.long, t.at[2] - Math.sin(yaw) * x + Math.cos(yaw) * reach), d, (low ? 0.9 : 1.25) * big); }
        for (let n = 0; n < (low ? 2 : 4); n++) {
          const u = eye.in(2, 6) * big, g = eye.in(0.55, 0.72), at = t.pivot[2] + t.long;
          fx.put(apply(s.m, t.at[0] + Math.sin(yaw) * at, t.at[1] + t.pivot[1] + a.up * t.long, t.at[2] + Math.cos(yaw) * at), [d[0] * u, eye.in(0.2, 0.9), d[2] * u], { life: eye.in(1.4, 2.4), s0: 0.3 * big, s1: eye.in(1.2, 1.9) * big, g: -0.1, drag: 2.4, c: [g, g * 0.98, g * 0.94], a: 0.5, spin: eye(), wind: 1.4 });
        }
        const l = far(s, foe);
        for (let c = 0; c < (low ? 1 : t.barrels.length); c++) later(now + 0.35 + l / 60 + c * 0.13, () => {
          const e = eye() < 0.5 ? -1 : 1, [x, , z] = apply(foe.m, e * eye.in(foe.spec.wide + 1.8, foe.spec.wide + 6), 0, eye.in(-1.1, 1.1) * foe.half);
          if (ships.every(o => { const [u, w] = o.local(x, z); return Math.abs(u) > o.spec.wide + 0.8 || Math.abs(w) > o.half + 1; })) column(x, z, big);
        });
      });
    });
  }
  // I siluri: tre scie dritte dai tubi verso la nave più grande dell'altro lato
  function torpedoes(s) {
    const main = ships.find(o => o.side !== s.side && !o.order), side = Math.sin(towards(s, main) - s.yaw) > 0 ? 1 : -1; s.rush = true; s.aim = towards(s, main);
    later(now + 0.7, () => {
      const [x0, , z0] = apply(s.m, side * (s.spec.wide + 0.4), 0, s.spec.tubes.at[2]), run = Math.max(6, Math.hypot(main.x - x0, main.z - z0) - 5), a = Math.atan2(main.x - x0, main.z - z0);
      for (let n = -1; n <= 1; n++) {
        const s1 = Math.sin(a + n * 0.13), c1 = Math.cos(a + n * 0.13); fx.splash(eye, [x0, wave(x0, z0, now), z0], 0.7, 7);
        for (let d = 0; d < run; d += low ? 0.9 : 0.5) fx.put([x0 + s1 * d, wave(x0 + s1 * d, z0 + c1 * d, now + d / 6.5) + 0.12, z0 + c1 * d], [0, 0.03, 0], { life: 2.4, s0: 0.16, s1: 0.42, c: [0.9, 0.97, 1], a: 0.6, spin: eye(), delay: d / 6.5 });
      }
    });
    later(now + 1.4, () => { s.away = -side * TURN; });
  }

  function act({ side, what }) {
    const own = ships.filter(s => s.side === side), sheer = (s, k) => { s.away ||= -(Math.sin(towards(s, nearest(s)) - s.yaw) > 0 ? 1 : -1) * k; };
    if (what === W.TIRA) { for (const a of alive(b => b.side === side && b.shooter && b.frame)) later(now + q.in(0, 0.9), () => loose(a)); suffer(side, 0.6); }
    else if (what === W.SPERONA) for (const s of own.filter(o => o.plan?.ram)) strike(s);
    else if (what === W.AFFIANCA) for (const s of own) { if (!s.plan) { s.push = 1.55; s.pushed = now; s.drift = towards(s, s.foe) - 0.01; } }
    else if (what === W.ABBORDA) {
      for (const s of own) {
        const f = s.foe; if (!s.rammed && !s.plan?.ram && far(s, f) > s.half * 1.6) continue;
        if (s.plan?.ram || !f.plan?.ram) { s.mate = f; f.mate = s; }
        if (s.mate) alive(a => a.frame === s && !a.shooter).filter((a, k) => k % 2 === 0 || s.plan?.ram).forEach((a, k) => { a.mode = "board"; a.wait = now + k * 0.16; a.over = f; });
      }
    }
    else if (what === W.MISCHIA) { for (const a of alive(b => b.side === side && !b.shooter && b.mode !== "board" && b.frame?.mate)) a.mode = "melee"; }
    else if (what === W.BORDATA) { for (const s of own) broadside(s); if (!chase) for (const a of alive(b => b.side === side && far(b.frame, nearest(b.frame)) < 26)) later(now + q.in(0.3, 1.2), () => loose(a)); suffer(side, 0.7); }
    else if (what === W.SALVA) for (const s of own) salvo(s);
    else if (what === W.SILURA) for (const s of own.filter(o => o.spec.tubes)) torpedoes(s);
    else if (what === W.VIRA) for (const s of own) sheer(s, TURN * 0.85);
    else if (what === W.SI_RIPARA) for (const s of own) sheer(s, 0.23);
    else if (what === W.SORVOLA) { for (const p of planes) if (p.side === side) p.from = now; }
    else if (what === W.INSEGUE) for (const s of own) s.rush = true;
    else if (what === W.COLPITA) {
      const s = own.reduce((a, b) => (far(b, nearest(b)) < far(a, nearest(a)) ? b : a)), p = apply(s.m, 0.4, s.spec.deck(0) + 1.2, s.half * 0.15);
      later(now + 0.9, () => { fx.burst(eye, p, wave(p[0], p[2], now), s.half / 14); s.kick = 0.05; s.burn = 0.05; s.slow = 0.45; s.rush = false; });
    }
    else if (what === W.RIPIEGA) {
      over = true; melee.open = false;
      for (const s of own) if (s.mate) s.struck = now; else sheer(s, TURN);
      for (const a of alive(b => b.side === side && (b.mode === "melee" || b.frame?.mate))) { a.mode = "yield"; a.after = now + q.in(0, 0.5); }
    }
    else if (what === W.AVANZA) { over = true; melee.open = false; for (const s of own) if (!s.mate) s.slow = 0.5; for (const a of alive(b => b.side === side && b.mode === "melee")) a.mode = "script"; }
    else if (what === W.ESULTA) for (const a of alive(b => b.side === side && b.mode !== "board")) { a.mode = "win"; a.after = now + q.in(0, 0.6); }
    else if (what === W.SI_FERMA) for (const s of own) s.stop = true;
  }
  // Il rostro nel fianco: la nave colpita si inclina e imbarca acqua
  function strike(s) {
    const f = s.foe, tip = apply(s.m, 0, 1, s.spec.ram), [across] = f.local(tip[0], tip[2]);
    s.mate = f; f.mate = s; f.rammed = true; f.near = across < 0 ? -1 : 1; f.leak = now;
    for (const o of [f, s]) { o.push = 1.2; o.pushed = now - 0.5; o.drift = s.yaw; o.kick = o === f ? 0.16 : 0.06; }
    fx.splinters(eye, tip, 1, low ? 24 : 44); fx.splash(eye, [tip[0], wave(tip[0], tip[2], now), tip[2]], 1.5, 24); for (let k = 0; k < 6; k++) fx.dust(eye, tip, 1.7, [0.75, 0.7, 0.62]);
    for (const a of alive(b => b.frame === f)) { a.to("hit", now, true); a.busy = now + 0.5; }
  }

  const spearing = (a, b) => a.plan?.ram && a.foe === b;     // il rostro che cerca il fianco di b
  // Se dalla parte side, a portata di remo, c'è lo scafo di un'altra nave che non sperona né è speronata da s
  const close = (s, side) => s.spec.oars.length && ships.some(o => {
    if (o === s || spearing(s, o) || spearing(o, s) || far(s, o) > s.half + o.half + 6) return false;
    for (let k = -4; k <= 4; k++) { const f = k / 4 * o.reach, [x, z] = s.local(o.x + Math.sin(o.yaw) * f, o.z + Math.cos(o.yaw) * f); if (x * side > 0 && Math.abs(z) < s.half && Math.abs(x) < s.spec.wide + o.spec.wide * (1 - (k / 4) ** 2) + s.spec.oars[0].long + 1) return true; }
    return false;
  });
  // I remi che si incrociano con lo scafo di chi sperona si spezzano: quelli di f sulla prua di s, quelli di s sul fianco di f. Resta un
  // moncone, o niente se ci passa anche lo scalmo.
  function snap(s, f) {
    for (const [a, b] of [[f, s], [s, f]]) {
      const hit = (o, u) => { const y = a.sweep(o), p = apply(a.m, o.s * (o.x + Math.cos(y) * o.long * u), 0, o.z - Math.sin(y) * o.long * u), [x, z] = b.local(p[0], p[2]); return z < b.reach + 0.3 && z > -b.half && Math.abs(x) < b.spec.beam(z) + 0.5 && p; };
      for (const o of a.spec.oars) {
        const stump = a.torn.get(o); if (stump === 0) continue;
        const p = hit(o, 1) || hit(o, 0.6) || hit(o, 0.3); if (hit(o, 0)) a.torn.set(o, 0); else if (p && !stump) a.torn.set(o, 0.3);
        if (p && stump === undefined) fx.splinters(eye, p, 0.35, low ? 1 : 2);
      }
    }
  }
  // Le navi non si entrano dentro: chi si tocca scivola via, con una spinta che cresce e cala in fretta ma non di colpo, salvo il rostro nel fianco
  function part(dt) {
    for (let i = 0; i < ships.length; i++) for (let j = i + 1; j < ships.length; j++) {
      const a = ships[i], b = ships[j], pair = i * ships.length + j; if (spearing(a, b) || spearing(b, a) || !bumps[pair] && far(a, b) > a.reach + b.reach + 1) continue;
      const more = a.mate === b || a.plan ? 0.05 : 0.9, deep = Math.max(depth(a, b, more), depth(b, a, more)), v = bumps[pair] = (bumps[pair] ?? 0) + clamp(Math.min(2.4, 8 * deep) - (bumps[pair] ?? 0), -10 * dt, 10 * dt); if (!v) continue;
      // via da chi si tocca: di traverso se le navi sono di fianco, per il lungo se una ha l'altra davanti
      const [x, z] = a.local(b.x, b.z), y = a.yaw + Math.atan2(x / (a.spec.wide + b.spec.wide) ** 2, z / (a.half + b.half) ** 2), d = v * dt;
      a.to(a.x - Math.sin(y) * d, a.z - Math.cos(y) * d); b.to(b.x + Math.sin(y) * d, b.z + Math.cos(y) * d);
    }
  }
  function step(dt) {
    now += dt; fx.now = now;
    while (events.length && events[0].t <= now) events.shift().f();
    for (const s of ships) {
      if (s.leak) s.list = -0.13 * s.near * smooth(0, 5, now - s.leak);
      if (s.burn) { s.burn = Math.min(1, s.burn + dt * 0.5); if (eye() < dt * (low ? 12 : 26)) fx.fire(eye, apply(s.m, eye.in(-0.8, 0.8), s.spec.deck(0) + 1, s.half * eye.in(-0.05, 0.3)), (0.8 + s.burn * 0.8) * s.half / 13); }
      // i remi si ripiegano dalla parte dove un'altra nave si accosta o passa troppo vicino
      for (const side of [1, -1]) { const tuck = s.near === side && s.spec.oars.length && ((s.plan && !s.plan.ram && now > s.plan.to - 2.4) || (s.mate && !s.rammed && !s.plan?.ram)) || close(s, side); s.tuck[side] = clamp(s.tuck[side] + (tuck ? 1.1 : -0.8) * dt); }
      s.turrets.forEach((a, k) => { const foe = nearest(s), t = s.spec.turrets[k], on = !s.stop && bears(s, k, foe); a.yaw = turn(a.yaw, on ? angle(towards(s, foe) - s.yaw - t.rest) : 0, 1.1 * dt); a.up += clamp((on ? 0.2 : 0.03) - a.up, -0.2 * dt, 0.2 * dt); a.back *= Math.exp(-dt * 4); });
      if (s.aim) s.lay = turn(s.lay, angle(s.aim - s.yaw), 2.2 * dt);
      s.update(dt);
    }
    part(dt);
    for (const s of ships) if (s.plan?.ram && now > HIT - 1) snap(s, s.foe);
    for (const s of ships) {
      s.settle(); s.splash(); if (s.spec.funnels.length) s.smoke(dt);
      if (s.v > (modern ? 0.7 : 1.8) && eye() < dt * (modern ? 14 : 22)) { const e = eye() < 0.5 ? -1 : 1, p = apply(s.m, e * 0.3, 0, s.half - 0.5); fx.splash(eye, [p[0], wave(p[0], p[2], now) + 0.1, p[2]], modern ? 0.45 : 0.65, 5); }
    }
    for (const a of agents) {
      if (a.fling) {
        const f = a.fling; if (a.gone) continue;
        f[1] -= 10 * dt; a.x += f[0] * dt; a.y += f[1] * dt; a.z += f[2] * dt;
        const w = wave(a.x, a.z, now); if (a.y < w - 0.2) { a.gone = true; a.alpha = 0; fx.splash(eye, [a.x, w, a.z], 1.05, 14); }
        continue;
      }
      if (!a.alive) {                                      // chi cade resta sul ponte
        const { edge, walk, deck } = a.frame.spec, w = Math.max(0, edge(a.z) - 1.15), k = Math.min(1, 5 * dt);
        a.x += (clamp(a.x, -w, w) - a.x) * k; a.z += (clamp(a.z, walk[0] + 1, walk[1] - 1) - a.z) * k; a.y = deck(a.z); continue;
      }
      if (a.mode === "board") board(a, dt);
      else if (a.mode === "win") { if (now > a.after) a.to("cheer", now); }
      else if (a.mode === "yield") { if (now > a.after) { a.kneel = true; a.to("aim", now); } }
      else if (a.mode === "script") {
        const p = apply(a.frame.m, a.x, a.y, a.z), foe = a.frame.mate ?? nearest(a.frame);
        a.yaw = turn(a.yaw, Math.atan2(foe.x - p[0], foe.z - p[2]) - a.frame.yaw, 4 * dt);
        if (a.state === "fire" ? now - a.ts > 0.7 : now > a.busy) a.to(a.shooter ? "aim" : "ready", now);
      }
    }
    melee.step(agents, dt, now);
    for (const b of darts) {
      if (b.life <= 0 || b.stuck) continue;
      b.v[1] -= 9.8 * dt; for (let c = 0; c < 3; c++) b.p[c] += b.v[c] * dt;
      if (now > b.end) { const M = b.to.m, d = [b.p[0] - M[3], b.p[1] - M[7], b.p[2] - M[11]];     // si pianta sulla nave e la segue
        b.stuck = [0, 1, 2].map(c => M[c] * d[0] + M[4 + c] * d[1] + M[8 + c] * d[2]); b.yaw = Math.atan2(b.v[0], b.v[2]) - b.to.yaw; b.pitch = -Math.atan2(b.v[1], Math.hypot(b.v[0], b.v[2])); }
    }
  }
  // Da dove a salta sulla nave f e dove atterra, appena dentro la murata: {x, z} sulla sua nave, to = {x, z} su f, long = m di salto. Fra i
  // passaggi più corti ognuno ha il suo. null se le due navi sono troppo lontane
  function gangway(a, f) {
    const s = a.frame, { walk, edge } = s.spec, [z0, z1] = f.spec.walk, ways = [], bow = s.plan?.ram ? s.half - 0.8 : walk[1];
    for (let z = walk[0]; z <= bow; z += 0.4) for (const e of [-1, 1]) {
      const x = e * Math.max(0, edge(z) - 0.35), p = apply(s.m, x, 0, z), [lx, lz] = f.local(p[0], p[2]), tz = clamp(lz, z0 + 0.5, z1 - 0.5), w = Math.max(0, f.spec.edge(tz) - 0.6), to = { frame: f, x: clamp(lx, -w, w), z: tz };
      keep(to); ways.push({ x, z, to, long: Math.hypot(lx - to.x, lz - to.z) });
    }
    const best = Math.min(...ways.map(w => w.long)); if (best > LEAP) return null;
    const near = ways.filter(w => w.long <= Math.min(LEAP, best + 0.5));
    return near[Math.floor(a.seed * near.length)];
  }
  // Corre al passaggio, salta sulla nave nemica, e di là combatte
  function board(a, dt) {
    const f = a.over, s = a.frame;
    if (!a.jump) {
      if (now >= a.wait) { a.way = gangway(a, f); a.wait = now + 0.4; }
      if (!a.way) { if (a.state === "run") a.to("ready", now); return; }
      if (!a.go(a.way.x, a.way.z, 5, dt, now)) { keep(a, s.plan?.ram ? s.half - 0.8 : undefined); return; }
      a.way = gangway(a, f); if (!a.way || Math.hypot(a.way.x - a.x, a.way.z - a.z) > 0.5) return;
      const from = apply(s.m, a.x, a.y, a.z);
      a.jump = { t: now, from, to: a.way.to, last: clamp(a.way.long / 5, 0.3, 0.75), up: 0.3 + 0.2 * a.way.long };
      a.frame = null; [a.x, a.y, a.z] = from; a.yaw += s.yaw; a.to("run", now); return;
    }
    const j = a.jump, u = clamp((now - j.t) / j.last), p = apply(f.m, j.to.x, f.spec.deck(j.to.z), j.to.z);
    a.yaw = turn(a.yaw, Math.atan2(p[0] - j.from[0], p[2] - j.from[2]), 12 * dt); a.phase += dt * 1.1;
    a.x = lerp(j.from[0], p[0], u); a.z = lerp(j.from[2], p[2], u); a.y = lerp(j.from[1], p[1], u) + Math.sin(u * Math.PI) * j.up;
    if (u >= 1) { Object.assign(a, { frame: f, x: j.to.x, z: j.to.z, mode: over ? "script" : "melee" }); a.yaw -= f.yaw; keep(a); }
  }

  // Dove sta un aereo: in volo dritto da dietro il suo lato fin oltre il nemico, uno dietro l'altro; chi viene incontro passa sopra
  const flight = p => {
    const s = Math.sin(p.u.yaw), c = Math.cos(p.u.yaw), f = p.u.x * s + p.u.z * c + (p.from === null ? 0 : (now - p.from) * SPEED + 12) - p.n * 8, w = (s < 0 ? 1 : -1) * (p.n * 6 - 3);
    return [s * f + c * w, level + FLIGHT + p.n * 1.2 + (p.side && planes.some(o => !o.side) ? 5 : 0), c * f - s * w];
  };
  const m = mat(), prop = mat();
  function draw() {
    for (const s of ships) s.draw();
    for (const a of agents) a.draw(now, () => [-50, 0, 0]);
    for (const p of planes) {
      const c = crowds.planes, [x, y, z] = flight(p), seen = p.from !== null;
      if (seen) place(m, x, y, z, 0.03 * Math.sin(now * 1.3 + p.seed * 9), p.u.yaw, 0.12 * Math.sin(now * 0.9 + p.seed * 7)); else place(m, 0, -50, 0, 0, 0, 0, 0);
      c.setBone(p.k, 0, m); c.setBone(p.k, 1, mul(prop, m, place(prop, 0, 0, PROPELLER, 0, 0, now * 60))); c.setGround(p.k, level, 0, 0); c.setState(p.k, 1, 0, seen ? 1 : 0);
    }
    for (const b of darts) {
      if (b.life <= 0) place(m, 0, -50, 0, 0, 0, 0, 0);
      else if (b.stuck) mul(m, b.to.m, place(m, ...b.stuck, b.pitch, b.yaw, 0, missile.size));
      else place(m, ...b.p, -Math.atan2(b.v[1], Math.hypot(b.v[0], b.v[2])), Math.atan2(b.v[0], b.v[2]), 0, missile.size);
      crowds.darts.setBone(b.k, 0, m);
    }
    for (const c of all) c.flush();
    fx.flush();
  }

  // Ciò che c'è adesso; state di una nave: in rotta, agganciata, o vinta (ha ammainato)
  const stats = () => ({ dead: [...melee.dead], figures: [...ships.map(s => ({ type: s.type, side: s.side, x: s.x, y: s.m[7], z: s.z, yaw: s.yaw, alive: true, state: s.struck ? "vinta" : s.mate ? "agganciata" : "rotta" })),
    ...agents.map(a => { const [x, y, z] = a.frame ? apply(a.frame.m, a.x, a.y, a.z) : [a.x, a.y, a.z]; return { type: T.EQUIPAGGIO, side: a.side, x, y, z, alive: a.alive, state: a.state }; }),
    ...planes.map(p => { const [x, y, z] = flight(p); return { type: T.AEREO, side: p.side, x, y, z, alive: true, state: p.from === null ? "idle" : "ride" }; })] });
  reset();
  return { meshes: [...(water ? [water.mesh] : []), ...all.flatMap(c => c.meshes), ...fx.meshes], reset, step, draw, now: () => now, end: END, shots: script.shots, stats,
    dispose() { for (const c of all) c.dispose(); fx.dispose(); water?.dispose(); } };
}
