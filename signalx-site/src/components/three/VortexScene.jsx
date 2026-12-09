import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { dotTexture, lerp } from "./util";

export default function VortexScene() {
  const ref = useRef();
  const small = useThree((s) => s.size.width) < 700;
  const N = small ? 5000 : 11000;
  const { pos, colors } = useMemo(() => {
    const pos = new Float32Array(N * 3), colors = new Float32Array(N * 3);
    const cs = [new THREE.Color("#34F5A6"), new THREE.Color("#22D3EE"), new THREE.Color("#A78BFA"), new THREE.Color("#FB7185")];
    const tmp = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const r = Math.pow(Math.random(), 0.7) * 7;
      const arm = i % 4;
      const a = r * 0.9 + (arm / 4) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
      pos.set([Math.cos(a) * r, (Math.random() - 0.5) * (0.6 - r * 0.05), Math.sin(a) * r], i * 3);
      const k = Math.min(0.999, r / 7) * 3;
      tmp.copy(cs[Math.floor(k)]).lerp(cs[Math.floor(k) + 1], k % 1);
      colors.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    return { pos, colors };
  }, [N]);

  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.12;
    ref.current.rotation.x = lerp(ref.current.rotation.x, 0.9 + pointer.y * 0.3, 0.04);
    ref.current.rotation.z = lerp(ref.current.rotation.z, pointer.x * 0.25, 0.04);
  });

  return (
    <points ref={ref} rotation={[0.9, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} vertexColors map={dotTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}
