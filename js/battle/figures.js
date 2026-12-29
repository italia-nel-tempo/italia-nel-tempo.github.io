// Le figure di terra delle sei epoche: fanti, tiratori e cavalieri. Modelli originali del progetto, foggia generale dell'epoca e non
// di un reparto preciso. Tinte dello schieramento (cast.js): COAT la giubba o la tunica, LEGS i calzoni, TRIM i risvolti, MARK il segno
// di riconoscimento, col colore della potenza: scudi, cimieri, fasce, nappe.
import { ARCHER_BONES, ARMS, B, BONES, BOW } from "./rig.js";
import { TYPES as T } from "./script.js";
import { CLOTH, COAT, LEGS, MARK, Model, TRIM, ball, bar, box, loft, sheet } from "./shape.js";

const W = "#ffffff", SKIN = "#d9a27c", HAIR = "#3a2618", STEEL = "#c3c9cf", IRON = "#8d949b", MAIL = "#7f868d", BRONZE = "#b98a45", BRASS = "#d9a63f", EDGE = "#e6ebef";
const WOOD = "#6e4526", ASH = "#9a7748", DARK = "#26221f", LEATHER = "#5a3a22", LINEN = "#d9ceb2", WHITE = "#efe9da";
const SHINE = { gloss: 1.1 }, MATT = { gloss: 0.5 }, PAIRS = [[B.uarmL, B.farmL, B.handL], [B.uarmR, B.farmR, B.handR]], LIMBS = [[B.thighL, B.shinL, B.footL], [B.thighR, B.shinR, B.footR]];

// --- il corpo. coat, sleeve, cuff (avambraccio), legs, shin, boots = [colore, opzioni di Model.add]; skirt = lunghezza delle falde, m;
// flare = quanto si allargano; gap = quanto sono aperte davanti; wide = calzoni gonfi al ginocchio; hair = ciò che si vede dei capelli
const TUNIC = [W, { mat: COAT }], BARE = [SKIN, {}], HOSE = [W, { mat: LEGS }], METAL = [MAIL, { gloss: 0.45 }], SIGN = [W, { mat: MARK }];
function body(m, { coat = TUNIC, sleeve = coat, cuff = sleeve, legs = HOSE, shin = legs, boots = DARK, top = 0.2, skirt = 0.3, flare = 0.07, wide = 0, hem = coat, gap = 0, beard = false } = {}) {
  m.add(B.pelvis, loft([[-0.12, 0.13, 0.1], [-0.04, 0.165, 0.12], [0.06, 0.155, 0.115], [0.14, 0.14, 0.105]], 9), ...hem);
  m.add(B.chest, loft([[-0.03, 0.14, 0.105], [0.08, 0.15, 0.112], [0.2, 0.178, 0.128, 0, 0.008], [0.31, 0.192, 0.125, 0, 0.004], [0.385, 0.17, 0.105], [0.43, 0.09, 0.075], [0.45, 0.06, 0.06]], 12), ...coat);
  // falde, aperte davanti di gap radianti per parte
  if (skirt) m.add(B.skirt, sheet((u, v) => { const a = gap + u * (Math.PI * 2 - 2 * gap), w = 0.158 + flare * v ** 0.8 + 0.012 * Math.sin(u * 38) * v; return [Math.sin(a) * (w + 0.012), 0.07 - v * (skirt + 0.07), Math.cos(a) * (w - 0.026)]; }, 18, 2), hem[0], { ...hem[1], flex: (x, y) => Math.max(0, -y - 0.02) * 0.07 });
  // testa: collo, mento, volto, nuca coi capelli
  m.add(B.head, loft([[-0.05, 0.055, 0.056], [0.04, 0.052, 0.056, 0, 0.004], [0.06, 0.05, 0.062, 0, 0.022], [0.1, 0.07, 0.085, 0, 0.014], [0.16, 0.08, 0.097, 0, 0.006], [0.22, 0.076, 0.092], [0.265, 0.045, 0.055, 0, -0.005]], 11),
    (x, y, z) => ((z < -0.02 && y > 0.07) || (beard && y > 0.03 && y < 0.125 && z > 0) ? HAIR : SKIN));
  m.add(B.head, box(0.022, 0.034, 0.03), "#c98f69", { at: [0, 0.142, 0.106], rx: 0.25 });
  for (const s of [-1, 1]) m.add(B.head, box(0.018, 0.011, 0.012), "#2a1c14", { at: [s * 0.031, 0.163, 0.094] });
  PAIRS.forEach(([u, f, h], k) => {
    m.add(u, ball(0.064, 0.062, 0.066, 8, 4), ...sleeve);
    m.add(u, loft([[0, 0.059, 0.062], [-0.12, 0.056, 0.058], [-0.29, 0.045, 0.047]], 8), ...sleeve);
    m.add(f, ball(0.046, 0.046, 0.047, 6, 4), ...cuff);
    m.add(f, loft([[0, 0.045, 0.047], [-0.1, 0.045, 0.045], [-0.26, 0.032, 0.034]], 8), ...cuff);
    // pugno chiuso attorno a ciò che tiene, col pollice sopra
    m.add(h, loft([[0.02, 0.026, 0.026], [-0.015, 0.034, 0.032], [-0.055, 0.041, 0.037], [-0.092, 0.027, 0.028]], 7), SKIN);
    m.add(h, bar([(k ? 1 : -1) * 0.028, -0.02, 0.022], [(k ? 1 : -1) * 0.004, -0.06, 0.042], 0.014, 0.011, 5), "#cf9670");
  });
  for (const [t, s, f] of LIMBS) {
    m.add(t, loft([[0.05, 0.075, 0.08], [-0.08, 0.088 + wide, 0.096 + wide], [-0.28, 0.072 + wide * 1.3, 0.08 + wide * 1.3], [-0.45, 0.057 + wide * 0.4, 0.06 + wide * 0.4]], 9), ...legs);
    m.add(s, ball(0.057, 0.057, 0.06, 6, 4), ...(wide ? legs : shin));
    m.add(s, loft([[0, 0.055, 0.059], [-0.14, 0.057, 0.066, 0, -0.012], [-0.24, 0.052, 0.056, 0, -0.006], [-0.4, 0.04, 0.043]], 8), ...shin);
    if (boots) {
      if (top) m.add(s, loft([[-0.43 + top, 0.062, 0.068, 0, -0.008], [-0.43 + top * 0.45, 0.053, 0.057], [-0.43, 0.043, 0.047]], 9), boots, { gloss: 0.15 });
      m.add(f, loft([[-0.1, 0.03, 0.03, 0, -0.03], [-0.04, 0.044, 0.045, 0, -0.03], [0.07, 0.05, 0.034, 0, -0.045], [0.16, 0.034, 0.02, 0, -0.056]], 8, "z"), boots, { gloss: 0.15 });
    }
  }
  return m;
}

// --- ciò che si porta addosso
// over = 1 sopra la corazza
const strap = (m, tilt, color, o = {}, w = 0.045, over = 0) => m.add(B.chest, loft([[-w / 2, 0.186 + 0.02 * over, 0.142 + 0.019 * over], [w / 2, 0.186 + 0.02 * over, 0.142 + 0.019 * over]], 14), color, { ...o, rz: tilt, at: [0, 0.2, 0.004] });
const flasks = (m, out) => { for (let k = 0; k < 5; k++) { const x = 0.11 - k * 0.052, z = 0.158 + out - x * x * 2.2; m.add(B.chest, bar([x, 0.31 - k * 0.052, z], [x, 0.245 - k * 0.052, z + 0.004], 0.014, 0.014, 5), WOOD); } };  // cariche di polvere a tracolla
const belt = (m, color = LEATHER) => { m.add(B.chest, loft([[-0.03, 0.158, 0.122], [0.012, 0.16, 0.124]], 11), color); m.add(B.chest, box(0.04, 0.04, 0.02), BRASS, { at: [0, -0.008, 0.122], gloss: 0.8 }); };
const vest = (m, color, o, low = 0) => m.add(B.chest, loft([[low, 0.158, 0.122], [0.1, 0.166, 0.13], [0.22, 0.194, 0.146, 0, 0.008], [0.34, 0.19, 0.132], [0.4, 0.13, 0.1]], 13), color, o);
// zaino, col telo che lo copre e la coperta arrotolata nel colore della potenza
const pack = m => { m.add(B.chest, box(0.28, 0.27, 0.12), "#c9b79c", { mat: LEGS, at: [0, 0.21, -0.185] }); m.add(B.chest, box(0.3, 0.2, 0.14), W, { mat: MARK, at: [0, 0.26, -0.188] }); m.add(B.chest, bar([-0.2, 0.405, -0.18], [0.2, 0.405, -0.18], 0.065, 0.065, 8), ...SIGN); };
const pouch = (m, x, z, color = DARK) => m.add(B.skirt, box(0.13, 0.1, 0.06), color, { at: [x, -0.02, z], gloss: 0.3 });
const collar = (m, mat = TRIM) => m.add(B.chest, loft([[0.395, 0.088, 0.082], [0.46, 0.066, 0.068]], 10), W, { mat });
const cuffs = (m, mat = TRIM) => { for (const [, f] of PAIRS) m.add(f, loft([[-0.17, 0.049, 0.05], [-0.245, 0.046, 0.047]], 8), W, { mat }); };
const shoulders = (m, mat = MARK) => { for (const s of [-1, 1]) m.add(B.chest, ball(0.07, 0.022, 0.06, 7, 3), W, { mat, at: [s * 0.185, 0.415, 0] }); };
const buttons = m => { for (const y of [0.09, 0.18, 0.27]) m.add(B.chest, ball(0.012, 0.012, 0.009, 4, 3), BRASS, { at: [0, y, 0.128 - Math.abs(y - 0.2) * 0.08], gloss: 1 }); };
// le fasce che distinguevano gli schieramenti: di traverso, larga, e alla vita coi capi che pendono
const sash = (m, over = 0) => strap(m, 0.78, ...SIGN, 0.17, over);
const waist = (m, over = 0) => { m.add(B.chest, loft([[-0.05, 0.165 + 0.01 * over, 0.13 + 0.01 * over], [0.05, 0.167 + 0.01 * over, 0.134 + 0.01 * over]], 11), ...SIGN); for (const s of [-1, 1]) m.add(B.skirt, sheet((u, v) => [s * (0.19 + 0.05 * v), 0.04 - 0.3 * v, (u - 0.5) * (0.1 + 0.06 * v)], 2, 2), W, { mat: MARK, flex: (x, y) => Math.max(0, -y) * 0.08 }); };
const armband = m => { for (const [u] of PAIRS) m.add(u, loft([[-0.06, 0.067, 0.069], [-0.2, 0.061, 0.063]], 9), ...SIGN); };
const greaves = m => { for (const [, s] of LIMBS) m.add(s, loft([[0.05, 0.045, 0.05, 0, 0.018], [-0.02, 0.064, 0.07], [-0.14, 0.063, 0.071, 0, -0.01], [-0.36, 0.047, 0.05]], 7), BRONZE, { gloss: 0.9 }); };
const moustache = m => m.add(B.head, box(0.062, 0.013, 0.018), HAIR, { at: [0, 0.112, 0.098] });
const cloak = m => m.add(B.chest, sheet((u, v) => { const s = (u - 0.5) * 2; return [s * (0.17 + 0.12 * v), 0.4 - v * 0.62, -0.1 - 0.05 * (1 - s * s) - 0.12 * v]; }, 6, 5), W, { mat: MARK, flex: (x, y) => Math.max(0, 0.4 - y) * 0.09 });

// --- copricapi, sull'osso della testa: gli occhi sono a 0,163, la sommità del capo a 0,265
const bowl = (m, color, o, { low = 0.17, high = 0.33, tip = 0.02 } = {}) => m.add(B.head, loft([[low, 0.095, 0.111], [low + 0.06, 0.092, 0.107], [high - 0.03, 0.056, 0.066], [high, tip, tip]], 12), color, o);
const cheeks = (m, color, o) => { for (const s of [-1, 1]) m.add(B.head, loft([[0.03, 0.006, 0.022, s * 0.074, 0.05], [0.1, 0.01, 0.036, s * 0.086, 0.034], [0.19, 0.008, 0.045, s * 0.092, 0.02]], 5), color, o); };
const nape = (m, color, o) => m.add(B.head, sheet((u, v) => { const a = Math.PI + (u - 0.5) * 2.5, r = 0.1 + 0.045 * v; return [Math.sin(a) * r, 0.18 - 0.09 * v, Math.cos(a) * (r + 0.012)]; }, 7, 1), color, o);
const crest = (m, high, long = 0.16) => m.add(B.head, ball(0.02, high, long, 5, 7), W, { mat: MARK, at: [0, 0.3, -0.03], flex: 0.004 });
const plume = (m, at, tall = 0.09) => m.add(B.head, ball(0.022, tall, 0.026, 6, 5), W, { mat: MARK, at, flex: (x, y) => 0.01 });
const visor = (m, y, z = 0.1) => m.add(B.head, loft([[y - 0.006, 0.085, 0.06, 0, z - 0.02], [y + 0.004, 0.082, 0.058, 0, z - 0.022]], 10), "#17130f", { gloss: 0.9 });
const coif = m => m.add(B.head, loft([[-0.06, 0.13, 0.115], [0.04, 0.083, 0.088, 0, -0.012], [0.16, 0.09, 0.09, 0, -0.022], [0.2, 0.088, 0.098, 0, -0.01]], 11), ...METAL);
const brim = (m, f, color, o, n = 18) => m.add(B.head, sheet((u, v) => { const a = u * Math.PI * 2, [r, y] = f(a, v); return [Math.sin(a) * r, y, Math.cos(a) * r * 1.12]; }, n, 1), color, o);
const HATS = {
  attic(m) { bowl(m, BRONZE, SHINE, { high: 0.31 }); cheeks(m, BRONZE, SHINE); nape(m, BRONZE, SHINE); crest(m, 0.13); },
  roman(m) { bowl(m, BRONZE, SHINE, { high: 0.32 }); cheeks(m, BRONZE, SHINE); nape(m, BRONZE, SHINE); plume(m, [0, 0.42, -0.01], 0.13); },
  cap(m) { m.add(B.head, loft([[0.17, 0.093, 0.109], [0.24, 0.088, 0.102], [0.29, 0.05, 0.06], [0.3, 0.01, 0.01]], 11), LEATHER); m.add(B.head, loft([[0.17, 0.096, 0.112], [0.195, 0.096, 0.112]], 11), W, { mat: MARK }); },
  ridge(m) { bowl(m, STEEL, SHINE, { high: 0.32 }); cheeks(m, STEEL, SHINE); nape(m, STEEL, SHINE); m.add(B.head, ball(0.012, 0.075, 0.115, 5, 8), BRASS, { at: [0, 0.255, 0], gloss: 0.8 }); plume(m, [0, 0.35, -0.02], 0.05); },
  segments(m) { coif(m); bowl(m, STEEL, SHINE, { high: 0.36, tip: 0.008 }); m.add(B.head, loft([[0.165, 0.099, 0.116], [0.19, 0.099, 0.116]], 12), BRASS, MATT); cheeks(m, STEEL, SHINE); plume(m, [0, 0.41, -0.01], 0.06); },
  nasal(m) { coif(m); bowl(m, STEEL, SHINE, { low: 0.165, high: 0.35, tip: 0.006 }); m.add(B.head, loft([[0.165, 0.099, 0.116], [0.19, 0.099, 0.116]], 12), BRASS, MATT); m.add(B.head, box(0.018, 0.08, 0.012), STEEL, { at: [0, 0.145, 0.122], gloss: 1 }); },
  kettle(m) { coif(m); m.add(B.head, loft([[0.15, 0.15, 0.168], [0.185, 0.103, 0.12], [0.255, 0.092, 0.11], [0.305, 0.05, 0.062], [0.32, 0.008, 0.01]], 13), "#6f777f", { gloss: 0.9 }); m.add(B.head, loft([[0.183, 0.106, 0.123], [0.2, 0.105, 0.122]], 13), "#4b5157", MATT); m.add(B.head, box(0.012, 0.03, 0.2), "#868e96", { at: [0, 0.3, 0], gloss: 0.9 }); },
  helm(m) { m.add(B.head, loft([[-0.02, 0.085, 0.1, 0, 0.01], [0.1, 0.105, 0.128, 0, 0.012], [0.2, 0.106, 0.128, 0, 0.008], [0.29, 0.085, 0.1], [0.32, 0.03, 0.035]], 12), STEEL, SHINE); m.add(B.head, box(0.17, 0.012, 0.05), DARK, { at: [0, 0.165, 0.117] }); m.add(B.head, box(0.016, 0.2, 0.02), BRASS, { at: [0, 0.09, 0.137], gloss: 0.7 }); crest(m, 0.09, 0.1); },
  morion(m) { bowl(m, STEEL, SHINE, { high: 0.32 }); brim(m, (a, v) => [0.095 + 0.055 * v, 0.175 + v * (0.075 * Math.cos(a) ** 2 - 0.02)], STEEL, SHINE); m.add(B.head, ball(0.01, 0.06, 0.12, 5, 8), STEEL, { at: [0, 0.29, 0], gloss: 1 }); plume(m, [0.04, 0.3, -0.12], 0.09); },
  beret(m) { m.add(B.head, loft([[0.195, 0.09, 0.105], [0.215, 0.14, 0.15, 0.015, 0], [0.245, 0.125, 0.135, 0.02, 0], [0.265, 0.05, 0.06, 0.02, 0]], 13), "#3b3230"); plume(m, [0.09, 0.31, -0.06], 0.09); },
  broad(m) { m.add(B.head, loft([[0.185, 0.094, 0.11], [0.3, 0.075, 0.088], [0.31, 0.04, 0.05]], 12), "#2f2824"); m.add(B.head, loft([[0.195, 0.097, 0.113], [0.225, 0.093, 0.108]], 12), W, { mat: MARK }); brim(m, (a, v) => [0.09 + 0.12 * v, 0.193 + v * (0.05 * Math.max(0, Math.sin(a)) ** 2 - 0.012)], "#2f2824"); plume(m, [0.13, 0.28, -0.05], 0.1); },
  burgonet(m) { m.add(B.head, loft([[-0.03, 0.09, 0.095], [0.08, 0.088, 0.1, 0, 0.008], [0.14, 0.092, 0.114, 0, 0.012]], 12), "#6d747c", { gloss: 0.9 }); bowl(m, "#6d747c", { gloss: 0.9 }, { low: 0.18, high: 0.32 }); m.add(B.head, sheet((u, v) => { const a = (u - 0.5) * 2.2, r = 0.1 + 0.06 * v; return [Math.sin(a) * r, 0.2 - 0.01 * v, Math.cos(a) * (r + 0.012)]; }, 8, 1), "#6d747c", { gloss: 0.9 }); plume(m, [0, 0.33, -0.12], 0.11); },
  // tricorno: la tesa rialzata su tre lati, una punta davanti
  tricorne(m) {
    m.add(B.head, loft([[0.185, 0.093, 0.109], [0.27, 0.08, 0.094], [0.295, 0.04, 0.05]], 12), "#211d1c");
    const flap = v0 => (a, v) => { const k = Math.cos(1.5 * a) ** 2, w = v0 + v * (1 - v0); return [0.092 + w * (0.022 + 0.085 * k), 0.19 + w * (0.115 - 0.055 * k)]; };
    brim(m, flap(0), "#211d1c", {}, 24); brim(m, flap(0.9), W, { mat: MARK }, 24);
    m.add(B.head, ball(0.024, 0.024, 0.01, 7, 4), W, { mat: MARK, at: [0.075, 0.265, 0.075] });
  },
  shako(m) {
    m.add(B.head, loft([[0.18, 0.09, 0.106], [0.34, 0.082, 0.096, 0, 0.012], [0.348, 0.05, 0.06, 0, 0.012]], 12), "#1b1a1c", { gloss: 0.3 });
    m.add(B.head, loft([[0.325, 0.085, 0.099, 0, 0.011], [0.343, 0.084, 0.098, 0, 0.012]], 12), W, { mat: MARK });
    m.add(B.head, ball(0.026, 0.032, 0.01, 8, 4), BRASS, { at: [0, 0.255, 0.107], gloss: 1 });
    plume(m, [0, 0.385, 0.092], 0.045); visor(m, 0.19);
  },
  kepi(m) {
    m.add(B.head, loft([[0.185, 0.088, 0.104], [0.222, 0.087, 0.102], [0.3, 0.076, 0.086, 0, 0.022], [0.306, 0.05, 0.06, 0, 0.022]], 12), "#b8b8b8", { mat: COAT });
    m.add(B.head, loft([[0.192, 0.0905, 0.1065], [0.222, 0.0895, 0.1045]], 12), W, { mat: MARK });
    m.add(B.head, ball(0.016, 0.016, 0.008, 6, 4), BRASS, { at: [0, 0.255, 0.108], gloss: 0.8 }); visor(m, 0.193);
  },
  fieldcap(m) { m.add(B.head, loft([[0.185, 0.089, 0.105], [0.26, 0.087, 0.1], [0.275, 0.05, 0.06]], 12), "#d8d8d8", { mat: COAT }); m.add(B.head, loft([[0.189, 0.091, 0.107], [0.21, 0.091, 0.107]], 12), W, { mat: MARK }); visor(m, 0.193); },
  helmet(m) { m.add(B.head, loft([[0.175, 0.135, 0.152], [0.19, 0.112, 0.13], [0.24, 0.102, 0.118], [0.29, 0.07, 0.08], [0.31, 0.01, 0.012]], 13), "#8f9382", { mat: TRIM, gloss: 0.12 }); for (const s of [-1, 1]) m.add(B.head, bar([s * 0.09, 0.18, 0.03], [s * 0.02, 0.045, 0.075], 0.006, 0.006, 4), LEATHER); },
};

// --- armi, sull'osso dell'arma: la punta verso +z, il pugno destro nell'origine
function shaft(m, back, front, { head = 0.2, r = 0.016, butt = true } = {}) {
  m.add(B.weapon, bar([0, 0, -back], [0, 0, front - head], r, r * 0.85, 7), ASH);
  m.add(B.weapon, loft([[front - head - 0.05, 0.02, 0.02], [front - head + 0.01, 0.018, 0.018], [front - head * 0.6, 0.008, 0.034], [front, 0.001, 0.001]], 6, "z"), EDGE, { gloss: 1.3 });
  if (butt) m.add(B.weapon, loft([[-back - 0.09, 0.002, 0.002], [-back, 0.02, 0.02], [-back + 0.06, 0.018, 0.018]], 6, "z"), BRONZE, MATT);
}
function blade(m, long, { guard = 0.2, wide = 0.028, metal = IRON } = {}) {
  m.add(B.weapon, bar([0, 0, -0.07], [0, 0, 0.07], 0.016), LEATHER); m.add(B.weapon, ball(0.027, 0.027, 0.027, 7, 4), BRASS, { at: [0, 0, -0.095], gloss: 1 });
  m.add(B.weapon, box(0.022, guard, 0.025), metal, { at: [0, 0, 0.085], gloss: 0.8 });
  m.add(B.weapon, loft([[0.09, 0.008, wide], [long * 0.82, 0.007, wide * 0.8], [long, 0.001, 0.002]], 4, "z"), EDGE, { gloss: 1.6 });
}
function sabre(m) {
  m.add(B.weapon, bar([0, 0, -0.07], [0, 0, 0.07], 0.016), DARK);
  m.add(B.weapon, sheet((u, v) => [(v - 0.5) * 0.02, -0.055 * Math.sin(u * Math.PI), -0.075 + u * 0.16], 5, 1), BRASS, { gloss: 1 }); m.add(B.weapon, ball(0.03, 0.045, 0.01, 7, 4), BRASS, { at: [0, -0.01, 0.08], gloss: 1 });
  m.add(B.weapon, sheet((u, v) => [0, (v - 0.5) * 0.042 * (1 - u * u * 0.9) + 0.1 * (u * u - u * 0.3), 0.08 + u * 0.88], 8, 1), "#e8edf1", { gloss: 1.6 });
}
// long = lunghezza della canna davanti al pugno; blade = baionetta, m
function gun(m, long, { knife = 0, wood = WOOD, metal = IRON, bands = BRASS } = {}) {
  m.add(B.weapon, loft([[-0.42, 0.018, 0.06, 0, -0.05], [-0.2, 0.017, 0.042, 0, -0.025], [-0.04, 0.017, 0.024, 0, 0], [0.25, 0.018, 0.024], [long - 0.14, 0.014, 0.017]], 7, "z"), wood, { gloss: 0.15 });
  m.add(B.weapon, bar([0, 0.022, 0], [0, 0.022, long], 0.0125), metal, { gloss: 0.7 });
  for (const z of [0.3, long - 0.18]) m.add(B.weapon, box(0.034, 0.042, 0.018), bands, { at: [0, 0.008, z], gloss: 0.6 });
  m.add(B.weapon, box(0.012, 0.035, 0.05), metal, { at: [0.018, 0.035, 0.02], gloss: 0.6 });
  if (knife) m.add(B.weapon, loft([[long - 0.02, 0.011, 0.013, 0.012, 0.022], [long + knife * 0.5, 0.009, 0.011, 0.012, 0.022], [long + knife, 0.001, 0.001, 0.012, 0.022]], 4, "z"), EDGE, { gloss: 1.4 });
}
function crossbow(m) {
  m.add(B.weapon, loft([[-0.35, 0.02, 0.03], [0.5, 0.02, 0.028]], 6, "z"), WOOD);
  // l'arco è spesso e scuro, legato al teniere; davanti la staffa
  for (const s of [-1, 1]) { m.add(B.weapon, bar([0, 0.02, 0.5], [s * 0.24, 0.02, 0.45], 0.034, 0.027), "#3a2a1c"); m.add(B.weapon, bar([s * 0.24, 0.02, 0.45], [s * 0.42, 0.02, 0.3], 0.027, 0.013), "#3a2a1c"); m.add(B.weapon, bar([s * 0.42, 0.02, 0.3], [0, 0.035, 0.12], 0.007, 0.007, 4), WHITE); m.add(B.weapon, bar([s * 0.045, 0, 0.5], [s * 0.035, 0, 0.64], 0.009, 0.009, 4), IRON); }
  m.add(B.weapon, bar([-0.04, 0, 0.64], [0.04, 0, 0.64], 0.009, 0.009, 4), IRON);
  m.add(B.weapon, bar([0, 0.04, 0.13], [0, 0.04, 0.52], 0.008, 0.008, 5), ASH);
}
// Arco nella sinistra, freccia nella destra: la cocca nel pugno, dove la destra tiene la corda
function bow(m) {
  const at = y => [0, y, BOW.back * (y / BOW.tip) ** 2 + 0.03 * Math.sin(Math.min(1, Math.abs(y) / BOW.tip) * Math.PI)];
  for (const s of [-1, 1]) for (const [a, b, r] of [[0, 0.26, 0.017], [0.26, 0.5, 0.014], [0.5, BOW.tip, 0.011]]) m.add(B.off, bar(at(s * a), at(s * b), r, r * 0.85, 6), "#7a4a26");
  for (const b of [B.stringUp, B.stringDown]) m.add(b, bar([0, 0, 0], [0, 1, 0], 0.0045, 0.0045, 4), WHITE);
  m.add(B.weapon, bar([0, 0, 0], [0, 0, 0.72], 0.007, 0.007, 5), ASH); m.add(B.weapon, loft([[0.7, 0.014, 0.014], [0.78, 0.001, 0.001]], 5, "z"), EDGE, SHINE);
  for (const a of [0, 1.57]) m.add(B.weapon, sheet((u, v) => [Math.cos(a) * (u - 0.5) * 0.05, Math.sin(a) * (u - 0.5) * 0.05, 0.04 + v * 0.12], 1, 1), WHITE);
  m.add(B.chest, bar([0.1, 0.02, -0.14], [-0.12, 0.42, -0.17], 0.05, 0.06, 8), LEATHER);
  for (let k = 0; k < 4; k++) m.add(B.chest, bar([-0.1 - k * 0.012, 0.4, -0.15 - (k % 2) * 0.03], [-0.17 - k * 0.012, 0.52, -0.16 - (k % 2) * 0.03], 0.012, 0.012, 4), WHITE);
}

// --- scudi, sull'osso di ciò che sta nella sinistra: il verso fuori è +z, il pugno nell'origine
const BOSS = { gloss: 1 };
// tondo o ovale: a = mezza larghezza, b = mezza altezza, deep = quanto è bombato
function shield(m, a, b, { deep = 0.08, rim = BRONZE, spine = false, seg = 16 } = {}) {
  m.add(B.off, loft([[0.03, a * 0.98, b * 0.98], [0.045, a + 0.014, b + 0.014], [0.062, a, b]], seg, "z"), (x, y, z) => (Math.hypot(x / a, y / b) > 0.97 ? rim : WOOD), MATT);
  m.add(B.off, loft([[0.055, a * 0.955, b * 0.955], [0.06 + deep * 0.65, a * 0.62, b * 0.62], [0.06 + deep, a * 0.1, b * 0.1]], seg, "z"), W, { mat: MARK, gloss: 0.12 });
  if (spine) m.add(B.off, loft([[-b * 0.8, 0.012, 0.012, 0, 0.075], [-b * 0.3, 0.022, 0.02, 0, 0.058 + deep], [b * 0.3, 0.022, 0.02, 0, 0.058 + deep], [b * 0.8, 0.012, 0.012, 0, 0.075]], 6), WOOD);
  m.add(B.off, ball(0.075, 0.075, 0.05, 9, 5), rim, { at: [0, 0, 0.065 + deep], ...BOSS });
}
function scutum(m) {                                       // rettangolare, curvo
  const face = (w, h, d) => sheet((u, v) => { const s = (u - 0.5) * 2; return [s * w, (0.5 - v) * 2 * h, d - 0.13 * s * s]; }, 8, 2);
  m.add(B.off, face(0.345, 0.53, 0.115), WOOD); m.add(B.off, face(0.33, 0.51, 0.128), W, { mat: MARK, gloss: 0.12 });
  for (const s of [-1, 1]) m.add(B.off, sheet((u, v) => { const q = (u - 0.5) * 2; return [q * 0.345, s * (0.53 - v * 0.03), 0.132 - 0.13 * q * q]; }, 8, 1), BRASS, MATT);
  m.add(B.off, box(0.2, 0.17, 0.014), IRON, { at: [0, 0, 0.13], gloss: 0.7 }); m.add(B.off, ball(0.075, 0.075, 0.055, 9, 5), IRON, { at: [0, 0, 0.14], ...BOSS });
}
function heater(m, h = 0.72, w = 0.25) {                   // a mandorla corta: dritto in alto, a punta in basso
  const face = (k, d) => sheet((u, v) => { const s = (u - 0.5) * 2, y = 0.24 - v * h * k, e = w * k * (v < 0.35 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.35) / 0.65) ** 1.7))); return [s * e, y, d - 0.07 * s * s]; }, 8, 9);
  m.add(B.off, face(1.04, 0.085), WOOD); m.add(B.off, face(1, 0.1), W, { mat: MARK, gloss: 0.12 });
}

// --- le truppe
const antique = o => body(new Model(BONES), { sleeve: TUNIC, cuff: BARE, legs: BARE, boots: LEATHER, top: 0.12, skirt: 0.36, hem: SIGN, ...o });
const FIGURES = {
  oplita() { const m = antique({ beard: true }); vest(m, LINEN, {}, -0.02); m.add(B.chest, loft([[0.1, 0.18, 0.142], [0.15, 0.188, 0.15]], 10), W, { mat: MARK }); shoulders(m, COAT); greaves(m); belt(m); HATS.attic(m); shaft(m, 0.92, 1.3); shield(m, 0.45, 0.45, { deep: 0.11, seg: 16 }); return m; },
  ovale() { const m = antique(); for (const z of [0.132, -0.128]) m.add(B.chest, box(0.2, 0.2, 0.02), BRONZE, { at: [0, 0.26, z], gloss: 0.9 }); belt(m); strap(m, -0.7, LEATHER); strap(m, 0.7, LEATHER); HATS.roman(m); blade(m, 0.62, { guard: 0.09, wide: 0.032 }); shield(m, 0.33, 0.6, { spine: true, rim: IRON }); return m; },
  rettangolare() { const m = antique(); vest(m, ...METAL); belt(m); strap(m, -0.7, LEATHER, {}, 0.045, 1); HATS.roman(m); blade(m, 0.62, { guard: 0.09, wide: 0.032 }); scutum(m); return m; },
  velite() { const m = antique({ skirt: 0.32 }); belt(m); strap(m, 0.75, LEATHER, {}, 0.03); HATS.cap(m); shaft(m, 0.55, 0.75, { head: 0.16, r: 0.01, butt: false }); shield(m, 0.3, 0.3, { deep: 0.06, rim: LEATHER }); for (const s of [-1, 1]) m.add(B.off, bar([s * 0.02 - 0.03, -0.55, 0], [s * 0.05 - 0.03, 0.62, 0.01], 0.01, 0.009, 5), ASH); return m; },
  tardo() { const m = body(new Model(BONES), { skirt: 0.4, hem: SIGN, boots: LEATHER, top: 0.16, beard: true }); vest(m, ...METAL); cuffs(m, MARK); belt(m); HATS.ridge(m); shaft(m, 0.92, 1.3, { butt: false }); shield(m, 0.38, 0.52, { deep: 0.07, rim: LEATHER }); return m; },
  arciere() { const m = body(new Model(ARCHER_BONES), { skirt: 0.4, hem: SIGN, boots: LEATHER, top: 0.16, beard: true }); belt(m); cuffs(m, MARK); HATS.cap(m); bow(m); return m; },
  milite() { const m = body(new Model(BONES), { coat: SIGN, skirt: 0.4, flare: 0.05, sleeve: METAL, boots: "#4a3321" }); belt(m); m.add(B.chest, loft([[0.33, 0.21, 0.142], [0.42, 0.13, 0.11], [0.47, 0.09, 0.09]], 12), ...METAL); HATS.nasal(m); blade(m, 0.86); heater(m); return m; },
  lancia() { const m = body(new Model(BONES), { skirt: 0.34, hem: SIGN, boots: "#4a3321" }); vest(m, "#dcdcdc", { mat: COAT, gloss: 0.15 }, 0.06); belt(m); shoulders(m); HATS.kettle(m); shaft(m, 0.85, 2.35, { r: 0.019 }); return m; },
  balestriere() { const m = body(new Model(BONES), { skirt: 0.34, hem: SIGN, boots: "#4a3321" }); belt(m); shoulders(m); strap(m, 0.78, W, { mat: MARK }); HATS.kettle(m); crossbow(m); m.add(B.skirt, box(0.1, 0.22, 0.08), LEATHER, { at: [-0.2, -0.1, -0.03], rz: 0.15 }); return m; },
  picchiere() { const m = body(new Model(BONES), { skirt: 0.1, legs: SIGN, wide: 0.035, shin: HOSE, boots: "#3b2a1e", top: 0.04, beard: true }); vest(m, STEEL, { gloss: 1.1 }); sash(m, 1); collar(m); HATS.morion(m); shaft(m, 0.85, 2.75, { head: 0.18, r: 0.019 }); return m; },
  archibugiere() { const m = body(new Model(BONES), { skirt: 0.14, legs: SIGN, wide: 0.035, shin: HOSE, boots: "#3b2a1e", top: 0.04, beard: true }); vest(m, LEATHER, {}, 0.03); sash(m, 1); collar(m); strap(m, -0.78, "#3b2718", {}, 0.045, 1.2); flasks(m, 0.018); HATS.beret(m); pouch(m, 0.14, -0.13, LEATHER); gun(m, 0.95, { bands: IRON }); return m; },
  moschettiere() { const m = body(new Model(BONES), { skirt: 0.42, flare: 0.1, gap: 0.3, shin: [LINEN, {}], boots: "#3b2a1e", top: 0.05 }); collar(m); cuffs(m, MARK); sash(m); waist(m); strap(m, -0.78, LEATHER, {}, 0.045, 0.2); flasks(m, 0); moustache(m); HATS.broad(m); gun(m, 1.05, { bands: IRON }); return m; },
};
// Fanti e cacciatori fra il 1700 e il 1914: cambia il copricapo; il cacciatore è più leggero, senza zaino
const line = (hat, light) => {
  const m = body(new Model(BONES), { gap: hat === "tricorne" ? 0.45 : 0.3, skirt: hat === "tricorne" ? 0.4 : hat === "kepi" ? 0.26 : 0.17, flare: hat === "tricorne" ? 0.09 : 0.06, top: hat === "tricorne" || light ? 0.34 : 0.14 });
  strap(m, 0.78, light ? DARK : WHITE); if (light) for (const x of [-1, 1]) m.add(B.skirt, box(0.08, 0.2, 0.24), W, { mat: MARK, at: [x * 0.21, -0.07, -0.06] }); else { strap(m, -0.78, WHITE); pack(m); pouch(m, -0.12, -0.17); }
  sash(m); waist(m); belt(m, light ? DARK : WHITE); collar(m); cuffs(m); shoulders(m); if (!light) buttons(m); moustache(m); HATS[hat](m); gun(m, 0.96, { knife: 0.48 });
  return m;
};
// Fante delle guerre mondiali: bracciale nel colore della potenza
const modern = (hat, knife) => {
  const m = body(new Model(BONES), { skirt: 0.24, gap: 0.2, top: 0, shin: ["#8c8672", { mat: LEGS }], flare: 0.05 });
  for (const [, s] of LIMBS) for (const y of [-0.08, -0.2, -0.32]) m.add(s, loft([[y, 0.062, 0.069, 0, -0.008], [y - 0.045, 0.058, 0.064, 0, -0.006]], 8), "#d2ccb8", { mat: LEGS });   // fasce mollettiere
  strap(m, 0.78, LEATHER, {}, 0.03); belt(m); for (const s of [-1, 1]) m.add(B.chest, box(0.075, 0.07, 0.04), LEATHER, { at: [s * 0.075, 0, 0.13] });
  m.add(B.chest, loft([[0.395, 0.088, 0.082], [0.45, 0.07, 0.072]], 10), "#dddddd", { mat: COAT }); pack(m); armband(m); HATS[hat](m);
  gun(m, 0.74, { knife, bands: IRON });
  return m;
};
// Cavalieri: le gambe pendono ai lati del cavallo
const RIDERS = {
  antica() { const m = antique({ skirt: 0.26, beard: true }); vest(m, BRONZE, { gloss: 0.9 }); shoulders(m); cloak(m); HATS.attic(m); shaft(m, 0.8, 1.35, { r: 0.014 }); return m; },
  tarda() { const m = body(new Model(BONES), { coat: METAL, sleeve: METAL, cuff: TUNIC, skirt: 0.34, hem: SIGN, boots: LEATHER, beard: true }); belt(m); cloak(m); HATS.segments(m); shaft(m, 0.85, 1.55, { butt: false }); shield(m, 0.28, 0.4, { deep: 0.06, rim: LEATHER, seg: 14 }); return m; },
  medievale() { const m = body(new Model(BONES), { coat: SIGN, sleeve: METAL, legs: SIGN, shin: METAL, skirt: 0.42, boots: MAIL }); belt(m); shoulders(m); m.add(B.chest, loft([[0.33, 0.21, 0.142], [0.42, 0.13, 0.11], [0.47, 0.09, 0.09]], 12), ...METAL); HATS.helm(m); shaft(m, 0.7, 2, { r: 0.022, butt: false }); m.add(B.weapon, loft([[0.09, 0.08, 0.08], [0.17, 0.02, 0.02]], 9, "z"), STEEL, SHINE); heater(m, 0.62, 0.24); return m; },
  moderna() {
    const plate = ["#6d747c", { gloss: 0.9 }], m = body(new Model(BONES), { sleeve: plate, legs: SIGN, shin: [LEATHER, { gloss: 0.2 }], boots: LEATHER, skirt: 0.24, hem: SIGN, flare: 0.09 });
    vest(m, ...plate); sash(m, 1); waist(m); for (const s of [-1, 1]) m.add(B.chest, ball(0.085, 0.05, 0.08, 8, 5), ...[plate[0], { ...plate[1], at: [s * 0.195, 0.39, 0] }]); HATS.burgonet(m);
    m.add(B.weapon, loft([[-0.1, 0.014, 0.03, 0, -0.075], [-0.03, 0.015, 0.024, 0, -0.02], [0.05, 0.016, 0.022], [0.3, 0.012, 0.014]], 7, "z"), WOOD); m.add(B.weapon, bar([0, 0.02, 0], [0, 0.02, 0.4], 0.013, 0.012, 7), IRON, { gloss: 0.8 }); m.add(B.weapon, ball(0.026, 0.026, 0.026, 6, 4), BRASS, { at: [0, -0.09, -0.11], gloss: 1 });
    return m;
  },
};
const dragoon = hat => { const m = body(new Model(BONES), { skirt: 0.2, gap: 0.5, flare: 0.08, top: 0.36 }); strap(m, 0.78, WHITE); sash(m); waist(m); belt(m, WHITE); collar(m); cuffs(m, MARK); shoulders(m); buttons(m); moustache(m); HATS[hat](m); pouch(m, 0.12, -0.17); sabre(m); return m; };

// Nell'Ottocento il copricapo cambia con gli anni; nel Novecento il berretto, e dal 1916 l'elmetto: gli italiani ne hanno pochi alla fine
// del 1915 e poi il Mod. 16 (https://it.wikipedia.org/wiki/Elmetto_Adrian_Mod._16), i tedeschi dal 1916
// (https://it.wikipedia.org/wiki/Stahlhelm). year = b.t
const hatOf = year => (year < 1800 ? "tricorne" : year < 1850 ? "shako" : "kepi");
const FOOT = { [T.OPLITA]: ["oplita", "spear"], [T.LEGIONARIO_OVALE]: ["ovale", "gladius"], [T.LEGIONARIO_RETTANGOLARE]: ["rettangolare", "gladius"], [T.VELITE]: ["velite", "javelin"], [T.FANTE_TARDO]: ["tardo", "spear"], [T.ARCIERE]: ["arciere", "bow"],
  [T.UOMO_D_ARME]: ["milite", "sword"], [T.FANTE_LANCIA]: ["lancia", "pike"], [T.BALESTRIERE]: ["balestriere", "crossbow"], [T.PICCHIERE]: ["picchiere", "pike"], [T.ARCHIBUGIERE]: ["archibugiere", "musket"], [T.MOSCHETTIERE]: ["moschettiere", "musket"] };
const kit = (name, hold, make, more) => ({ name, make, hold, grip: 0.42, reach: 1, ...ARMS[hold], ...more });

// La figura di una truppa nell'anno year: {name, make() → Model, hold, grip, low, reach, fight, attack, gun}. Stesso name, stesso modello.
export function troop(type, year) {
  if (FOOT[type]) { const [name, hold] = FOOT[type]; return kit(name, hold, FIGURES[name], { gun: hold === "musket", reach: type === T.ARCHIBUGIERE || type === T.MOSCHETTIERE ? 1.05 : type === T.PICCHIERE ? 2.75 : ARMS[hold].reach, ...(type === T.PICCHIERE ? { fight: 3.35 } : null) }); }
  if (type === T.FANTE_ELMETTO || type === T.MITRAGLIATRICE) { const hat = year < 1916 ? "fieldcap" : "helmet"; return kit(hat, "musket", () => modern(hat, 0.3), { gun: true, reach: 0.78 }); }
  const light = type === T.CACCIATORE, hat = hatOf(year);
  return kit(light ? `${hat} leggero` : hat, "musket", () => line(hat, light), { gun: true });
}
const MOUNTED = { antica: "spear", tarda: "spear", medievale: "spear", moderna: "pistol", ottocento: "sword" };
export function rider(era, year) { return { name: "cavaliere", make: RIDERS[era] ?? (() => dragoon(hatOf(year))), hold: MOUNTED[era] ?? "sword", reach: era === "moderna" ? 0.42 : 1 }; }

// Bandiera: asta e drappo, di tinta unita: quella dello schieramento (MARK)
export function flagModel({ w = 1.75, h = 1.35, len = 3.1, at = 0.9 } = {}) {
  const m = new Model(1);
  m.add(0, bar([0, 0, -at], [0, 0, len - at], 0.02, 0.016), WOOD);
  m.add(0, loft([[len - at, 0.028, 0.028], [len - at + 0.07, 0.03, 0.03], [len - at + 0.18, 0.001, 0.001]], 6, "z"), BRASS, { gloss: 1 });
  const top = len - at - 0.04;
  m.add(0, sheet((u, v) => [0.02 + u * w, 0.03 * Math.sin(u * 5), top - v * h - 0.1 * u * u], 15, 9), W, { mat: MARK, gloss: CLOTH, flex: x => 0.1 * Math.max(0, x) });
  return m;
}
