import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

function ChromeMorphBlob({
  pointer,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useReducedMotion();

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.35, 5), []);
  const basePositions = useMemo(() => {
    const pos = geometry.attributes.position.array as Float32Array;
    return new Float32Array(pos);
  }, [geometry]);

  useFrame((state) => {
    if (!meshRef.current) return;
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const posAttr = geometry.attributes.position;
    const arr = posAttr.array as Float32Array;

    // Sculpt smooth organic ridges resembling a dark chrome bloom
    for (let i = 0; i < arr.length; i += 3) {
      const bx = basePositions[i];
      const by = basePositions[i + 1];
      const bz = basePositions[i + 2];

      const wave =
        Math.sin(bx * 2.7 + t * 0.9) *
        Math.cos(by * 2.5 - t * 0.7) *
        Math.sin(bz * 2.9 + t * 0.8);
      const ripple = Math.sin((bx + by + bz) * 3.4 - t * 1.1) * 0.14;
      const scale = 1 + wave * 0.28 + ripple;

      arr[i] = bx * scale;
      arr[i + 1] = by * scale;
      arr[i + 2] = bz * scale;
    }

    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    meshRef.current.rotation.y += 0.0045;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      pointer.current.y * 0.4,
      0.05
    );
    meshRef.current.rotation.z = THREE.MathUtils.lerp(
      meshRef.current.rotation.z,
      -pointer.current.x * 0.35,
      0.05
    );
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhysicalMaterial
        color="#121216"
        metalness={0.96}
        roughness={0.14}
        clearcoat={1}
        clearcoatRoughness={0.1}
        reflectivity={1}
      />
    </mesh>
  );
}

export default function MorphBlobScene() {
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
      <Canvas
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.3], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 5, 4]} intensity={3.2} color="#ffffff" />
        <directionalLight position={[-4, -3, 3]} intensity={1.8} color="#a855f7" />
        <directionalLight position={[0, -4, 2]} intensity={1.4} color="#ec4899" />
        <pointLight position={[2, 2, 3]} intensity={2} color="#e4e4e7" />
        <ChromeMorphBlob pointer={pointer} />
      </Canvas>
    </div>
  );
}
