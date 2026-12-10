import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Label } from "./Label";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { lerp } from "./util";

export const SCEN_COLORS = { bull: "#6EE7B7", base: "#22D3EE", bear: "#FB7185" };
const PER = 36;

function Path({ s, y, z }) {
  const dots = useRef([]);
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3, 0, 0), new THREE.Vector3(-1.2, y * 0.15, z * 0.5), new THREE.Vector3(1, y * 0.65, z), new THREE.Vector3(3, y, z),
  ]), [y, z]);
  const color = SCEN_COLORS[s.id] || "#fff";
  const r = 0.015 + (s.probability / 100) * 0.07;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    dots.current.forEach((d, i) => d && d.position.copy(curve.getPoint((i / PER + t * 0.08) % 1)));
  });
  const end = curve.getPoint(1);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 120, r, 10, false]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} transparent opacity={0.85} />
      </mesh>
      {Array.from({ length: PER }, (_, i) => (
        <mesh key={i} ref={(el) => (dots.current[i] = el)}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
        </mesh>
      ))}
      <mesh position={end}>
        <sphereGeometry args={[0.12, 20, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
      </mesh>
      <Label text={`${s.label} · ${s.probability}%`} color={color} position={[end.x - 0.2, end.y + 0.35, end.z]} size={0.3} />
    </group>
  );
}

export default function ScenarioPaths({ scenarios = [] }) {
  const g = useRef();
  const vw = useThree((s) => s.viewport.width);
  const max = Math.max(...scenarios.map((s) => Math.abs(s.change)), 1);
  useFrame(() => {
    g.current.rotation.y = lerp(g.current.rotation.y, -0.25 + pointer.x * 0.3, 0.04);
    g.current.rotation.x = lerp(g.current.rotation.x, 0.15 - pointer.y * 0.1, 0.04);
  });
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 4, 6]} intensity={50} color="#ffffff" />
      <group ref={g} scale={Math.min(1, vw / 7.5)}>
        <mesh position={[-3, 0, 0]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshStandardMaterial color="#ffffff" emissive="#A78BFA" emissiveIntensity={1.5} />
        </mesh>
        <Label text="Now" color="#e4e4e7" position={[-3, -0.4, 0]} size={0.26} />
        <gridHelper args={[8, 16, "#2e1065", "#1e1b4b"]} position={[0, -2, 0]} />
        {scenarios.map((s, i) => <Path key={s.id} s={s} y={(s.change / max) * 1.7} z={(i - 1) * 0.7} />)}
      </group>
    </>
  );
}
