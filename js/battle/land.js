// La recita a terra e degli assedi: fanti, tiratori, cavalli e cannoni fanno i gesti del copione, ognuno lungo la sua corsia.
// Posizioni in metri della scena; f = metri fatti in avanti dal posto di partenza, lungo la direzione dell'unità.
import { Agent, Melee } from "./agent.js";
import { dress, lossesOf, shade } from "./cast.js";
import { Crowd } from "./crowd.js";
import { flagModel, rider, troop } from "./figures.js";
import { Fx } from "./fx.js";
import { BORE, GRIPS, MUZZLE, NEST, PROPELLER, TURRET, WHEEL, cannon, elephant, horse, nest, plane, tank } from "./mounts.js";
import { bolt, bridge as arch, bush, dart, deckOf, oak, pine, poplar, rock, stubble, tuft, wheat } from "./props.js";
import { AMBLE, ARMS, PACE, solveElephant, solveHorse } from "./rig.js";
import { CREW, DESTRA, END, FIELD, FORMS, TYPES as T, WHAT as W, spots } from "./script.js";
import { CREWS, WALLS, createSiege, standOff } from "./siege.js";
import { FLAT, RETREAT, inPool } from "./site.js";
import { TAU, clamp, hex, lerp, mat, mul, place, random, smooth, turn } from "./util.js";

const FOOT = [T.OPLITA, T.LEGIONARIO_OVALE, T.LEGIONARIO_RETTANGOLARE, T.FANTE_TARDO, T.UOMO_D_ARME, T.FANTE_LANCIA, T.PICCHIERE, T.FANTE_TRICORNO, T.FANTE_SHAKO, T.FANTE_KEPI, T.FANTE_ELMETTO];
const SHOT = [T.VELITE, T.ARCIERE, T.BALESTRIERE, T.ARCHIBUGIERE, T.MOSCHETTIERE, T.CACCIATORE];
const GUNS = [T.CANNONE, T.MITRAGLIATRICE, T.CANNONE_ASSEDIO], BEASTS = [T.ELEFANTE, T.CARRO];
// Ciò che si lancia o si scocca: modello, quando parte dopo l'inizio del tiro (s), per quanto la mano resta vuota, m/s, grandezza
const MISSILE = { javelin: { make: dart, wait: 0.15, gone: 1.1, speed: 17, size: 1 }, bow: { make: bolt, wait: 0.03, gone: 0.9, speed: 26, size: 0.8 }, crossbow: { make: bolt, wait: 0, gone: 0, speed: 30, size: 0.6 } };

const FEW = 3, SPARED = 2;                                 // fanti della prima schiera: con meno di tanti entra la seconda; tanti ne lascia una scarica
const COLOURS = { back: 2.3, north: 1.3, room: 3 };        // m: il portabandiera dal compagno più impegnato, indietro e verso nord, lontano da chi guarda; raggio in cui si contano i combattenti
const WALK = 1.4, RUN = 4.6, GALLOP = 9;                   // m/s
const BRINK = 0.7;                                         // m: oltre la mezza larghezza del fosso, il ciglio nudo
const NEAR = 4;                                            // m: l'avversario a cui si va addosso
const HELD = 7.4;                                          // m dal centro alla prima riga di chi tiene l'altura
const COAT = ["#6b4326", "#3b2a20", "#8a5a33", "#4e3222"]; // mantelli dei cavalli
// Per copertura (COVERS di cards.js: prato, campi, latifoglie, conifere, macchia, roccia) quanti alberi e quali, quanta erba e quale; nei campi il
// grano è in piedi solo da maturo (site.ripe), altrimenti ci sono le stoppie
const GREEN = [[9, oak, 1, tuft], [9, poplar, 0.9, stubble], [26, oak, 0.8, tuft], [26, pine, 0.7, tuft], [24, bush, 0.8, tuft], [22, rock, 0.25, tuft]];
const FLIGHT = 6.5, SPEED = 26;                            // aerei: m sopra il campo e m/s
const STAND = { [T.ELEFANTE]: 2.6, [T.CARRO]: 4.6 }, ROOM = { [T.ELEFANTE]: 1.3, [T.CARRO]: 1.9 };   // m: a quanto si fermano da chi hanno davanti, e mezza larghezza

// Distanze, m, a cui il cavaliere colpisce un fante e un altro cavaliere
const LANCE = { spear: { near: 2.8, far: 4.6 }, pistol: { near: 3.6, far: 6 }, sword: { near: 2, far: 4.2 } };
// Dove sta chi serve un pezzo, di fianco (w) e in avanti (f), e che cosa tiene
const POSTS = { old: [{ w: -1.05, f: 0.75, hold: "rammer" }, { w: 1.15, f: -0.9, hold: "empty" }], field: [{ w: -0.75, f: -0.95, hold: "empty" }, { w: 0.8, f: -1.3, hold: "empty" }],
  nest: [{ w: 0, f: -GRIPS - 0.44, hold: "handles" }, { w: 0.85, f: -0.35, hold: "empty" }] };

export function createLand(script, site, look) {
  const { units, beats, end: win } = script, besieged = script.kind === "siege", low = look.level === "basso";
  const suits = dress(script.era, look.colors, script.uniforms).map(d => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, hex(v)]))), suit = side => suits[side < 0 ? 2 : side], fx = new Fx({ unit: site.scale });
  const find = type => units.find(u => u.type === type), wall = units.find(u => WALLS.includes(u.type)), bridge = find(T.PONTE), hill = find(T.ALTURA);
  const span = bridge && [...FIELD.bridge], held = hill?.side ?? -1;

  const at = (x, z) => { const [a, gx, gz] = site.ground(x, z); return a + gx * x + gz * z; };
  // (lungo, di traverso) rispetto a un'unità
  const local = (u, x, z) => { const s = Math.sin(u.yaw), c = Math.cos(u.yaw), dx = x - u.x, dz = z - u.z; return [dx * s + dz * c, dx * c - dz * s]; };
  const world = (u, f, w) => { const s = Math.sin(u.yaw), c = Math.cos(u.yaw); return [u.x + s * f + c * w, u.z + c * f - s * w]; };
  const deck = (x, z) => { if (!bridge) return siege ? siege.mound(x, z) : 0; const [f, w] = local(bridge, x, z); return Math.abs(w) <= span[1] + 0.3 ? deckOf(f, span[0]) : 0; };
  const height = (x, z) => at(x, z) + deck(x, z);
  // Il piano sotto i piedi, su cui cade l'ombra: sulle macerie ne segue la pendenza
  function under(x, z) {
    const y = deck(x, z), e = 0.15;
    if (!y) return site.ground(x, z);
    if (bridge) return [at(x, z) + y, 0, 0];
    const gx = (height(x + e, z) - height(x - e, z)) / (2 * e), gz = (height(x, z + e) - height(x, z - e)) / (2 * e);
    return [at(x, z) + y - gx * x - gz * z, gx, gz];
  }
  const wet = (x, z) => site.pools.some(p => inPool(p, x, z)) && !deck(x, z);
  // Sul ponte si passa in fila: più ci si avvicina, più ci si stringe
  function lane(x, z) {
    if (!bridge) return [x, z];
    const [f, w] = local(bridge, x, z);
    return world(bridge, f, lerp(clamp(w, -1.2, 1.2), w, smooth(span[0], span[0] + 0.8, Math.abs(f))));
  }

  const modern = script.era === "mondiale", footmen = units.find(u => FOOT.includes(u.type)), kits = {};
  const kitOf = type => (kits[type] ??= troop(type, script.t)), fight = kitOf(footmen.type).fight;

  // --- chi c'è: una voce per figura, con la sua unità e il suo posto
  const roll = [];
  for (const u of units) {
    const s = Math.sin(u.yaw), c = Math.cos(u.yaw), far = -(u.x * s + u.z * c);
    if (![...FOOT, ...SHOT, ...GUNS, ...BEASTS, T.CAVALIERE, T.ARIETE, T.TRABUCCO, T.AEREO].includes(u.type)) continue;
    const start = spots(u), front = Math.max(...start.map(p => (p.x - u.x) * s + (p.z - u.z) * c)), foot = FOOT.includes(u.type);
    const first = !foot || !units.some(n => n !== u && n.side === u.side && n.type === u.type && Math.hypot(n.x, n.z) < Math.hypot(u.x, u.z) - 1);
    // fin dove si va: il contatto a metà strada, davanti a chi tiene l'altura, o ai piedi delle mura
    const stop = besieged && wall.side >= 0 ? (u.side === wall.side ? 0 : far - front + FIELD.wall - standOff(wall.type)) : far - front + (held >= 0 && held !== u.side ? HELD - fight : -fight / 2);
    const common = { u, side: u.side, dir: [s, c], reach: Math.max(0, stop), first, foot, shot: SHOT.includes(u.type) };
    if (BEASTS.includes(u.type)) start.forEach((p, k) => { roll.push({ ...common, ...p, k, beast: true }); if (u.type === T.ELEFANTE) roll.push({ ...common, ...p, k, driver: true }); });
    else if (u.type === T.AEREO) start.forEach((p, k) => roll.push({ ...common, ...p, k, plane: true }));
    else if (u.type === T.CAVALIERE) start.forEach((p, k) => roll.push({ ...common, ...p, k, horse: true, deep: front - (p.x - u.x) * s - (p.z - u.z) * c }));   // deep = m dietro la prima riga
    else if (GUNS.includes(u.type)) start.forEach((p, k) => {
      roll.push({ ...common, ...p, k, piece: k, gun: true });
      for (let q = 0; q < CREW[u.type]; q++) { const { w, f, hold } = POSTS[u.type === T.MITRAGLIATRICE ? "nest" : modern ? "field" : "old"][q]; roll.push({ ...common, x: p.x + c * w + s * f, z: p.z - s * w + c * f, k: q, crew: true, hold, piece: k }); }
    });
    else if (CREWS[u.type]) CREWS[u.type].forEach((p, k) => { const [x, z] = world(u, ...p); roll.push({ ...common, x, z, k, crew: true, ram: u.type === T.ARIETE, hold: "empty" }); });
    else start.forEach((p, k) => roll.push({ ...common, ...p, k, wall: u.form === FORMS.SPALTI, thin: u.form === FORMS.CATENA }));
  }
  // portabandiera: il fante più vicino al mezzo dell'ultima riga della prima unità, per non togliere braccia alla mischia; al livello alto, fino al 1914,
  // un altro in ogni lato, nel gruppo di fanti più lontano dal primo
  for (const side of [0, 1]) for (let n = 0; n < (modern || low ? 1 : 2); n++) {
    const first = roll.find(r => r.side === side && r.flag), all = roll.filter(r => r.side === side && r.foot && !r.wall && !r.flag), away = r => Math.hypot(r.x - first.x, r.z - first.z), far = first && Math.max(...all.map(away));
    const own = first ? all.filter(r => away(r) > Math.max(4, far - 3)) : roll.filter(r => r.side === side && r.foot && r.first), row = r => (r.x - r.u.x) * r.dir[0] + (r.z - r.u.z) * r.dir[1], last = Math.min(...own.map(row));
    const mid = own.map(r => [Math.abs(local(r.u, r.x, r.z)[1]) + (row(r) - last) * 50, r]).sort((a, b) => a[0] - b[0])[0];
    if (mid) mid[1].flag = true;
  }
  // chi serve un pezzo è un fante senza la sua arma; chi guida l'elefante un velite
  const outfit = r => (r.driver ? kitOf(T.VELITE) : r.crew ? kitOf(footmen.type) : kitOf(r.u.type));
  const men = [0, 1].map(side => roll.filter(r => r.side === side && r.foot && !r.flag).length);

  // --- folle
  const count = {}, crowds = {};
  for (const r of roll) if (!r.horse && !r.gun && !r.beast && !r.plane) { const { name, make } = outfit(r); (count[name] ??= [make, 0])[1]++; }
  for (const [name, [make, n]] of Object.entries(count)) crowds[name] = new Crowd(make(), n);
  const tally = f => roll.filter(f).length, horses = tally(r => r.horse), nests = tally(r => r.gun && r.u.type === T.MITRAGLIATRICE), pieces = tally(r => r.gun) - nests, cavalry = horses ? rider(script.era, script.t) : null;
  if (horses) { crowds.riders = new Crowd(cavalry.make(), horses, { shadow: !low }); crowds.horses = new Crowd(horse(script.era), horses); }
  if (pieces) crowds.guns = new Crowd(cannon(modern), pieces);
  if (nests) crowds.nests = new Crowd(nest(), nests, { shadow: !low });
  for (const [name, type, make] of [["elephants", T.ELEFANTE, elephant], ["tanks", T.CARRO, tank], ["planes", T.AEREO, () => plane(script.t)]]) { const n = tally(r => (r.beast || r.plane) && r.u.type === type); if (n) crowds[name] = new Crowd(make(), n); }
  crowds.flags = new Crowd(flagModel(), tally(r => r.flag), { shadow: false });
  const missile = MISSILE[roll.filter(r => r.shot).map(r => outfit(r).hold).find(h => MISSILE[h])];
  if (missile) crowds.bolts = new Crowd(missile.make(), 40, { shadow: false });
  if (bridge) crowds.bridge = new Crowd(arch(...span), 1);
  const moving = Object.values(crowds);

  const green = { at: [], grass: null };
  // Dove può crescere qualcosa: all'asciutto, a room metri dall'acqua, e fuori dal fosso sotto il ponte
  const ditch = script.units.find(u => u.form === FORMS.FOSSO), sown = (x, z, room) => site.dry(x, z, room) && !(ditch && Math.abs(local(ditch, x, z)[0]) < FIELD.gap + BRINK + room);
  // --- verde: fermo, si posa una volta. Gli alberi stanno oltre il campo e dalla parte opposta a chi guarda.
  {
    const q = random(script.seed ^ 77), m = mat(), [trees, tree, grass, crop] = GREEN[site.cover] ?? [0, oak, 0, tuft], blade = crop === stubble && site.ripe ? wheat : crop, dry = 1 - site.snow;
    const plant = (c, x, z, k) => { const v = q.in(0.82, 1.15), n = c.add([v * q.in(0.95, 1.08), v, v * 0.95], undefined, undefined, q()); place(m, x, at(x, z), z, 0, q() * TAU, 0, k); c.setBone(n, 0, m); c.setGround(n, ...site.ground(x, z)); green.at.push([x, z]); };
    const tufts = Math.round((low ? 260 : 800) * grass * dry * dry), n = Math.round(trees * dry * (low ? 0.5 : 1));
    green.grass = blade.name;
    if (tufts) { const c = crowds.grass = new Crowd(blade(), tufts, { shadow: false }); for (let k = 0; k < tufts; k++) { const a = q() * TAU, d = Math.sqrt(q()) * (site.radius + 3), x = Math.cos(a) * d, z = Math.sin(a) * d; if (sown(x, z, 0.3)) plant(c, x, z, q.in(0.7, 1.35)); } c.flush(); }
    if (n) { const c = crowds.trees = new Crowd(tree(), n, { shadow: !low }); for (let k = 0; k < n; k++) { const a = Math.PI * q.in(1.02, 1.98), d = q.in(site.radius + 5, FLAT + 8), x = Math.cos(a) * d, z = Math.sin(a) * d; if (sown(x, z, 1.5)) plant(c, x, z, q.in(0.75, 1.3)); } c.flush(); }
  }

  let now, q, eye, agents, riders, guns, beasts, planes, arrows, events, melee, over, near0;
  const alive = f => agents.filter(a => a.alive && f(a));
  const later = (t, f) => events.push({ t, f });
  const stage = () => events.sort((a, b) => a.t - b.t);
  const near = a => agents.some(b => b.alive && b.side >= 0 && b.side !== a.side && (b.foot || b.crew) && !b.wall && Math.hypot(b.x - a.x, b.z - a.z) < near0);

  function reset() {
    for (const c of moving) c.clear();
    fx.clear(); fx.now = now = 0; over = false; near0 = Math.max(NEAR, fight + 1); agents = []; riders = []; guns = []; beasts = []; planes = []; events = [];
    q = random(script.seed); eye = random(script.seed ^ 5);      // eye: casi del solo aspetto, che non cambiano ciò che accade
    arrows = crowds.bolts ? Array.from({ length: 40 }, () => ({ k: crowds.bolts.add(), life: 0 })) : [];
    for (const r of roll) {
      const { coat: cloth, legs, trim, mark, paint } = suit(r.side), v = q.in(0.92, 1.08), seed = q(), yaw = r.u.yaw, dyes = [shade(cloth, v), shade(legs, q.in(0.94, 1.06)), trim, seed, mark], painted = [shade(paint, v), ...dyes.slice(1)];
      if (r.gun) { const small = r.u.type === T.MITRAGLIATRICE; guns.push({ ...r, unit: r.u, small, k: (small ? crowds.nests : crowds.guns).add(...painted), yaw, back: 0, fired: -9 }); continue; }
      if (r.beast) { beasts.push({ ...r, unit: r.u, type: r.u.type, k: crowds[r.u.type === T.CARRO ? "tanks" : "elephants"].add(...painted), x0: r.x, z0: r.z, yaw, v: 0, go: 0, phase: seed, seed, rear: 0, aim: 0, back: 0, fired: -9, way: [], driver: null, hit: false }); continue; }
      if (r.plane) { planes.push({ ...r, n: r.k, k: crowds.planes.add(...dyes), yaw, seed, from: null }); continue; }
      if (r.horse) {
        const hide = shade(hex(COAT[Math.floor(q() * COAT.length)]), q.in(0.8, 1.1)), k = crowds.horses.add(hide, hide, shade(hide, 0.45), q(), mark);
        const one = new Agent({ ...cavalry, crowd: crowds.riders, k: crowds.riders.add(...dyes), side: r.side, state: "ride", seat: mat(), muzzle: [0, 0, 0], seed });
        riders.push({ ...r, unit: r.u, k, rider: one, x0: r.x, z0: r.z, yaw, v: 0, want: 0, go: 0, phase: q(), seed: q(), way: [] });
        continue;
      }
      const kit = outfit(r), crowd = crowds[kit.name], k = crowd.add(...dyes);
      if (r.driver) { beasts.at(-1).driver = new Agent({ ...kit, hold: "spear", crowd, k, side: r.side, state: "ride", seat: mat(), seed, open: true }); continue; }
      const a = new Agent({ ...kit, crowd, k, side: r.side, x: r.x, z: r.z, x0: r.x, z0: r.z, yaw, seed, size: q.in(0.96, 1.05), muzzle: [0, 0, 0],
        unit: r.u, go2: r.dir, far: r.reach, first: r.first, foot: r.foot, shot: r.shot, crew: r.crew, ram: r.ram, wall: r.wall, thin: r.thin, n: r.k, f: 0, goal: 0, pace: WALK, rest: "ready", wait: 0, slide: null, raise: 1, look: seed * 0.2, empty: 0, low: r.crew ? 0 : kit.low, at: null });
      if (r.flag) Object.assign(a, { hold: "flag", grip: -0.3, low: 0, bare: true, open: true, pole: mat(), flag: crowds.flags.add(mark, mark, mark, seed) });
      if (r.crew) { const { grip = 0.4 } = ARMS[r.hold]; Object.assign(a, { rest: r.hold === "handles" ? "aim" : "idle", hold: r.hold, grip, piece: r.piece, bare: true, open: true, pole: r.hold === "rammer" ? mat() : null }); }
      a.state = a.rest; land(a, 0); lean(a); agents.push(a);
    }
    if (bridge) crowds.bridge.add();
    siege?.reset();
    const { limits, odds } = lossesOf(win, men);
    melee = new Melee(q, { reach: fight, attack: kitOf(footmen.type).attack, limits, odds, room: 1.05, bounds, blow(a, b, kill) {
      const y = height(b.x, b.z);
      if (kill) for (let k = 0; k < 2; k++) fx.dust(eye, [b.x, y + 0.2, b.z], 1.1); else fx.sparks(eye, [(a.x + b.x) / 2, y + 1.15, (a.z + b.z) / 2], 5);
    } });
    for (const e of beats) later(e.t, () => act(e));
    siege?.schedule();
    stage();
  }

  // Sul ponte e ai suoi capi nessuno esce di lato
  function bounds(a) {
    if (!bridge) return;
    const [f, w] = local(bridge, a.x, a.z), most = 1.25 + Math.max(0, Math.abs(f) - span[0] - 0.2) * 5;
    if (Math.abs(w) > most) [a.x, a.z] = world(bridge, f, clamp(w, -most, most));
  }
  const kill = (a, dir) => { if (!a?.alive || melee.dead[a.side] >= melee.limits[a.side]) return false; melee.dead[a.side]++; a.die(now, q, dir); return true; };
  const any = list => list[Math.floor(q() * list.length)];
  const walk = (a, goal, pace, wait = 0) => { a.goal = goal; a.pace = pace; a.wait = now + wait; if (a.mode === "melee") a.mode = "script"; };

  // Un colpo di fucile o di balestra, da dove sta a con la mira che ha
  function shoot(a, target) {
    if (!a.alive || a.flag !== undefined) return;
    a.to("fire", now, true); a.pose(now);
    const d = target ? [target.x - a.x, (target.y ?? 0) - a.y, target.z - a.z] : [Math.sin(a.yaw), 0, Math.cos(a.yaw)], l = Math.hypot(...d) || 1;
    if (a.gun) { fx.shot(eye, a.muzzle, d.map(v => v / l), (modern ? 0.4 : 1) * (low ? 0.7 : 1)); return; }
    later(now + missile.wait, () => { if (a.alive && a.state === "fire") loose(a, target); }); stage();
  }
  // Il giavellotto, la freccia o il dardo parte dalla mano di a
  function loose(a, target) {
    const b = arrows.find(c => c.life <= 0); if (!b) return;
    a.pose(now); a.empty = now + missile.gone;
    const p = [...a.muzzle], dx = target ? target.x - a.x : Math.sin(a.yaw), dz = target ? target.z - a.z : Math.cos(a.yaw), l = Math.hypot(dx, dz) || 1;
    const far = target ? l : 14, t = Math.max(0.3, far / missile.speed), x = p[0] + dx / l * far + eye.in(-0.6, 0.6), z = p[2] + dz / l * far + eye.in(-0.6, 0.6), y = target ? (target.y ?? 0) + 1 : height(x, z);
    Object.assign(b, { life: 1, p, v: [(x - p[0]) / t, (y - p[1]) / t + 4.9 * t, (z - p[2]) / t], end: now + t, stuck: false });
  }
  // Scarica: chi tira di un lato, e quanti ne cadono dall'altro, che resta sempre con qualcuno per la mischia
  function volley(side, list, falls, spread = 0.7) {
    const foes = () => alive(a => a.side === 1 - side && a.foot && a.first && a.flag === undefined);
    for (const a of list) later(now + q.in(0, spread), () => { const f = foes(); shoot(a, f.length ? any(f) : null); });
    for (let k = 0; k < falls; k++) later(now + 0.25 + k * 0.12, () => { const f = foes(); if (f.length > SPARED) { const b = any(f); if (kill(b)) fx.dust(eye, [b.x, b.y + 0.3, b.z], 1); } });
    stage();
  }
  const falls = side => (side < 0 ? 0 : win < 0 ? 2 : side === win ? 3 : 1);
  // Cannone: fumo e rinculo, poi lo scoppio p metri davanti al nemico
  function boom(g, target) {
    const y = height(g.x, g.z), d = [Math.sin(g.yaw), 0.05, Math.cos(g.yaw)], long = modern ? 1.85 : 1.3;
    g.fired = now; fx.shot(eye, [g.x + d[0] * long, y + 0.85, g.z + d[2] * long], d, (low ? 1.6 : 2.5) * (modern ? 0.6 : 1));
    for (let k = 0; k < 5; k++) fx.dust(eye, [g.x + eye.in(-1, 1), y + 0.1, g.z + eye.in(-1, 1)], 1.3);
    if (target) later(now + 0.4, () => { const [x, z, up = 0] = target, h = at(x, z) + up; if (!wet(x, z)) fx.burst(eye, [x, h + 0.1, z], at(x, z) + 0.05, low ? 0.6 : 1); else fx.splash(eye, [x, h, z], 1.3, 20); });
    stage();
  }

  // Il carro spara: contro chi ha davanti, con lo scoppio qualche metro prima
  function blast(b) {
    const y = height(b.x, b.z), yaw = b.yaw + b.aim, d = [Math.sin(yaw), 0.03, Math.cos(yaw)], foe = nearest(b, 30), far = foe ? Math.max(6, Math.hypot(foe.x - b.x, foe.z - b.z) - 3.5) : 14;
    b.fired = now; fx.shot(eye, [b.x + d[0] * MUZZLE, y + TURRET[1] + 0.15, b.z + d[2] * MUZZLE], d, low ? 1.1 : 1.6);
    const x = b.x + d[0] * far, z = b.z + d[2] * far;
    later(now + 0.25, () => { if (wet(x, z)) fx.splash(eye, [x, at(x, z), z], 1.3, 20); else fx.burst(eye, [x, at(x, z) + 0.1, z], at(x, z) + 0.05, low ? 0.6 : 1); }); stage();
  }
  // Il nemico più vicino a b entro r metri, fra fanti e carri
  function nearest(b, r) {
    let best = null;
    for (const a of [...agents, ...beasts]) { if (a === b || a.side !== 1 - b.side || a.alive === false || a.wall) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < r) { r = d; best = a; } }
    return best;
  }

  // Di corsa al contatto; chi porta la bandiera segue i suoi un passo indietro, e non si batte
  const charge = list => { for (const a of list) { walk(a, a.flag === undefined ? a.far : a.far - 1.6, RUN, q.in(0, 0.35)); a.rush = true; } };

  // --- i gesti del copione
  function act({ side, what, arm, wing }) {
    const mine = f => alive(a => a.side === side && f(a)), foot = mine(a => a.foot && !a.wall), shot = mine(a => a.shot && !a.wall && !arm), first = foot.filter(a => a.first && a.mode !== "brace"), ride = riders.filter(h => h.side === side);
    if ([W.RIPIEGA, W.RESPINGE, W.SFONDA].includes(what)) over = true;
    if (siege?.act({ side, what }, { foot, shot, walk, boom })) return;
    const enemy = 1 - side, hold = list => { for (const a of list) if (a.mode !== "melee") { a.goal = a.f; a.rest = "ready"; } };
    // i tiratori che stanno davanti rientrano fra le file quando si corre al contatto
    const clear = () => { for (const a of alive(b => b.thin && b.side >= 0)) { walk(a, -RETREAT, RUN * 0.8, q.in(0, 0.2)); a.backward = true; } };
    if (what === W.AVANZA && !over) for (const a of [...foot, ...shot]) walk(a, Math.min(3, a.far), WALK * 1.15, q.in(0, 0.25));
    else if (what === W.AVANZA) for (const a of [...foot, ...shot, ...(arm ? [] : ride)]) { if (a.rider) { a.want = 2; a.way = [[a.x + a.dir[0] * 3, a.z + a.dir[1] * 3]]; } else { settle(a); walk(a, Math.min(a.f + 2.5, a.far + 1.5), WALK, q.in(0, 0.6)); } }
    else if (what === W.SALE) for (const a of [...foot, ...shot]) walk(a, Math.min(3, a.far), WALK, q.in(0, 0.25));
    else if (what === W.TIENE) hold([...foot, ...shot]);
    else if (what === W.TIRA) {
      const list = mine(a => a.shot || (a.gun && a.foot && a.mode !== "melee" && (a.first || a.wall)));
      for (const a of list) if (a.goal === a.f || a.wall) a.rest = "aim";
      volley(side, list, falls(side));
    }
    else if (what === W.CANNONEGGIA) {
      const list = guns.filter(g => g.side === side && !g.small), foes = alive(a => a.side === enemy && a.foot && a.first);
      const mid = foes.length ? [foes.reduce((s, a) => s + a.x, 0) / foes.length, foes.reduce((s, a) => s + a.z, 0) / foes.length] : [0, 0];
      list.forEach((g, k) => later(now + 0.15 + k * 0.35 + 0.25 * eye(), () => {
        const dir = first[0]?.go2 ?? g.dir; boom(g, [mid[0] + dir[0] * -4 + eye.in(-2, 2), mid[1] + dir[1] * -4 + eye.in(-2, 2)]);
      }));
      stage();
    }
    else if (what === W.CARICA || what === W.PASSA) { clear(); charge(first); }
    else if (what === W.ONDATA) charge(foot.filter(a => !a.first && !a.rush));
    else if (what === W.MISCHIA) { melee.open = true; for (const a of foot) if (a.flag === undefined && (a.rush || held === side)) a.mode = near(a) ? "melee" : a.mode; }
    else if (what === W.CAVALCA) for (const h of ride) {
      const [x, z] = [h.x0, h.z0], w = local({ x: 0, z: 0, yaw: h.unit.yaw }, x, z), foes = riders.some(o => o.side === enemy && Math.abs(local({ x: 0, z: 0, yaw: h.unit.yaw }, o.x0, o.z0)[1] - w[1]) < 5), to = f => world({ x: 0, z: 0, yaw: h.unit.yaw }, ...f);
      h.want = GALLOP; h.way = foes ? [to([-1.7 - h.deep, w[1]])] : [to([-2, w[1]]), to([1.5 - h.deep * 0.6, w[1] * 0.62])];
    }
    else if (what === W.AGGIRA) for (const h of ride) {
      const home = { x: 0, z: 0, yaw: h.unit.yaw }, w = local(home, h.x0, h.z0)[1], s = Math.sign(w), off = (Math.abs(w) - 9.8) * 0.8, deep = h.deep * 0.8;
      h.want = GALLOP; h.way = [[-6, s * (12.5 + off)], [1.5, s * (12 + off)], [6 - deep, s * (7.5 + off * 0.5)], [7 - deep, s * (4.2 + off * 0.5)]].map(p => world(home, ...p));
    }
    else if (what === W.COPRE) for (const h of ride) { const home = { x: 0, z: 0, yaw: h.unit.yaw }, [f, w] = local(home, h.x0, h.z0); h.want = 3; h.way = [world(home, f + 1.2, w - Math.sign(w) * 2.2)]; }
    else if (what === W.ACCORRE) for (const h of ride) { h.want = 4; h.way = [[h.x0 + h.dir[0] * 3, h.z0 + h.dir[1] * 3]]; }
    else if (what === W.SBALZO) for (const a of foot) { walk(a, Math.min(a.f + 2.5, 5.5, a.far), RUN * 0.85, (a.n % 2) * 0.75 + q.in(0, 0.2)); a.rest = "aim"; a.kneel = true; }
    else if (what === W.MITRAGLIA) {
      for (const a of foot) { a.rest = "aim"; a.kneel = true; }
      for (const g of guns) if (g.side === side && g.small) for (let k = 0; k < 9; k++) later(now + k * 0.11 + 0.03 * eye(), () => { const d = [Math.sin(g.yaw), 0, Math.cos(g.yaw)]; g.fired = now; fx.shot(eye, [g.x + d[0] * 0.85, height(g.x, g.z) + NEST, g.z + d[2] * 0.85], d, 0.3); });
      later(now + 0.5, () => { const f = alive(a => a.side === enemy && a.foot && a.first && a.flag === undefined); if (f.length) kill(any(f)); }); stage();
    }
    else if (what === W.FUMO) for (let k = 0; k < (low ? 10 : 22); k++) later(now + k * 0.09, () => {
      const u = units.find(n => n.side === side && FOOT.includes(n.type)), [x, z] = world(u, 5.2 + eye.in(-0.8, 0.8), eye.in(-8, 8));
      fx.put([x, at(x, z) + 0.3, z], [eye.in(-0.3, 0.3), eye.in(0.3, 0.9), eye.in(-0.3, 0.3)], { life: eye.in(4, 6), s0: 0.4, s1: eye.in(2, 3), g: -0.04, drag: 0.8, c: [0.88, 0.89, 0.89], a: 0.4, spin: eye(), wind: 0.4 });
    }), stage();
    else if (what === W.RIPIEGA) for (const a of mine(b => (!b.wall && !b.crew || b.ram) && b.mode !== "topple")) { settle(a); retreat(a); }
    if (what === W.RIPIEGA) { for (const h of ride) { h.want = GALLOP * 0.8; h.way = [[h.x0 - h.dir[0] * RETREAT * 0.6, h.z0 - h.dir[1] * RETREAT * 0.6]]; } for (const b of beasts) if (b.side === side) { b.away = true; b.way = [[b.x0 - b.dir[0] * 2, b.z0 - b.dir[1] * 2]]; } }
    if (what === W.IRROMPE) beasts.filter(b => b.side === side).forEach((b, n) => {
      // verso l'ala della fanteria nemica, uno dietro l'altro
      const home = { x: 0, z: 0, yaw: b.unit.yaw }, w = local(home, b.x0, b.z0)[1], s = Math.sign(w), f = 2.6 - n * 5.2;
      b.way = [b.type === T.CARRO ? world(home, -4, w + s * 0.4) : world(home, Math.min(f - 5, -4 - n * 5), w * 0.94), world(home, f, s * 6.3)]; b.charge = true;
      if (b.type === T.CARRO) for (const t of [1.3 + n * 0.5, 3.6 + n * 0.5]) later(now + t, () => { if (!over) blast(b); });
    }), stage();
    if (what === W.SERRA) {
      // le file dell'ala investita si stringono e voltano le armi verso chi arriva
      const lines = foot.filter(a => a.flag === undefined && a.mode !== "carry"), right = wing === DESTRA ? -1 : 1, across = a => local({ x: 0, z: 0, yaw: a.unit.yaw }, a.x, a.z)[1] * right, far = Math.max(...lines.map(across)), list = lines.filter(a => across(a) > far * 0.35);
      const mid = [0, 1].map(c => list.reduce((s, a) => s + (c ? a.z : a.x), 0) / list.length);
      for (const a of list) { a.mode = "brace"; a.post = [lerp(a.x, mid[0], 0.18), lerp(a.z, mid[1], 0.18)]; a.wait = now + q.in(0, 0.3); }
    }
    if (what === W.SORVOLA) for (const p of planes) if (p.side === side) p.from = now;
    if (what === W.SI_RIPARA) for (const a of mine(b => b.foot || b.shot || b.crew)) a.duck = now + q.in(0, 0.35);
    if ([W.RIPIEGA, W.RESPINGE, W.SFONDA].includes(what) || (what === W.AVANZA && now > 7)) { over = true; melee.open = false; }
    if (what === W.ESULTA) { for (const a of mine(() => true)) a.glad = now + q.in(0, 0.6); for (const h of ride) h.rider.cheer = true; }
    if (what === W.CONTINUA) volley(side, mine(a => a.shot && a.mode !== "melee"), 0);
    if (what === W.SI_FERMA) { melee.open = false; for (const a of mine(() => true)) { a.mode = "halt"; a.kneel = false; } for (const b of beasts) if (b.side === side) b.way = []; }
  }
  const retreat = a => { walk(a, -RETREAT, RUN, q.in(0, 0.5) + (a.ram ? 0.4 : 0)); a.away = true; a.rest = "idle"; a.kneel = false; };
  // Riporta la corsia su dove la figura è adesso: dopo la mischia si riparte da lì
  function settle(a) {
    a.f = (a.x - a.x0) * a.go2[0] + (a.z - a.z0) * a.go2[1]; a.x1 = a.x - a.go2[0] * a.f - a.x0; a.z1 = a.z - a.go2[1] * a.f - a.z0; a.mode = "script"; a.slip = Math.max(1, Math.abs(a.f));
  }

  // --- un passo
  function step(dt) {
    now += dt; fx.now = now;
    while (events.length && events[0].t <= now) events.shift().f();
    if (near0 < 6.5 && melee.open) near0 += dt * (alive(a => a.mode === "melee").length < 8 ? 1 : 0.25);     // se si battono in pochi, chi sta dietro subentra prima
    if (melee.open && !over && !besieged) for (const side of [0, 1]) {
      const own = alive(a => a.side === side && a.foot), rest = own.filter(a => !a.first && !a.rush);
      if (rest.length && own.some(a => a.rush) && own.filter(a => a.first && a.flag === undefined).length < FEW) charge(rest);
    }
    const from = agents.map(a => [a.x, a.z]);
    for (const a of agents) {
      if (!a.alive) { land(a, dt); continue; }
      const x = a.x, z = a.z;
      a.moved = false; a.went = 0;
      if (a.hold === "handles") a.to("aim", now);              // chi tiene la mitragliatrice non la lascia
      else if (a.glad !== undefined && now > a.glad && !siege?.busy(a)) { a.to("cheer", now); a.kneel = false; }
      else if (a.mode === "halt") a.to("idle", now);
      else if (a.mode === "brace") brace(a, dt);
      else if (siege?.move(a, dt)) { /* l'ha mosso siege.js */ }
      else if (a.duck && now > a.duck && now < a.duck + 1.7 && a.mode === "script") a.to("duck", now);
      else if (a.mode === "script") {
        if (a.rush && melee.open && a.flag === undefined && near(a) && !over) a.mode = "melee";
        else if (held === a.side && a.foot && a.flag === undefined && !over && near(a)) a.mode = "melee";
        else if (!escort(a, dt)) follow(a, dt);
      }
      if (a.state === "fire" && now - a.ts > 0.7 && !a.moved) a.to(a.rest, now);
      if (a.mode !== "melee") guard(a, x, z);
      land(a, dt);
    }
    siege?.part(dt);
    const before = agents.map(a => [a.x, a.z]);
    melee.step(agents, dt, now);
    agents.forEach((a, k) => { if (a.alive && a.mode === "melee") { guard(a, ...before[k]); a.y = height(a.x, a.z); } });
    for (const b of beasts) roam(b, dt);
    agents.forEach((a, k) => { if (a.alive) carry(a, dt, ...from[k]); });
    for (const h of riders) ride(h, dt);
    for (const g of guns) { const t = now - g.fired; g.back = g.small ? 0 : (t < 0.09 ? t / 0.09 : Math.exp(-(t - 0.09) * 1.6)) * (modern ? 0.35 : 0.85); }
    for (const b of arrows) {
      if (b.life <= 0 || b.stuck) continue;
      b.v[1] -= 9.8 * dt; for (let c = 0; c < 3; c++) b.p[c] += b.v[c] * dt;
      if (now > b.end) { const y = height(b.p[0], b.p[2]); if (b.p[1] < y + 0.4) { b.p[1] = y + 0.2; b.stuck = true; } else if (now > b.end + 0.6) b.life = 0; }
    }
  }
  // Nessuno finisce in acqua o fuori dal campo: chi ci andrebbe resta dov'era
  function guard(a, x, z) { if (Math.hypot(a.x, a.z) > site.radius - 0.1 || wet(a.x, a.z)) { a.x = x; a.z = z; } }
  function land(a, dt) {
    const y = !a.slide && ["climb", "topple"].includes(a.mode) && a.alive ? a.y : height(a.x, a.z) + (siege?.lifted(a) ?? 0);
    if (a.slide) { a.slide.v = (a.slide.v ?? 0) - 10 * dt; a.slide.y = Math.max(y, a.slide.y + a.slide.v * dt); a.y = a.slide.y; if (a.y <= y) a.slide = null; } else a.y = y;
    if (a.fling) { const f = a.fling, x = a.x, z = a.z; f.t -= dt; a.x += f.x * dt; a.z += f.z * dt; guard(a, x, z); if (f.t < 0) a.fling = null; }
  }
  // La pendenza sotto i piedi di a, nel suo verso
  function lean(a) {
    const s = Math.sin(a.yaw), c = Math.cos(a.yaw), [, gx, gz] = under(a.x, a.z);
    a.slope = a.wall || a.aloft || a.mode === "climb" || a.mode === "topple" || a.slide ? null : [gx * c - gz * s, gx * s + gz * c];
  }
  // Come porta l'arma e dove appoggia i piedi: alzata in marcia e dietro a un compagno, puntata contro chi ha di fronte; passetti
  // quando si sposta senza camminare; piedi sul pendio
  function carry(a, dt, x, z) {
    const s = Math.sin(a.yaw), c = Math.cos(a.yaw), dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz);
    lean(a);
    if (now >= a.look) {
      a.look = now + 0.2;
      const masked = agents.some(b => { if (b === a || !b.alive || b.side !== a.side) return false; const f = (b.x - a.x) * s + (b.z - a.z) * c; return f > 0.2 && f < 2.3 && Math.abs((b.x - a.x) * c - (b.z - a.z) * s) < 0.55; });
      a.lift = siege?.idles(a) ? 0 : over && a.mode !== "melee" ? 1 : a.mode === "melee" || a.mode === "brace" || a.rush ? (masked ? 0.85 : 0) : a.up ? 0.6 : 1;
    }
    a.raise += clamp((a.lift ?? 1) - a.raise, -3.5 * dt, 3.5 * dt);
    if (a.moved) a.phase += (dx * s + dz * c - a.went) / PACE[a.state === "walk" ? "walk" : "run"] / a.size;       // chi è spinto mentre cammina allunga o accorcia il passo
    const k = a.moved ? 0 : clamp(d / dt / 0.35);
    a.drift[0] += clamp(k - a.drift[0], -15 * dt, 15 * dt);
    if (k && d > 1e-6) { a.drift[1] = (dx * c - dz * s) / d; a.drift[2] = (dx * s + dz * c) / d; a.phase += d / PACE.drift / Math.max(0.3, a.drift[0]); }
    if (a.flag === undefined && !a.crew && !a.own) a.bare = now < a.empty;
  }
  // Contro elefanti e carri: fermo al suo posto, volto a chi arriva
  function brace(a, dt) {
    if (now > a.wait && !a.go(...a.post, WALK, dt, now)) return;
    const b = nearest({ ...a, alive: true }, 1e3), foe = beasts.reduce((m, o) => (o.side === 1 - a.side && Math.hypot(o.x - a.x, o.z - a.z) < Math.hypot((m?.x ?? 1e3) - a.x, (m?.z ?? 1e3) - a.z) ? o : m), null) ?? b;
    if (foe) a.face(foe.x, foe.z, dt, 3);
    if (melee.open && !over && near(a) && !beasts.some(o => o.side !== a.side && Math.hypot(o.x - a.x, o.z - a.z) < 6)) a.mode = "melee";
    else a.to("ready", now);
  }
  const gives = a => a.mode === "script" && (a.shot || a.foot) && !a.wall;
  // Elefanti e carri: vanno lungo way e si fermano davanti a chi trovano
  function roam(b, dt) {
    const target = b.way[0], tankish = b.type === T.CARRO, room = ROOM[b.type], stand = STAND[b.type], s = Math.sin(b.yaw), c = Math.cos(b.yaw);
    const ahead = [...agents.filter(a => a.alive), ...riders, ...beasts].reduce((m, o) => {
      if (o === b || (o.side === b.side && gives(o))) return m;
      const f = (o.x - b.x) * s + (o.z - b.z) * c, w = Math.abs((o.x - b.x) * c - (o.z - b.z) * s);
      return f > 0 && w < room + (o.type ? 1.6 : 0.4) ? Math.min(m, f - (o.type ? stand * 0.6 : 0)) : m;
    }, Infinity);
    // i suoi che ha davanti gli fanno strada
    if (target && b.charge) for (const a of agents) {
      if (!a.alive || a.side !== b.side || !gives(a)) continue;
      const f = (a.x - b.x) * s + (a.z - b.z) * c, w = (a.x - b.x) * c - (a.z - b.z) * s, e = Math.sign(w || 1) * 3 * dt;
      if (f > -1 && f < 9 && Math.abs(w) < room + 1.1) { a.x0 += c * e; a.z0 -= s * e; }
    }
    const free = target && ahead > stand && !(b.away && tankish), px = b.x + s * 3, pz = b.z + c * 3, dry = !wet(px, pz) && Math.hypot(px, pz) < site.radius;
    const want = !target ? 0 : b.away && tankish ? -1.6 : free && dry ? (tankish ? 3.4 : 3.2) : 0;
    b.v += clamp(want - b.v, -5 * dt, 2.4 * dt);
    if (target && !(b.away && tankish)) {
      const d = Math.hypot(target[0] - b.x, target[1] - b.z);
      if (Math.abs(b.v) > 0.2 || b.away || tankish) b.yaw = turn(b.yaw, Math.atan2(target[0] - b.x, target[1] - b.z), 0.8 * dt);
      if (d < (b.way.length > 1 ? 2.5 : 0.6)) b.way.shift();
    }
    const x = b.x + Math.sin(b.yaw) * b.v * dt, z = b.z + Math.cos(b.yaw) * b.v * dt;
    if (!wet(x, z) && Math.hypot(x, z) < site.radius - 0.2) { b.x = x; b.z = z; b.phase += b.v * dt / (AMBLE * Math.max(0.35, b.go)); }
    b.go += clamp(clamp(Math.abs(b.v) / 1.6) - b.go, -2 * dt, 2 * dt);
    if (Math.abs(b.v) > 0.5 && eye() < dt * (tankish ? 12 : 5)) fx.dust(eye, [b.x - s * room + c * eye.in(-1, 1), height(b.x, b.z) + 0.1, b.z - c * room - s * eye.in(-1, 1)], 1.4);
    const foe = nearest(b, tankish ? 30 : 7), facing = foe ? Math.atan2(foe.x - b.x, foe.z - b.z) - b.yaw : 0;
    if (tankish) b.aim = turn(b.aim, over || !b.charge ? 0 : Math.atan2(Math.sin(facing), Math.cos(facing)), 0.7 * dt);
    else {
      b.rear += clamp((foe && b.charge && !over && Math.hypot(foe.x - b.x, foe.z - b.z) < 6 ? 0.75 + 0.25 * Math.sin(now * 3 + b.seed * 9) : 0) - b.rear, -1.5 * dt, 1.5 * dt);
      // chi gli arriva sotto cade: uno solo per elefante
      if (!b.hit && foe?.foot && foe.flag === undefined && Math.hypot(foe.x - b.x, foe.z - b.z) < STAND[b.type] + 0.5 && Math.cos(facing) > 0.7) { b.hit = true; if (kill(foe, -1)) { foe.fling = { x: Math.sin(b.yaw) * 2.4, z: Math.cos(b.yaw) * 2.4, t: 0.35 }; fx.dust(eye, [foe.x, foe.y + 0.3, foe.z], 1.5); } }
    }
    // nessuno sta sotto le zampe o sotto i cingoli
    for (const a of agents) if (a.alive && a.mode === "melee") shove(a, b, room + 0.5);
  }
  function shove(a, b, room) {
    for (const f of b.type === T.CARRO ? [-1.6, 0, 1.6] : [-0.7, 0.7]) {
      const dx = a.x - b.x - Math.sin(b.yaw) * f, dz = a.z - b.z - Math.cos(b.yaw) * f, d = Math.hypot(dx, dz) || 0.01;
      if (d < room) { const x = a.x, z = a.z; a.x += dx / d * (room - d); a.z += dz / d * (room - d); guard(a, x, z); }
    }
  }
  // Lungo la corsia, fino al punto goal
  function follow(a, dt) {
    if (now >= a.wait && a.f !== a.goal) a.f += clamp(a.goal - a.f, -a.pace * dt, a.pace * dt);
    const slip = a.slip ? clamp(a.away ? (a.f + RETREAT) / (a.slip + RETREAT) : 1) : 0;       // chi rientra ritrova la sua corsia
    const [x, z] = lane(a.x0 + a.go2[0] * a.f + (a.x1 ?? 0) * slip, a.z0 + a.go2[1] * a.f + (a.z1 ?? 0) * slip);
    if (Math.hypot(x - a.x, z - a.z) > (a.f === a.goal ? 0.12 : 0.02)) {
      const run = a.pace > 2.6;
      if (a.f !== a.goal || Math.hypot(x - a.x, z - a.z) > 0.3) { a.go(x, z, a.pace * 1.25, dt, now, a.away ? "flee" : run ? "run" : "walk"); if (run && eye() < dt * 2) fx.dust(eye, [a.x, a.y + 0.1, a.z], 0.8); return; }
    }
    if (a.f !== a.goal && now >= a.wait) return;
    if (!a.away) a.yaw = turn(a.yaw, a.unit.yaw, 6 * dt);
    if (a.state !== "fire") a.to(a.flag !== undefined ? "idle" : a.up && !over && a.seed > 0.6 ? "ready" : a.rest, now);
  }
  // Nella mischia la bandiera di ogni lato, la più vicina, sta dietro al compagno che ha più combattenti attorno; vero se l'ha mossa
  function escort(a, dt) {
    if (a.flag === undefined || !melee.open || over || besieged) return false;
    if (now > (a.scan ?? 0)) {
      a.scan = now + 0.5; const fray = alive(b => b.mode === "melee"), own = fray.filter(b => b.side === a.side), busy = b => fray.reduce((n, c) => n + Math.max(0, 1 - Math.hypot(c.x - b.x, c.z - b.z) / COLOURS.room), b === a.mate ? 1 : 0);
      a.mate = own.reduce((m, b) => (!m || busy(b) > busy(m) ? b : m), null);
      if (a.mate && alive(b => b.flag !== undefined && b.side === a.side).some(b => Math.hypot(b.x - a.mate.x, b.z - a.mate.z) < Math.hypot(a.x - a.mate.x, a.z - a.mate.z) - 0.01)) a.mate = null;
    }
    if (!a.mate) return false;
    const [x, z] = lane(a.mate.x - a.go2[0] * COLOURS.back, a.mate.z - a.go2[1] * COLOURS.back - COLOURS.north), d = Math.hypot(x - a.x, z - a.z);
    a.trail = d > (a.trail ? 0.25 : 0.9);
    if (a.trail) a.go(x, z, d > 4 ? RUN * 0.8 : 2, dt, now); else { a.yaw = turn(a.yaw, a.unit.yaw, 6 * dt); a.to("idle", now); }
    return true;
  }
  function ride(h, dt) {
    const target = h.way[0];
    h.v += clamp((target ? h.want : 0) - h.v, -14 * dt, 10 * dt);
    h.go += clamp(clamp(h.v / 5) - h.go, -2.4 * dt, 3 * dt);
    if (target) {
      const d = Math.hypot(target[0] - h.x, target[1] - h.z);
      h.yaw = turn(h.yaw, Math.atan2(target[0] - h.x, target[1] - h.z), (h.v > 6 ? 3.2 : 4.5) * dt);
      if (d < (h.way.length > 1 ? 2.2 : 0.35 + h.v * 0.12)) h.way.shift();
    }
    if (h.v > 0.05) {
      const x = h.x, z = h.z;
      h.x += Math.sin(h.yaw) * h.v * dt; h.z += Math.cos(h.yaw) * h.v * dt; h.phase += h.v * dt / (3.79 * Math.max(0.2, h.go));
      for (const b of beasts) shove(h, b, ROOM[b.type] + 1.1);
      guard(h, x, z);
      if (eye() < dt * 8 * h.go) fx.dust(eye, [h.x - Math.sin(h.yaw), height(h.x, h.z) + 0.1, h.z - Math.cos(h.yaw)], 1.3);
    }
    const r = h.rider, arm = LANCE[r.hold], foe = over ? null : agents.find(a => a.alive && a.side === 1 - h.side && !a.wall && Math.hypot(a.x - h.x, a.z - h.z) < arm.near) ?? riders.find(o => o.side !== h.side && Math.hypot(o.x - h.x, o.z - h.z) < arm.far);
    r.level += clamp((h.want === GALLOP && h.v > 5 && !over ? 1 : 0) - r.level, -2 * dt, 2.5 * dt);
    if (foe && r.cut < 0 && (h.pause ?? 0) < now) { r.cut = 0; h.pause = now + 0.9 + h.seed; if (foe.alive && foe.foot && foe.flag === undefined && kill(foe, 1)) { foe.fling = { x: Math.sin(h.yaw) * 3, z: Math.cos(h.yaw) * 3, t: 0.35 }; fx.dust(eye, [foe.x, foe.y + 0.3, foe.z], 1.4); } }
    if (r.cut >= 0) {
      const old = r.cut; r.cut += dt * 1.5;
      if (r.hold === "pistol" && old < 0.35 && r.cut >= 0.35) { seat(h); r.pose(now); fx.shot(eye, r.muzzle, [Math.sin(h.yaw), 0, Math.cos(h.yaw)], low ? 0.6 : 0.8); }
      if (r.cut > 1) r.cut = -1;
    }
  }

  const m1 = mat(), m2 = mat();
  // Mette le ossa del cavallo e il cavaliere in sella
  function seat(h) {
    const s = Math.sin(h.yaw), c = Math.cos(h.yaw);
    place(m1, h.x, height(h.x, h.z), h.z, -Math.atan((height(h.x + s, h.z + c) - height(h.x - s, h.z - c)) / 2), h.yaw);
    h.rider.bob = solveHorse(crowds.horses, h.k, m1, { phase: h.phase, go: h.go, t: now, seed: h.seed }); h.rider.seat.set(solveHorse.saddle);
  }
  function draw() {
    for (const a of agents) {
      a.draw(now, siege?.lifted(a) ? (x, z) => { const [p, gx, gz] = site.ground(x, z); return [p + siege.top, gx, gz]; } : under);
      if (a.flag !== undefined) { crowds.flags.setBone(a.flag, 0, a.pole); crowds.flags.setGround(a.flag, ...under(a.x, a.z)); }
    }
    for (const h of riders) { seat(h); crowds.horses.setGround(h.k, ...under(h.x, h.z)); h.rider.draw(now, under); }
    for (const g of guns) {
      const s = Math.sin(g.yaw), c = Math.cos(g.yaw), x = g.x - s * g.back, z = g.z - c * g.back, k = g.small ? crowds.nests : crowds.guns;
      place(m1, x, height(x, z), z, -Math.atan((at(x + s, z + c) - at(x - s, z - c)) / 2), g.yaw); k.setBone(g.k, 0, m1); k.setGround(g.k, ...under(x, z));
      if (g.small) { place(m2, 0, NEST, now - g.fired < 0.05 ? -0.015 : 0); k.setBone(g.k, 1, mul(m2, m1, m2)); continue; }
      place(m2, 0, WHEEL, 0, -g.back / WHEEL); k.setBone(g.k, 1, mul(m2, m1, m2));
      place(m2, 0, BORE, 0.12, -0.06); k.setBone(g.k, 2, mul(m2, m1, m2));
      if (!modern) k.setBone(g.k, 3, agents.find(a => a.pole && a.crew && a.side === g.side && a.piece === g.piece).pole);
    }
    for (const b of beasts) {
      const s = Math.sin(b.yaw), c = Math.cos(b.yaw), y = height(b.x, b.z), k = b.type === T.CARRO ? crowds.tanks : crowds.elephants;
      place(m1, b.x, y, b.z, -Math.atan((height(b.x + s, b.z + c) - height(b.x - s, b.z - c)) / 2), b.yaw, b.type === T.CARRO ? Math.atan((height(b.x + c, b.z - s) - height(b.x - c, b.z + s)) / 2) : 0);
      k.setGround(b.k, ...under(b.x, b.z));
      if (b.type === T.CARRO) { const t = now - b.fired; k.setBone(b.k, 0, m1); place(m2, ...TURRET.slice(0, 2), TURRET[2] - (t < 1 ? 0.12 * Math.exp(-t * 6) : 0), 0, b.aim); k.setBone(b.k, 1, mul(m2, m1, m2)); }
      else { solveElephant(k, b.k, m1, { phase: b.phase, go: b.go, t: now, seed: b.seed, rear: b.rear }); b.driver.seat.set(solveElephant.seat); b.driver.draw(now, under); }
    }
    for (const p of planes) {
      const c = crowds.planes, [x, y, z] = flight(p), seen = p.from !== null;
      if (seen) place(m1, x, y, z, 0.03 * Math.sin(now * 1.3 + p.seed * 9), p.yaw, 0.12 * Math.sin(now * 0.9 + p.seed * 7)); else place(m1, 0, -50, 0, 0, 0, 0, 0);
      c.setBone(p.k, 0, m1); c.setBone(p.k, 1, mul(m2, m1, place(m2, 0, 0, PROPELLER, 0, 0, now * 60))); c.setGround(p.k, ...site.ground(x, z)); c.setState(p.k, 1, 0, seen ? 1 : 0);
    }
    for (const b of arrows) crowds.bolts.setBone(b.k, 0, b.life <= 0 ? place(m2, 0, -50, 0, 0, 0, 0, 0) : place(m2, ...b.p, -Math.atan2(b.v[1], Math.hypot(b.v[0], b.v[2])), Math.atan2(b.v[0], b.v[2]), 0, missile.size));
    if (bridge) { place(m1, bridge.x, at(bridge.x, bridge.z), bridge.z, 0, bridge.yaw); crowds.bridge.setBone(0, 0, m1); crowds.bridge.setGround(0, ...site.ground(bridge.x, bridge.z)); }
    siege?.draw();
    for (const c of moving) c.flush();
    fx.flush();
  }

  // Dove sta un aereo: in volo dritto, da dietro il suo lato fin oltre il nemico. Uno dietro l'altro, ognuno un poco più in alto e
  // più a sud, dalla parte di chi guarda; chi viene incontro passa sopra.
  const flight = p => {
    const [s, c] = p.dir, f = p.u.x * s + p.u.z * c + (p.from === null ? 0 : (now - p.from) * SPEED + 12) - p.n * 8, w = (s < 0 ? 1 : -1) * (p.n * 6 - 3);
    return [s * f + c * w, at(0, 0) + FLIGHT + p.n * 1.2 + (p.side && planes.some(o => !o.side) ? 5 : 0), c * f - s * w];
  };
  // Ciò che c'è adesso: caduti per schieramento, il verde (dove cresce, e quale erba), e ogni figura coi piedi a y; high = metri che può stare sopra il suolo (mura, scale, ponte)
  const stats = () => ({ dead: [...melee.dead], green, bearers: [0, 1].map(side => agents.filter(a => a.side === side && a.flag !== undefined && a.alive).length), figures: [
    ...agents.map(a => ({ type: a.unit.type, side: a.side, x: a.x, y: a.y, z: a.z, alive: a.alive, state: a.state, high: siege?.high(a) || deck(a.x, a.z) })),
    ...riders.map(h => ({ type: T.CAVALIERE, side: h.side, x: h.x, y: height(h.x, h.z), z: h.z, alive: true, state: h.rider.cheer ? "cheer" : "ride", high: deck(h.x, h.z) })),
    ...beasts.map(b => ({ type: b.type, side: b.side, x: b.x, y: height(b.x, b.z), z: b.z, alive: true, state: "ride", high: deck(b.x, b.z) })),
    ...planes.map(p => { const [x, y, z] = flight(p); return { type: T.AEREO, side: p.side, x, y, z, alive: true, state: p.from === null ? "idle" : "ride", high: Infinity }; })] });
  const siege = wall ? createSiege({ script, site, wall, low, fx, world, local, at, later, stage, shoot, kill, alive, settle, retreat, agents: () => agents, guns: () => guns, now: () => now, over: () => over, q: () => q, eye: () => eye }) : null;
  reset();
  // siege = la parte d'assedio, o null; agents() = i combattenti di adesso, con le loro ossa: per le prove
  return { siege, agents: () => agents, meshes: [...[...Object.values(crowds), ...Object.values(siege?.crowds ?? {})].flatMap(c => c.meshes), ...fx.meshes], reset, step, draw, now: () => now, end: END, shots: script.shots, stats,
    dispose() { for (const c of [...Object.values(crowds), ...Object.values(siege?.crowds ?? {})]) c.dispose(); fx.dispose(); } };
}
