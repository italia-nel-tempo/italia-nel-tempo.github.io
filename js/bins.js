// Caselle quadrate in cui cercare le cose vicine a un punto. Modulo puro.

const SIZE = 2;                     // km: lato di una casella

// boxes = i riquadri [x minima, x massima, z minima, z massima] delle cose, in km. Ogni casella elenca le cose col riquadro
// a meno di km chilometri da lei. at(x, z) è la casella del punto, -1 se non ha niente vicino; le sue cose sono
// items[start[casella]] … items[start[casella + 1] - 1].
export function createBins(boxes, km) {
  const spans = boxes.map(([x0, x1, z0, z1]) => [x0 - km, x1 + km, z0 - km, z1 + km].map(v => Math.floor(v / SIZE)));
  const edge = (k, best) => spans.reduce((v, span) => best(v, span[k]), spans.length ? spans[0][k] : 0);
  const a0 = edge(0, Math.min), b0 = edge(2, Math.min), cols = edge(1, Math.max) - a0 + 1, rows = edge(3, Math.max) - b0 + 1;
  const start = new Int32Array(rows * cols + 1);
  const each = visit => spans.forEach(([west, east, north, south], i) => {
    for (let b = north - b0; b <= south - b0; b++) for (let a = west - a0; a <= east - a0; a++) visit(b * cols + a, i);
  });
  each(bin => { start[bin + 1]++; });
  for (let bin = 0; bin < rows * cols; bin++) start[bin + 1] += start[bin];
  const items = new Int32Array(start[rows * cols]), next = start.slice();
  each((bin, i) => { items[next[bin]++] = i; });

  function at(x, z) {
    const a = Math.floor(x / SIZE) - a0, b = Math.floor(z / SIZE) - b0;
    if (a < 0 || b < 0 || a >= cols || b >= rows) return -1;
    const bin = b * cols + a;
    return start[bin] < start[bin + 1] ? bin : -1;
  }
  return { at, start, items };
}
