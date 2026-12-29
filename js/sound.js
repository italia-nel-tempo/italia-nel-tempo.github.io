// Suono della battaglia scelta: un file di pochi secondi per foggia dei soldatini, in docs/audio/
// (lo prepara pipeline/sounds.py, le fonti sono in docs/audio/sources.json), ripetuto finché dura lo scontro. Comando «Suono»
// acceso o spento, ricordato tra una visita e l'altra; acceso la prima volta.

export const SOUND_KEY = "italia-plancia.suono";
// Foggia (style di battles.json) → nome del file; una foggia fuori elenco prende la più vicina.
const FILES = { 0: "antica", 1: "medievale", 2: "moderna", 3: "ottocentesca", 4: "novecentesca" };
const STYLES = Object.keys(FILES).map(Number);
const OVERLAP = 1;                 // s: ogni ripetizione comincia mentre la precedente sfuma (Mix.fade di pipeline/sounds.py)
const FADE = 0.5, CUT = 0.02;      // s: quanto sfuma alla fine dello scontro, e quando si ferma subito, senza schiocco
const SILENCE = 0.002;             // sotto questa ampiezza la coda del file è vuota

export function soundOf(style) {
  return FILES[Math.min(STYLES.at(-1), Math.max(STYLES[0], style))];
}

// Il suono da ripetere senza stacchi, per canale: le parti di data (Float32Array) fino alla fine udibile, con l'ultimo tratto
// sovrapposto all'attacco. Ripetendo da from a to, in campioni, non si sente dove ricomincia.
export function looped(channels, rate) {
  let to = 0;
  for (const data of channels) for (let k = data.length; k > to; k--) if (Math.abs(data[k - 1]) > SILENCE) { to = k; break; }
  const from = Math.min(Math.round(OVERLAP * rate), to >> 1);
  return { from, to, channels: channels.map(data => {
    const out = data.slice(0, to);
    for (let k = 0; k < from; k++) out[to - from + k] += data[k];
    return out;
  }) };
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

// storage = localStorage (o null); context() = un AudioContext nuovo; load(indirizzo) = promessa dei byte di un file; folder =
// cartella dei file; warn(errore) = dove finisce un rifiuto del browser o un file che non arriva (il suono è un di più:
// la pagina va avanti senza).
export function createSound({ storage, context = () => new AudioContext(), load = src => fetch(src).then(r => r.arrayBuffer()), folder = "audio/", warn = e => console.warn(e) }) {
  let on = read(storage), plays = 0, last = null, ctx = null, held = false;
  let wanted = null;               // ciò che deve suonare: {name, at, since, loop}
  let sounding = null;             // ciò che suona: {source, gain}
  const files = new Map();

  function file(name) {
    if (!files.has(name)) {
      const got = load(`${folder}${name}.mp3`).then(bytes => ctx.decodeAudioData(bytes)).then(whole => {
        const { from, to, channels } = looped(Array.from({ length: whole.numberOfChannels }, (_, k) => whole.getChannelData(k)), whole.sampleRate);
        const joined = ctx.createBuffer(channels.length, to, whole.sampleRate);
        channels.forEach((data, k) => joined.copyToChannel(data, k));
        return { whole, joined, from: from / whole.sampleRate, to: to / whole.sampleRate };
      });
      files.set(name, got);
      got.catch(() => files.delete(name));   // la volta dopo si riprova
    }
    return files.get(name);
  }

  // Dentro il tocco di chi sceglie una battaglia: apre l'audio, che più tardi il browser rifiuterebbe, e prepara il suo file.
  function ready(style) {
    if (!on) return;
    try {
      ctx ??= context();
      if (!held) ctx.resume().catch(warn);
      file(soundOf(style)).catch(warn);
    } catch (e) { warn(e); }
  }

  function silence(seconds) {
    wanted = null;
    if (!sounding) return;
    const { source, gain } = sounding, now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + seconds);
    source.stop(now + seconds);
  }
  const stop = () => { silence(CUT); sounding = null; };
  const fade = () => silence(FADE);

  // Suona il file della foggia style da at secondi dopo l'inizio, al posto di quello in corso: ripetuto finché non si ferma, o una
  // volta sola (loop = false). Senza un tocco (ready) o spento, niente.
  function start(style, at = 0, loop = true) {
    stop();
    if (!on || !ctx) return;
    const name = soundOf(style), mine = wanted = { name, at, since: ctx.currentTime, loop };
    file(name).then(f => { if (wanted === mine) launch(f, mine); }).catch(warn);
  }
  function launch({ whole, joined, from, to }, { name, at, since, loop }) {
    const now = ctx.currentTime, late = at + now - since, source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = loop ? joined : whole;
    Object.assign(source, { loop, loopStart: from, loopEnd: to });
    source.connect(gain).connect(ctx.destination);
    gain.gain.setValueAtTime(late > 0 ? 0 : 1, now);
    gain.gain.linearRampToValueAtTime(1, now + CUT);
    source.start(now, loop && late >= to ? from + (late - from) % (to - from) : late);
    sounding = { source, gain };
    plays++;
    last = name;
  }

  // Sospeso (held = true) mentre la pagina è nascosta, poi riprende da lì.
  function pause(value) {
    held = value;
    if (ctx) (held ? ctx.suspend() : ctx.resume()).catch(warn);
  }

  function setOn(value) {
    on = !!value;
    write(storage, on);
    if (!on) stop();
  }

  return { ready, start, fade, stop, pause, setOn, on: () => on, state: () => ({ on, plays, last, sounding: wanted !== null }) };
}
