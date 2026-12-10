import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import { pointer } from "@/lib/pointer";
import { lerp } from "./util";

const COLORS = ["#FB7185", "#FBBF24", "#A78BFA", "#22D3EE"];

function Orb({ i, position, active, onSelect }) {
  const mat = useRef();
  const mesh = useRef();
  const on = active === i;
  useFrame((_, dt) => {
    mat.current.distort = lerp(mat.current.distort, on ? 0.65 : 0.25, 0.08);
    mesh.current.scale.setScalar(lerp(mesh.current.scale.x, on ? 1.25 : 0.9, 0.08));
    mesh.current.rotation.y += dt * (on ? 1.2 : 0.3);
  });
  return (
    <Float speed={2} floatIntensity={0.8} rotationIntensity={0.4}>
      <group position={position}>
        <mesh
          ref={mesh}
          onPointerOver={(e) => { e.stopPropagation(); onSelect(i); }}
          onClick={(e) => { e.stopPropagation(); onSelect(i); }}
        >
          <sphereGeometry args={[0.75, 64, 64]} />
          <MeshDistortMaterial ref={mat} color={COLORS[i]} emissive={COLORS[i]} emissiveIntensity={on ? 0.6 : 0.15} roughness={0.2} metalness={0.4} speed={on ? 5 : 1.5} distort={0.25} wireframe={!on} />
        </mesh>
      </group>
    </Float>
  );
}

export default function NoiseOrbs({ active, onSelect }) {
  const g = useRef();
  const narrow = useThree((s) => s.viewport.width) < 7;
  const pos = narrow
    ? [[-1.05, 1.05, 0], [1.05, 1.05, 0], [-1.05, -1.05, 0], [1.05, -1.05, 0]]
    : [[-3.3, 0, 0], [-1.1, 0.35, 0], [1.1, -0.35, 0], [3.3, 0, 0]];
  useFrame(() => {
    g.current.rotation.y = lerp(g.current.rotation.y, pointer.x * 0.25, 0.05);
    g.current.rotation.x = lerp(g.current.rotation.x, -pointer.y * 0.15, 0.05);
  });
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 3, 4]} intensity={50} color="#ffffff" />
      <pointLight position={[-4, -2, 2]} intensity={30} color="#22D3EE" />
      <group ref={g}>
        {pos.map((p, i) => <Orb key={i} i={i} position={p} active={active} onSelect={onSelect} />)}
      </group>
    </>
  );
}
