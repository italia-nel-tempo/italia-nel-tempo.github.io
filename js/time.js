// Tempo della pagina: anni decimali astronomici (l'1 a.C. è [0, 1), il 216 a.C. è [-215, -214)),
// etichette, date delle battaglie, ere, foggia dei soldatini, avanzamento del tempo.

export const SPEEDS = [0.5, 2, 10, 60];   // anni al secondo

const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

// "1861" dal 1 d.C. in poi, "216 a.C." prima.
export function yearLabel(t) {
  const a = Math.floor(t);
  return a >= 1 ? String(a) : `${1 - a} a.C.`;
}

// ymd = [anno astronomico, mese o 0, giorno o 0]; prec = "day" | "month" | "year".
// Un pezzo che vale 0 non si scrive, anche se la precisione lo chiederebbe.
export function formatDate(ymd, prec) {
  const [y, m, d] = ymd;
  const year = yearLabel(y);
  if ((prec !== "day" && prec !== "month") || !m) return year;
  const month = `${MONTHS[m - 1]} ${year}`;
  if (prec !== "day" || !d) return month;
  return `${d === 1 ? "1º" : d} ${month}`;
}

// Foggia dei soldatini: 0 antica, 1 medievale, 2 moderna, 3 ottocentesca, 4 novecentesca.
export function styleAt(t) {
  if (t < 476) return 0;
  if (t < 1494) return 1;
  if (t < 1796) return 2;
  if (t < 1914) return 3;
  return 4;
}

// Era che contiene t: from ≤ t < to; la fine dell'ultima era le appartiene.
export function eraAt(eras, t) {
  for (const e of eras) if (t >= e.from && t < e.to) return e;
  const last = eras[eras.length - 1];
  return last && t === last.to ? last : null;
}

// Tempo dopo dtMs millisecondi alla velocità SPEEDS[speedIndex], dentro range = [inizio, fine].
export function advance(t, dtMs, speedIndex, range) {
  const speed = SPEEDS[speedIndex];
  if (speed === undefined) throw new RangeError(`velocità ${speedIndex} inesistente`);
  const next = Math.max(range[0], t + speed * dtMs / 1000);
  return next >= range[1] ? { t: range[1], ended: true } : { t: next, ended: false };
}
