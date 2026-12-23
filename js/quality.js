// Livello di resa (0 basso, 1 medio, 2 alto) dai tempi di fotogramma in millisecondi:
// con almeno 90 campioni e mediana oltre 28 ms si scende di un livello; non si sale mai.
// Comando «Qualità»: automatica oppure un livello scelto a mano, ricordato tra una visita e l'altra.

const MIN_SAMPLES = 90;
const MAX_MEDIAN_MS = 28;
export const SETTLE_MS = 2000;                    // attesa prima di misurare, all'avvio e dopo ogni cambio
export const QUALITY_KEY = "italia-plancia.qualita";

export function nextQuality(samplesMs, level) {
  if (samplesMs.length < MIN_SAMPLES) return level;
  const s = [...samplesMs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  const median = s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  return median > MAX_MEDIAN_MS ? Math.max(0, level - 1) : level;
}

// Scelta ricordata: "auto" oppure 0, 1, 2; un valore non valido o illeggibile vale "auto".
function read(storage) {
  try {
    const v = storage?.getItem(QUALITY_KEY);
    return v === "0" || v === "1" || v === "2" ? Number(v) : "auto";
  } catch {
    return "auto";
  }
}

function write(storage, choice) {
  try {
    storage?.setItem(QUALITY_KEY, String(choice));
  } catch { /* senza memoria la scelta vale solo per questa visita */ }
}

// storage = localStorage (o null); start = livello da cui parte la resa automatica; apply(level)
// cambia la resa, chiamata solo quando il livello cambia. In automatica, SETTLE_MS dopo l'avvio
// (frame riceve i tempi di fotogramma veri) si misurano MIN_SAMPLES fotogrammi e si applica
// nextQuality; si ripete dopo ogni discesa, finché il livello non scende più. feed(tempi)
// consegna una misura già fatta. Una scelta a mano ferma la misura; tornare ad automatica riparte
// da start e misura di nuovo.
export function createQuality({ storage, start, apply }) {
  let choice = read(storage);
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

  function choose(c) {
    choice = c === "auto" ? "auto" : Math.min(2, Math.max(0, Math.trunc(Number(c)) || 0));
    write(storage, choice);
    measuring = choice === "auto";
    samples = [];
    waited = 0;
    set(choice === "auto" ? start : choice);
  }

  return { level: () => level, choice: () => choice, choose, frame, feed };
}
