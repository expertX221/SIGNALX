import { useEffect, useMemo } from "react";
import * as THREE from "three";

export function Label({ text, color = "#ffffff", position, size = 0.28 }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    const f = 44;
    const font = `500 ${f}px "JetBrains Mono", monospace`;
    let ctx = c.getContext("2d");
    ctx.font = font;
    c.width = Math.ceil(ctx.measureText(text).width) + 36;
    c.height = f + 26;
    ctx = c.getContext("2d");
    ctx.font = font;
    ctx.fillStyle = "rgba(5,4,10,0.72)";
    ctx.beginPath();
    ctx.roundRect(0, 0, c.width, c.height, c.height / 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 18, c.height / 2 + 2);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { t, aspect: c.width / c.height };
  }, [text, color]);
  useEffect(() => () => tex.t.dispose(), [tex]);
  return (
    <sprite position={position} scale={[size * tex.aspect, size, 1]} renderOrder={10}>
      <spriteMaterial map={tex.t} transparent depthWrite={false} depthTest={false} />
    </sprite>
  );
}
