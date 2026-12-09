import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";

export const SceneCanvas = ({ children, className = "", camera = { position: [0, 0, 7], fov: 45 }, testid }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "250px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} data-testid={testid}>
      {visible && (
        <Canvas dpr={[1, 1.6]} camera={camera} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} style={{ touchAction: "pan-y" }}>
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      )}
    </div>
  );
};
