import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

interface GlobeSceneProps {
  coordinates: [number, number];
  activeLabel: string;
  activeFlag: string;
}

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Approximate continent bounding boxes to give an authentic dotted world map look
function isLand(lat: number, lng: number): boolean {
  // North America
  if (lat > 18 && lat < 70 && lng > -165 && lng < -55) return true;
  // South America
  if (lat > -55 && lat < 12 && lng > -82 && lng < -35) return true;
  // Europe
  if (lat > 36 && lat < 70 && lng > -10 && lng < 40) return true;
  // Africa
  if (lat > -35 && lat < 36 && lng > -18 && lng < 52) return true;
  // Asia + India
  if (lat > 8 && lat < 72 && lng > 40 && lng < 145) return true;
  // Australia
  if (lat > -40 && lat < -11 && lng > 113 && lng < 154) return true;
  return false;
}

function DottedGlobe({
  coordinates,
  pointer,
}: {
  coordinates: [number, number];
  pointer: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useReducedMotion();

  const { landPositions, oceanPositions } = useMemo(() => {
    const land: number[] = [];
    const ocean: number[] = [];
    const samples = 2200;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < samples; i++) {
      const y = 1 - (i / (samples - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      const lat = Math.asin(y) * (180 / Math.PI);
      const lng = Math.atan2(z, -x) * (180 / Math.PI) - 180;
      const normalizedLng = ((lng + 540) % 360) - 180;

      const radius = 1.48;
      if (isLand(lat, normalizedLng)) {
        land.push(x * radius, y * radius, z * radius);
      } else if (i % 3 === 0) {
        ocean.push(x * radius, y * radius, z * radius);
      }
    }

    return {
      landPositions: new Float32Array(land),
      oceanPositions: new Float32Array(ocean),
    };
  }, []);

  const markerPos = useMemo(
    () => latLngToVector3(coordinates[0], coordinates[1], 1.5),
    [coordinates]
  );

  // Target rotation to face selected coordinates toward camera
  const targetRotation = useMemo(() => {
    const [lat, lng] = coordinates;
    const rotY = -((lng + 90) * (Math.PI / 180));
    const rotX = (lat * Math.PI) / 180 * 0.65;
    return { x: rotX, y: rotY };
  }, [coordinates]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const lerpSpeed = reducedMotion ? 1 : 0.05;
    const idleY = reducedMotion ? 0 : state.clock.elapsedTime * 0.18;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotation.y + idleY + pointer.current.x * 0.28,
      lerpSpeed
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotation.x + pointer.current.y * 0.18,
      lerpSpeed
    );

    if (pulseRef.current && !reducedMotion) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.28;
      pulseRef.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Subtle dark inner sphere */}
      <mesh>
        <sphereGeometry args={[1.45, 48, 48]} />
        <meshStandardMaterial
          color="#070709"
          roughness={0.85}
          metalness={0.2}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Atmospheric outer rim */}
      <mesh>
        <sphereGeometry args={[1.49, 48, 48]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.04}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Land dots */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={landPositions.length / 3}
            array={landPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.028} color="#d4d4d8" transparent opacity={0.78} sizeAttenuation />
      </points>

      {/* Sparse ocean dots */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={oceanPositions.length / 3}
            array={oceanPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.016} color="#52525b" transparent opacity={0.35} sizeAttenuation />
      </points>

      {/* Active city marker dot + pulse ring */}
      <group position={markerPos}>
        <mesh>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.28} />
        </mesh>
      </group>
    </group>
  );
}

export default function GlobeScene({
  coordinates,
  activeLabel,
  activeFlag,
}: GlobeSceneProps) {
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
      {/* Floating indicator badge */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-8 rounded-full border border-white/15 bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-md">
        <span className="mr-1">{activeFlag}</span>
        <span>{activeLabel}</span>
      </div>

      <Canvas
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 3.8], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 3, 4]} intensity={1.2} />
        <DottedGlobe coordinates={coordinates} pointer={pointer} />
      </Canvas>
    </div>
  );
}
