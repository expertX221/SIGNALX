import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { pointer } from "@/lib/pointer";
import { PALETTE } from "@/data/content";
import { fibPoints, lerp } from "./util";

export default function AgentNetwork({ active, onSelect }) {
  const group = useRef();
  const packets = useRef([]);
  const nodeRefs = useRef([]);
  const core = useRef();
  const nodes = useMemo(() => fibPoints(8, 2.6), []);
  const links = useMemo(() => nodes.map((n, i) => [n, nodes[(i + 3) % 8]]), [nodes]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    group.current.rotation.y += dt * 0.18;
    group.current.rotation.x = lerp(group.current.rotation.x, pointer.y * 0.4, 0.05);
    packets.current.forEach((p, i) => {
      if (!p) return;
      const u = (t * 0.45 + i / 8) % 1;
      p.position.copy(nodes[i]).multiplyScalar(1 - u);
    });
    nodeRefs.current.forEach((m, i) => m && m.scale.setScalar(lerp(m.scale.x, i === active ? 1.9 : 1, 0.12)));
    core.current.rotation.x += dt * 0.4;
    core.current.rotation.y += dt * 0.6;
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 0, 0]} intensity={30} color="#34F5A6" />
      <pointLight position={[4, 4, 4]} intensity={40} color="#ffffff" />
      <group ref={group}>
        <mesh ref={core}>
          <icosahedronGeometry args={[0.6, 1]} />
          <meshBasicMaterial color="#34F5A6" wireframe />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.32, 32, 32]} />
          <meshStandardMaterial color="#34F5A6" emissive="#34F5A6" emissiveIntensity={2} />
        </mesh>
        {nodes.map((n, i) => (
          <Line key={`c${i}`} points={[[0, 0, 0], n]} color={PALETTE[i % 6]} lineWidth={i === active ? 2.5 : 1} transparent opacity={i === active ? 0.95 : 0.3} />
        ))}
        {links.map(([a, b], i) => (
          <Line key={`l${i}`} points={[a, b]} color="#ffffff" lineWidth={0.6} transparent opacity={0.12} />
        ))}
        {nodes.map((n, i) => (
          <group key={i} position={n}>
            <mesh
              ref={(el) => (nodeRefs.current[i] = el)}
              onPointerOver={(e) => { e.stopPropagation(); onSelect(i); document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = ""; }}
              onClick={(e) => { e.stopPropagation(); onSelect(i); }}
            >
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color={PALETTE[i % 6]} emissive={PALETTE[i % 6]} emissiveIntensity={i === active ? 2.2 : 0.6} flatShading />
            </mesh>
          </group>
        ))}
        {nodes.map((_, i) => (
          <mesh key={`p${i}`} ref={(el) => (packets.current[i] = el)}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshBasicMaterial color={PALETTE[i % 6]} />
          </mesh>
        ))}
      </group>
    </>
  );
}
