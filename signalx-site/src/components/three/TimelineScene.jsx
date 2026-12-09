import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { PALETTE } from "@/data/content";
import { dotTexture, lerp } from "./util";

const R = 2.4;

export default function TimelineScene({ count = 5, active = 0, onSelect }) {
  const group = useRef();
  const nodes = useRef([]);
  const dust = useRef();

  const { points, curve } = useMemo(() => {
    const points = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * R, 1 - i * 0.5, Math.sin(a) * R);
    });
    const helix = [];
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 2 * 1.2 - 0.3;
      helix.push(new THREE.Vector3(Math.cos(a) * R, 1 - (a / (Math.PI * 2)) * count * 0.5, Math.sin(a) * R));
    }
    return { points, curve: new THREE.CatmullRomCurve3(helix) };
  }, [count]);

  const dustPos = useMemo(() => {
    const a = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) a.set([(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 6], i * 3);
    return a;
  }, []);

  useFrame(({ clock }, dt) => {
    const target = (active / count) * Math.PI * 2 - Math.PI / 2;
    group.current.rotation.y = lerp(group.current.rotation.y, target + pointer.x * 0.3, 0.05);
    group.current.position.y = lerp(group.current.position.y, -(1 - active * 0.5) + 0.2, 0.05);
    nodes.current.forEach((m, i) => {
      if (!m) return;
      const s = i === active ? 1.7 + Math.sin(clock.elapsedTime * 4) * 0.12 : 1;
      m.scale.setScalar(lerp(m.scale.x, s, 0.12));
    });
    dust.current.rotation.y += dt * 0.04;
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 3, 5]} intensity={40} color="#ffffff" />
      <group ref={group}>
        <mesh>
          <tubeGeometry args={[curve, 300, 0.025, 8, false]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 3.6, 8]} />
          <meshBasicMaterial color="#34F5A6" transparent opacity={0.3} />
        </mesh>
        {points.map((p, i) => (
          <group key={i} position={p}>
            <mesh
              ref={(el) => (nodes.current[i] = el)}
              onClick={(e) => { e.stopPropagation(); onSelect?.(i); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = ""; }}
            >
              <sphereGeometry args={[0.2, 32, 32]} />
              <meshStandardMaterial color={PALETTE[i % 6]} emissive={PALETTE[i % 6]} emissiveIntensity={i === active ? 2 : 0.5} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.42, 0.012, 8, 48]} />
              <meshBasicMaterial color={PALETTE[i % 6]} transparent opacity={i === active ? 0.9 : 0.25} />
            </mesh>
          </group>
        ))}
      </group>
      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPos, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#A78BFA" map={dotTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}
