import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { dotTexture, lerp } from "./util";

const UP = new THREE.Color("#34F5A6");
const DOWN = new THREE.Color("#FB7185");
const FLAT = new THREE.Color("#22D3EE");

export default function ScenarioScene({ impact = 0 }) {
  const ref = useRef();
  const small = useThree((s) => s.size.width) < 700;
  const cols = small ? 70 : 110;
  const rows = small ? 40 : 60;
  const amp = useRef(0);
  const tmp = useMemo(() => new THREE.Color(), []);
  const positions = useMemo(() => {
    const a = new Float32Array(cols * rows * 3);
    let i = 0;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) a.set([(q / (cols - 1) - 0.5) * 12, 0, (r / (rows - 1) - 0.5) * 7], (i++) * 3);
    return a;
  }, [cols, rows]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    amp.current = lerp(amp.current, impact, 0.05);
    const k = Math.max(-1, Math.min(1, amp.current / 15));
    const p = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], z = p[i + 2];
      const trend = ((x + 6) / 12) * k * 2.2;
      p[i + 1] = trend + Math.sin(x * 0.8 + t) * 0.18 + Math.cos(z * 1.1 + t * 0.7) * 0.12 * (1 + Math.abs(k) * 2);
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    tmp.copy(FLAT).lerp(k >= 0 ? UP : DOWN, Math.abs(k));
    ref.current.material.color.lerp(tmp, 0.08);
    ref.current.rotation.y = lerp(ref.current.rotation.y, pointer.x * 0.25, 0.05);
  });

  return (
    <points ref={ref} rotation={[0.5, 0, 0]} position={[0, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#22D3EE" map={dotTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}
