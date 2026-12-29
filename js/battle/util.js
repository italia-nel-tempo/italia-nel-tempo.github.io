// Attrezzi comuni delle battaglie animate: numeri, casi ripetibili, colori, matrici 3×4 per righe. Nessuna dipendenza.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const TAU = Math.PI * 2;
export const angle = a => Math.atan2(Math.sin(a), Math.cos(a));   // lo stesso angolo fra −π e π
export const turn = (from, to, max) => {                      // gira un angolo verso un altro, al più di max
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
  return from + clamp(d, -max, max);
};
// "#rrggbb" → [r, g, b] tra 0 e 1, coi valori così come sono scritti
export const hex = s => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16) / 255);

// Sorgente di casi ripetibile: next() tra 0 e 1, next.in(a, b) tra a e b; lo stesso seme dà la stessa fila.
export function random(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.in = (a0, b0) => a0 + (b0 - a0) * next();
  return next;
}

// Matrici affini: 12 numeri, tre righe [xx xy xz tx].
export const mat = () => new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
export function mul(o, a, b) {                            // o può essere a oppure b
  const b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3], b4 = b[4], b5 = b[5], b6 = b[6], b7 = b[7], b8 = b[8], b9 = b[9], b10 = b[10], b11 = b[11];
  for (let r = 0; r < 12; r += 4) {
    const x = a[r], y = a[r + 1], z = a[r + 2], t = a[r + 3];
    o[r] = x * b0 + y * b4 + z * b8; o[r + 1] = x * b1 + y * b5 + z * b9; o[r + 2] = x * b2 + y * b6 + z * b10;
    o[r + 3] = x * b3 + y * b7 + z * b11 + t;
  }
  return o;
}
// Spostamento (x, y, z) e rotazione: prima rollio (z), poi beccheggio (x), poi imbardata (y). k = scala.
export function place(o, x, y, z, pitch = 0, yaw = 0, roll = 0, k = 1) {
  const cx = Math.cos(pitch), sx = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw), cz = Math.cos(roll), sz = Math.sin(roll);
  o[0] = (cy * cz + sy * sx * sz) * k; o[1] = (-cy * sz + sy * sx * cz) * k; o[2] = sy * cx * k; o[3] = x;
  o[4] = cx * sz * k; o[5] = cx * cz * k; o[6] = -sx * k; o[7] = y;
  o[8] = (-sy * cz + cy * sx * sz) * k; o[9] = (sy * sz + cy * sx * cz) * k; o[10] = cy * cx * k; o[11] = z;
  return o;
}
// Il punto (x, y, z) trasformato da m
export const apply = (m, x, y, z, o = [0, 0, 0]) => {
  o[0] = m[0] * x + m[1] * y + m[2] * z + m[3];
  o[1] = m[4] * x + m[5] * y + m[6] * z + m[7];
  o[2] = m[8] * x + m[9] * y + m[10] * z + m[11];
  return o;
};
