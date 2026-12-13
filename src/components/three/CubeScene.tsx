import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

function SegmentedCube({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useReducedMotion();

  // Build a 3x3x3 segmented dark glossy cube with glowing white edge accents on seams
  const subCubes = useMemo(() => {
    const coords: [number, number, number][] = [];
    const offset = 0.44;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          coords.push([x * offset, y * offset, z * offset]);
        }
      }
    }
    return coords;
  }, []);

  const boxGeom = useMemo(() => new THREE.BoxGeometry(0.41, 0.41, 0.41), []);
  const edgeGeom = useMemo(() => new THREE.EdgesGeometry(boxGeom), [boxGeom]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      groupRef.current.rotation.y += delta * 0.35;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.48 + pointer.current.y * 0.35,
        0.06
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -0.25 + pointer.current.x * 0.25,
        0.06
      );
    }
  });

  return (
    <group ref={groupRef} rotation={[0.48, 0.65, -0.25]} scale={1.08}>
      {subCubes.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh geometry={boxGeom}>
            <meshStandardMaterial
              color="#070709"
              roughness={0.22}
              metalness={0.85}
            />
          </mesh>
          <lineSegments geometry={edgeGeom}>
            <lineBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.28}
            />
          </lineSegments>
        </group>
      ))}
      {/* Subtle bright specular core light inside gaps */}
      <pointLight position={[0, 0, 0]} intensity={2.2} distance={3} color="#ffffff" />
    </group>
  );
}

export default function CubeScene() {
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
        camera={{ position: [0, 0, 4.1], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[3, 4, 4]} intensity={3.2} color="#ffffff" />
        <directionalLight position={[-3, -2, 2]} intensity={0.8} color="#a1a1aa" />
        <SegmentedCube pointer={pointer} />
      </Canvas>
    </div>
  );
}
