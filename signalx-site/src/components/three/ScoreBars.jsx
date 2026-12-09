import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { pointer } from "@/lib/pointer";
import { PALETTE } from "@/data/content";
import { lerp } from "./util";

export default function ScoreBars({ items, active, onSelect }) {
  const group = useRef();
  const bars = useRef([]);
  const caps = useRef([]);
  const vw = useThree((s) => s.viewport.width);
  const max = Math.max(...items.map((it) => Math.abs(it[1])), 1);
  const mid = (items.length - 1) / 2;

  useFrame(({ clock }) => {
    group.current.rotation.y = lerp(group.current.rotation.y, -0.55 + pointer.x * 0.35, 0.05);
    bars.current.forEach((b, i) => {
      if (!b) return;
      const target = (Math.max(0.05, Math.abs(items[i][1])) / max) * 3 + (i === active ? 0.35 : 0);
      const h = lerp(b.scale.y, target, 0.06);
      b.scale.y = h;
      b.position.y = h / 2;
      b.material.emissiveIntensity = lerp(b.material.emissiveIntensity, i === active ? 1.3 : 0.25, 0.1);
      const c = caps.current[i];
      if (c) {
        c.position.y = h + 0.25 + Math.sin(clock.elapsedTime * 2 + i) * 0.06;
        c.rotation.y += 0.02;
      }
    });
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 6, 5]} intensity={70} color="#ffffff" />
      <pointLight position={[-4, 2, -2]} intensity={40} color="#A78BFA" />
      <group ref={group} rotation={[0.38, -0.55, 0]} position={[0, -1.5, 0]} scale={Math.min(1, vw / 7.5)}>
        <gridHelper args={[10, 20, "#1e293b", "#111827"]} />
        {items.map((it, i) => (
          <group key={i}>
            <mesh
              ref={(el) => (bars.current[i] = el)}
              position={[(i - mid) * 1.1, 0, 0]}
              scale={[1, 0.01, 1]}
              onPointerOver={(e) => { e.stopPropagation(); onSelect(i); }}
              onClick={(e) => { e.stopPropagation(); onSelect(i); }}
            >
              <boxGeometry args={[0.72, 1, 0.72]} />
              <meshStandardMaterial color={PALETTE[i]} emissive={PALETTE[i]} emissiveIntensity={0.25} roughness={0.25} metalness={0.5} transparent opacity={0.92} />
            </mesh>
            <mesh ref={(el) => (caps.current[i] = el)} position={[(i - mid) * 1.1, 0, 0]}>
              <octahedronGeometry args={[0.12, 0]} />
              <meshBasicMaterial color={PALETTE[i]} wireframe />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
