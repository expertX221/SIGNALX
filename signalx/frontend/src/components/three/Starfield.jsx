import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dotTexture } from "./util";

export default function Starfield() {
  const ref = useRef();
  const pos = useMemo(() => {
    const a = new Float32Array(1800 * 3);
    for (let i = 0; i < 1800; i++) {
      const r = 30 + Math.random() * 50;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      a.set([r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)], i * 3);
    }
    return a;
  }, []);
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.006;
    ref.current.rotation.x += dt * 0.002;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.35} color="#c4b5fd" map={dotTexture()} transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}
