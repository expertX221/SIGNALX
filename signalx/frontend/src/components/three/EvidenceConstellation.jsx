import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Label } from "./Label";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { lerp } from "./util";

export const QUALITY_COLORS = { high: "#6EE7B7", medium: "#22D3EE", low: "#FB7185" };

export default function EvidenceConstellation({ claims = [], sources = [], active, onSelect }) {
  const g = useRef();
  const layout = useMemo(() => {
    const cp = {};
    claims.forEach((c, i) => { cp[c.id] = new THREE.Vector3(-2.3, 1.5 - (i * 3) / Math.max(claims.length - 1, 1), Math.sin(i) * 0.4); });
    const sp = {};
    sources.forEach((s, i) => {
      const a = (i / sources.length) * Math.PI * 1.6 - Math.PI * 0.8;
      sp[s.id] = new THREE.Vector3(1.2 + Math.cos(a) * 1.3, Math.sin(a) * 1.9, Math.sin(i * 2.1) * 1.1);
    });
    return { cp, sp };
  }, [claims, sources]);

  const { dim, bright } = useMemo(() => {
    const d = [], b = [];
    claims.forEach((c) => c.sources.forEach((sid) => {
      const p = layout.cp[c.id], q = layout.sp[sid];
      if (!p || !q) return;
      const hot = active && (active === c.id || active === sid);
      (hot ? b : d).push(p.x, p.y, p.z, q.x, q.y, q.z);
    }));
    return { dim: new Float32Array(d), bright: new Float32Array(b) };
  }, [claims, layout, active]);

  useFrame(() => {
    g.current.rotation.y = lerp(g.current.rotation.y, pointer.x * 0.35, 0.04);
    g.current.rotation.x = lerp(g.current.rotation.x, -pointer.y * 0.2, 0.04);
  });

  const node = (id, pos, color, label, geo) => {
    const on = active === id;
    return (
      <group key={id} position={pos}>
        <mesh
          scale={on ? 1.6 : 1}
          onClick={(e) => { e.stopPropagation(); onSelect(id); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { document.body.style.cursor = ""; }}
        >
          {geo}
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={on ? 2 : 0.7} flatShading />
        </mesh>
        <Label text={label} color={color} position={[0, 0.32, 0]} size={0.22} />
      </group>
    );
  };

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 4, 6]} intensity={50} color="#ffffff" />
      <group ref={g}>
        <lineSegments key={`d${dim.length}`}>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[dim, 3]} /></bufferGeometry>
          <lineBasicMaterial color="#8B5CF6" transparent opacity={0.25} />
        </lineSegments>
        <lineSegments key={`b${bright.length}-${active}`}>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[bright, 3]} /></bufferGeometry>
          <lineBasicMaterial color="#22D3EE" />
        </lineSegments>
        {claims.map((c, i) => node(c.id, layout.cp[c.id], "#A78BFA", `C${i + 1}`, <octahedronGeometry args={[0.16, 0]} />))}
        {sources.map((s, i) => node(s.id, layout.sp[s.id], QUALITY_COLORS[s.quality] || "#fff", `S${i + 1}`, <sphereGeometry args={[0.13, 20, 20]} />))}
      </group>
    </>
  );
}
