import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

interface GlobeSceneProps {
  coordinates: [number, number];
  activeLabel: string;
  activeFlag: string;
}

const GLOBE_RADIUS = 1.48;
const MARKER_RADIUS = 1.5;
const GLOBE_FILL_FRACTION = 0.88;
const CAMERA_FOV_DEG = 38;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Compute quaternion that rotates `lat, lng` surface normal directly toward +Z (camera),
 * keeping North (+Y) upright as closely as possible.
 */
function getTargetQuaternionForLatLng(lat: number, lng: number): THREE.Quaternion {
  const zAxis = latLngToVector3(lat, lng, 1).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const xAxis = new THREE.Vector3().crossVectors(worldUp, zAxis);
  if (xAxis.lengthSq() < 1e-6) {
    xAxis.set(1, 0, 0);
  } else {
    xAxis.normalize();
  }
  const yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
  const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  return new THREE.Quaternion().setFromRotationMatrix(basis).invert();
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

function createCircleDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const r = size / 2;
    const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.7, "rgba(255,255,255,0.95)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(r, r, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function ResponsiveGlobeCamera({
  wrapperRef,
}: {
  wrapperRef: React.RefObject<HTMLDivElement>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    const el = wrapperRef.current;
    const persp = camera as THREE.PerspectiveCamera;
    if (!el || !persp.isPerspectiveCamera) return;

    const updateCamera = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (width <= 0 || height <= 0) return;

      const aspect = width / height;
      const fovRad = THREE.MathUtils.degToRad(CAMERA_FOV_DEG);
      const halfTanV = Math.tan(fovRad / 2);
      const limitingHalfTan = aspect < 1 ? halfTanV * aspect : halfTanV;
      const halfAngle = Math.atan(limitingHalfTan * GLOBE_FILL_FRACTION);
      const distance = MARKER_RADIUS / Math.sin(halfAngle);

      persp.fov = CAMERA_FOV_DEG;
      persp.aspect = aspect;
      persp.position.set(0, 0, distance);
      persp.lookAt(0, 0, 0);
      persp.updateProjectionMatrix();
    };

    updateCamera();
    const ro = new ResizeObserver(updateCamera);
    ro.observe(el);
    return () => ro.disconnect();
  }, [camera, wrapperRef]);

  return null;
}

interface GlobeDragState {
  isDragging: boolean;
  vx: number;
  vy: number;
  lastInteractionMs: number;
}

function DottedGlobe({
  coordinates,
  dragStateRef,
  labelRef,
}: {
  coordinates: [number, number];
  dragStateRef: React.MutableRefObject<GlobeDragState>;
  labelRef: React.RefObject<HTMLDivElement>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const snapTweenRef = useRef<gsap.core.Tween | null>(null);
  const isAnimatingToCountryRef = useRef(false);
  const hasMountedRef = useRef(false);
  const reducedMotion = useReducedMotion();

  const { size } = useThree();

  // Reusable scratch objects (no per-frame allocations)
  const tmpAxisY = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpAxisX = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpWorldMarker = useMemo(() => new THREE.Vector3(), []);

  const dotTexture = useMemo(() => createCircleDotTexture(), []);

  useEffect(() => {
    return () => {
      dotTexture.dispose();
    };
  }, [dotTexture]);

  const { landPositions, oceanPositions } = useMemo(() => {
    const land: number[] = [];
    const ocean: number[] = [];
    const samples = 2400;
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

      if (isLand(lat, normalizedLng)) {
        land.push(x * GLOBE_RADIUS, y * GLOBE_RADIUS, z * GLOBE_RADIUS);
      } else if (i % 3 === 0) {
        ocean.push(x * GLOBE_RADIUS, y * GLOBE_RADIUS, z * GLOBE_RADIUS);
      }
    }

    return {
      landPositions: new Float32Array(land),
      oceanPositions: new Float32Array(ocean),
    };
  }, []);

  const markerPos = useMemo(
    () => latLngToVector3(coordinates[0], coordinates[1], MARKER_RADIUS),
    [coordinates]
  );

  // Smoothly rotate globe to selected country (1.2s, power3.inOut) when pill changes
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const targetQuat = getTargetQuaternionForLatLng(coordinates[0], coordinates[1]);

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      group.quaternion.copy(targetQuat);
      return;
    }

    snapTweenRef.current?.kill();
    const startQuat = group.quaternion.clone();
    const progress = { t: 0 };
    isAnimatingToCountryRef.current = true;
    dragStateRef.current.vx = 0;
    dragStateRef.current.vy = 0;
    dragStateRef.current.lastInteractionMs = performance.now();

    snapTweenRef.current = gsap.to(progress, {
      t: 1,
      duration: reducedMotion ? 1.8 : 1.2,
      ease: "power3.inOut",
      onUpdate: () => {
        if (!groupRef.current) return;
        groupRef.current.quaternion.copy(startQuat).slerp(targetQuat, progress.t);
      },
      onComplete: () => {
        isAnimatingToCountryRef.current = false;
        dragStateRef.current.lastInteractionMs = performance.now();
      },
    });

    return () => {
      snapTweenRef.current?.kill();
      isAnimatingToCountryRef.current = false;
    };
  }, [coordinates, dragStateRef, reducedMotion]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const drag = dragStateRef.current;
    const clampedDelta = Math.min(delta, 0.05);

    if (drag.isDragging) {
      snapTweenRef.current?.kill();
      isAnimatingToCountryRef.current = false;
    }

    if (!isAnimatingToCountryRef.current) {
      // Apply drag delta / inertia damping around world Y and X axes
      if (Math.abs(drag.vx) > 1e-5 || Math.abs(drag.vy) > 1e-5) {
        tmpQuat.setFromAxisAngle(tmpAxisY, drag.vx);
        group.quaternion.premultiply(tmpQuat);
        tmpQuat.setFromAxisAngle(tmpAxisX, drag.vy);
        group.quaternion.premultiply(tmpQuat);
        group.quaternion.normalize();

        if (drag.isDragging) {
          drag.vx = 0;
          drag.vy = 0;
        } else {
          const decay = Math.pow(0.92, clampedDelta * 60);
          drag.vx *= decay;
          drag.vy *= decay;
        }
      } else if (!drag.isDragging) {
        // Slow idle auto-rotation
        const idleElapsed = (performance.now() - drag.lastInteractionMs) / 1000;
        const ramp = THREE.MathUtils.clamp(idleElapsed / 0.8, 0.25, 1);
        const speed = (reducedMotion ? 0.045 : 0.16) * ramp;
        tmpQuat.setFromAxisAngle(tmpAxisY, clampedDelta * speed);
        group.quaternion.premultiply(tmpQuat).normalize();
      }
    }

    // Pulse marker ring
    if (pulseRef.current) {
      const pulseSpeed = reducedMotion ? 1 : 3;
      const s = 1 + Math.sin(state.clock.elapsedTime * pulseSpeed) * 0.28;
      pulseRef.current.scale.setScalar(s);
    }

    // Project 3D country point to screen coordinates & hide when behind the globe
    if (labelRef.current) {
      tmpWorldMarker.copy(markerPos).applyQuaternion(group.quaternion);
      const visibility = THREE.MathUtils.clamp((tmpWorldMarker.z - 0.12) / 0.42, 0, 1);
      tmpWorldMarker.project(state.camera);
      const px = (tmpWorldMarker.x * 0.5 + 0.5) * size.width;
      const py = (-tmpWorldMarker.y * 0.5 + 0.5) * size.height;

      labelRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -135%)`;
      labelRef.current.style.opacity = visibility.toFixed(3);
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
          opacity={0.94}
        />
      </mesh>

      {/* Atmospheric outer rim */}
      <mesh>
        <sphereGeometry args={[1.49, 48, 48]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.045}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Round Fibonacci land dots */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={landPositions.length / 3}
            array={landPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.052}
          map={dotTexture}
          alphaTest={0.05}
          color="#e4e4e7"
          transparent
          opacity={0.84}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Sparse round ocean dots */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={oceanPositions.length / 3}
            array={oceanPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.032}
          map={dotTexture}
          alphaTest={0.05}
          color="#71717a"
          transparent
          opacity={0.38}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Active city marker dot + pulse ring */}
      <group position={markerPos}>
        <mesh>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const isVisible = useSceneVisible();
  const [isDragging, setIsDragging] = useState(false);

  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const dragStateRef = useRef<GlobeDragState>({
    isDragging: false,
    vx: 0,
    vy: 0,
    lastInteractionMs: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    dragStateRef.current.isDragging = true;
    dragStateRef.current.vx = 0;
    dragStateRef.current.vy = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging || !lastPointerRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    const sensitivity = 0.0085;
    dragStateRef.current.vx = dx * sensitivity;
    dragStateRef.current.vy = dy * sensitivity;
    dragStateRef.current.lastInteractionMs = performance.now();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current.isDragging = false;
    dragStateRef.current.lastInteractionMs = performance.now();
    lastPointerRef.current = null;
    setIsDragging(false);
  };

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label={`Interactive 3D dotted globe focused on ${activeLabel}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      style={{ touchAction: "none" }}
      className={`relative aspect-square w-full select-none overflow-visible ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Floating indicator badge pinned to active country 3D coordinates */}
      <div
        ref={labelRef}
        className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full border border-white/15 bg-black/80 px-2.5 py-0.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-md transition-opacity duration-150 will-change-transform"
        style={{ opacity: 0 }}
      >
        <span className="mr-1">{activeFlag}</span>
        <span>{activeLabel}</span>
      </div>

      <Canvas
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.2], fov: CAMERA_FOV_DEG }}
        gl={{ antialias: true, alpha: true }}
      >
        <ResponsiveGlobeCamera wrapperRef={wrapperRef} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 3, 4]} intensity={1.2} />
        <DottedGlobe
          coordinates={coordinates}
          dragStateRef={dragStateRef}
          labelRef={labelRef}
        />
      </Canvas>
    </div>
  );
}
