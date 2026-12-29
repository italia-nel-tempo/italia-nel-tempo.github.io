// Ciò che le recite di terra e di mare hanno in comune: tinte delle figure, limiti dei caduti.
import { deltaE, lab } from "../cards.js";
import { clamp, hex, lerp } from "./util.js";

export const NOBODY = "#8d8674";                           // chi non è di nessuno dei due schieramenti
export const teamsOf = look => [...look.colors, NOBODY].map(hex);
export const shade = (c, k) => c.map(v => Math.min(1, v * k));

const join = c => "#" + c.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return join(p.map((v, k) => lerp(v, q[k], t))); };
const CLEAR = 50;                                          // ΔE a cui la stoffa di uno si stacca bene dall'uniforme dell'altro
export const APART = 20;                                   // ΔE (CIE76) minimo fra le giubbe dei due lati

const DARK = "#2b2118";
// Due tinte distinguibili: se non lo sono la seconda si schiarisce, e se è già quasi bianca la prima va verso un bruno scuro. fixed = [bool, bool]:
// chi ha una tinta data dalla fonte la tiene, finché l'altro lato non ce l'ha.
export function apart([a, b], fixed = [false, false]) {
  const out = [a, b], first = fixed[1] && !fixed[0] ? 0 : 1;
  for (const [side, to] of [[first, "#ffffff"], [fixed[0] === fixed[1] ? 0 : first, DARK]]) {
    const from = [a, b][side];
    for (let t = 0; t <= 0.85 && deltaE(...out) < APART; t += 0.05) out[side] = mix(from, to, t);
    if (deltaE(...out) >= APART) break;
    if (side === first && to === "#ffffff" && fixed[0] !== fixed[1]) out[side] = from;
  }
  return out;
}

// Tenuta di chi non ha un'uniforme nelle fonti: una stoffa dell'epoca, tinta in parte (dye) col colore della potenza; calzoni
const CLOTH = { antica: ["#b9a37c", 0.55, "#8c7a5e"], tarda: ["#a08e70", 0.35, "#6a5a48"], medievale: ["#8f8672", 0.6, "#6e675c"], moderna: ["#6b5a47", 0.4, "#5d5144"], ottocento: ["#77736c", 0.5, "#8a8d92"], mondiale: ["#77755f", 0.22, "#6c6a57"] };
const PALE = "#f4ecd8", FIELD_CLOTH = 18, PAINT = 15;      // stoffa chiara; croma al più di una divisa del Novecento senza fonte, e della vernice di carri e cannoni
const light = c => lab(c)[0];
// Più chiara (k > 0) o più scura (k < 0)
const tone = (c, k) => (k > 0 ? mix(c, PALE, k) : mix(c, DARK, -k));
// La tinta c spenta fino a un croma di most, con la stessa chiarezza
export function mute(c, most) {
  const rgb = hex(c), grey = join(Array(3).fill(0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]));
  let out = c;
  for (let t = 0.05; Math.hypot(...lab(out).slice(1)) > most && t <= 1; t += 0.05) out = mix(c, grey, t);
  return out;
}

// Le tinte dei due lati e di chi non è di nessuno, nell'ordine in cui le vuole Cast.add: [{coat, legs, trim, mark, paint}], "#rrggbb".
// mark è il colore pieno della potenza, quello della scheda: bandiera, scudi, sopravvesti, fasce, gualdrappe. paint è la vernice dei mezzi.
// uniforms = [u, u], le righe di uniforms.json dei due lati o null: giubba, calzoni e risvolti che la fonte dà restano come sono.
export function dress(era, colors, uniforms = [null, null]) {
  const [cloth, dye, hose] = CLOTH[era], own = uniforms.map(Boolean), sober = c => (era === "mondiale" ? mute(c, FIELD_CLOTH) : c);
  // un lato veste chiaro e l'altro scuro: com'è nella scheda, o come dicono le divise della fonte
  const pair = [0, 1].map(side => (own[side] ? light(uniforms[side].coat) : own[1 - side] ? 120 - light(uniforms[1 - side].coat) : light(colors[side])));
  const pale = Math.abs(pair[0] - pair[1]) < 8 ? (light(colors[0]) >= light(colors[1]) ? 0 : 1) : pair[0] > pair[1] ? 0 : 1;
  const sign = side => (side === pale ? 1 : -1);
  const dyed = k => [0, 1].map(side => uniforms[side]?.coat ?? sober(mix(tone(cloth, sign(side) * k), colors[side], dye)));
  let k = 0.35;
  while (deltaE(...dyed(k)) < CLEAR && k < 0.75) k += 0.05;
  const coats = own[0] && own[1] ? dyed(k) : apart(dyed(k), own);
  return [...colors, NOBODY].map((mark, side) => {
    const coat = coats[side] ?? mix(cloth, NOBODY, dye), u = uniforms[side], leg = side > 1 ? hose : tone(hose, sign(side) * 0.7);
    // risvolti che la fonte non dà: del segno, se non smorzano il contrasto della giubba
    const trim = u ? u.facings ?? ((light(mark) > light(coats[1 - side])) === (light(coat) > light(coats[1 - side])) ? mark : mix(coat, "#000000", 0.12)) : era === "moderna" ? "#e2dac6" : era === "ottocento" ? mark : mix(coat, "#000000", 0.22);
    return { coat, legs: u?.breeches ?? (era === "moderna" || era === "mondiale" ? mix(coat, leg, 0.6) : leg), trim, mark, paint: mute(coat, PAINT) };
  });
}

// Caduti al più e probabilità che un colpo vada a segno, per schieramento, con men = uomini per lato: diversi solo se la fonte
// dà un vincitore.
export function lossesOf(win, men) {
  const limits = [0, 1].map(side => Math.round(men[side] * (win < 0 ? 0.3 : side === win ? 0.2 : 0.45)));
  return { limits, odds: [0, 1].map(side => (win < 0 ? 0.32 : side === win ? 0.42 : 0.26)) };
}
