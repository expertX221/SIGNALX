import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { PALETTE } from "@/data/content";
import { dotTexture, fibPoints, lerp, toBuffer } from "./util";

const GR = 1.8;

export default function DataGlobe({ active, onSelect }) {
  const globe = useRef();
  const orbit = useRef();
  const packets = useRef([]);
  const srcRefs = useRef([]);
  const dots = useMemo(() => toBuffer(fibPoints(1600, GR)), []);

  const sources = useMemo(() => [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const pos = new THREE.Vector3(Math.cos(a) * 3.4, (i % 2 ? 1 : -1) * 1.1, Math.sin(a) * 3.4);
    const end = pos.clone().normalize().multiplyScalar(GR);
    const mid = pos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(3.3);
    mid.y += 0.8;
    const curve = new THREE.QuadraticBezierCurve3(pos, mid, end);
    return { pos, curve, line: curve.getPoints(40) };
  }), []);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    globe.current.rotation.y += dt * 0.25;
    orbit.current.rotation.y += dt * 0.12;
    orbit.current.rotation.x = lerp(orbit.current.rotation.x, pointer.y * 0.35, 0.05);
    packets.current.forEach((p, k) => {
      if (!p) return;
      const s = Math.floor(k / 3);
      p.position.copy(sources[s].curve.getPoint((t * (s === active ? 0.7 : 0.35) + (k % 3) / 3) % 1));
    });
    srcRefs.current.forEach((m, i) => {
      if (!m) return;
      m.rotation.y += dt * 1.5;
      m.scale.setScalar(lerp(m.scale.x, i === active ? 1.8 : 1, 0.1));
    });
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 3, 5]} intensity={50} color="#ffffff" />
      <group ref={orbit}>
        <group ref={globe}>
          <mesh>
            <icosahedronGeometry args={[GR, 4]} />
            <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.1} />
          </mesh>
          <mesh>
            <sphereGeometry args={[GR * 0.97, 48, 48]} />
            <meshBasicMaterial color="#04121a" transparent opacity={0.85} />
          </mesh>
          <points>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[dots, 3]} />
            </bufferGeometry>
            <pointsMaterial size={0.06} color="#34F5A6" map={dotTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </points>
        </group>
        {sources.map((s, i) => (
          <group key={i}>
            <Line points={s.line} color={PALETTE[i]} lineWidth={i === active ? 2.2 : 1} transparent opacity={i === active ? 0.9 : 0.35} />
            <mesh
              position={s.pos}
              ref={(el) => (srcRefs.current[i] = el)}
              onPointerOver={(e) => { e.stopPropagation(); onSelect(i); document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = ""; }}
              onClick={(e) => { e.stopPropagation(); onSelect(i); }}
            >
              <octahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial color={PALETTE[i]} emissive={PALETTE[i]} emissiveIntensity={i === active ? 2 : 0.5} flatShading />
            </mesh>
            {[0, 1, 2].map((k) => (
              <mesh key={k} ref={(el) => (packets.current[i * 3 + k] = el)}>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshBasicMaterial color={PALETTE[i]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </>
  );
}
