import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { pointer } from "@/lib/pointer";
import { lerp } from "./util";

export default function MarketCity({ points = [], active, onHover }) {
  const g = useRef();
  const bars = useRef([]);
  const vw = useThree((s) => s.viewport.width);
  const pts = points.slice(-40);
  const lo = Math.min(...pts.map((p) => p.low));
  const hi = Math.max(...pts.map((p) => p.high));
  const span = hi - lo || 1;
  const y = (v) => ((v - lo) / span) * 3;
  useFrame(({ clock }) => {
    g.current.rotation.y = lerp(g.current.rotation.y, -0.35 + pointer.x * 0.35, 0.04);
    bars.current.forEach((b, i) => b && b.scale.setScalar(lerp(b.scale.x, i === active ? 1.35 : 1, 0.15)));
    g.current.position.y = -1.4 + Math.sin(clock.elapsedTime * 0.6) * 0.05;
  });
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 6, 6]} intensity={70} color="#ffffff" />
      <pointLight position={[-5, 2, -2]} intensity={40} color="#22D3EE" />
      <group ref={g} rotation={[0.35, -0.35, 0]} scale={Math.min(1, vw / 8.5)}>
        <gridHelper args={[12, 24, "#1e293b", "#111827"]} />
        {pts.map((p, i) => {
          const up = p.close >= p.open;
          const c = up ? "#34F5A6" : "#FB7185";
          const top = y(Math.max(p.open, p.close)), bot = y(Math.min(p.open, p.close));
          const x = (i - (pts.length - 1) / 2) * 0.27;
          return (
            <group key={p.date} position={[x, 0, 0]} ref={(el) => (bars.current[i] = el)} onPointerOver={(e) => { e.stopPropagation(); onHover(i); }}>
              <mesh position={[0, (y(p.high) + y(p.low)) / 2, 0]}>
                <boxGeometry args={[0.025, Math.max(0.02, y(p.high) - y(p.low)), 0.025]} />
                <meshBasicMaterial color={c} transparent opacity={0.6} />
              </mesh>
              <mesh position={[0, (top + bot) / 2, 0]}>
                <boxGeometry args={[0.18, Math.max(0.03, top - bot), 0.18]} />
                <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i === active ? 1.6 : 0.45} roughness={0.3} metalness={0.4} />
              </mesh>
              <mesh position={[0, -0.01, 0.35]}>
                <boxGeometry args={[0.18, 0.02, Math.max(0.05, (p.volume / 2e6) * 0.8)]} />
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.35} />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
}
