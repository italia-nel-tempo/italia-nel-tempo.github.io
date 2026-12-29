// Livello di resa (0 basso, 1 medio, 2 alto) dai tempi di fotogramma in millisecondi:
// con almeno 90 campioni e mediana oltre 28 ms si scende di un livello; non si sale mai.
// Comando «Qualità»: automatica oppure un livello scelto a mano, ricordato tra una visita e l'altra. Un livello può venire anche
// dall'indirizzo (?q=0, 1 o 2): vale come una scelta a mano, per quella visita sola; scegliendone
// uno sparisce dall'indirizzo.

const MIN_SAMPLES = 90;
const MAX_MEDIAN_MS = 28;
const SCENE_SAMPLES = 60, SCENE_MEDIAN_MS = 40;   // nella scena di una battaglia: più lenta di così, la successiva scende di un livello
export const SETTLE_MS = 2000;                    // attesa prima di misurare, all'avvio e dopo ogni cambio
export const QUALITY_KEY = "italia-plancia.qualita";

function median(samplesMs) {
  const s = [...samplesMs].sort((a, b) => a - b), mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function nextQuality(samplesMs, level) {
  if (samplesMs.length < MIN_SAMPLES) return level;
  return median(samplesMs) > MAX_MEDIAN_MS ? Math.max(0, level - 1) : level;
}

const toLevel = v => (v === "0" || v === "1" || v === "2" ? Number(v) : null);

// Il livello che la parte ?… dell'indirizzo chiede, o null.
export const askedLevel = search => toLevel(new URLSearchParams(search).get("q"));

// L'indirizzo href senza il livello: la scelta a mano prende il suo posto, e chi riceve un link usa il suo.
export function withoutLevel(href) {
  const [, page, query, hash] = /^([^?#]*)(?:\?([^#]*))?(.*)$/.exec(href);
  const kept = (query ?? "").split("&").filter(part => part && !/^q(=|$)/.test(part)).join("&");
  return page + (kept && `?${kept}`) + hash;
}

// Le immagini del terreno si prendono a metà lato sotto il livello 2, dove la scheda grafica non accetta quelle intere
// (maxTexture, lato massimo in pixel) e dove la memoria è poca (GB dichiarati dal browser; undefined se non li dice).
const FULL_TEXTURE = 4096, LOW_MEMORY_GB = 4;
export const halfImages = (level, maxTexture, memory) => level < 2 || maxTexture < FULL_TEXTURE || memory <= LOW_MEMORY_GB;

// Scelta ricordata: "auto" oppure 0, 1, 2; un valore non valido o illeggibile vale "auto".
function read(storage) {
  try {
    return toLevel(storage?.getItem(QUALITY_KEY)) ?? "auto";
  } catch {
    return "auto";
  }
}

function write(storage, choice) {
  try {
    storage?.setItem(QUALITY_KEY, String(choice));
  } catch { /* senza memoria la scelta vale solo per questa visita */ }
}

// storage = localStorage (o null); start = livello da cui parte la resa automatica; asked = livello chiesto dall'indirizzo, o null; apply(level)
// cambia la resa, chiamata solo quando il livello cambia. In automatica, SETTLE_MS dopo l'avvio
// (frame riceve i tempi di fotogramma veri) si misurano MIN_SAMPLES fotogrammi e si applica
// nextQuality; si ripete dopo ogni discesa, finché il livello non scende più. feed(tempi)
// consegna una misura già fatta. Una scelta a mano ferma la misura; tornare ad automatica riparte
// da start e misura di nuovo. Durante la scena di una battaglia si misura a parte: sceneFrame riceve i suoi tempi e restituisce
// la mediana degli ultimi SCENE_SAMPLES quando ci sono, altrimenti null; nextScene, prima di preparare una scena, applica la discesa.
export function createQuality({ storage, start, asked = null, apply }) {
  let choice = asked ?? read(storage);
  let level = choice === "auto" ? start : choice;
  let measuring = choice === "auto", waited = 0, samples = [];

  function set(next) {
    if (next === level) return;
    level = next;
    apply(level);
  }

  function feed(samplesMs) {
    if (!measuring) return level;
    const next = nextQuality(samplesMs, level);
    samples = [];
    waited = 0;
    if (next === level) measuring = false;
    else set(next);
    return level;
  }

  function frame(ms) {
    if (!measuring) return;
    if (waited < SETTLE_MS) { waited += ms; return; }
    samples.push(ms);
    if (samples.length >= MIN_SAMPLES) feed(samples);
  }

  let sceneSamples = [], slow = false;
  function sceneFrame(ms) {
    sceneSamples.push(ms);
    if (sceneSamples.length < SCENE_SAMPLES) return null;
    const mid = median(sceneSamples);
    sceneSamples = [];
    slow ||= mid > SCENE_MEDIAN_MS;
    return mid;
  }
  function nextScene() {
    if (slow && choice === "auto") set(Math.max(0, level - 1));
    sceneSamples = [];
    slow = false;
  }

  function choose(c) {
    choice = c === "auto" ? "auto" : Math.min(2, Math.max(0, Math.trunc(Number(c)) || 0));
    write(storage, choice);
    measuring = choice === "auto";
    samples = [];
    waited = 0;
    set(choice === "auto" ? start : choice);
  }

  return { level: () => level, choice: () => choice, choose, frame, feed, sceneFrame, nextScene };
}
