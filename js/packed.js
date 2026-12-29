// Numeri interi scritti dalla preparazione perché il file pesi poco (pipeline/packed.py): i byte alti di tutti, poi i bassi, di
// interi senza segno in cui i negativi si alternano ai positivi (0, −1, 1, −2, …). Modulo puro.

// count numeri dai byte bytes: gli alti cominciano dal posto from, i bassi count posti dopo.
export function join(bytes, from, count) {
  const out = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    const code = bytes[from + i] << 8 | bytes[from + count + i];
    out[i] = code >> 1 ^ -(code & 1);
  }
  return out;
}

// Rimette al loro posto, dentro grid (width valori per riga), i valori scritti come differenza da
// sinistra + sopra − sinistra sopra.
export function undo(grid, width) {
  for (let i = 0, row = 0; i < grid.length; i++) {
    if (i % width === 0) row = 0;
    row += grid[i];
    grid[i] = row + (i >= width ? grid[i - width] : 0);
  }
  return grid;
}

// Il contenuto di un file o di un pezzo compresso con zlib.
export async function inflate(parts) {
  const stream = new Blob(parts).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
