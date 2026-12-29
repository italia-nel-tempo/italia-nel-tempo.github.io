// Lettura di una griglia di valori in un punto qualsiasi della plancia. Modulo puro.

// La griglia copre bounds = [x0, x1, z0, z1] (km) con width × height pixel, riga 0 a nord. Restituisce
// (values, x, z) → valore interpolato tra i quattro pixel attorno; oltre l'orlo vale il pixel più vicino.
export function sampler({ width, height, bounds: [x0, x1, z0, z1] }) {
  const inside = (v, n) => Math.min(n - 1, Math.max(0, v));
  return (values, x, z) => {
    const u = inside((x - x0) / (x1 - x0) * width - 0.5, width), v = inside((z - z0) / (z1 - z0) * height - 0.5, height);
    const c = Math.floor(u), r = Math.floor(v), a = u - c, b = v - r, right = c + 1 < width ? 1 : 0, down = r + 1 < height ? width : 0;
    const at = r * width + c;
    return (values[at] * (1 - a) + values[at + right] * a) * (1 - b) + (values[at + down] * (1 - a) + values[at + down + right] * a) * b;
  };
}
