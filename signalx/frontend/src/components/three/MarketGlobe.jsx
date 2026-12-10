import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { dotTexture, fibPoints, lerp, toBuffer } from "./util";

const R = 2;
const D = Math.PI / 180;
const Y = new THREE.Vector3(0, 1, 0);
export const REGION_COLORS = { India: "#6EE7B7", Americas: "#22D3EE", Europe: "#A78BFA", "Asia-Pacific": "#F0ABFC" };

const ll = (lat, lon, r) => {
  const phi = (90 - lat) * D, th = (lon + 180) * D;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

function Hub({ m, active, onRegion }) {
  const ring = useRef();
  const { pos, quat } = useMemo(() => {
    const pos = ll(m.lat, m.lon, R);
    return { pos, quat: new THREE.Quaternion().setFromUnitVectors(Y, pos.clone().normalize()) };
  }, [m]);
  const color = REGION_COLORS[m.region] || "#ffffff";
  const h = active ? 0.7 : 0.35;
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const s = 1 + ((clock.elapsedTime * 0.8) % 1) * 1.6;
    ring.current.scale.setScalar(s);
    ring.current.material.opacity = active ? 1 - (s - 1) / 1.6 : 0;
  });
  return (
    <group position={pos} quaternion={quat}>
      <mesh
        position={[0, h / 2, 0]}
        onClick={(e) => { e.stopPropagation(); onRegion(m.region); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <cylinderGeometry args={[0.04, 0.04, h, 8]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 1 : 0.6} />
      </mesh>
      <mesh position={[0, h, 0]}>
        <sphereGeometry args={[active ? 0.11 : 0.08, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.08, 0.1, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function MarketGlobe({ markets = [], region, onRegion }) {
  const g = useRef();
  const [hover, setHover] = useState(false);
  const dots = useMemo(() => toBuffer(fibPoints(1400, R * 1.002)), []);
  const arcs = useMemo(() => {
    const home = markets.find((m) => m.code === "NSE");
    if (!home) return [];
    const a = ll(home.lat, home.lon, R);
    return markets.filter((m) => m.region !== "India").map((m) => {
      const b = ll(m.lat, m.lon, R);
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.45);
      return { region: m.region, pts: new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(40) };
    });
  }, [markets]);

  useFrame((_, dt) => {
    if (!hover) g.current.rotation.y += dt * 0.08;
    g.current.rotation.x = lerp(g.current.rotation.x, 0.3 + pointer.y * 0.15, 0.04);
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[5, 4, 6]} intensity={60} color="#c4b5fd" />
      <pointLight position={[-6, -2, -2]} intensity={40} color="#22D3EE" />
      <group ref={g} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
        <mesh>
          <sphereGeometry args={[R, 64, 64]} />
          <meshPhysicalMaterial color="#1b1442" emissive="#1e1b4b" emissiveIntensity={0.6} roughness={0.1} metalness={0.3} clearcoat={1} transparent opacity={0.8} />
        </mesh>
        <mesh scale={1.07}>
          <sphereGeometry args={[R, 48, 48]} />
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.18} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
        </mesh>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[dots, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.035} color="#a5b4fc" map={dotTexture()} transparent opacity={0.6} depthWrite={false} />
        </points>
        {arcs.map((a, i) => (
          <Line key={i} points={a.pts} color={REGION_COLORS[a.region]} lineWidth={1} transparent opacity={!region || region === a.region || region === "India" ? 0.45 : 0.08} />
        ))}
        {markets.map((m) => <Hub key={m.code} m={m} active={region === m.region} onRegion={onRegion} />)}
      </group>
    </>
  );
}
