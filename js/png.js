// Lettura esatta di un PNG a un canale di 8 bit, senza filtri né interlacciamento, come lo scrive la preparazione
// (pipeline/packed.py). Serve per quote.png e contorno.png, che portano numeri e non colori: passando da un'immagine del
// browser e da un canvas i valori possono cambiare (profili di colore, protezioni contro il tracciamento). Modulo puro.
import { inflate } from "./packed.js";

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

// bytes: ArrayBuffer o Uint8Array → {width, height, data: Uint8Array riga per riga}
export async function decodePng(bytes) {
  const src = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (!SIGNATURE.every((v, i) => src[i] === v)) throw new Error("il file non è un PNG");
  const view = new DataView(src.buffer, src.byteOffset, src.byteLength);
  let width = 0, height = 0;
  const packed = [];
  for (let at = 8; at < src.length;) {
    const size = view.getUint32(at), type = String.fromCharCode(...src.subarray(at + 4, at + 8));
    const body = src.subarray(at + 8, at + 8 + size);
    if (type === "IHDR") {
      width = view.getUint32(at + 8);
      height = view.getUint32(at + 12);
      if (body[8] !== 8 || body[9] !== 0 || body[12] !== 0) throw new Error("PNG di un tipo non previsto");
    } else if (type === "IDAT") packed.push(body);
    at += 12 + size;
  }
  const lines = await inflate(packed), data = new Uint8Array(width * height);
  if (lines.length !== (width + 1) * height) throw new Error("PNG incompleto");
  for (let y = 0; y < height; y++) {
    const from = y * (width + 1);
    if (lines[from]) throw new Error("PNG con filtri");
    data.set(lines.subarray(from + 1, from + 1 + width), y * width);
  }
  return { width, height, data };
}
