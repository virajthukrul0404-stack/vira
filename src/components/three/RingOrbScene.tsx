import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

function WobbleRing({
  pointer,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useReducedMotion();

  const geometry = useMemo(() => new THREE.TorusGeometry(1.15, 0.085, 32, 140), []);
  const basePositions = useMemo(() => {
    const arr = geometry.attributes.position.array as Float32Array;
    return new Float32Array(arr);
  }, [geometry]);

  // Vertex colors for blue -> indigo -> purple -> cyan rim glow
  useMemo(() => {
    const count = geometry.attributes.position.count;
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color("#38bdf8");
    const c2 = new THREE.Color("#6366f1");
    const c3 = new THREE.Color("#c084fc");

    for (let i = 0; i < count; i++) {
      const x = basePositions[i * 3];
      const y = basePositions[i * 3 + 1];
      const angle = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2);
      const col = new THREE.Color();
      if (angle < 0.5) {
        col.lerpColors(c1, c2, angle * 2);
      } else {
        col.lerpColors(c2, c3, (angle - 0.5) * 2);
      }
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }, [geometry, basePositions]);

  useFrame((state) => {
    if (!meshRef.current) return;
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const posAttr = geometry.attributes.position;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < arr.length; i += 3) {
      const bx = basePositions[i];
      const by = basePositions[i + 1];
      const bz = basePositions[i + 2];
      const angle = Math.atan2(by, bx);

      const wobble =
        Math.sin(angle * 4 + t * 2.1) * 0.065 +
        Math.cos(angle * 6 - t * 1.6) * 0.04;

      arr[i] = bx * (1 + wobble);
      arr[i + 1] = by * (1 + wobble);
      arr[i + 2] = bz + Math.sin(angle * 3 + t * 1.8) * 0.05;
    }

    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    meshRef.current.rotation.z += 0.004;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      pointer.current.y * 0.35,
      0.06
    );
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      pointer.current.x * 0.35,
      0.06
    );
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        vertexColors
        emissive="#6366f1"
        emissiveIntensity={0.95}
        roughness={0.2}
        metalness={0.4}
      />
    </mesh>
  );
}

export default function RingOrbScene() {
  const pointer = useRef({ x: 0, y: 0 });
  const isVisible = useSceneVisible();

  return (
    <div
      className="relative h-full w-full"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointer.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      onMouseLeave={() => {
        pointer.current = { x: 0, y: 0 };
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.38)_0%,rgba(56,189,248,0.18)_45%,transparent_70%)] blur-xl"
      />
      <Canvas
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 3.6], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[2, 2, 3]} intensity={2.5} color="#a855f7" />
        <pointLight position={[-2, -2, 3]} intensity={2} color="#38bdf8" />
        <WobbleRing pointer={pointer} />
      </Canvas>
    </div>
  );
}
