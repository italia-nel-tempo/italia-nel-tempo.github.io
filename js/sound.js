// Suono della battaglia scelta: un file di pochi secondi per foggia dei soldatini, in docs/audio/
// (lo prepara pipeline/sounds.py, le fonti sono in docs/audio/sources.json). Comando «Suono»
// acceso o spento, ricordato tra una visita e l'altra; acceso la prima volta.

export const SOUND_KEY = "italia-plancia.suono";
// Foggia (style di battles.json) → nome del file; una foggia fuori elenco prende la più vicina.
const FILES = { 0: "antica", 1: "medievale", 2: "moderna", 3: "ottocentesca", 4: "novecentesca" };
const STYLES = Object.keys(FILES).map(Number);

export function soundOf(style) {
  return FILES[Math.min(STYLES.at(-1), Math.max(STYLES[0], style))];
}

function read(storage) {
  try {
    return storage?.getItem(SOUND_KEY) !== "0";
  } catch {
    return true;
  }
}

function write(storage, on) {
  try {
    storage?.setItem(SOUND_KEY, on ? "1" : "0");
  } catch { /* senza memoria la scelta vale solo per questa visita */ }
}

// storage = localStorage (o null); make(src) = un elemento audio (new Audio(src)); folder = cartella
// dei file; warn(errore) = dove finisce un rifiuto del browser a suonare (il suono è un di più:
// la pagina va avanti senza).
export function createSound({ storage, make = src => new Audio(src), folder = "audio/", warn = e => console.warn(e) }) {
  let on = read(storage), plays = 0, last = null, current = null;
  const players = new Map();

  function stop() {
    current?.pause();
    current = null;
  }

  // Suona il file della foggia style dall'inizio, fermando quello in corso; null se spento.
  function play(style) {
    if (!on) return null;
    const name = soundOf(style);
    stop();
    let a = players.get(name);
    if (!a) {
      a = make(`${folder}${name}.mp3`);
      players.set(name, a);
    }
    a.currentTime = 0;
    current = a;
    plays++;
    last = name;
    a.play()?.catch?.(warn);
    return name;
  }

  function setOn(value) {
    on = !!value;
    write(storage, on);
    if (!on) stop();
  }

  return { play, setOn, on: () => on, state: () => ({ on, plays, last }) };
}
