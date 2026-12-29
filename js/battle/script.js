// Il copione di una battaglia animata: dai dati (battles.json) decide chi c'è, dove sta e che cosa succede nei 10 secondi
// della scena. Funzione pura: la stessa battaglia dà sempre lo stesso copione, coi casi presi dal seme ricavato da q.
//
// Regola di verità: un gesto è di uno schieramento solo se le tabelle gli danno un ruolo (ha vinto, assedia, tiene
// l'altura, ha elefanti, carri o aerei); in ogni altro caso i due lati fanno le stesse cose nello stesso istante, con le stesse truppe.
//
// Misure in metri della scena, col centro in (0, 0): x verso est, z verso sud, yaw 0 guarda a +z. side −1 = di nessuno:
// colori neutri. Dentro, le posizioni si scrivono in (u, w): u corre da uno schieramento all'altro, w verso chi guarda.
import { shipAt } from "../battles.js";
import { formatDate } from "../time.js";
import { clamp, random } from "./util.js";

export const NO_OUTCOME = "Esito non indicato dalla fonte";
export const END = 10;                                     // s

const ERA_FROM = [["antica", -Infinity], ["tarda", -26], ["medievale", 1000], ["moderna", 1494], ["ottocento", 1700], ["mondiale", 1914]];
const from = (list, t) => list.findLast(([, start]) => t >= start)[0];
export const eraOf = t => from(ERA_FROM, t);

// tone: come finisce la scena
export const TONES = {
  VITTORIA: "vittoria",                                    // c'è un vincitore, che alla fine esulta
  APERTO: "aperto",                                        // nessun vincitore nella fonte: si combatte fino all'ultimo istante
  SOBRIO: "sobrio",                                        // dal 1914: nessuna esultanza, la scena si ferma sul campo
};

// units[].type: truppe, navi, macchine ed elementi del luogo
export const TYPES = {
  OPLITA: "oplita", LEGIONARIO_OVALE: "legionario ovale", LEGIONARIO_RETTANGOLARE: "legionario rettangolare", VELITE: "velite",
  FANTE_TARDO: "fante tardo", ARCIERE: "arciere", UOMO_D_ARME: "uomo d'arme", FANTE_LANCIA: "fante con lancia", BALESTRIERE: "balestriere",
  PICCHIERE: "picchiere", ARCHIBUGIERE: "archibugiere", MOSCHETTIERE: "moschettiere",
  FANTE_TRICORNO: "fante col tricorno", FANTE_SHAKO: "fante con lo shako", FANTE_KEPI: "fante col kepì", CACCIATORE: "cacciatore",
  FANTE_ELMETTO: "fante con elmetto", CAVALIERE: "cavaliere", CANNONE: "cannone", MITRAGLIATRICE: "mitragliatrice",
  TRIREME: "trireme", QUINQUEREME: "quinquereme", DROMONE: "dromone", GALEA: "galea", GALEONE: "galeone", VASCELLO: "vascello",
  CORAZZATA: "corazzata", INCROCIATORE: "incrociatore", CACCIATORPEDINIERE: "cacciatorpediniere",
  EQUIPAGGIO: "equipaggio",                                // gli armati sui ponti, divisi fra le navi del lato
  MURA_ANTICHE: "mura antiche", MURA_MEDIEVALI: "mura medievali", MURA_MODERNE: "mura moderne",
  SCALA: "scala", ARIETE: "ariete", TRABUCCO: "trabucco", CANNONE_ASSEDIO: "cannone d'assedio",
  ELEFANTE: "elefante", CARRO: "carro", AEREO: "aereo", FIUME: "fiume", LAGO: "lago", PONTE: "ponte", ALTURA: "altura",
};
const T = TYPES;
// Ciò che c'è solo con una riga di scene.csv, e ciò che c'è solo negli assedi
export const ELEMENTS = [T.ELEFANTE, T.CARRO, T.AEREO, T.FIUME, T.LAGO, T.PONTE, T.ALTURA];
export const MACHINES = [T.MURA_ANTICHE, T.MURA_MEDIEVALI, T.MURA_MODERNE, T.SCALA, T.ARIETE, T.TRABUCCO, T.CANNONE_ASSEDIO];
// Uomini attorno a ogni pezzo: contano nel numero di figure della scena
export const CREW = { [T.CANNONE]: 2, [T.MITRAGLIATRICE]: 2, [T.CANNONE_ASSEDIO]: 1, [T.ARIETE]: 4, [T.TRABUCCO]: 2,
  [T.SCALA]: 0, [T.MURA_ANTICHE]: 0, [T.MURA_MEDIEVALI]: 0, [T.MURA_MODERNE]: 0 };
// Mezza lunghezza e mezza larghezza degli scafi, m
export const HULL = { [T.TRIREME]: [11, 2], [T.QUINQUEREME]: [12, 2.6], [T.DROMONE]: [11.5, 2.4], [T.GALEA]: [11.5, 2.25], [T.GALEONE]: [11, 3.2],
  [T.VASCELLO]: [12, 3.4], [T.CORAZZATA]: [13, 3.2], [T.INCROCIATORE]: [13, 2.4], [T.CACCIATORPEDINIERE]: [8.5, 1.3] };

// units[].form: come si dispongono le figure attorno a (x, z). La posizione di ognuna la dà spots(unit).
export const FORMS = {
  SCHIERE: "schiere",                                      // tre righe fitte
  LINEA: "linea",                                          // due righe larghe
  QUADRATO: "quadrato",                                    // tante righe quante file
  COLONNA: "colonna",                                      // tre file, profonda
  SCACCHIERA: "scacchiera",                                // drappelli di quattro, uno avanti e uno indietro
  BLOCCHI: "blocchi",                                      // tre corpi affiancati con un varco fra l'uno e l'altro
  CUNEO: "cuneo",                                          // a punta verso il nemico
  SCAGLIONI: "scaglioni",                                  // quattro drappelli, ognuno più indietro del precedente
  SPARSO: "sparso",                                        // ordine sparso, righe sfalsate e rade
  GRUPPI: "gruppi",                                        // tre squadre a punta, distanziate
  CATENA: "catena",                                        // una riga rada
  ALI: "ali",                                              // metà su un'ala e metà sull'altra
  SPALTI: "spalti",                                        // una riga in cima alle mura
  PEZZO: "pezzo",                                          // un oggetto solo, o più in fila di fianco
  FILA: "fila",                                            // uno dietro l'altro
  FRONTE: "fronte",                                        // navi pari, prua al nemico (nell'inseguimento, sulla rotta)
  SCALATE: "scalate",                                      // navi una più indietro dell'altra; con le flotte di fianco: su rotte contrarie, non ancora alla pari
  CONVERGENTI: "convergenti",                              // navi con le prue volte verso il centro
  PARALLELE: "parallele",                                  // navi in fila, le due flotte sulla stessa rotta
  OPPOSTE: "opposte",                                      // navi in fila, le due flotte su rotte contrarie
  PONTE: "sul ponte",                                      // uomini sul ponte delle navi del loro lato
  IN_MEZZO: "in mezzo",                                    // l'acqua o il fosso fra i due schieramenti
  DI_FIANCO: "di fianco",                                  // l'acqua dietro il campo, lungo i due schieramenti
  ATTORNO: "attorno",                                      // l'acqua del fiume su cui stanno le navi
  FOSSO: "fosso",                                          // il ponte sopra un fosso asciutto: la tabella non dà un fiume
  COLLE: "colle",                                          // l'altura sotto lo schieramento che la tiene
};
const F = FORMS;

// beats[].what: che cosa fa da quell'istante lo schieramento side. Un gesto riguarda l'arma che nomina; le altre
// continuano quello che stavano facendo. Dove non ne nomina nessuna vale per tutti.
// Un gesto con arm lo fa solo quell'arma; con wing lo fanno solo le file di quell'ala, destra o sinistra di chi lo fa.
export const WHAT = {
  AVANZA: "avanza",                                        // fanteria e tiratori al passo verso il nemico, circa 3 m. Alla fine, tutti: occupano il terreno lasciato; le navi vanno piano verso il nemico. Col ponte, all'inizio e alla fine, la sola fanteria (arm): tiratori, cavalleria e macchine restano sulla loro riva
  TIENE: "tiene",                                          // fanteria e tiratori restano al loro posto, armi pronte, volti al nemico, e ricevono chi arriva; la cavalleria non c'entra
  TIRA: "tira",                                            // tiratori, o fanti coi fucili, o armati sui ponti: una scarica in 0,3–1 s
  CANNONEGGIA: "cannoneggia",                              // ogni cannone un colpo: fumo, rinculo, scoppio davanti al nemico
  CARICA: "carica",                                        // la fanteria (la prima unità, se sono due) corre fino al contatto: a metà strada, o davanti a chi tiene l'altura
  CAVALCA: "cavalca",                                      // la cavalleria va dritta contro la cavalleria o il fianco che ha di fronte
  AGGIRA: "aggira",                                        // la cavalleria gira larga dalla sua ala e piomba sul fianco nemico; con l'acqua di fianco l'ala è quella asciutta
  COPRE: "copre",                                          // la cavalleria di chi è aggirato si sposta di 2–3 m e fa fronte verso l'ala minacciata
  ACCORRE: "accorre",                                      // col ponte: la cavalleria va al trotto per circa 3 m e si ferma dietro i tiratori, senza passare l'acqua
  ONDATA: "ondata",                                        // la seconda unità di fanteria corre nella mischia
  MISCHIA: "mischia",                                      // corpo a corpo (Melee) fra i fanti a contatto. Per mare: sui ponti delle navi agganciate. Negli assedi: ai piedi delle mura, in cima alle scale e sulla breccia, fra la fanteria di chi assedia e i difensori; nessuno passa le mura
  PASSA: "passa",                                          // la fanteria corre sul ponte fino al contatto
  SALE: "sale",                                            // la fanteria risale il pendio al passo verso chi tiene l'altura, circa 3 m; i tiratori la seguono, ma col ponte sale la sola fanteria (arm)
  SBALZO: "sbalzo",                                        // metà alla volta: corsa di 2–3 m, poi ginocchio a terra
  MITRAGLIA: "mitraglia",                                  // la mitragliatrice a raffiche per circa 1 s, i fanti in ginocchio
  FUMO: "fumo",                                            // una cortina di fumo si alza davanti allo schieramento
  ROTTA: "rotta",                                          // le navi prendono velocità lungo la prua; quella che offre il fianco al rostro resta quasi ferma, sotto 1 m/s
  SPERONA: "sperona",                                      // la prima nave del lato colpisce col rostro il fianco dell'ultima dell'altro
  REGGE: "regge",                                          // la nave speronata sbanda e si ferma, gli armati sul ponte pronti a ricevere chi abborda
  AFFIANCA: "affianca",                                    // le navi si accostano di fianco a quelle che hanno di fronte
  ABBORDA: "abborda",                                      // gli armati saltano sul ponte della nave agganciata
  BORDATA: "bordata",                                      // i cannoni del fianco verso il nemico, uno dopo l'altro in 0,8 s
  SALVA: "salva",                                          // le torri ruotano e sparano; colonne d'acqua attorno al bersaglio
  SILURA: "silura",                                        // i cacciatorpediniere scattano avanti, lanciano e virano; scie nell'acqua
  VIRA: "vira",                                            // le navi accostano di 20–40° allontanandosi dal nemico
  INSEGUE: "insegue",                                      // le navi vanno a tutta forza dietro le altre e guadagnano terreno
  FUGGE: "fugge",                                          // le navi vanno a tutta forza, il nemico a poppa
  COLPITA: "colpita",                                      // la nave più esposta prende un colpo: fumo, rallenta
  ACCOSTA: "accosta",                                      // assedianti, scale e ariete vanno alle mura
  BATTE: "batte",                                          // la macchina d'assedio colpisce le mura
  SCALA: "scala",                                          // gli assedianti danno la scalata (o si gettano verso la breccia), senza passare
  DIFENDE: "difende",                                      // chi è sugli spalti tira e respinge
  SFONDA: "sfonda",                                        // porta, spalti o breccia cedono: gli assedianti passano le mura
  RESPINGE: "respinge",                                    // i difensori buttano giù le scale; nessuno passa
  RIPIEGA: "ripiega",                                      // si volta e corre indietro; le navi si allontanano, chi è agganciato ammaina
  ESULTA: "esulta",                                        // chi ha vinto alza le armi, fino alla fine
  CONTINUA: "continua",                                    // nessun vincitore: tutti vanno avanti, alla pari, fino all'ultimo istante; le navi tengono rotta e tiro
  SI_FERMA: "si ferma",                                    // dal 1914: tutti fermi al loro posto, armi basse
  IRROMPE: "irrompe",                                      // elefanti o carri vanno dalla loro ala contro la fanteria nemica, circa 12 m
  SERRA: "serra",                                          // le file di fanteria dell'ala investita (wing) si stringono e voltano le armi verso gli elefanti o i carri; le altre file continuano, e caricano con la carica
  SORVOLA: "sorvola",                                      // gli aerei passano una volta sopra il nemico, venendo da dietro il loro lato, in circa 3 s
  SI_RIPARA: "si ripara",                                  // chi è sorvolato: i fanti si abbassano dove sono, le navi accostano di 10–15°
};
const W = WHAT;
export const FANTERIA = "fanteria";                        // beats[].arm
export const DESTRA = "destra", SINISTRA = "sinistra";     // beats[].wing

const URTO = "urto frontale", AGGIRAMENTO = "aggiramento della cavalleria", ONDATE = "scontro in più ondate";
const SBALZI = "assalto a sbalzi", ARTIGLIERIA = "duello di artiglieria e mitragliatrici", CORTINA = "avanzata sotto il fumo";
const SPERONAMENTO = "speronamento e abbordaggio", MISCHIA = "mischia di galee", INSEGUIMENTO = "inseguimento";
const LINEA_DI_FILA = "linea di fila", RAVVICINATE = "bordate ravvicinate", DUELLO = "duello a distanza", SILURANTI = "attacco di siluranti";
const MURA = "assalto alle mura";
// Momenti per tipo e famiglia (familyOf)
export const MOMENTS = {
  land: { armi: [URTO, AGGIRAMENTO, ONDATE], mondiale: [SBALZI, ARTIGLIERIA, CORTINA] },
  naval: { remi: [SPERONAMENTO, MISCHIA, INSEGUIMENTO], vela: [LINEA_DI_FILA, RAVVICINATE, INSEGUIMENTO], mondiale: [DUELLO, SILURANTI, INSEGUIMENTO] },
  siege: { tutte: [MURA] },
};

// Misure del campo, m: raggio che contiene tutte le figure in partenza; mezza larghezza dell'acqua di fianco (water, col suo
// asse a w = −aside) e di quella in mezzo (gap); mezza lunghezza e mezza larghezza del ponte; distanza delle mura dal centro.
export const FIELD = { radius: 24, water: 6, aside: 20, gap: 4, bridge: [6.5, 1.7], wall: 8 };

// Le navi vanno per data (shipAt di battles.js).
const NAMES = { trireme: T.TRIREME, dromone: T.DROMONE, galea: T.GALEA, galeone: T.GALEONE, vascello: T.VASCELLO, corazzata: T.CORAZZATA, novecento: T.INCROCIATORE };
export function shipsOf(t, level) {
  const ship = NAMES[shipAt(t)];
  if (ship === T.TRIREME && t >= -263 && t < -26) return [T.QUINQUEREME, T.TRIREME];   // dalla prima guerra punica alle guerre civili
  if (ship === T.INCROCIATORE) return level === "basso" ? [ship, T.CACCIATORPEDINIERE] : [ship, T.CACCIATORPEDINIERE, T.CACCIATORPEDINIERE];
  return [ship, ship];
}

export function familyOf(b) {
  if (b.kind === "siege") return "tutte";
  if (b.t >= 1914) return "mondiale";
  if (b.kind === "land") return "armi";
  return [T.GALEONE, T.VASCELLO, T.CORAZZATA].includes(shipsOf(b.t)[0]) ? "vela" : "remi";
}

// Fanteria e tiratori per data, con le formazioni che l'epoca ammette
const FOOT = [[T.OPLITA, -Infinity], [T.LEGIONARIO_OVALE, -340], [T.LEGIONARIO_RETTANGOLARE, -99], [T.FANTE_TARDO, -26], [T.UOMO_D_ARME, 1000], [T.FANTE_LANCIA, 1300],
  [T.PICCHIERE, 1494], [T.FANTE_TRICORNO, 1700], [T.FANTE_SHAKO, 1800], [T.FANTE_KEPI, 1850], [T.FANTE_ELMETTO, 1914]];
const SHOT = [[T.VELITE, -Infinity], [T.ARCIERE, -26], [T.BALESTRIERE, 1000], [T.ARCHIBUGIERE, 1494], [T.MOSCHETTIERE, 1650], [T.CACCIATORE, 1700], [T.MITRAGLIATRICE, 1914]];
// La fanteria e i tiratori dell'anno t: [tipo, tipo]
export const troopsAt = t => [from(FOOT, t), from(SHOT, t)];
const DRILL = {
  antica: [F.SCACCHIERA, F.SCHIERE, F.BLOCCHI], tarda: [F.SCHIERE, F.CUNEO, F.BLOCCHI], medievale: [F.BLOCCHI, F.SCHIERE, F.CUNEO],
  moderna: [F.QUADRATO, F.BLOCCHI, F.SCHIERE], ottocento: [F.LINEA, F.COLONNA, F.SCAGLIONI], mondiale: [F.SPARSO, F.GRUPPI, F.SCAGLIONI],
};
const HOPLITES = [F.SCHIERE, F.QUADRATO, F.SCAGLIONI];

// Il seme: FNV-1a della sola q, rimescolato perché identificativi vicini diano casi lontani. SALT è il punto di partenza,
// scelto perché in nessuna campagna due battaglie di seguito si somiglino più di una volta su quattro.
const SALT = 41;
function seedOf(q) {
  let h = SALT;
  for (let k = 0; k < q.length; k++) h = Math.imul(h ^ q.charCodeAt(k), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
const round = v => Math.round(v * 100) / 100 + 0;          // + 0: mai −0

// Posti delle n figure di una formazione: [avanti, di fianco], m, attorno al centro; step = passo fra le file, deep = fra le righe.
function grid(n, files, step, deep, stagger = 0) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / files), wide = Math.min(files, n - row * files);
    out.push([-row * deep, (k % files - (wide - 1) / 2) * step + (row % 2 ? stagger : 0)]);
  }
  return out;
}
function wedge(n, step, deep) {
  const out = [];
  for (let row = 0; out.length < n; row++) { const wide = Math.min(row + 1, n - out.length); for (let k = 0; k < wide; k++) out.push([-row * deep, (k - (wide - 1) / 2) * step]); }
  return out;
}
// n figure divise in parti corpi: ogni corpo è disposto da shape(quanti) e spostato da at(numero) = [avanti, di fianco]
function bodies(n, parts, shape, at) {
  const out = [];
  for (let k = 0; k < parts; k++) {
    const size = Math.floor((n + parts - 1 - k) / parts), [a, s] = at(k);
    for (const [f, w] of shape(size)) out.push([f + a, w + s]);
  }
  return out;
}
const STEP = 1.25, DEEP = 1.45;
const HERD = [9, 11.6], CLOSE = 10;                        // m dal centro: elefanti e carri, indietro e di lato; quanto un elefante può stare verso chi guarda
const CONTACT = 6.7;                                       // m dal centro a dove si urta chi tiene l'altura
const WING = 8.6;                                          // m dal centro alle ali
const LAYOUT = {
  [F.SCHIERE]: n => grid(n, Math.ceil(n / 3), STEP, DEEP),
  [F.LINEA]: n => grid(n, Math.ceil(n / 2), STEP, DEEP),
  [F.QUADRATO]: n => grid(n, Math.ceil(Math.sqrt(n)), STEP, STEP),
  [F.COLONNA]: n => grid(n, 3, 1.1, DEEP),
  [F.SCACCHIERA]: n => { const parts = Math.max(2, Math.round(n / 4)); return bodies(n, parts, m => grid(m, 2, 1.1, 1.3), k => [k % 2 ? -3 : 0, (k - (parts - 1) / 2) * 2.7]); },
  [F.BLOCCHI]: n => bodies(n, 3, m => grid(m, 2, STEP, DEEP), k => [0, (k - 1) * 4]),
  [F.CUNEO]: n => wedge(n, STEP, 1.3),
  [F.SCAGLIONI]: n => bodies(n, 4, m => grid(m, 2, STEP, DEEP), k => [-k * 1.5, (k - 1.5) * 2.9]),
  [F.SPARSO]: n => grid(n, Math.ceil(n / 3), 2.3, 2.2, 0.8),
  [F.GRUPPI]: n => bodies(n, 3, m => wedge(m, 1.5, 1.6), k => [k === 1 ? 0 : -1.4, (k - 1) * 5]),
  [F.CATENA]: n => grid(n, n, 1.5, 0),
  [F.ALI]: n => bodies(n, Math.min(2, n), m => grid(m, 2, 1.3, 1.6), k => [0, n > 1 ? (k ? WING : -WING) : WING]),
  [F.SPALTI]: n => grid(n, n, 1.5, 0),
  [F.PEZZO]: n => grid(n, n, 9, 0),
  [F.FILA]: n => grid(n, 1, 0, 5),
};
const HORSE = 1.5;                                         // un cavallo occupa più spazio di un uomo
function layout({ type, count, form }) {
  if (!LAYOUT[form]) return Array.from({ length: count }, () => [0, 0]);   // navi, elementi del luogo, uomini sui ponti
  const spots = LAYOUT[form](count), k = type === T.CAVALIERE ? HORSE : 1;
  const mid = spots.length ? (Math.max(...spots.map(p => p[0])) + Math.min(...spots.map(p => p[0]))) / 2 : 0;
  return spots.map(([f, w]) => [(f - mid) * k, w * k]);
}

// Dove sta in partenza ogni figura di un'unità: [{x, z}], tante quante count. Per l'equipaggio il posto è quello della prima nave.
export function spots(unit) {
  const s = Math.sin(unit.yaw), c = Math.cos(unit.yaw);
  return layout(unit).map(([f, w]) => ({ x: unit.x + s * f + c * w, z: unit.z + c * f - s * w }));
}
const reach = (type, count, form) => Math.max(...layout({ type, count, form }).map(p => p[0]));   // dal centro alla prima riga

// b = battaglia di battles.json; site = luogo (site.js): usa scale, km per metro, e rise = [gx, gz], da che parte sale il
// terreno; level = "alto" | "basso". Il livello cambia solo quante figure ci sono: le riprese sono quelle del livello alto.
// La scala riduce formazione e flotta, e con loro la larghezza delle riprese.
export function compose(b, site, { level }) {
  const seed = seedOf(b.q), q = random(seed), era = eraOf(b.t), { kind, win } = b;
  const has = name => b.scene.items.includes(name);
  const owners = name => [0, 1].filter(side => has(`${name}:${side + 1}`));   // di chi sono elefanti, carri, aerei
  const holder = owners("altura")[0] ?? -1, besieger = kind === "siege" ? b.scene.besieger : -1;
  const bridge = has("ponte"), modern = era === "mondiale";
  const fit = clamp(site.scale / 0.14, 0.4, 1);            // formazione ridotta dove lo spazio manca

  // Casi: si prendono tutti qui, sempre nello stesso ordine
  const pick = list => list[Math.floor(q() * list.length)];
  let moment = pick(MOMENTS[kind][familyOf(b)].filter(m => (win >= 0 || m !== INSEGUIMENTO) && (!bridge || m !== AGGIRAMENTO)));
  // con una nave per lato e nessun vincitore non si sa chi sperona: le due navi si affiancano
  if (moment === SPERONAMENTO && win < 0 && fleetOf(b.t, level, fit).length === 1) moment = MISCHIA;
  const dice = { left: q() < 0.5 ? 0 : 1, tilt: q.in(-0.35, 0.35), form: q(), shots: q() < 0.5, wing: q() < 0.5 ? 1 : -1, mirror: q() < 0.5, horse: q() < 0.5,
    late: q.in(-0.15, 0.15), swing: q() < 0.5 ? 1 : -1, polar: q.in(-2, 2), heading: q() < 0.5 ? 1 : -1 };

  // L'asse del campo: phi lo gira sulla plancia, sign[side] dice da che parte di u sta ogni schieramento. Chi tiene
  // un'altura sta dalla parte che sale; l'asse la segue fino a 50°, così i due lati restano a sinistra e a destra di chi guarda.
  let phi = dice.tilt, sign = dice.left ? [1, -1] : [-1, 1];
  if (holder >= 0) {
    const [gx, gz] = site.rise;
    if (Math.hypot(gx, gz) > 0.01) {
      const s = gx >= 0 ? 1 : -1;
      sign = holder ? [-s, s] : [s, -s];
      phi = clamp(Math.atan2(-gz * s, gx * s), -0.87, 0.87);
    }
  }
  const sin = Math.sin(phi), cos = Math.cos(phi);
  const at = (u, w) => ({ x: round(u * cos + w * sin), z: round(-u * sin + w * cos) });
  const yaw = (du, dw) => round(Math.atan2(du * cos + dw * sin, -du * sin + dw * cos));

  const besideWater = !bridge && (has("fiume") || has("lago"));
  // Gli elefanti vanno sull'ala opposta alla cavalleria; se così partissero in primo piano, davanti allo scontro, le due ali si scambiano
  const herd = kind === "land" ? owners("elefanti")[0] ?? -1 : -1;
  if (herd >= 0 && at(sign[herd] * HERD[0], -wingOf(dice, herd) * HERD[1]).z > CLOSE) dice.wing = -dice.wing;
  // Unità e gesti al livello level, col fuoco delle riprese
  function build(level) {
    const units = [], beats = [];
    // Un'unità in (u, w) volta verso (du, dw)
    const put = (side, type, count, u, w, [du, dw], form) => { units.push({ side, type, count, ...at(u, w), yaw: yaw(du, dw), form }); };
    // Un'unità di side volta al nemico, con la prima riga a front metri dal centro
    const line = (side, type, count, front, w, form) => put(side, type, count, sign[side] * (front + reach(type, count, form)), w, [-sign[side], 0], form);
    // Gesti: di tutti e due i lati; di side e, nello stesso istante, dell'altro; di nessuno
    const beat = (t, side, what, only) => beats.push({ t: round(t), side, what, ...(bridge && (what === W.AVANZA || what === W.SALE) ? { arm: FANTERIA } : only) });
    const both = (t, what) => { beat(t, 0, what); beat(t, 1, what); };
    const pair = (t, side, what, reply, only) => { beat(t, side, what); beat(t, 1 - side, reply, only); };   // only: chi, dell'altro lato
    // Chi ha il ruolo (side ≥ 0) fa what e l'altro risponde; senza un ruolo lo fanno tutti e due
    const role = (t, side, what, reply) => (side < 0 ? both(t, what) : pair(t, side, what, reply));

    const total = Math.max(kind === "siege" ? 8 : 5, Math.round((level === "basso" ? 12 : 24) * fit));   // uomini per lato: alle mura ne servono di più, per le scale e per gli spalti
    const stage = { b, era, moment, win, holder, besieger, bridge, besideWater, owners, modern, dice, sign, level, fit, total, put, line, beat, both, pair, role };
    const focus = kind === "naval" ? naval(stage) : kind === "siege" ? siege(stage) : land(stage);
    elements(stage, has);
    ending(stage);
    beats.sort((x, y) => x.t - y.t || x.side - y.side);
    return { stage, units, beats, focus };
  }
  const { units, beats } = build(level), { stage, units: full, focus } = build("alto");

  return { t: b.t, era, kind, seed, moment, tone: modern ? TONES.SOBRIO : win < 0 ? TONES.APERTO : TONES.VITTORIA, units, beats,
    shots: shotsOf(stage, full, phi, at, focus), end: win, lines: { title: b.name, date: formatDate(b.ymd, b.prec), outcome: b.outcome?.trim() ? b.outcome : NO_OUTCOME },
    uniforms: b.uniforms ?? [null, null] };
}

// La fine, uguale per tutti i tipi: chi vince avanza e chi perde ripiega; senza vincitore lo scontro resta aperto
function ending({ win, modern, besieger, both, pair, beat }) {
  if (win < 0) both(7.6, W.CONTINUA);
  else {
    pair(7.6, win, besieger < 0 ? W.AVANZA : win === besieger ? W.SFONDA : W.RESPINGE, W.RIPIEGA);
    if (!modern) beat(8.6, win, W.ESULTA);
  }
  if (modern) both(9.2, W.SI_FERMA);
}

const wingOf = (dice, side) => dice.wing * (side && dice.mirror ? -1 : 1);   // l'ala della cavalleria, verso +w o −w

// Terra: fanteria al centro, tiratori davanti o alle ali, cavalleria e cannone sulle due ali opposte
function land({ b, era, moment, win, holder, bridge, besideWater, modern, sign, dice, level, fit, total, line, both, role }) {
  const foot = from(FOOT, b.t), shot = from(SHOT, b.t), guns = b.t >= 1494 ? 1 : 0;
  const drill = foot === T.OPLITA ? HOPLITES : DRILL[era], form = bridge ? F.COLONNA : drill[Math.floor(dice.form * drill.length)];
  const crews = guns * CREW[T.CANNONE], nests = level === "basso" || fit < 0.8 ? 1 : 2;
  const shooters = modern ? nests : Math.max(2, Math.round((total - crews) / 3)), men = Math.max(2, total - crews - shooters * (CREW[shot] ?? 1));
  const horses = Math.max(2, Math.round((level === "basso" ? 3 : 7) * fit));
  for (const side of [0, 1]) {
    // chi aggira passa dall'ala asciutta: con l'acqua di fianco è quella verso chi guarda
    const wing = moment === AGGIRAMENTO && besideWater ? 1 : wingOf(dice, side);
    if (moment === ONDATE) {
      const first = Math.ceil(men / 2);
      line(side, foot, first, 7.4, 0, form);
      line(side, foot, men - first, 13.6, 0, form);
    } else line(side, foot, men, 7.4, 0, form);
    line(side, shot, shooters, modern || bridge || dice.shots ? 7.4 : 5.6, 0, modern || bridge || dice.shots ? F.ALI : F.CATENA);
    if (!modern) line(side, T.CAVALIERE, horses, 13.4, wing * 9.8, dice.horse ? F.CUNEO : F.LINEA);
    if (guns) line(side, T.CANNONE, guns, 13, -wing * WING, F.PEZZO);
  }

  const late = dice.late, climb = holder < 0 ? -1 : 1 - holder;
  // Il passo in avanti: chi tiene l'altura aspetta, l'altro sale
  const step = (t, what) => (climb < 0 ? both(t, what) : role(t, climb, what === W.SBALZO ? what : W.SALE, W.TIENE));
  const charge = t => { if (bridge) role(t, climb, W.PASSA, W.TIENE); else role(t, climb, W.CARICA, W.TIENE); };
  if (modern) {
    if (climb >= 0 && moment !== CORTINA) role(0.2, climb, W.SALE, W.TIENE);
    if (moment === SBALZI) { both(0.4, W.CANNONEGGIA); step(1 + late, W.SBALZO); both(2.4 + late, W.MITRAGLIA); step(3.6 + late, W.SBALZO); both(4.9 + late, W.TIRA); step(6.1 + late, W.SBALZO); }
    else if (moment === ARTIGLIERIA) { both(0.5, W.CANNONEGGIA); both(1.8 + late, W.MITRAGLIA); both(3.4 + late, W.CANNONEGGIA); both(4.7 + late, W.TIRA); both(5.6 + late, W.MITRAGLIA); both(6.7 + late, W.CANNONEGGIA); }
    else { both(0.4, W.FUMO); step(1.6 + late, W.AVANZA); both(3.2 + late, W.MITRAGLIA); step(4.5 + late, W.SBALZO); both(5.8 + late, W.TIRA); }
    return { apart: true };
  }
  step(0.2, W.AVANZA);
  if (guns) both(0.7, W.CANNONEGGIA);
  both(1.5 + late, W.TIRA);
  if (moment === AGGIRAMENTO) { role(2.3 + late, win, W.AGGIRA, W.COPRE); charge(2.9 + late); both(4.3 + late, W.MISCHIA); }
  else if (moment === ONDATE) { charge(2.3 + late); both(3.7 + late, W.MISCHIA); both(4.4 + late, bridge ? W.ACCORRE : W.CAVALCA); both(5.2 + late, W.ONDATA); }
  else { charge(2.6 + late); both(3.2 + late, bridge ? W.ACCORRE : W.CAVALCA); both(4.1 + late, W.MISCHIA); }
  // chi tiene l'altura non si muove: il contatto è davanti a lui
  return { u: holder < 0 ? 0 : sign[holder] * CONTACT, riders: moment === AGGIRAMENTO };
}

// Le navi di un lato, ridotte dove lo spazio manca
function fleetOf(t, level, fit) {
  const types = shipsOf(t, level);
  return fit < 0.7 ? types.slice(0, 1) : fit < 0.86 ? types.slice(0, 2) : types;
}

// Mare: una nave per unità; la prima di ogni lato ha di fronte l'ultima dell'altro
function naval({ b, moment, win, dice, sign, level, fit, total, put, both, pair, role }) {
  const types = fleetOf(b.t, level, fit), n = types.length, half = HULL[types[0]][0], last = n - 1, family = familyOf(b), { late } = dice;
  const choose = forms => forms[Math.floor(dice.form * forms.length)];
  const crew = (side, u, w, dir) => { if (family !== "mondiale") put(side, T.EQUIPAGGIO, Math.min(20, total), u, w, dir, F.PONTE); };
  const fleet = (form, where) => {
    for (const side of [0, 1]) types.forEach((type, k) => {
      const { u, w, dir } = where(side, k, sign[side]);
      if (!k) crew(side, u, w, dir);
      put(side, type, 1, u, w, dir, form);
    });
  };
  const fire = family === "remi" ? W.TIRA : family === "vela" ? W.BORDATA : W.SALVA;
  // corsie: lane(side, k) = w della nave k; la prima di un lato e l'ultima dell'altro stanno nella stessa
  const lane = (side, k) => (last ? 9 - 18 * (side ? last - k : k) / last : 0);
  const heading = (form, s, far) => (form === F.CONVERGENTI ? [-s * Math.cos(0.3), (far ? 1 : -1) * Math.sin(0.3)] : [-s, 0]);
  const slack = (form, k) => (form === F.SCALATE ? 5 * k : 0);

  if (moment === INSEGUIMENTO) {
    const flee = 1 - win, s = sign[flee], form = choose([F.FRONTE, F.SCALATE]);
    fleet(form, (side, k) => ({ u: s * (side === flee ? half + 5 + slack(form, k) : -half - 5 - slack(form, k)), w: 6 - 16 * k / Math.max(1, last), dir: [s, 0] }));
    pair(0.2, win, W.INSEGUE, W.FUGGE); both(1.5 + late, fire); both(3.4 + late, fire); pair(4.6 + late, win, W.INSEGUE, W.VIRA); both(6 + late, fire);
    return { u: s * 3, apart: true };
  }
  if (moment === SPERONAMENTO) {
    const form = choose([F.FRONTE, F.SCALATE, F.CONVERGENTI]);
    // chi viene speronato offre il fianco: l'ultima nave di chi perde (l'unica, se ne ha una), o l'ultima di tutti e due
    fleet(form, (side, k, s) => (k === last && side !== win ? { u: s * 5, w: lane(side, k), dir: [0, dice.heading * s] }
      : { u: s * (half + 8 + (k ? slack(form, k) : 0)), w: lane(side, k), dir: heading(form, s, lane(side, k) < 0) }));
    both(0.2, W.ROTTA); both(0.9 + late, W.TIRA); role(3.1, win, W.SPERONA, W.REGGE); role(3.6, win, W.ABBORDA, W.REGGE); both(4.4 + late, W.MISCHIA); both(5.8 + late, W.TIRA);
    return win < 0 ? { close: 2.4 } : { u: sign[1 - win] * 4, w: lane(win, 0) * 0.8, close: 1.6 };
  }
  if (moment === MISCHIA || moment === SILURANTI) {
    const form = choose([F.FRONTE, F.SCALATE, F.CONVERGENTI]);
    if (moment === MISCHIA) {
      fleet(form, (side, k, s) => ({ u: s * (half + 7 + slack(form, k)), w: lane(side, k) + s * 3.2, dir: heading(form, s, lane(side, k) < 0) }));
      both(0.2, W.ROTTA); both(1.1 + late, W.TIRA); both(2.4 + late, W.AFFIANCA); both(3.7 + late, W.ABBORDA); both(4.4 + late, W.MISCHIA); both(5.9 + late, W.TIRA);
      return { close: 2.4 };
    }
    // siluranti davanti, incrociatore dietro
    fleet(form, (side, k, s) => (k ? { u: s * (15 + slack(form, k - 1)), w: s * (n > 2 ? (k === 1 ? 8 : -8) : 5), dir: heading(form, s, s * (k === 1 ? 1 : -1) < 0) } : { u: s * 32, w: 0, dir: [0, dice.heading * s] }));
    both(0.2, W.ROTTA); both(0.8 + late, W.SALVA); both(2.6 + late, W.SILURA); both(4.4 + late, W.SALVA);
  } else {
    // le due flotte di fianco, una più lontana e una più vicina a chi guarda
    const far = moment === LINEA_DI_FILA ? 10 : moment === DUELLO ? 17 : 6.8;
    const form = choose(moment === LINEA_DI_FILA ? [F.PARALLELE, F.OPPOSTE] : [F.PARALLELE, F.OPPOSTE, F.SCALATE]);
    fleet(form, (side, k, s) => {
      const way = dice.heading * (form === F.PARALLELE ? 1 : s), shift = form === F.SCALATE ? way * -5 : 0;
      const u = moment === DUELLO ? (k ? (k === 1 ? 13 : -13) : 0) : n > 1 ? (k ? -1 : 1) * way * (half + 2.5) : 0;
      return { u: u + shift, w: s * (moment === DUELLO && k ? far - 8 : far), dir: [way, 0] };
    });
    both(0.2, W.ROTTA);
    if (moment === LINEA_DI_FILA) for (const t of [1.4, 3.2, 5, 6.6]) both(t + late, W.BORDATA);
    else if (moment === RAVVICINATE) { both(1.2 + late, W.AFFIANCA); both(2.4 + late, W.BORDATA); both(3.9 + late, W.BORDATA); both(5 + late, W.VIRA); both(6.4 + late, W.BORDATA); }
    else { both(0.9 + late, W.SALVA); both(2.8 + late, W.SALVA); both(4.2 + late, W.VIRA); both(5.2 + late, W.SALVA); }
  }
  if (moment === DUELLO || moment === SILURANTI) { if (win < 0) both(6.5, W.SALVA); else pair(6.5, win, W.SALVA, W.COLPITA); }
  return { apart: true };
}

// Assedio: chi assedia da un lato, le mura e chi difende dall'altro. Se la tabella non dice chi assediava, i due
// schieramenti si affrontano davanti a mura neutre, con difensori e macchina neutri, e nessuno dei due le assale.
function siege({ b, era, dice, besieger, sign, total, put, line, beat, both, pair }) {
  const old = era === "antica" || era === "tarda", mid = era === "medievale";
  const wall = old ? T.MURA_ANTICHE : mid ? T.MURA_MEDIEVALI : T.MURA_MODERNE, engine = old ? T.ARIETE : mid ? T.TRABUCCO : T.CANNONE_ASSEDIO, pieces = engine === T.CANNONE_ASSEDIO ? 2 : 1;
  const foot = from(FOOT, b.t), shot = from(SHOT, b.t), drill = DRILL[era], form = drill[Math.floor(dice.form * drill.length)], { late } = dice;
  const spare = CREW[engine] * pieces, guards = besieger < 0 ? Math.round(total / 4) : 0, each = total - Math.ceil((spare + guards) / 2), shooters = Math.round(each / 3), men = each - shooters;
  if (besieger < 0) {
    for (const side of [0, 1]) { line(side, foot, men, 7.4, 0, form); line(side, shot, shooters, 5.6, 0, F.CATENA); }
    put(-1, wall, 1, 0, -16, [0, 1], F.PEZZO); put(-1, shot, guards, 0, -16, [0, 1], F.SPALTI); put(-1, engine, pieces, 0, -9, [0, -1], F.PEZZO);
    both(0.2, W.AVANZA); beat(0.4, -1, W.DIFENDE); beat(1.2, -1, W.BATTE); both(1.5 + late, W.TIRA); both(2.6 + late, W.CARICA); both(4.1 + late, W.MISCHIA); beat(5.2, -1, W.BATTE);
    return { w: -5, close: 1.7 };
  }
  const a = besieger, d = 1 - a, s = sign[d], out = [-s, 0];
  put(d, wall, 1, s * FIELD.wall, 0, out, F.PEZZO); put(d, shot, shooters, s * FIELD.wall, 0, out, F.SPALTI); line(d, foot, men, FIELD.wall + 3, 0, form);
  line(a, foot, men, 7.4, 0, form); line(a, shot, shooters, 5.6, 0, F.CATENA);
  put(a, engine, pieces, -s * { [T.ARIETE]: 1.5, [T.TRABUCCO]: 12, [T.CANNONE_ASSEDIO]: 16 }[engine], engine === T.TRABUCCO ? dice.wing * WING : 0, [s, 0], F.PEZZO);
  if (engine !== T.CANNONE_ASSEDIO) put(a, T.SCALA, 2, -s * 3.6, 0, [s, 0], F.PEZZO);
  pair(0.2, a, W.ACCOSTA, W.DIFENDE); both(1.2 + late, W.TIRA); pair(2.2 + late, a, W.BATTE, W.TIENE); pair(3.4 + late, a, W.BATTE, W.DIFENDE); pair(4.4 + late, a, W.SCALA, W.DIFENDE); both(5.6 + late, W.MISCHIA);
  return { u: s * 6, close: 1.35, toward: -s };
}

// Gli elementi della tabella. Elefanti, carri e aerei stanno col lato che la tabella dà; l'altro risponde nello stesso istante.
function elements({ b, holder, besieger, modern, dice, sign, level, bridge, owners, besideWater, moment, put, both, pair }, has) {
  const few = level === "basso", { late } = dice;
  if (has("fiume")) {
    if (b.kind === "naval") put(-1, T.FIUME, 1, 0, 0, [1, 0], F.ATTORNO);
    else if (bridge) put(-1, T.FIUME, 1, 0, 0, [0, 1], F.IN_MEZZO);
    else put(-1, T.FIUME, 1, 0, -FIELD.aside, [1, 0], F.DI_FIANCO);
  }
  if (has("lago")) put(-1, T.LAGO, 1, 0, -FIELD.aside, [1, 0], F.DI_FIANCO);
  if (bridge) put(-1, T.PONTE, 1, 0, 0, [1, 0], has("fiume") ? F.IN_MEZZO : F.FOSSO);
  if (holder >= 0) put(holder, T.ALTURA, 1, sign[holder] * 12, 0, [-sign[holder], 0], F.COLLE);
  // what di chi li ha, reply dell'altro; se li hanno tutti e due, what di tutti e due
  const act = (t, sides, what, reply, only) => { if (sides.length > 1) both(t, what); else if (sides.length) pair(t, sides[0], what, reply, only); };
  for (const [name, type] of [["elefanti", T.ELEFANTE], ["carri", T.CARRO]]) {
    // sull'ala opposta alla cavalleria; quelli di chi difende una città stanno fuori dalle mura
    const own = owners(name), wing = side => (moment === AGGIRAMENTO && besideWater ? -1 : -wingOf(dice, side));
    for (const side of own) put(side, type, few ? 1 : 2, sign[side] * (besieger === 1 - side ? 3 : HERD[0]), wing(side) * HERD[1], [-sign[side], 0], F.FILA);
    act((modern || b.kind === "siege" ? 1.7 : 1.9) + late, own, W.IRROMPE, W.SERRA, own.length === 1 ? { wing: wing(own[0]) === sign[own[0]] ? DESTRA : SINISTRA } : {});
  }
  for (const side of owners("aerei")) put(side, T.AEREO, few ? 2 : 3, sign[side] * 45, -4, [-sign[side], 0], F.CUNEO);
  act(3.9 + late, owners("aerei"), W.SORVOLA, W.SI_RIPARA);
}

// Le riprese, che framing.js segue: all'inizio e nel finale il totale tiene chi è in azione, e wide (m) dà solo la parte di campo
// da vedere comunque; in mezzo wide è la larghezza del primo piano sullo scontro. La camera resta a sud (la luce è tarata per
// quel lato) e guarda i due schieramenti di traverso. focus: centro dello scontro in (u, w); close = quanto largo da vicino; apart = i due lati restano
// lontani, e da vicino si devono vedere ancora tutti e due; toward = da che lato di u si mette la camera, per vedere le mura;
// riders = quando la cavalleria comincia ad aggirare la si vede tutta.
function shotsOf({ b, win, sign, dice }, units, phi, at, { u = 0, w = 0, close = 1, apart = false, toward = 0, riders = false }) {
  const sea = b.kind === "naval", RAD = Math.PI / 180, turnTo = d => round(clamp(phi / RAD + d, -62, 62));
  const from0 = toward ? toward * 38 : dice.swing * -34, to = toward ? toward * 16 : dice.swing * 24, polar = p => round(p + dice.polar);
  // quanto è larga la battaglia vista da azimuth a: fanti e tiratori della prima linea (la riserva entra dopo), navi almeno
  // fino a un quarto di scafo oltre il centro
  const horse = units.filter(n => n.type === T.CAVALIERE), main = units.filter(n => (sea ? HULL[n.type] : n.side >= 0 && n.type !== T.CAVALIERE && !ELEMENTS.includes(n.type) && CREW[n.type] === undefined)
    && !units.some(m => m !== n && m.side === n.side && m.type === n.type && !sea && Math.hypot(m.x, m.z) < Math.hypot(n.x, n.z)));
  // Un punto a lat metri dal centro dell'inquadratura e near metri più vicino alla camera entra se wide è almeno così, col
  // campo visivo della regia (42° in altezza, camera a 66° dalla verticale): su un telefono in verticale, su un PC di lato e in basso
  const need = (lat, near) => 1.1 * Math.max(2 * (lat + 0.16 * near) / 0.86, (lat / 0.68 + 0.92 * near) / 0.8, 2.45 * near);
  const span = (a, list) => {
    const c = Math.cos(a * RAD), s = Math.sin(a * RAD);
    return Math.max(...list.flatMap(n => {
      const half = sea ? HULL[n.type][0] / 4 : 0.5, l = half * Math.abs(Math.sin(n.yaw) * c - Math.cos(n.yaw) * s), d = half * Math.abs(Math.sin(n.yaw) * s + Math.cos(n.yaw) * c);
      return spots(n).map(p => need(Math.abs(p.x * c - p.z * s) + l, Math.max(0, p.x * s + p.z * c + d)));
    }));
  };
  const a0 = turnTo(from0), base = Math.max(sea ? 36 : 25, span(a0, main)), near = apart ? base * 0.8 : 14.5 * close, chase = win < 0 ? 0 : sign[1 - win] * (sea ? 3 : 2);
  const shot = (t, pu, pw, wide, p, a) => ({ t, ...at(pu, pw), wide: round(wide), polar: polar(p), azimuth: turnTo(a) });
  const a1 = from0 * 0.75, start = Math.max(near * 1.1, base * 0.84);
  return [
    { t: 0, x: 0, z: 0, wide: round(base), polar: polar(66), azimuth: a0 },
    riders ? shot(2.4, 0, 0, Math.max(start, span(turnTo(a1), horse)), 67, a1) : shot(2.4, u / 2, w / 2, start, 67, a1),
    shot(4.4, u, w, near * 1.08, 66, from0 * 0.3),
    shot(7.6, u, w, near, 66, to * 0.7),
    shot(END, u * 0.75 + chase, w * 0.75, Math.min(near * 1.4, base), 66, to),
  ];
}
