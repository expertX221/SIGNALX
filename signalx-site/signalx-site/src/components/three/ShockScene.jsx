import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { dotTexture, fibPoints, lerp, toBuffer } from "./util";

const SHIELD = 2.1;
const EM = new THREE.Color("#34F5A6");
const CY = new THREE.Color("#22D3EE");

export default function ShockScene({ shock }) {
  const core = useRef();
  const shield = useRef();
  const rings = useRef([]);
  const shell = useRef();
  const start = useRef(-1);
  const col = useMemo(() => new THREE.Color(shock.color), [shock.color]);
  const shellPos = useMemo(() => toBuffer(fibPoints(900, 3.4)), []);

  useEffect(() => {
    start.current = -1;
  }, [shock.n]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (start.current < 0) start.current = t;
    const e = t - start.current;
    const inward = shock.id !== "real";
    rings.current.forEach((r, k) => {
      if (!r) return;
      const ek = e - k * 0.28;
      const on = ek > 0 && ek < 2.6;
      r.visible = on;
      if (!on) return;
      const s = inward ? Math.max(SHIELD + 0.05, 5.5 - ek * 2.4) : 0.5 + ek * 1.7;
      r.scale.setScalar(s);
      r.material.opacity = inward ? (s <= SHIELD + 0.06 ? Math.max(0, 1 - (ek - 1.4) * 1.2) : 0.9) : Math.max(0, 1 - ek / 2.6);
    });
    const hit = inward && e > 1.3 && e < 2.8;
    shield.current.material.opacity = lerp(shield.current.material.opacity, hit ? 0.35 : 0.07, 0.1);
    shield.current.material.color.lerp(hit ? col : CY, 0.1);
    const coreTarget = !inward && e < 2.2 ? col : EM;
    core.current.material.emissive.lerp(coreTarget, 0.08);
    core.current.rotation.y += dt * (e < 2.5 ? 2 : 0.5);
    core.current.rotation.x = lerp(core.current.rotation.x, pointer.y * 0.6, 0.05);
    shell.current.rotation.y -= dt * 0.08;
    const pulse = 1 + (e < 1 ? Math.sin(e * Math.PI) * 0.08 : 0);
    shell.current.scale.setScalar(pulse);
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 5]} intensity={50} color="#ffffff" />
      <mesh ref={core}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#0b1220" emissive="#34F5A6" emissiveIntensity={1.2} flatShading metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={shield}>
        <icosahedronGeometry args={[SHIELD, 3]} />
        <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.07} />
      </mesh>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} ref={(el) => (rings.current[k] = el)} visible={false}>
          <torusGeometry args={[1, 0.022, 8, 128]} />
          <meshBasicMaterial color={shock.color} transparent opacity={0.9} />
        </mesh>
      ))}
      <points ref={shell}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[shellPos, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} color={shock.color} map={dotTexture()} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}
