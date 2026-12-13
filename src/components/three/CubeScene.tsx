import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

const CUBIE_OFFSET = 0.44;
const CUBIE_SIZE = 0.436;
const HALF_SIDE = CUBIE_OFFSET + CUBIE_SIZE / 2; // 0.658
const CORE_SIZE = HALF_SIDE * 2 - 0.016; // Solid inner core inset 0.008 per side (no gaps, no z-fighting)
const BOUNDING_RADIUS = HALF_SIDE * Math.sqrt(3); // ~1.1397
const PADDED_RADIUS = BOUNDING_RADIUS * 1.15; // 15% padding around bounding sphere
const CAMERA_FOV_DEG = 36;
const AUTO_ROTATE_RESUME_DELAY_S = 1.5;

function ResponsiveCubeCamera({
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
      const halfAngle = Math.atan(limitingHalfTan);
      const distance = PADDED_RADIUS / Math.sin(halfAngle);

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

interface CubeInteractionState {
  isDragging: boolean;
  isHovering: boolean;
  hoverX: number;
  hoverY: number;
  vx: number;
  vy: number;
  lastInteractionMs: number;
}

function SegmentedCube({
  interactionRef,
}: {
  interactionRef: React.MutableRefObject<CubeInteractionState>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const reducedMotion = useReducedMotion();

  const baseQuatRef = useRef(
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.48, 0.65, -0.25))
  );
  const leanQuatRef = useRef(new THREE.Quaternion());
  const targetLeanQuatRef = useRef(new THREE.Quaternion());
  const leanEulerRef = useRef(new THREE.Euler());

  // Scratch vectors/quaternions to avoid allocations inside useFrame
  const axisY = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const axisX = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const idleAxis = useMemo(() => new THREE.Vector3(0.22, 1, 0.12).normalize(), []);
  const deltaQuat = useMemo(() => new THREE.Quaternion(), []);

  // Build outer 26 cubies (center is filled by the solid opaque core)
  const subCubes = useMemo(() => {
    const coords: [number, number, number][] = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          coords.push([x * CUBIE_OFFSET, y * CUBIE_OFFSET, z * CUBIE_OFFSET]);
        }
      }
    }
    return coords;
  }, []);

  const coreGeom = useMemo(() => new THREE.BoxGeometry(CORE_SIZE, CORE_SIZE, CORE_SIZE), []);
  const boxGeom = useMemo(() => new THREE.BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE), []);
  const edgeGeom = useMemo(() => new THREE.EdgesGeometry(boxGeom), [boxGeom]);

  useEffect(() => {
    return () => {
      coreGeom.dispose();
      boxGeom.dispose();
      edgeGeom.dispose();
    };
  }, [coreGeom, boxGeom, edgeGeom]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const state = interactionRef.current;
    const clampedDelta = Math.min(delta, 0.05);

    // Trackball quaternion drag & inertia damping
    if (Math.abs(state.vx) > 1e-5 || Math.abs(state.vy) > 1e-5) {
      deltaQuat.setFromAxisAngle(axisY, state.vx);
      baseQuatRef.current.premultiply(deltaQuat);
      deltaQuat.setFromAxisAngle(axisX, state.vy);
      baseQuatRef.current.premultiply(deltaQuat);
      baseQuatRef.current.normalize();

      if (state.isDragging) {
        state.vx = 0;
        state.vy = 0;
      } else {
        const decay = Math.pow(0.92, clampedDelta * 60);
        state.vx *= decay;
        state.vy *= decay;
      }
    } else if (!state.isDragging) {
      // Resume slow auto-rotation ~1.5s after interaction ends
      const elapsedSinceInteraction =
        (performance.now() - state.lastInteractionMs) / 1000;
      if (elapsedSinceInteraction >= AUTO_ROTATE_RESUME_DELAY_S) {
        const ramp = THREE.MathUtils.clamp(
          (elapsedSinceInteraction - AUTO_ROTATE_RESUME_DELAY_S) / 0.6,
          0,
          1
        );
        const speed = (reducedMotion ? 0.08 : 0.34) * ramp;
        deltaQuat.setFromAxisAngle(idleAxis, clampedDelta * speed);
        baseQuatRef.current.premultiply(deltaQuat).normalize();
      }
    }

    // Hover lean toward cursor (in camera space)
    const targetLeanX = state.isHovering && !state.isDragging ? state.hoverY * 0.24 : 0;
    const targetLeanY = state.isHovering && !state.isDragging ? state.hoverX * 0.24 : 0;
    leanEulerRef.current.set(targetLeanX, targetLeanY, 0);
    targetLeanQuatRef.current.setFromEuler(leanEulerRef.current);
    leanQuatRef.current.slerp(
      targetLeanQuatRef.current,
      THREE.MathUtils.clamp(clampedDelta * 8, 0, 1)
    );

    root.quaternion.copy(leanQuatRef.current).multiply(baseQuatRef.current);
  });

  return (
    <group ref={rootRef}>
      {/* Solid opaque inner core prevents any see-through gaps between cubies */}
      <mesh geometry={coreGeom}>
        <meshBasicMaterial color="#040406" />
      </mesh>

      {subCubes.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh geometry={boxGeom}>
            <meshStandardMaterial
              color="#070709"
              roughness={0.22}
              metalness={0.85}
            />
          </mesh>
          <lineSegments geometry={edgeGeom} scale={1.003}>
            <lineBasicMaterial color="#ffffff" transparent opacity={0.34} />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}

export default function CubeScene() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isVisible = useSceneVisible();
  const [isDragging, setIsDragging] = useState(false);

  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const interactionRef = useRef<CubeInteractionState>({
    isDragging: false,
    isHovering: false,
    hoverX: 0,
    hoverY: 0,
    vx: 0,
    vy: 0,
    lastInteractionMs: -AUTO_ROTATE_RESUME_DELAY_S * 1000,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    interactionRef.current.isDragging = true;
    interactionRef.current.vx = 0;
    interactionRef.current.vy = 0;
    interactionRef.current.lastInteractionMs = performance.now();
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    interactionRef.current.isHovering = e.pointerType !== "touch";
    interactionRef.current.hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    interactionRef.current.hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (!interactionRef.current.isDragging || !lastPointerRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    const sensitivity = 0.011;
    interactionRef.current.vx = dx * sensitivity;
    interactionRef.current.vy = dy * sensitivity;
    interactionRef.current.lastInteractionMs = performance.now();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactionRef.current.isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    interactionRef.current.isDragging = false;
    interactionRef.current.lastInteractionMs = performance.now();
    lastPointerRef.current = null;
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    interactionRef.current.isHovering = false;
    interactionRef.current.hoverX = 0;
    interactionRef.current.hoverY = 0;
  };

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label="Interactive 3D 3x3 cube — drag to rotate in 360 degrees"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={handlePointerLeave}
      style={{ touchAction: "pan-y" }}
      className={`relative aspect-square w-full select-none overflow-visible ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <Canvas
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.3], fov: CAMERA_FOV_DEG }}
        gl={{ antialias: true, alpha: true }}
      >
        <ResponsiveCubeCamera wrapperRef={wrapperRef} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 4]} intensity={3.2} color="#ffffff" />
        <directionalLight position={[-3, -2, 2]} intensity={0.95} color="#a1a1aa" />
        <SegmentedCube interactionRef={interactionRef} />
      </Canvas>
    </div>
  );
}
