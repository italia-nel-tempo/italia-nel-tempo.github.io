// Di una mesh grande quanto la plancia, la sola parte vicina a un punto: durante la scena di una battaglia il resto, nascosto
// dalla foschia, non si disegna.
import * as THREE from "three";

// near(x, z, km) lascia i triangoli il cui primo vertice sta entro km dal punto; se non ne resta nessuno la mesh non si disegna;
// whole() li rimette tutti.
export function createClip(mesh) {
  const full = mesh.geometry;
  let part = null;
  function whole() {
    if (!part) return;
    mesh.geometry = full;
    mesh.visible = true;
    for (const name of Object.keys(part.attributes)) part.deleteAttribute(name);      // sono di full: con part se ne va solo l'indice
    part.dispose();
    part = null;
  }
  function near(x, z, km) {
    whole();
    const index = full.index.array, at = full.attributes.position.array, kept = [];
    for (let q = 0; q < index.length; q += 3) {
      const v = index[q] * 3, dx = at[v] - x, dz = at[v + 2] - z;
      if (dx * dx + dz * dz < km * km) kept.push(index[q], index[q + 1], index[q + 2]);
    }
    part = new THREE.BufferGeometry();
    for (const [name, attribute] of Object.entries(full.attributes)) part.setAttribute(name, attribute);
    part.setIndex(new THREE.BufferAttribute(Uint32Array.from(kept), 1));
    mesh.geometry = part;
    mesh.visible = kept.length > 0;
  }
  return { near, whole };
}
