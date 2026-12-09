import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { dotTexture, lerp } from "./util";

const N = 260;

function Side({ x, color, on, onSelect }) {
  const mat = useRef();
  const mesh = useRef();
  useFrame((_, dt) => {
    mat.current.distort = lerp(mat.current.distort, on ? 0.55 : 0.25, 0.08);
    mesh.current.scale.setScalar(lerp(mesh.current.scale.x, on ? 1.2 : 0.95, 0.08));
    mesh.current.rotation.y += dt * 0.6;
  });
  return (
    <group position={[x, 0.75, 0]}>
      <Float speed={2} floatIntensity={0.5}>
        <mesh
          ref={mesh}
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { document.body.style.cursor = ""; }}
        >
          <icosahedronGeometry args={[0.7, 12]} />
          <MeshDistortMaterial ref={mat} color={color} emissive={color} emissiveIntensity={on ? 0.7 : 0.25} roughness={0.2} metalness={0.4} speed={3} distort={0.25} />
        </mesh>
      </Float>
    </group>
  );
}

export default function BullBearScene({ balance = 0, side, onSelect }) {
  const beam = useRef();
  const pts = useRef();
  const g = useRef();
  const vw = useThree((s) => s.viewport.width);
  const { pos, off } = useMemo(() => ({ pos: new Float32Array(N * 3), off: Array.from({ length: N }, () => Math.random()) }), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    beam.current.rotation.z = lerp(beam.current.rotation.z, -balance * 0.35, 0.05);
    g.current.rotation.y = lerp(g.current.rotation.y, pointer.x * 0.4, 0.05);
    g.current.rotation.x = lerp(g.current.rotation.x, -pointer.y * 0.2, 0.05);
    const p = pts.current.geometry.attributes.position.array;
    for (let i = 0; i < N; i++) {
      const dir = i % 2 ? 1 : -1;
      const u = (off[i] + t * 0.2) % 1;
      const x = dir * (-2.6 + u * 5.2);
      p[i * 3] = x;
      p[i * 3 + 1] = 0.75 + Math.sin(u * Math.PI) * (dir > 0 ? 1.4 : -0.6) + Math.sin(i) * 0.08;
      p[i * 3 + 2] = Math.cos(i * 1.7) * 0.4;
    }
    pts.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 4, 5]} intensity={60} color="#ffffff" />
      <group ref={g} position={[0, -0.5, 0]} scale={Math.min(1, vw / 8)}>
        <mesh position={[0, -0.9, 0]}>
          <coneGeometry args={[0.45, 1.1, 4]} />
          <meshStandardMaterial color="#1f2937" emissive="#22D3EE" emissiveIntensity={0.3} flatShading metalness={0.6} />
        </mesh>
        <group ref={beam} position={[0, -0.3, 0]}>
          <mesh>
            <boxGeometry args={[5.4, 0.06, 0.25]} />
            <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={0.8} />
          </mesh>
          <Side x={-2.6} color="#34F5A6" on={side === "bull"} onSelect={() => onSelect("bull")} />
          <Side x={2.6} color="#FB7185" on={side === "bear"} onSelect={() => onSelect("bear")} />
        </group>
        <points ref={pts} position={[0, -0.3, 0]}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.07} color="#A78BFA" map={dotTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      </group>
    </>
  );
}
