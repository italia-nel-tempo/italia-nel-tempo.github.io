// I lavori che farebbero aspettare un fotogramma si rimandano a quando la camera è ferma. Modulo puro.
// I comandi si smorzano a poco a poco e i numeri della camera cambiano nelle ultime cifre anche quando non si muove più: è ferma se
// per un poco né lei né il punto guardato si spostano di più di SHIFT volte la loro distanza, due o tre pixel sullo schermo.

const SHIFT = 0.002;
const STILL_MS = 100;               // da quanto dev'essere ferma
const IDLE_MS = 500;                // attesa massima del momento libero

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const copy = ({ x, y, z }) => ({ x, y, z });

// clock() = millisecondi; idle(f, {timeout}) = requestIdleCallback.
export function createStill({ clock, idle }) {
  let eye = null, target = null, since = 0;      // la posa da cui si misurano gli spostamenti, e da quando vale
  let seen = 0;                                  // l'ultimo fotogramma: con fotogrammi lenti il tempo dopo di lui non dice nulla
  let jobs = [];
  const still = () => seen - since >= STILL_MS;

  // La camera sta in at e guarda il punto to: si chiama a ogni fotogramma.
  function see(at, to) {
    seen = clock();
    if (!eye || Math.max(far(at, eye), far(to, target)) > SHIFT * far(at, to)) {
      eye = copy(at);
      target = copy(to);
      since = seen;
    }
    if (!still()) return;
    const ready = jobs;
    jobs = [];
    for (const job of ready) idle(() => (still() ? job() : whenStill(job)), { timeout: IDLE_MS });
  }

  // Esegue job al primo momento libero in cui la camera è ferma.
  function whenStill(job) {
    jobs.push(job);
  }

  return { see, still, whenStill };
}
