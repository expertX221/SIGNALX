import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { Label } from "./Label";
import { pointer } from "@/lib/pointer";
import { lerp } from "./util";

export default function RiskTerrain({ positions = [] }) {
  const g = useRef();
  const vw = useThree((s) => s.viewport.width);
  const cols = Math.ceil(Math.sqrt(positions.length || 1));
  useFrame(() => {
    g.current.rotation.y = lerp(g.current.rotation.y, -0.6 + pointer.x * 0.3, 0.04);
  });
  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 6, 5]} intensity={70} color="#ffffff" />
      <pointLight position={[-4, 2, -3]} intensity={40} color="#8B5CF6" />
      <group ref={g} rotation={[0.45, -0.6, 0]} position={[0, -1, 0]} scale={Math.min(1, vw / 7)}>
        <gridHelper args={[9, 18, "#2e1065", "#1e1b4b"]} />
        {positions.map((p, i) => {
          const x = ((i % cols) - (cols - 1) / 2) * 2.8;
          const z = (Math.floor(i / cols) - (Math.ceil(positions.length / cols) - 1) / 2) * 2.8;
          const w = 0.5 + Math.sqrt(p.weight_pct) * 0.2;
          const h = 0.25 + p.volatility_pct / 25;
          const risky = p.risk === "high";
          const peak = risky ? 0.6 + p.weight_pct / 25 : 0;
          return (
            <Float key={p.symbol} speed={1.5} floatIntensity={0.4} rotationIntensity={0}>
              <group position={[x, 0.3, z]}>
                <mesh position={[0, h / 2, 0]}>
                  <boxGeometry args={[w, h, w]} />
                  <meshStandardMaterial color={risky ? "#3b0d1a" : "#0f2a2a"} emissive={risky ? "#FB7185" : "#6EE7B7"} emissiveIntensity={0.35} roughness={0.35} metalness={0.4} />
                </mesh>
                {risky && (
                  <mesh position={[0, h + peak / 2, 0]}>
                    <coneGeometry args={[w * 0.45, peak, 4]} />
                    <meshStandardMaterial color="#FB7185" emissive="#FB7185" emissiveIntensity={1.1} flatShading />
                  </mesh>
                )}
                <Label text={`${p.symbol} · ${p.weight_pct.toFixed(0)}%`} color={risky ? "#FDA4AF" : "#A7F3D0"} position={[0, h + peak + 0.35, 0]} size={0.32} />
              </group>
            </Float>
          );
        })}
      </group>
    </>
  );
}
