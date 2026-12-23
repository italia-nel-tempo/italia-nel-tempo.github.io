// Emblemi disegnati di «Italia nel tempo»: quelli delle card finali del quiz e quelli delle categorie dei personaggi.
// EMBLEMS[fascia] è una stringa SVG: fascia 0 = 12 su 12 … fascia 6 = 0 su 12.
// CATEGORY_EMBLEMS[categoria] è una stringa SVG per ogni chiave di CATEGORIES (people.js).
// Disegni originali a pochi tratti, dentro una tessera esagonale come quelle della plancia,
// coi colori della pagina (style.css): oro, avorio, grigio caldo, inchiostro, terracotta dei tetti.
import { CATEGORIES } from "./people.js";

const GOLD = '#e6b84e', IVORY = '#f3ecd9', DIM = '#b8b29e', INK = '#071a22', ROOF = '#c9714f';

const f = n => +n.toFixed(1);

// Tessera esagonale a punta in su, centrata in (60, 60).
function hexPoints(r, cx = 60, cy = 60) {
  const p = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 180 * (60 * i - 90);
    p.push(`${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`);
  }
  return p.join(' ');
}

const frame = `
  <polygon points="${hexPoints(55)}" fill="rgba(230,184,78,.07)" stroke="${GOLD}" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="${hexPoints(49)}" fill="none" stroke="${GOLD}" stroke-opacity=".32" stroke-width="1" stroke-linejoin="round"/>`;

const svg = (label, body) =>
  `<svg viewBox="0 0 120 120" width="112" height="112" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${frame}${body}</svg>`;

// Ramo d'alloro: curva quadratica con foglie a goccia lungo la tangente, alternate sui due lati.
function laurelBranch(side) {
  const s = side; // -1 a sinistra, 1 a destra
  const P0 = [60 + s * 4, 92], C = [60 + s * 40, 76], P1 = [60 + s * 20, 30];
  const pt = t => [
    (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P1[0],
    (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P1[1],
  ];
  const tan = t => [
    2 * (1 - t) * (C[0] - P0[0]) + 2 * t * (P1[0] - C[0]),
    2 * (1 - t) * (C[1] - P0[1]) + 2 * t * (P1[1] - C[1]),
  ];
  let out = `<path d="M${P0} Q${C} ${P1}" fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/>`;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = 0.12 + i * (0.8 / (n - 1));
    const [x, y] = pt(t), [dx, dy] = tan(t);
    const base = Math.atan2(dy, dx) * 180 / Math.PI + 90;   // la foglia guarda in avanti lungo il ramo
    for (const k of [-1, 1]) {
      const rot = base + k * 38;
      const fill = k === s ? GOLD : '#c99a35';
      out += `<path d="M0,0 Q5,-6 0,-15 Q-5,-6 0,0Z" fill="${fill}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"/>`;
    }
  }
  const [tx, ty] = pt(1);
  out += `<path d="M0,0 Q4.5,-6 0,-14 Q-4.5,-6 0,0Z" fill="${GOLD}" transform="translate(${f(tx)} ${f(ty)}) rotate(${f(-s * 12)})"/>`;
  return out;
}

const laurel = svg('Corona d\'alloro', `
  ${laurelBranch(-1)}${laurelBranch(1)}
  <path d="M60,90 L50,101 M60,90 L70,101" stroke="${ROOF}" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="60" cy="90" r="3.6" fill="${ROOF}"/>`);

const medal = svg('Medaglia', `
  <path d="M41,24 L54,24 L67,62 L58,66Z" fill="${ROOF}"/>
  <path d="M79,24 L66,24 L53,62 L62,66Z" fill="${IVORY}"/>
  <path d="M66,24 L61.5,37" stroke="${INK}" stroke-opacity=".25" stroke-width="1"/>
  <circle cx="60" cy="76" r="20" fill="${GOLD}"/>
  <circle cx="60" cy="76" r="15" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.4"/>
  <polygon points="${hexPoints(8, 60, 76)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="60" cy="76" r="2.4" fill="${INK}"/>`);

const standard = svg('Stendardo', `
  <line x1="60" y1="26" x2="60" y2="100" stroke="${DIM}" stroke-width="3" stroke-linecap="round"/>
  <path d="M60,15 L65,26 L55,26Z" fill="${GOLD}"/>
  <line x1="38" y1="33" x2="82" y2="33" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="37" cy="33" r="2.6" fill="${GOLD}"/><circle cx="83" cy="33" r="2.6" fill="${GOLD}"/>
  <path d="M42,35 L78,35 L78,76 L60,66 L42,76Z" fill="${ROOF}" stroke="${GOLD}" stroke-width="1.6" stroke-linejoin="round"/>
  <polygon points="${hexPoints(9, 60, 50)}" fill="${GOLD}"/>
  <line x1="42" y1="76" x2="42" y2="84" stroke="${GOLD}" stroke-width="1.6"/>
  <line x1="78" y1="76" x2="78" y2="84" stroke="${GOLD}" stroke-width="1.6"/>
  <circle cx="42" cy="85.5" r="2" fill="${GOLD}"/><circle cx="78" cy="85.5" r="2" fill="${GOLD}"/>`);

const scales = svg('Bilancia', `
  <line x1="60" y1="30" x2="60" y2="92" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
  <path d="M46,95 L74,95 L68,89 L52,89Z" fill="${GOLD}"/>
  <line x1="30" y1="38" x2="90" y2="38" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="60" cy="28" r="4" fill="${IVORY}"/>
  <path d="M30,39 L20,66 M30,39 L40,66 M90,39 L80,66 M90,39 L100,66" stroke="${DIM}" stroke-width="1.3"/>
  <path d="M17,66 L43,66 Q30,79 17,66Z" fill="${IVORY}"/>
  <path d="M77,66 L103,66 Q90,79 77,66Z" fill="${IVORY}"/>`);

const helmet = svg('Elmo ammaccato', `
  <path d="M38,50 Q58,26 84,42" fill="none" stroke="${ROOF}" stroke-width="9" stroke-linecap="round"/>
  <path d="M41,47 l-2,-6 M50,39 l-1,-7 M60,35 l0,-7 M70,35 l1,-7 M79,38 l3,-6" stroke="${ROOF}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M34,78 Q28,86 20,90 Q30,90 38,84 Z" fill="${DIM}" stroke="${IVORY}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M32,78 C32,56 44,46 60,46 C65,46 69,47 72,49 Q70,56 79,57 C85,62 88,70 88,78 Z" fill="${DIM}" stroke="${IVORY}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M71,52 Q72,58 78,59" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M68,78 L70,95 L81,93 L84,78 Z" fill="${DIM}" stroke="${IVORY}" stroke-width="1.6" stroke-linejoin="round"/>
  <line x1="30" y1="78" x2="90" y2="78" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
  <path d="M80,48 l6,-5 M83,53 l7,-2 M76,45 l2,-7" stroke="${GOLD}" stroke-width="1.8" stroke-linecap="round"/>`);

const compass = svg('Bussola', `
  <circle cx="60" cy="60" r="31" fill="rgba(7,26,34,.55)" stroke="${IVORY}" stroke-width="2"/>
  <circle cx="60" cy="60" r="25" fill="none" stroke="${GOLD}" stroke-opacity=".45" stroke-width="1"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
    const r = Math.PI / 180 * (a - 90), long = a % 90 === 0;
    const r1 = long ? 22 : 25.5, r2 = 29;
    return `<line x1="${f(60 + r1 * Math.cos(r))}" y1="${f(60 + r1 * Math.sin(r))}" x2="${f(60 + r2 * Math.cos(r))}" y2="${f(60 + r2 * Math.sin(r))}" stroke="${IVORY}" stroke-width="${long ? 2 : 1.2}" stroke-linecap="round"/>`;
  }).join('')}
  <path d="M60,22 L56,16 L64,16Z" fill="${GOLD}"/>
  <g transform="rotate(28 60 60)">
    <path d="M60,36 L66,60 L54,60Z" fill="${ROOF}"/>
    <path d="M60,84 L66,60 L54,60Z" fill="${IVORY}"/>
  </g>
  <circle cx="60" cy="60" r="3.2" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>`);

const whiteFlag = svg('Bandiera bianca', `
  <path d="M36,96 L82,96" stroke="${DIM}" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
  <line x1="44" y1="28" x2="44" y2="96" stroke="${DIM}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="44" cy="25" r="3.6" fill="${GOLD}"/>
  <path d="M45,31 C56,26 64,38 76,33 C82,31 86,33 89,36 C86,45 88,53 90,60 C84,56 78,58 72,61 C62,66 54,56 45,61 Z" fill="${IVORY}"/>
  <path d="M58,40 C62,46 64,52 62,58 M74,38 C77,44 78,50 77,56" fill="none" stroke="${DIM}" stroke-width="1.2" stroke-linecap="round"/>`);

export const EMBLEMS = { 0: laurel, 1: medal, 2: standard, 3: scales, 4: helmet, 5: compass, 6: whiteFlag };

// Emblemi delle categorie dei personaggi, nella stessa tessera dorata.

// Un oggetto disegnato in verticale attorno al centro, ruotato di deg gradi: per le coppie incrociate.
const turned = (deg, body) => `<g transform="rotate(${deg} 60 60)">${body}</g>`;

// Spada in verticale, punta in alto: lama con la scanalatura, guardia, impugnatura, pomo.
const sword = `
  <path d="M60,25 L64.5,33 L64.5,74 L55.5,74 L55.5,33Z" fill="${IVORY}"/>
  <line x1="60" y1="35" x2="60" y2="71" stroke="${DIM}" stroke-width="1.4"/>
  <rect x="47" y="74" width="26" height="4.5" rx="2.2" fill="${GOLD}"/>
  <rect x="57.3" y="78.5" width="5.4" height="11" fill="${ROOF}"/>
  <circle cx="60" cy="92.5" r="3.8" fill="${GOLD}"/>`;

const swords = svg(CATEGORIES.condottieri, `${turned(-38, sword)}${turned(38, sword)}`);

const crown = svg(CATEGORIES.sovrani, `
  <path d="M35,78 L31,45 L46,61 L60,36 L74,61 L89,45 L85,78Z" fill="${GOLD}" stroke-linejoin="round"/>
  <path d="M34,78 L86,78 L84,89 L36,89Z" fill="#c99a35"/>
  <circle cx="31" cy="44" r="3.6" fill="${IVORY}"/><circle cx="60" cy="35" r="3.8" fill="${IVORY}"/>
  <circle cx="89" cy="44" r="3.6" fill="${IVORY}"/>
  <circle cx="47" cy="83.5" r="2.6" fill="${ROOF}"/><circle cx="60" cy="83.5" r="2.8" fill="${INK}"/>
  <circle cx="73" cy="83.5" r="2.6" fill="${ROOF}"/>`);

const palette = svg(CATEGORIES.artisti, `
  <path d="M30,64 C29,46 48,35 68,37 C86,39 94,52 88,62 C84,68 74,64 70,70 C66,77 72,84 64,88 C48,95 31,82 30,64Z"
    fill="${IVORY}" stroke="${GOLD}" stroke-width="1.6"/>
  <circle cx="74" cy="50" r="4.6" fill="${INK}"/>
  <circle cx="43" cy="53" r="5" fill="${ROOF}"/><circle cx="56" cy="46" r="4.6" fill="${GOLD}"/>
  <circle cx="41" cy="69" r="4.6" fill="${DIM}"/>
  <line x1="92" y1="24" x2="67" y2="69" stroke="${DIM}" stroke-width="4" stroke-linecap="round"/>
  <line x1="67" y1="69" x2="63" y2="76" stroke="${GOLD}" stroke-width="5"/>
  <path d="M60.5,74 L65.5,78 Q62,86 55,91 Q57,82 60.5,74Z" fill="${ROOF}"/>`);

const book = svg(CATEGORIES.letterati, `
  <path d="M60,86 C51,80 40,80 29,82 L29,57 C40,55 51,56 60,62Z" fill="${IVORY}"/>
  <path d="M60,86 C69,80 80,80 91,82 L91,57 C80,55 69,56 60,62Z" fill="${IVORY}"/>
  <line x1="60" y1="62" x2="60" y2="86" stroke="${DIM}" stroke-width="1.6"/>
  <path d="M35,64 L53,65 M35,70 L53,71 M35,76 L49,76.5 M67,65 L85,64 M67,71 L85,70" stroke="${DIM}" stroke-width="1.3"
    stroke-linecap="round"/>
  <path d="M88,21 C74,24 64,36 64,52 L68,51 C70,38 78,29 88,21Z" fill="${GOLD}"/>
  <line x1="88" y1="21" x2="62" y2="60" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M63.5,55 L66,57 L61,63Z" fill="${ROOF}"/>`);

const dividers = svg(CATEGORIES.scienziati, `
  <path d="M32,92 Q60,80 88,92" fill="none" stroke="${DIM}" stroke-width="1.6" stroke-dasharray="3 3"/>
  <rect x="57.5" y="18" width="5" height="10" rx="2" fill="${GOLD}"/>
  <path d="M58,34 L38,90 L42,91 L61.5,36Z" fill="${IVORY}"/>
  <path d="M62,34 L82,90 L78,91 L58.5,36Z" fill="${IVORY}"/>
  <path d="M80,88 L82.5,95 L77.5,93Z" fill="${ROOF}"/>
  <path d="M47,64 Q60,69 73,64" fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="60" cy="33" r="5.5" fill="${GOLD}"/><circle cx="60" cy="33" r="1.8" fill="${INK}"/>`);

const lyre = svg(CATEGORIES.musicisti, `
  <path d="M50,84 C38,74 34,56 41,42 C44,35 40,29 34,30" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>
  <path d="M70,84 C82,74 86,56 79,42 C76,35 80,29 86,30" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>
  <line x1="38" y1="42" x2="82" y2="42" stroke="${GOLD}" stroke-width="3.2" stroke-linecap="round"/>
  ${[51, 56.5, 63.5, 69].map(x => `<line x1="${x}" y1="42" x2="${x}" y2="83" stroke="${IVORY}" stroke-width="1.2"/>`).join("")}
  <path d="M44,81 L76,81 Q74,93 60,94 Q46,93 44,81Z" fill="${ROOF}" stroke="${GOLD}" stroke-width="1.6"/>`);

// Maschera del teatro centrata nell'origine: faccia, due occhi e la bocca (sorriso o pianto).
const mask = (fill, eyes, mouth) => `
  <path d="M-17,-17 Q0,-24 17,-17 Q19,5 0,21 Q-19,5 -17,-17Z" fill="${fill}"/>
  <path d="${eyes}" fill="${INK}"/>
  <path d="${mouth}" fill="${INK}"/>`;
const masks = svg(CATEGORIES.spettacolo, `
  <g transform="translate(71 51) rotate(15)">${mask(DIM, "M-11,-6 L-4,-8 L-4,-4 L-11,-3Z M11,-6 L4,-8 L4,-4 L11,-3Z",
    "M-8,11 Q0,3 8,11 Q0,7 -8,11Z")}</g>
  <g transform="translate(49 67) rotate(-14)">${mask(IVORY, "M-11,-5 Q-7.5,-10 -4,-5 Q-7.5,-7 -11,-5Z M4,-5 Q7.5,-10 11,-5 Q7.5,-7 4,-5Z",
    "M-9,5 Q0,15 9,5 Q0,9 -9,5Z")}</g>
  <path d="M30,56 Q24,62 28,70" fill="none" stroke="${ROOF}" stroke-width="2.4" stroke-linecap="round"/>`);

const torch = svg(CATEGORIES.sport, `
  <path d="M56,97 L64,97 L68.5,60 L51.5,60Z" fill="${DIM}"/>
  <path d="M53,66 L67,66 M54.5,78 L65.5,78" stroke="${GOLD}" stroke-width="2.4"/>
  <path d="M45,51 L75,51 L69,61 L51,61Z" fill="${GOLD}"/>
  <path d="M60,17 C70,28 79,37 73,47 C70,52 50,52 47,47 C41,37 53,32 51,23 C56,29 58,28 60,17Z" fill="${ROOF}"/>
  <path d="M60,31 C65,37 68,42 65,47 C63,49 57,49 55,47 C52,42 57,38 60,31Z" fill="${GOLD}"/>`);

// Chiave in verticale, ingegno in alto e anello in basso.
const key = color => `
  <line x1="60" y1="27" x2="60" y2="80" stroke="${color}" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M60,28 L71,28 L71,33 L66,33 L66,37 L71,37 L71,43 L60,43" fill="none" stroke="${color}" stroke-width="3.4"
    stroke-linejoin="round"/>
  <circle cx="60" cy="88" r="8" fill="none" stroke="${color}" stroke-width="4"/>
  <line x1="54" y1="77" x2="66" y2="77" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
const keys = svg(CATEGORIES.papi, `
  ${turned(-40, key(IVORY))}${turned(40, key(GOLD))}
  <circle cx="60" cy="60" r="3.2" fill="${ROOF}"/>
  <path d="M60,63 Q55,76 50,82 M60,63 Q65,76 70,82" fill="none" stroke="${ROOF}" stroke-width="1.8" stroke-linecap="round"/>`);

export const CATEGORY_EMBLEMS = Object.freeze({
  condottieri: swords, sovrani: crown, artisti: palette, letterati: book, scienziati: dividers, musicisti: lyre,
  spettacolo: masks, sport: torch, papi: keys,
});
