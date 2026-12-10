import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";
import { dotTexture, lerp } from "./util";

function SignalField() {
  const ref = useRef();
  const small = useThree((s) => s.size.width) < 700;
  const cols = small ? 90 : 160;
  const rows = small ? 50 : 72;
  const focus = useRef({ x: 0, z: 0 });

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(cols * rows * 3);
    const colors = new Float32Array(cols * rows * 3);
    const a = new THREE.Color("#FB7185"), b = new THREE.Color("#22D3EE"), c = new THREE.Color("#34F5A6");
    const tmp = new THREE.Color();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const u = q / (cols - 1);
        positions.set([(u - 0.5) * 18, 0, (r / (rows - 1) - 0.5) * 9], i * 3);
        if (u < 0.5) tmp.copy(a).lerp(b, u * 2);
        else tmp.copy(b).lerp(c, (u - 0.5) * 2);
        colors.set([tmp.r, tmp.g, tmp.b], i * 3);
        i++;
      }
    }
    return { positions, colors };
  }, [cols, rows]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const f = focus.current;
    f.x = lerp(f.x, pointer.x * 8, 0.06);
    f.z = lerp(f.z, -pointer.y * 4, 0.06);
    const p = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], z = p[i + 2];
      const dx = x - f.x, dz = z - f.z;
      const d = Math.sqrt(dx * dx + dz * dz);
      const chaos = x < 0 ? (-x / 9) * 0.55 : 0;
      const noise = Math.sin(x * 3.1 + t * 2.1) * Math.cos(z * 2.7 - t * 1.7) * chaos;
      p[i + 1] = Math.sin(x * 0.55 + t * 1.2) * 0.5 * Math.cos(z * 0.3) + noise + Math.exp(-d * 0.55) * Math.sin(d * 2.6 - t * 4.5) * 0.8;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} rotation={[0.55, 0, 0]} position={[0, -1.6, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.075} map={dotTexture()} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function SignalCore() {
  const ref = useRef();
  const vw = useThree((s) => s.viewport.width);
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.25;
    ref.current.rotation.x = lerp(ref.current.rotation.x, pointer.y * 0.5, 0.05);
  });
  return (
    <Float speed={1.6} floatIntensity={1.2} rotationIntensity={0.6}>
      <group ref={ref} position={vw > 8 ? [vw * 0.28, 1.1, -1] : [1.3, 3.4, -2]} scale={vw > 8 ? 1 : 0.55}>
        <mesh>
          <icosahedronGeometry args={[1.1, 16]} />
          <MeshDistortMaterial color="#0b1a2a" emissive="#22D3EE" emissiveIntensity={0.35} roughness={0.15} metalness={0.8} distort={0.45} speed={2.2} />
        </mesh>
        <mesh scale={1.45}>
          <icosahedronGeometry args={[1.1, 1]} />
          <meshBasicMaterial color="#34F5A6" wireframe transparent opacity={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[2.1, 0.012, 8, 160]} />
          <meshBasicMaterial color="#A78BFA" transparent opacity={0.7} />
        </mesh>
      </group>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 4, 4]} intensity={40} color="#34F5A6" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#FB7185" />
      <SignalField />
      <SignalCore />
    </>
  );
}
