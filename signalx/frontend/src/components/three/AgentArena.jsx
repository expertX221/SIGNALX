import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Label } from "./Label";
import * as THREE from "three";
import { lerp } from "./util";

export const AGENT_COLORS = { bull: "#6EE7B7", bear: "#FB7185", neutral: "#CBD5E1", threat: "#FBBF24", judge: "#A78BFA" };

export default function AgentArena({ agents = [], active, onSelect }) {
  const vw = useThree((s) => s.viewport.width);
  const nodes = useRef([]);
  const core = useRef();
  const lines = useRef();
  const speed = useRef(1);
  const orbit = useMemo(() => agents.map((a, i) => ({ r: a.id === "judge" ? 1.7 : 2.7, tilt: (i - 2) * 0.28, phase: (i / agents.length) * Math.PI * 2, sp: a.id === "judge" ? 0.35 : 0.18 })), [agents]);
  const linePos = useMemo(() => new Float32Array(Math.max(agents.length, 1) * 6), [agents.length]);

  useFrame(({ clock }, dt) => {
    speed.current = lerp(speed.current, active ? 0.25 : 1, 0.05);
    const t = clock.elapsedTime;
    core.current.rotation.y += dt * 0.5;
    core.current.rotation.x += dt * 0.2;
    nodes.current.forEach((n, i) => {
      if (!n) return;
      const o = orbit[i];
      o.phase += dt * o.sp * speed.current;
      const x = Math.cos(o.phase) * o.r, z = Math.sin(o.phase) * o.r;
      n.position.set(x, Math.sin(o.phase) * o.tilt * o.r + Math.sin(t + i) * 0.08, z);
      const on = agents[i]?.id === active;
      n.scale.setScalar(lerp(n.scale.x, on ? 1.6 : 1, 0.12));
      linePos.set([0, 0, 0, n.position.x, n.position.y, n.position.z], i * 6);
    });
    if (lines.current) lines.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 0, 0]} intensity={25} color="#22D3EE" />
      <pointLight position={[4, 5, 6]} intensity={50} color="#ffffff" />
      <group scale={Math.min(1, vw / 7)}>
      <group ref={core}>
        <mesh>
          <icosahedronGeometry args={[0.65, 1]} />
          <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.7} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.38, 32, 32]} />
          <meshStandardMaterial color="#0b1020" emissive="#22D3EE" emissiveIntensity={1.4} />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.7, 0.006, 6, 160]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.12} />
      </mesh>
      <lineSegments ref={lines}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePos, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#8B5CF6" transparent opacity={0.35} />
      </lineSegments>
      {agents.map((a, i) => {
        const c = AGENT_COLORS[a.id] || "#ffffff";
        const on = a.id === active;
        return (
          <group key={a.id} ref={(el) => (nodes.current[i] = el)}>
            <mesh
              onClick={(e) => { e.stopPropagation(); onSelect(a.id); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = ""; }}
            >
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={on ? 1.8 : 0.6} flatShading />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.42, 24, 24]} />
              <meshBasicMaterial color={c} transparent opacity={on ? 0.14 : 0.04} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
            <Label text={a.name} color={c} position={[0, 0.5, 0]} />
          </group>
        );
      })}
      </group>
    </>
  );
}
