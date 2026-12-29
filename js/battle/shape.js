// Forme: ogni modello è una sola geometria fatta di parti, ognuna legata a un osso, coi colori nei vertici.
import * as THREE from "three";
import { hex } from "./util.js";

// Da dove viene il colore: suo, o una delle quattro tinte della figura; MARK è il segno di riconoscimento, col colore della potenza
export const OWN = 0, COAT = 1, LEGS = 2, TRIM = 3, MARK = 4;
// Lucido di una stoffa che lascia passare la luce (bandiere): da tutte e due le facce ha lo stesso colore
export const CLOTH = -2;

// Solido a sezioni ellittiche: rings = [[quota, a, b, cx, cz], …] lungo y (o lungo z con axis = "z").
export function loft(rings, seg = 10, axis = "y") {
  const v = [], idx = [], n = rings.length;
  const put = (h, u, w) => (axis === "y" ? v.push(u, h, w) : v.push(u, w, h));
  for (const [h, a, b, cu = 0, cw = 0] of rings) {
    for (let s = 0; s < seg; s++) {
      const q = s / seg * Math.PI * 2;
      put(h, cu + a * Math.sin(q), cw + b * Math.cos(q));
    }
  }
  const flip = (axis === "y") === (rings[n - 1][0] > rings[0][0]);
  const tri = (a, b, c) => (flip ? idx.push(a, b, c) : idx.push(a, c, b));
  for (let r = 1; r < n; r++) {
    for (let s = 0; s < seg; s++) {
      const a = (r - 1) * seg + s, b = (r - 1) * seg + (s + 1) % seg, c = a + seg, d = b + seg;
      tri(a, b, d); tri(a, d, c);
    }
  }
  for (const [r, up] of [[0, false], [n - 1, true]]) {
    const [h, , , cu = 0, cw = 0] = rings[r], at = v.length / 3;
    put(h, cu, cw);
    for (let s = 0; s < seg; s++) {
      const a = r * seg + s, b = r * seg + (s + 1) % seg;
      if (up) tri(at, a, b); else tri(at, b, a);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export const ball = (a, b = a, c = a, w = 9, h = 6) => new THREE.SphereGeometry(1, w, h).scale(a, b, c);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const rod = (r1, r2, h, s = 6) => new THREE.CylinderGeometry(r1, r2, h, s);
// Asta da un punto a un altro
export function bar(a, b, r1, r2 = r1, s = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r1, d.length(), s);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
// Foglio elastico (bandiera, vela) da una funzione (u, v) → [x, y, z], u e v da 0 a 1
export function sheet(f, nu = 8, nv = 5) {
  const v = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) v.push(...f(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export class Model {
  constructor(bones) { this.bones = bones; this.p = []; this.n = []; this.c = []; this.i = []; }
  // color: "#rrggbb" oppure funzione (x, y, z) → "#rrggbb"; mat: da dove viene il colore; at/rx/ry/rz: posa della parte
  // nello spazio dell'osso; up: luce come se guardasse in alto (erba); flex: quanto si agita al vento, numero o funzione (x, y, z) → numero
  add(bone, geo, color, { mat = OWN, gloss = 0, flex = 0, at = [0, 0, 0], rx = 0, ry = 0, rz = 0, up = false } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (rx) g.rotateX(rx);
    if (rz) g.rotateZ(rz);
    if (ry) g.rotateY(ry);
    g.translate(...at);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k], y = p[k + 1], z = p[k + 2];
      this.p.push(x, y, z);
      if (up) this.n.push(0.15, 0.95, 0.1); else this.n.push(n[k], n[k + 1], n[k + 2]);
      this.c.push(...hex(typeof color === "function" ? color(x, y, z) : color));
      this.i.push(bone, mat, up ? -1 : gloss, typeof flex === "function" ? flex(x, y, z) : flex);
    }
    return this;
  }
  geometry() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("aInfo", new THREE.Float32BufferAttribute(this.i, 4));
    return g;
  }
}
