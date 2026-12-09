import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { PALETTE } from "@/data/content";
import { lerp } from "./util";

export default function GuardCage({ count = 10 }) {
  const outer = useRef();
  const inner = useRef();
  const core = useRef();
  const ring = useRef();
  const [hot, setHot] = useState(false);
  const dodeca = useMemo(() => new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.9)), []);
  const icosa = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.7)), []);

  useFrame((_, dt) => {
    const sp = hot ? 3 : 1;
    inner.current.rotation.y += dt * 0.35 * sp;
    inner.current.rotation.x = lerp(inner.current.rotation.x, pointer.y * 0.5, 0.05);
    outer.current.rotation.y -= dt * 0.18 * sp;
    outer.current.rotation.z += dt * 0.08;
    core.current.rotation.y += dt * 1.2 * sp;
    core.current.scale.setScalar(lerp(core.current.scale.x, hot ? 1.35 : 1, 0.1));
    ring.current.rotation.z += dt * 0.4 * sp;
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 5]} intensity={50} color="#ffffff" />
      <Float speed={1.5} floatIntensity={0.8}>
        <lineSegments ref={inner} geometry={dodeca}>
          <lineBasicMaterial color="#34F5A6" transparent opacity={0.75} />
        </lineSegments>
        <lineSegments ref={outer} geometry={icosa}>
          <lineBasicMaterial color="#A78BFA" transparent opacity={0.3} />
        </lineSegments>
        <mesh
          ref={core}
          onPointerOver={() => { setHot(true); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { setHot(false); document.body.style.cursor = ""; }}
          onClick={() => setHot((h) => !h)}
        >
          <octahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial color="#052e1f" emissive={hot ? "#FBBF24" : "#34F5A6"} emissiveIntensity={1.3} flatShading metalness={0.5} roughness={0.3} />
        </mesh>
        <group ref={ring} rotation={[1.2, 0, 0]}>
          {Array.from({ length: count }, (_, i) => {
            const a = (i / count) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0]}>
                <sphereGeometry args={[0.09, 16, 16]} />
                <meshBasicMaterial color={PALETTE[i % 6]} />
              </mesh>
            );
          })}
          <mesh>
            <torusGeometry args={[3.3, 0.008, 6, 160]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
          </mesh>
        </group>
      </Float>
    </>
  );
}
