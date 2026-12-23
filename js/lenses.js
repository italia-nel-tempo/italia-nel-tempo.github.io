// Lenti della plancia: potenze (chi governa, com'è la plancia), terre contese (quante battaglie
// entro 30 km da ogni tessera in tutta la storia, da contested.json) e rilievo (il terreno nudo).
// Nomi, etichette e scala delle terre contese; la tinta la mette politics.js.

export const LENSES = ["potenze", "contese", "rilievo"];
export const LABELS = { potenze: "Potenze", contese: "Terre contese", rilievo: "Rilievo" };
export const DEFAULT_LENS = LENSES[0];

// Scala a cinque passi di una sola tinta, dal chiaro allo scuro: rossi della scala Reds di ColorBrewer
// a 9 classi (la 3, a metà tra la 4 e la 5, la 6, a metà tra la 7 e la 8, la 9), con salti di chiarezza
// ampi perché i passi si distinguano anche sotto le luci della plancia; senza le prime due, troppo
// vicine al bianco della neve. Il rosso non si confonde col mare (azzurri e blu) né con lo sfondo della
// plancia (#071a22, blu petrolio quasi nero) né col verde e l'ocra del terreno.
export const RAMP = ["#fcbba1", "#fc7e5e", "#ef3b2c", "#b81419", "#67000d"];
// Primo numero di battaglie di ogni passo: 1, 2–3, 4–7, 8–15, 16 e oltre.
const FROM = [1, 2, 4, 8, 16];

// Nome di lente valido; qualunque altro valore vale la lente predefinita.
export function lensName(name) {
  return LENSES.includes(name) ? name : DEFAULT_LENS;
}

// Passo della scala per count battaglie: 0 nessuna (senza tinta), poi da 1 a 5. Un conteggio oltre max
// (il massimo di contested.json) vale max.
export function bin(count, max = Infinity) {
  const n = Math.min(Number(count), max);
  if (!(n >= 1)) return 0;
  let k = 0;
  while (k < FROM.length && n >= FROM[k]) k++;
  return k;
}

// Righe della legenda delle terre contese: intervallo e colore di ogni passo.
export function rampRows() {
  return FROM.map((a, k) => {
    const b = k + 1 < FROM.length ? FROM[k + 1] - 1 : null;
    return { label: b === null ? `${a} e oltre` : a === b ? String(a) : `${a}–${b}`, color: RAMP[k] };
  });
}
