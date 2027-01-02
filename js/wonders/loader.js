// Il caricatore puro dei modelli delle opere: decide chi vuole il modello, chi lo chiede alla rete, chi lo costruisce
// nei momenti liberi e chi si libera oltre il tetto. wonders.js disegna e basta. Non conosce three né la pagina: load,
// build, free e later sono iniettati. Gli id sono le chiavi dei modelli (l'opera col modello proprio, il tipo per le
// altre): lo stesso id non si scarica due volte, e un modello liberato si ricostruisce dal modulo ricordato, senza rete.
//
// createLoader({ load, build, free, most, later, retryMs, now }) -> { want, state, stats, setMost }
//   load(id, attempt) = il modulo del modello, o una Promise che lo dà; attempt = numero di tentativo (0 il primo).
//   build(id, module) = costruisce la geometria; chiamata in un momento libero, una alla volta.
//   free(id) = libera la geometria costruita (il modulo resta in memoria).
//   most = tetto di modelli costruiti insieme; setMost lo cambia col livello di resa.
//   later(job) = esegue job in un momento libero (di default subito); retryMs = attesa dopo il primo errore, che
//   raddoppia a ogni errore di fila fino a 64 volte; now() = millisecondi.
// want(ids) = le chiavi da mostrare, la più grande sullo schermo per prima: tiene le prime most, libera le altre
//   (prima quelle fuori vista da più tempo, poi le più piccole in vista), chiede e costruisce quelle che mancano.
//   Una richiesta ritirata prima dell'arrivo non si costruisce; il modulo arrivato si ricorda per la volta dopo.
// state(id) = "segno" (non c'è), "attesa" (chiesto o in costruzione), "modello" (costruito).
// stats() = { loads, builds, frees, modello, attesa, segno, most }: i contatori e gli stati di adesso.
export function createLoader({ load, build, free, most, later = job => job(), retryMs = 500, now = () => performance.now() }) {
  let cap = most;
  const entries = new Map();      // id -> { state, module, promise, attempts, failed, failAt, lastWant, order, inView }
  let target = [];                // chiavi volute, in ordine di grandezza sullo schermo
  const queue = [];               // chiavi col modulo arrivato, da costruire in un momento libero
  let building = false, loads = 0, builds = 0, frees = 0, tick = 0;

  const entry = id => {
    if (!entries.has(id)) entries.set(id, { id, state: "segno", module: null, promise: null, attempts: 0, failed: false, failAt: 0, lastWant: 0, order: Infinity, inView: false });
    return entries.get(id);
  };
  const wanted = id => target.includes(id);

  function setMost(n) { cap = n; }

  function release(e) {
    if (e.state !== "modello") return;
    e.state = "segno";
    frees++;
    free(e.id);
  }

  function enqueue(e) {
    if (e.state === "modello" || queue.includes(e.id)) return;
    e.state = "attesa";
    queue.push(e.id);
  }

  // Una costruzione per volta: la prima chiave in coda ancora voluta, col modulo arrivato. Le altre aspettano il
  // momento libero dopo; quelle non più volute escono dalla coda senza costruire.
  function pump() {
    if (building) return;
    while (queue.length) {
      const e = entry(queue[0]);
      if (wanted(e.id) && e.module) break;
      queue.shift();
      if (e.state === "attesa") e.state = "segno";
    }
    if (!queue.length) return;
    const id = queue[0];
    building = true;
    later(() => {
      building = false;
      queue.shift();
      const e = entry(id);
      if (wanted(id) && e.module && e.state !== "modello") {
        e.state = "modello";   // prima di build: chi ridisegna rientrando in want non lo richiede di nuovo
        builds++;
        build(id, e.module);
      } else if (e.state === "attesa") e.state = "segno";
      pump();
    });
  }

  function settled(e, module) {
    e.promise = null;
    e.module = module;
    e.failed = false;
    if (wanted(e.id)) enqueue(e);
    else e.state = "segno";       // ritirata prima dell'arrivo: non si costruisce, il modulo resta per la volta dopo
    pump();
  }

  function request(e) {
    if (e.promise || e.state === "modello") return;
    if (e.module) { enqueue(e); return; }                        // già scaricato: si ricostruisce senza rete
    if (e.failed && now() - e.failAt < retryMs * 2 ** Math.min(e.attempts - 1, 6)) return;
    loads++;
    const result = load(e.id, e.attempts);
    if (result && typeof result.then === "function") {
      e.state = "attesa";
      e.promise = result.then(mod => settled(e, mod), () => {
        e.promise = null; e.failed = true; e.attempts++; e.failAt = now(); e.state = "segno";
      });
    } else settled(e, result);                                   // load sincrono (registro delle prove)
  }

  function want(ids) {
    tick++;
    const present = new Set(ids);
    for (const e of entries.values()) if (!present.has(e.id)) e.inView = false;
    ids.forEach((id, k) => { const e = entry(id); e.lastWant = tick; e.order = k; e.inView = true; });
    target = ids.slice(0, cap);
    const keep = new Set(target);
    // libera i modelli costruiti fuori dal tetto: prima quelli fuori vista da più tempo, poi i più piccoli in vista;
    // con la camera ferma l'ordine è lo stesso e non cambia niente
    const victims = [...entries.values()].filter(e => e.state === "modello" && !keep.has(e.id))
      .sort((a, b) => (a.inView - b.inView) || (a.inView ? b.order - a.order : a.lastWant - b.lastWant));
    for (const e of victims) release(e);
    for (const id of target) request(entry(id));
    pump();
  }

  const state = id => entries.get(id)?.state ?? "segno";
  const stats = () => {
    let modello = 0, attesa = 0;
    for (const e of entries.values()) { if (e.state === "modello") modello++; else if (e.state === "attesa") attesa++; }
    return { loads, builds, frees, modello, attesa, segno: entries.size - modello - attesa, most: cap };
  };
  return { want, state, stats, setMost };
}
