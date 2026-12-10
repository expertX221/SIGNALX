import * as THREE from "three";

let tex;
export function dotTexture() {
  if (tex) return tex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.35, "rgba(255,255,255,0.55)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  tex = new THREE.CanvasTexture(c);
  return tex;
}

export function fibPoints(n, r) {
  const out = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1 || 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = phi * i;
    out.push(new THREE.Vector3(Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r));
  }
  return out;
}

export function toBuffer(vecs) {
  const a = new Float32Array(vecs.length * 3);
  vecs.forEach((v, i) => a.set([v.x, v.y, v.z], i * 3));
  return a;
}

export const lerp = THREE.MathUtils.lerp;
