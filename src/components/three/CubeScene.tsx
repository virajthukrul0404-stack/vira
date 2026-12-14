import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

export interface CubeSceneHandle {
  randomize: () => void;
}

export interface CubeStatusState {
  isMixing: boolean;
  isSolved: boolean;
}

interface CubeSceneProps {
  onStatusChange?: (status: CubeStatusState) => void;
}

const CUBIE_STEP = 0.44;
const CUBIE_SIZE = 0.422;
const STICKER_SIZE = 0.328;
const STICKER_DEPTH = 0.022;
const STICKER_OFFSET = CUBIE_SIZE / 2 + 0.004; // Raised slightly above cubie face
const HALF_SIDE = CUBIE_STEP + CUBIE_SIZE / 2 + 0.012; // 0.663
const BOUNDING_RADIUS = HALF_SIDE * Math.sqrt(3); // ~1.148
const PADDED_RADIUS = BOUNDING_RADIUS * 1.2; // 20% padding so melt & swirl never clip
const CAMERA_FOV_DEG = 36;
const AUTO_ROTATE_RESUME_DELAY_S = 1.5;
const MAX_THROW_DELTA_RAD = 0.16;
const THROW_WOBBLE_SPEED_THRESHOLD = 1.4; // rad/s

type AxisName = "x" | "y" | "z";
type FaceColorId = "white" | "yellow" | "red" | "orange" | "green" | "blue";

interface FaceSpec {
  id: FaceColorId;
  color: string;
  axis: AxisName;
  sign: 1 | -1;
  normal: [number, number, number];
}

// Opposites: white(+Y)/yellow(-Y), red(+Z)/orange(-Z), green(+X)/blue(-X)
const FACE_SPECS: readonly FaceSpec[] = [
  { id: "white", color: "#F2F2F2", axis: "y", sign: 1, normal: [0, 1, 0] },
  { id: "yellow", color: "#FFD500", axis: "y", sign: -1, normal: [0, -1, 0] },
  { id: "red", color: "#C41E3A", axis: "z", sign: 1, normal: [0, 0, 1] },
  { id: "orange", color: "#FF5800", axis: "z", sign: -1, normal: [0, 0, -1] },
  { id: "green", color: "#009B48", axis: "x", sign: 1, normal: [1, 0, 0] },
  { id: "blue", color: "#0046AD", axis: "x", sign: -1, normal: [-1, 0, 0] },
];

interface CubieRecord {
  group: THREE.Group;
  grid: { x: number; y: number; z: number };
  home: { x: number; y: number; z: number };
  swirlPhase: number;
  swirlSpeed: number;
  stickers: {
    mesh: THREE.Mesh;
    colorId: FaceColorId;
    localNormal: THREE.Vector3;
  }[];
}

const _snapMat = new THREE.Matrix4();
const _snapC0 = new THREE.Vector3();
const _snapC1 = new THREE.Vector3();
const _snapC2 = new THREE.Vector3();

function snapVectorToCardinalAxis(v: THREE.Vector3): THREE.Vector3 {
  const ax = Math.abs(v.x);
  const ay = Math.abs(v.y);
  const az = Math.abs(v.z);
  if (ax >= ay && ax >= az) {
    return v.set(v.x >= 0 ? 1 : -1, 0, 0);
  }
  if (ay >= ax && ay >= az) {
    return v.set(0, v.y >= 0 ? 1 : -1, 0);
  }
  return v.set(0, 0, v.z >= 0 ? 1 : -1);
}

/**
 * Snap a cubie's position to exact {-1, 0, 1} * CUBIE_STEP grid coordinates
 * and its quaternion to an exact 90-degree orthogonal basis so 100+ turns produce zero drift.
 */
function snapCubieToGrid(rec: CubieRecord): void {
  const gx = THREE.MathUtils.clamp(Math.round(rec.group.position.x / CUBIE_STEP), -1, 1);
  const gy = THREE.MathUtils.clamp(Math.round(rec.group.position.y / CUBIE_STEP), -1, 1);
  const gz = THREE.MathUtils.clamp(Math.round(rec.group.position.z / CUBIE_STEP), -1, 1);

  rec.grid.x = gx;
  rec.grid.y = gy;
  rec.grid.z = gz;
  rec.group.position.set(gx * CUBIE_STEP, gy * CUBIE_STEP, gz * CUBIE_STEP);

  _snapMat.makeRotationFromQuaternion(rec.group.quaternion);
  _snapMat.extractBasis(_snapC0, _snapC1, _snapC2);
  snapVectorToCardinalAxis(_snapC0);
  snapVectorToCardinalAxis(_snapC1);
  // Guarantee perpendicularity in case of near-tie
  if (Math.abs(_snapC0.dot(_snapC1)) > 0.5) {
    if (Math.abs(_snapC0.x) > 0.5) _snapC1.set(0, 1, 0);
    else _snapC1.set(1, 0, 0);
  }
  _snapC2.crossVectors(_snapC0, _snapC1).normalize();
  _snapMat.makeBasis(_snapC0, _snapC1, _snapC2);
  rec.group.quaternion.setFromRotationMatrix(_snapMat).normalize();
}

const _checkNormal = new THREE.Vector3();
const _faceDir = new THREE.Vector3();

function checkIsSolved(cubies: CubieRecord[]): boolean {
  for (let f = 0; f < FACE_SPECS.length; f++) {
    const spec = FACE_SPECS[f];
    _faceDir.set(spec.normal[0], spec.normal[1], spec.normal[2]);
    let faceColor: FaceColorId | null = null;
    let count = 0;

    for (let i = 0; i < cubies.length; i++) {
      const rec = cubies[i];
      if (rec.grid[spec.axis] !== spec.sign) continue;

      let matched: FaceColorId | null = null;
      for (let s = 0; s < rec.stickers.length; s++) {
        const st = rec.stickers[s];
        _checkNormal.copy(st.localNormal).applyQuaternion(rec.group.quaternion);
        if (_checkNormal.dot(_faceDir) > 0.9) {
          matched = st.colorId;
          break;
        }
      }
      if (!matched) return false;
      if (faceColor === null) {
        faceColor = matched;
      } else if (faceColor !== matched) {
        return false;
      }
      count++;
    }

    if (count !== 9) return false;
  }
  return true;
}

function createLiquidMaterial(
  options: THREE.MeshPhysicalMaterialParameters,
  uniforms: {
    uLiquid: { value: number };
    uTime: { value: number };
    uWobble: { value: number };
  },
  morphRadius: number,
  cacheKey: string
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial(options);
  mat.customProgramCacheKey = () => cacheKey;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uLiquid = uniforms.uLiquid;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWobble = uniforms.uWobble;
    shader.uniforms.uMorphRadius = { value: morphRadius };

    shader.vertexShader =
      `
      uniform float uLiquid;
      uniform float uTime;
      uniform float uWobble;
      uniform float uMorphRadius;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      `
      #include <beginnormal_vertex>
      if (uLiquid > 0.0001) {
        vec3 sphereNormal = normalize(position + vec3(0.0001));
        objectNormal = normalize(mix(objectNormal, sphereNormal, smoothstep(0.0, 1.0, uLiquid)));
      }
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
      #include <begin_vertex>
      {
        float liquidBlend = smoothstep(0.0, 1.0, uLiquid);
        float lenP = max(length(transformed), 0.0001);
        vec3 spherePos = (transformed / lenP) * uMorphRadius;
        transformed = mix(transformed, spherePos, liquidBlend);

        float wobbleAmp = uLiquid * 0.052 + uWobble * 0.024;
        if (wobbleAmp > 0.0001) {
          float n1 = sin(transformed.x * 11.5 + uTime * 5.2) * cos(transformed.y * 10.5 - uTime * 4.1);
          float n2 = cos(transformed.z * 12.0 + uTime * 4.6) * sin((transformed.x + transformed.y) * 8.5 + uTime * 3.0);
          vec3 radialDir = normalize(transformed + vec3(0.0001));
          transformed += radialDir * (n1 * 0.62 + n2 * 0.38) * wobbleAmp;
        }
      }
      `
    );
  };
  return mat;
}

function ResponsiveCubeCamera({
  wrapperRef,
}: {
  wrapperRef: React.RefObject<HTMLDivElement>;
}) {
  const { camera, invalidate } = useThree();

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
      invalidate();
    };

    updateCamera();
    const ro = new ResizeObserver(updateCamera);
    ro.observe(el);
    return () => ro.disconnect();
  }, [camera, invalidate, wrapperRef]);

  return null;
}

interface RubiksCubeSceneInnerProps {
  wrapperRef: React.RefObject<HTMLDivElement>;
  glowRef: React.RefObject<HTMLDivElement>;
  isVisible: boolean;
  reducedMotion: boolean;
  onStatusChange?: (status: CubeStatusState) => void;
  onDraggingChange: (dragging: boolean) => void;
  randomizeApiRef: React.MutableRefObject<(() => void) | null>;
}

function RubiksCubeInner({
  wrapperRef,
  glowRef,
  isVisible,
  reducedMotion,
  onStatusChange,
  onDraggingChange,
  randomizeApiRef,
}: RubiksCubeSceneInnerProps) {
  const { camera, invalidate } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const cubeClusterRef = useRef<THREE.Group>(null);
  const layerPivotRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);

  const baseQuatRef = useRef(
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.46, 0.66, -0.22))
  );
  const leanQuatRef = useRef(new THREE.Quaternion());
  const targetLeanQuatRef = useRef(new THREE.Quaternion());
  const leanEulerRef = useRef(new THREE.Euler());

  // Liquid & wobble shared uniforms
  const shaderUniforms = useMemo(
    () => ({
      uLiquid: { value: 0 },
      uTime: { value: 0 },
      uWobble: { value: 0 },
    }),
    []
  );

  // Shared geometries
  const cubieGeom = useMemo(
    () => new RoundedBoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE, 3, 0.045),
    []
  );
  const coreGeom = useMemo(() => new THREE.SphereGeometry(0.41, 16, 16), []);

  // 6 shared sticker geometries pre-oriented & offset into cubie-local space
  const stickerGeometries = useMemo(() => {
    const map = {} as Record<FaceColorId, RoundedBoxGeometry>;
    for (const spec of FACE_SPECS) {
      const g = new RoundedBoxGeometry(
        STICKER_SIZE,
        STICKER_SIZE,
        STICKER_DEPTH,
        2,
        0.012
      );
      if (spec.axis === "y") {
        g.rotateX(spec.sign === 1 ? -Math.PI / 2 : Math.PI / 2);
        g.translate(0, spec.sign * STICKER_OFFSET, 0);
      } else if (spec.axis === "x") {
        g.rotateY(spec.sign === 1 ? Math.PI / 2 : -Math.PI / 2);
        g.translate(spec.sign * STICKER_OFFSET, 0, 0);
      } else {
        if (spec.sign === -1) g.rotateY(Math.PI);
        g.translate(0, 0, spec.sign * STICKER_OFFSET);
      }
      map[spec.id] = g;
    }
    return map;
  }, []);

  // Shared materials (1 body + 6 stickers + 1 inner core)
  const bodyMaterial = useMemo(
    () =>
      createLiquidMaterial(
        {
          color: "#0A0A0A",
          roughness: 0.22,
          metalness: 0.16,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
        },
        shaderUniforms,
        0.236,
        "rubik-liquid-body"
      ),
    [shaderUniforms]
  );

  const stickerMaterials = useMemo(() => {
    const map = {} as Record<FaceColorId, THREE.MeshPhysicalMaterial>;
    for (const spec of FACE_SPECS) {
      map[spec.id] = createLiquidMaterial(
        {
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.22,
          roughness: 0.26,
          metalness: 0.05,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
        },
        shaderUniforms,
        0.246,
        `rubik-liquid-sticker-${spec.id}`
      );
    }
    return map;
  }, [shaderUniforms]);

  const coreMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#050507" }),
    []
  );

  // Build the 27 cubies and 54 exterior stickers directly into cubieRecords
  const { cubies, stickerMeshes } = useMemo(() => {
    const list: CubieRecord[] = [];
    const allStickers: THREE.Mesh[] = [];

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const group = new THREE.Group();
          group.position.set(x * CUBIE_STEP, y * CUBIE_STEP, z * CUBIE_STEP);

          const bodyMesh = new THREE.Mesh(cubieGeom, bodyMaterial);
          group.add(bodyMesh);

          const stickers: CubieRecord["stickers"] = [];
          const gridCoords = { x, y, z };

          for (const spec of FACE_SPECS) {
            if (gridCoords[spec.axis] !== spec.sign) continue;
            const stickerMesh = new THREE.Mesh(
              stickerGeometries[spec.id],
              stickerMaterials[spec.id]
            );
            const localNormal = new THREE.Vector3(
              spec.normal[0],
              spec.normal[1],
              spec.normal[2]
            );
            stickerMesh.userData = {
              isSticker: true,
              cubieIndex: list.length,
              colorId: spec.id,
              localNormal,
            };
            group.add(stickerMesh);
            allStickers.push(stickerMesh);
            stickers.push({
              mesh: stickerMesh,
              colorId: spec.id,
              localNormal,
            });
          }

          list.push({
            group,
            grid: { x, y, z },
            home: { x, y, z },
            swirlPhase: ((x + 2) * 1.7 + (y + 2) * 2.3 + (z + 2) * 3.1) % (Math.PI * 2),
            swirlSpeed: 2.2 + ((Math.abs(x) + Math.abs(y) + Math.abs(z)) % 3) * 0.55,
            stickers,
          });
        }
      }
    }

    return { cubies: list, stickerMeshes: allStickers };
  }, [bodyMaterial, cubieGeom, stickerGeometries, stickerMaterials]);

  // Mount cubies inside cubeClusterRef & dispose shared resources on unmount
  useEffect(() => {
    const cluster = cubeClusterRef.current;
    if (!cluster) return;
    for (const c of cubies) {
      cluster.add(c.group);
    }
    return () => {
      for (const c of cubies) {
        cluster.remove(c.group);
      }
    };
  }, [cubies]);

  useEffect(() => {
    return () => {
      cubieGeom.dispose();
      coreGeom.dispose();
      bodyMaterial.dispose();
      coreMaterial.dispose();
      for (const spec of FACE_SPECS) {
        stickerGeometries[spec.id].dispose();
        stickerMaterials[spec.id].dispose();
      }
    };
  }, [bodyMaterial, coreGeom, coreMaterial, cubieGeom, stickerGeometries, stickerMaterials]);

  // Scratch objects (zero allocations in useFrame / pointer handlers)
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndcVec = useMemo(() => new THREE.Vector2(), []);
  const axisY = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const axisX = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const idleAxis = useMemo(() => new THREE.Vector3(0.24, 1, 0.14).normalize(), []);
  const deltaQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpQuatInv = useMemo(() => new THREE.Quaternion(), []);
  const tmpVecA = useMemo(() => new THREE.Vector3(), []);
  const tmpVecB = useMemo(() => new THREE.Vector3(), []);
  const tmpVecC = useMemo(() => new THREE.Vector3(), []);
  const tmpVecD = useMemo(() => new THREE.Vector3(), []);
  const tmpTan1 = useMemo(() => new THREE.Vector3(), []);
  const tmpTan2 = useMemo(() => new THREE.Vector3(), []);
  const tmpAxisUnit = useMemo(() => new THREE.Vector3(), []);

  // Interaction & animation refs
  const activeTimelineRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);
  const isLockedAnimRef = useRef(false); // true during layer snap, melt, or celebration
  const isLiquidSequenceRef = useRef(false);
  const isSolvedRef = useRef(true);
  const wasUserScrambledRef = useRef(false);
  const moveHistoryRef = useRef<{ axis: AxisName; slice: number; angle: number }[]>([]);
  const tapStateRef = useRef({ count: 0, lastTapMs: 0 });

  const interactionRef = useRef({
    mode: "none" as "none" | "cube" | "layer-pending" | "layer-active",
    pointerId: -1,
    isHovering: false,
    hoverX: 0,
    hoverY: 0,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastMoveTimeMs: 0,
    vx: 0,
    vy: 0,
    lastInteractionMs: -AUTO_ROTATE_RESUME_DELAY_S * 1000,
    liquidSpinBoost: 0,
    // Layer turn state
    hitCubie: null as CubieRecord | null,
    faceNormalLocal: new THREE.Vector3(),
    hitPointWorld: new THREE.Vector3(),
    hitPointLocal: new THREE.Vector3(),
    rotAxis: "y" as AxisName,
    sliceCoord: 0,
    sliceCubies: [] as CubieRecord[],
    lockStartX: 0,
    lockStartY: 0,
    screenDirX: 1,
    screenDirY: 0,
    radPerPx: 0.015,
    currentLayerAngle: 0,
    layerVel: 0,
  });

  const emitStatus = useCallback(
    (isMixing: boolean, isSolved: boolean) => {
      onStatusChange?.({ isMixing, isSolved });
    },
    [onStatusChange]
  );

  // Instant logical scramble (16 random outer-face turns, never repeating same face twice)
  const applyLogicalScramble = useCallback(
    (moveCount = 16) => {
      const cluster = cubeClusterRef.current;
      const pivot = layerPivotRef.current;
      if (!cluster || !pivot) return;

      // Reset to solved home before scrambling so moveHistory stays compact (<= 22 moves)
      for (const rec of cubies) {
        cluster.attach(rec.group);
        rec.grid.x = rec.home.x;
        rec.grid.y = rec.home.y;
        rec.grid.z = rec.home.z;
        rec.group.position.set(
          rec.home.x * CUBIE_STEP,
          rec.home.y * CUBIE_STEP,
          rec.home.z * CUBIE_STEP
        );
        rec.group.quaternion.identity();
      }
      moveHistoryRef.current = [];

      const axes: AxisName[] = ["x", "y", "z"];
      const signs: (1 | -1)[] = [1, -1];
      const angles = [Math.PI / 2, -Math.PI / 2, Math.PI];

      let lastFaceKey = "";
      for (let m = 0; m < moveCount; m++) {
        let axis: AxisName;
        let sign: 1 | -1;
        let key: string;
        do {
          axis = axes[Math.floor(Math.random() * 3)];
          sign = signs[Math.floor(Math.random() * 2)];
          key = `${axis}:${sign}`;
        } while (key === lastFaceKey);
        lastFaceKey = key;

        const angle = angles[Math.floor(Math.random() * angles.length)];
        pivot.position.set(0, 0, 0);
        pivot.rotation.set(0, 0, 0);
        pivot.updateMatrixWorld();

        const slice: CubieRecord[] = [];
        for (const rec of cubies) {
          if (rec.grid[axis] === sign) {
            slice.push(rec);
            pivot.attach(rec.group);
          }
        }
        pivot.rotation[axis] = angle;
        pivot.updateMatrixWorld();
        for (const rec of slice) {
          cluster.attach(rec.group);
          snapCubieToGrid(rec);
        }
        pivot.rotation.set(0, 0, 0);
        moveHistoryRef.current.push({ axis, slice: sign, angle });
      }

      isSolvedRef.current = checkIsSolved(cubies);
      wasUserScrambledRef.current = !isSolvedRef.current;
    },
    [cubies]
  );

  const triggerSolvedCelebration = useCallback(() => {
    const cluster = cubeClusterRef.current;
    if (!cluster) return;

    isLockedAnimRef.current = true;
    emitStatus(false, true);

    const spinState = { prevAngle: 0, angle: 0 };
    if (glowRef.current) {
      gsap.fromTo(
        glowRef.current,
        { opacity: 0.75, scale: 0.92 },
        {
          opacity: 1,
          scale: 1.18,
          duration: 0.55,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        }
      );
    }

    activeTimelineRef.current?.kill();
    activeTimelineRef.current = gsap.to(spinState, {
      angle: Math.PI * 2,
      duration: reducedMotion ? 0.65 : 1.2,
      ease: "power3.out",
      onUpdate: () => {
        const deltaAngle = spinState.angle - spinState.prevAngle;
        spinState.prevAngle = spinState.angle;
        deltaQuat.setFromAxisAngle(axisY, deltaAngle);
        baseQuatRef.current.premultiply(deltaQuat).normalize();
        invalidate();
      },
      onComplete: () => {
        isLockedAnimRef.current = false;
        interactionRef.current.lastInteractionMs = performance.now();
        invalidate();
      },
    });
  }, [axisY, deltaQuat, emitStatus, glowRef, invalidate, reducedMotion]);

  // 4-tap Easter Egg: spin around itself and rapidly reverse every move until solved
  const autoSolveCube = useCallback(() => {
    if (isLockedAnimRef.current) return;
    const cluster = cubeClusterRef.current;
    const pivot = layerPivotRef.current;
    if (!cluster || !pivot) return;

    const movesToUndo = [...moveHistoryRef.current].reverse();
    if (movesToUndo.length === 0 || checkIsSolved(cubies)) {
      moveHistoryRef.current = [];
      isSolvedRef.current = true;
      wasUserScrambledRef.current = false;
      triggerSolvedCelebration();
      return;
    }

    activeTimelineRef.current?.kill();
    isLockedAnimRef.current = true;
    interactionRef.current.mode = "none";
    interactionRef.current.vx = 0;
    interactionRef.current.vy = 0;
    shaderUniforms.uWobble.value = 0;
    emitStatus(true, false);

    if (reducedMotion) {
      const fade = { s: 1 };
      activeTimelineRef.current = gsap
        .timeline({
          onUpdate: () => {
            cluster.scale.setScalar(fade.s);
            invalidate();
          },
          onComplete: () => {
            cluster.scale.setScalar(1);
            moveHistoryRef.current = [];
            isLockedAnimRef.current = false;
            isSolvedRef.current = true;
            wasUserScrambledRef.current = false;
            triggerSolvedCelebration();
          },
        })
        .to(fade, { s: 0.85, duration: 0.2, ease: "power2.in" })
        .call(() => {
          for (const rec of cubies) {
            cluster.attach(rec.group);
            rec.grid.x = rec.home.x;
            rec.grid.y = rec.home.y;
            rec.grid.z = rec.home.z;
            rec.group.position.set(
              rec.home.x * CUBIE_STEP,
              rec.home.y * CUBIE_STEP,
              rec.home.z * CUBIE_STEP
            );
            rec.group.quaternion.identity();
          }
        })
        .to(fade, { s: 1, duration: 0.2, ease: "power2.out" });
      invalidate();
      return;
    }

    const spinTracker = { prev: 0, val: 0 };

    const tl = gsap.timeline({
      onUpdate: () => invalidate(),
      onComplete: () => {
        pivot.rotation.set(0, 0, 0);
        for (const rec of cubies) {
          cluster.attach(rec.group);
          snapCubieToGrid(rec);
        }
        moveHistoryRef.current = [];
        isLockedAnimRef.current = false;
        isSolvedRef.current = true;
        wasUserScrambledRef.current = false;
        interactionRef.current.lastInteractionMs = performance.now();
        emitStatus(false, true);
        if (glowRef.current) {
          gsap.fromTo(
            glowRef.current,
            { opacity: 0.75, scale: 0.92 },
            {
              opacity: 1,
              scale: 1.18,
              duration: 0.75,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
            }
          );
        }
        invalidate();
      },
    });

    const movesTl = gsap.timeline();
    movesToUndo.forEach((mv, idx) => {
      const isHalfTurn = Math.abs(mv.angle) > Math.PI * 0.75;
      const moveDuration = isHalfTurn ? 0.62 : 0.44;
      const gap = idx === 0 ? 0.15 : 0.06;
      let activeSlice: CubieRecord[] = [];
      const turnProxy = { angle: 0 };

      movesTl.to(
        turnProxy,
        {
          angle: -mv.angle,
          duration: moveDuration,
          ease: "power2.inOut",
          onStart: () => {
            pivot.position.set(0, 0, 0);
            pivot.rotation.set(0, 0, 0);
            pivot.updateMatrixWorld();
            activeSlice = [];
            for (const rec of cubies) {
              if (rec.grid[mv.axis] === mv.slice) {
                activeSlice.push(rec);
                pivot.attach(rec.group);
              }
            }
          },
          onUpdate: () => {
            pivot.rotation[mv.axis] = turnProxy.angle;
          },
          onComplete: () => {
            pivot.updateMatrixWorld();
            for (const rec of activeSlice) {
              cluster.attach(rec.group);
              snapCubieToGrid(rec);
            }
            pivot.rotation.set(0, 0, 0);
          },
        },
        `+=${gap}`
      );
    });

    const totalSolveDuration = Math.max(movesTl.duration() + 0.35, 2.4);
    const spinRevolutions = Math.max(Math.PI * 2, (totalSolveDuration / 8.5) * Math.PI * 3);

    // Gently rotate the whole cube around while layers solve in slow motion
    tl.to(
      spinTracker,
      {
        val: spinRevolutions,
        duration: totalSolveDuration,
        ease: "sine.inOut",
        onUpdate: () => {
          const d = spinTracker.val - spinTracker.prev;
          spinTracker.prev = spinTracker.val;
          deltaQuat.setFromAxisAngle(idleAxis, d);
          baseQuatRef.current.premultiply(deltaQuat).normalize();
        },
      },
      0
    ).add(movesTl, 0);

    activeTimelineRef.current = tl;
    invalidate();
  }, [
    cubies,
    deltaQuat,
    emitStatus,
    idleAxis,
    invalidate,
    reducedMotion,
    shaderUniforms,
    triggerSolvedCelebration,
  ]);

  // Randomize: 2.4s solid -> liquid -> swirl -> scramble -> elastic re-solidify (or 0.4s crossfade in reducedMotion)
  const randomize = useCallback(() => {
    if (isLockedAnimRef.current) return;
    const cluster = cubeClusterRef.current;
    if (!cluster) return;

    activeTimelineRef.current?.kill();
    isLockedAnimRef.current = true;
    isLiquidSequenceRef.current = true;
    interactionRef.current.mode = "none";
    interactionRef.current.vx = 0;
    interactionRef.current.vy = 0;
    shaderUniforms.uWobble.value = 0;

    emitStatus(true, false);

    if (reducedMotion) {
      const fadeState = { opacityScale: 1 };
      const tl = gsap.timeline({
        onUpdate: () => {
          cluster.scale.setScalar(fadeState.opacityScale);
          bodyMaterial.opacity = fadeState.opacityScale;
          bodyMaterial.transparent = fadeState.opacityScale < 0.99;
          for (const spec of FACE_SPECS) {
            stickerMaterials[spec.id].opacity = fadeState.opacityScale;
            stickerMaterials[spec.id].transparent = fadeState.opacityScale < 0.99;
          }
          invalidate();
        },
        onComplete: () => {
          cluster.scale.setScalar(1);
          bodyMaterial.opacity = 1;
          bodyMaterial.transparent = false;
          for (const spec of FACE_SPECS) {
            stickerMaterials[spec.id].opacity = 1;
            stickerMaterials[spec.id].transparent = false;
          }
          isLockedAnimRef.current = false;
          isLiquidSequenceRef.current = false;
          isSolvedRef.current = false;
          wasUserScrambledRef.current = true;
          interactionRef.current.lastInteractionMs = performance.now();
          emitStatus(false, false);
          invalidate();
        },
      });
      tl.to(fadeState, { opacityScale: 0.25, duration: 0.2, ease: "power2.in" })
        .call(() => applyLogicalScramble(16))
        .to(fadeState, { opacityScale: 1, duration: 0.2, ease: "power2.out" });
      activeTimelineRef.current = tl;
      invalidate();
      return;
    }

    const animState = {
      pull: 0, // 0 = grid, 1 = pulled 55% toward center
      swirl: 0, // 0 -> 1 during swirl phase
      squashY: 1,
      squashXZ: 1,
      spinBoost: 0,
      elasticProgress: 0,
    };
    let scrambledApplied = false;

    const tl = gsap.timeline({
      onUpdate: () => {
        const uLiq = shaderUniforms.uLiquid.value;
        bodyMaterial.roughness = 0.22 - 0.17 * uLiq;
        bodyMaterial.clearcoat = 0.9 + 0.1 * uLiq;
        interactionRef.current.liquidSpinBoost = animState.spinBoost;

        cluster.scale.set(animState.squashXZ, animState.squashY, animState.squashXZ);

        if (innerCoreRef.current) {
          innerCoreRef.current.scale.setScalar(Math.max(0.001, 1 - uLiq));
          innerCoreRef.current.visible = uLiq < 0.98;
        }

        const t = shaderUniforms.uTime.value;
        const centerFactor = 1 - 0.55 * animState.pull; // pulls 55% toward center (0.45)

        for (let i = 0; i < cubies.length; i++) {
          const rec = cubies[i];
          const gx = rec.grid.x * CUBIE_STEP;
          const gy = rec.grid.y * CUBIE_STEP;
          const gz = rec.grid.z * CUBIE_STEP;

          // Base pulled position toward center
          let px = gx * centerFactor;
          let py = gy * centerFactor;
          let pz = gz * centerFactor;

          // Organic swirling orbit during the liquid swirl phase
          if (animState.swirl > 0.0001) {
            const amp = animState.swirl * 0.22;
            const ang = t * rec.swirlSpeed + rec.swirlPhase;
            px += Math.cos(ang) * amp;
            py += Math.sin(ang * 1.17 + rec.swirlPhase) * amp * 0.85;
            pz += Math.sin(ang) * amp;
          }

          rec.group.position.set(px, py, pz);
        }

        invalidate();
      },
      onComplete: () => {
        shaderUniforms.uLiquid.value = 0;
        shaderUniforms.uWobble.value = 0;
        bodyMaterial.roughness = 0.22;
        bodyMaterial.clearcoat = 0.9;
        cluster.scale.set(1, 1, 1);
        if (innerCoreRef.current) {
          innerCoreRef.current.scale.setScalar(1);
          innerCoreRef.current.visible = true;
        }
        for (const rec of cubies) {
          snapCubieToGrid(rec);
        }
        interactionRef.current.liquidSpinBoost = 0;
        interactionRef.current.lastInteractionMs = performance.now();
        isLockedAnimRef.current = false;
        isLiquidSequenceRef.current = false;
        isSolvedRef.current = false;
        wasUserScrambledRef.current = true;
        emitStatus(false, false);
        invalidate();
      },
    });

    // a) Melt (0 to 0.8s, power2.in)
    tl.to(
      shaderUniforms.uLiquid,
      { value: 1, duration: 0.8, ease: "power2.in" },
      0
    )
      .to(animState, { pull: 1, duration: 0.8, ease: "power2.in" }, 0)
      .to(
        animState,
        { squashY: 0.86, squashXZ: 1.07, spinBoost: 2.2, duration: 0.8, ease: "power2.in" },
        0
      );

    // b) Liquid swirl (0.8 to 1.5s) + instant scramble at midpoint (1.15s)
    tl.to(
      animState,
      { swirl: 1, duration: 0.35, ease: "sine.inOut" },
      0.8
    )
      .call(
        () => {
          if (!scrambledApplied) {
            scrambledApplied = true;
            applyLogicalScramble(16);
          }
        },
        [],
        1.15
      )
      .to(
        animState,
        { swirl: 0, duration: 0.35, ease: "sine.inOut" },
        1.15
      );

    // c) Re-solidify (1.5 to 2.4s) with elastic overshoot (elastic.out(1, 0.6))
    tl.to(
      animState,
      { pull: 0, duration: 0.9, ease: "elastic.out(1, 0.6)" },
      1.5
    )
      .to(
        shaderUniforms.uLiquid,
        { value: 0, duration: 0.9, ease: "power3.out" },
        1.5
      )
      .to(
        animState,
        { squashY: 1, squashXZ: 1, spinBoost: 0, duration: 0.9, ease: "elastic.out(1, 0.6)" },
        1.5
      );

    activeTimelineRef.current = tl;
    invalidate();
  }, [
    applyLogicalScramble,
    bodyMaterial,
    cubies,
    emitStatus,
    invalidate,
    reducedMotion,
    shaderUniforms,
    stickerMaterials,
  ]);

  useEffect(() => {
    randomizeApiRef.current = randomize;
    return () => {
      randomizeApiRef.current = null;
    };
  }, [randomize, randomizeApiRef]);

  useEffect(() => {
    if (isVisible) invalidate();
  }, [isVisible, invalidate]);

  useEffect(() => {
    return () => {
      activeTimelineRef.current?.kill();
    };
  }, []);

  // Pointer helpers: project a 3D world point to wrapper pixel coordinates
  const projectWorldToPixels = useCallback(
    (worldVec: THREE.Vector3, width: number, height: number, out: THREE.Vector2) => {
      tmpVecD.copy(worldVec).project(camera);
      out.set(
        (tmpVecD.x * 0.5 + 0.5) * width,
        (-tmpVecD.y * 0.5 + 0.5) * height
      );
    },
    [camera, tmpVecD]
  );

  // Attach native pointer listeners on wrapperRef
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const onPointerDown = (e: PointerEvent) => {
      if (isLockedAnimRef.current) return;
      const root = rootRef.current;
      if (!root) return;

      el.setPointerCapture(e.pointerId);
      const rect = el.getBoundingClientRect();
      ndcVec.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndcVec, camera);

      const st = interactionRef.current;
      st.pointerId = e.pointerId;
      st.startX = e.clientX;
      st.startY = e.clientY;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.lastMoveTimeMs = performance.now();
      st.lastInteractionMs = performance.now();

      const hits = raycaster.intersectObjects(stickerMeshes, false);
      if (hits.length > 0) {
        const hit = hits[0];
        const idx = hit.object.userData.cubieIndex as number;
        const hitCubie = cubies[idx];
        const localNormal = hit.object.userData.localNormal as THREE.Vector3;

        // Transform sticker's normal from cubie local -> root local, snap to cardinal axis
        hitCubie.group.getWorldQuaternion(tmpQuat);
        tmpQuatInv.copy(root.quaternion).invert();
        tmpVecA.copy(localNormal).applyQuaternion(tmpQuat).applyQuaternion(tmpQuatInv);
        snapVectorToCardinalAxis(tmpVecA);

        st.mode = "layer-pending";
        st.hitCubie = hitCubie;
        st.faceNormalLocal.copy(tmpVecA);
        st.hitPointWorld.copy(hit.point);
        st.hitPointLocal.copy(hit.point);
        root.worldToLocal(st.hitPointLocal);
        st.currentLayerAngle = 0;
        st.layerVel = 0;
      } else {
        st.mode = "cube";
        st.vx = 0;
        st.vy = 0;
        onDraggingChange(true);
      }
      invalidate();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const st = interactionRef.current;

      st.isHovering = e.pointerType !== "touch";
      st.hoverX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      st.hoverY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      if (st.isHovering) invalidate();

      if (st.mode === "none" || e.pointerId !== st.pointerId) return;
      if (isLockedAnimRef.current) return;

      const root = rootRef.current;
      const cluster = cubeClusterRef.current;
      const pivot = layerPivotRef.current;
      if (!root || !cluster || !pivot) return;

      const now = performance.now();
      const dtMs = Math.max(now - st.lastMoveTimeMs, 1);

      if (st.mode === "cube") {
        const dx = e.clientX - st.lastX;
        const dy = e.clientY - st.lastY;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.lastMoveTimeMs = now;
        st.lastInteractionMs = now;

        const sens = 0.011;
        const stepX = THREE.MathUtils.clamp(dx * sens, -MAX_THROW_DELTA_RAD, MAX_THROW_DELTA_RAD);
        const stepY = THREE.MathUtils.clamp(dy * sens, -MAX_THROW_DELTA_RAD, MAX_THROW_DELTA_RAD);

        // Apply immediately & store velocity for throw inertia + jelly wobble
        deltaQuat.setFromAxisAngle(axisY, stepX);
        baseQuatRef.current.premultiply(deltaQuat);
        deltaQuat.setFromAxisAngle(axisX, stepY);
        baseQuatRef.current.premultiply(deltaQuat);
        baseQuatRef.current.normalize();

        // Normalize velocity to 60fps-equivalent frame step for smooth throw handoff
        const frameScale = 16.667 / dtMs;
        st.vx = THREE.MathUtils.clamp(stepX * frameScale, -MAX_THROW_DELTA_RAD, MAX_THROW_DELTA_RAD);
        st.vy = THREE.MathUtils.clamp(stepY * frameScale, -MAX_THROW_DELTA_RAD, MAX_THROW_DELTA_RAD);
        invalidate();
        return;
      }

      if (st.mode === "layer-pending") {
        const totalDx = e.clientX - st.startX;
        const totalDy = e.clientY - st.startY;
        if (Math.hypot(totalDx, totalDy) < 8) return;

        // Lock rotation axis from best screen-aligned face tangent
        const n = st.faceNormalLocal;
        if (Math.abs(n.x) > 0.5) {
          tmpTan1.set(0, 1, 0);
          tmpTan2.set(0, 0, 1);
        } else if (Math.abs(n.y) > 0.5) {
          tmpTan1.set(1, 0, 0);
          tmpTan2.set(0, 0, 1);
        } else {
          tmpTan1.set(1, 0, 0);
          tmpTan2.set(0, 1, 0);
        }

        const p0 = new THREE.Vector2();
        const p1 = new THREE.Vector2();
        const p2 = new THREE.Vector2();
        projectWorldToPixels(st.hitPointWorld, rect.width, rect.height, p0);

        tmpVecB.copy(tmpTan1).multiplyScalar(0.4).applyQuaternion(root.quaternion).add(st.hitPointWorld);
        projectWorldToPixels(tmpVecB, rect.width, rect.height, p1);
        p1.sub(p0).normalize();

        tmpVecC.copy(tmpTan2).multiplyScalar(0.4).applyQuaternion(root.quaternion).add(st.hitPointWorld);
        projectWorldToPixels(tmpVecC, rect.width, rect.height, p2);
        p2.sub(p0).normalize();

        const dragNorm = new THREE.Vector2(totalDx, totalDy).normalize();
        const dot1 = Math.abs(dragNorm.dot(p1));
        const dot2 = Math.abs(dragNorm.dot(p2));
        const chosenTangent = dot1 >= dot2 ? tmpTan1 : tmpTan2;

        tmpVecB.crossVectors(n, chosenTangent);
        snapVectorToCardinalAxis(tmpVecB);
        const rotAxis: AxisName =
          Math.abs(tmpVecB.x) > 0.5 ? "x" : Math.abs(tmpVecB.y) > 0.5 ? "y" : "z";

        // Compute screen-space direction of +1 radian around +rotAxis at the hit point
        tmpAxisUnit.set(
          rotAxis === "x" ? 1 : 0,
          rotAxis === "y" ? 1 : 0,
          rotAxis === "z" ? 1 : 0
        );
        tmpVecC.crossVectors(tmpAxisUnit, st.hitPointLocal);
        if (tmpVecC.lengthSq() < 0.001) {
          tmpVecC.copy(chosenTangent);
        } else {
          tmpVecC.normalize();
        }
        tmpVecB.copy(tmpVecC).multiplyScalar(0.4).applyQuaternion(root.quaternion).add(st.hitPointWorld);
        projectWorldToPixels(tmpVecB, rect.width, rect.height, p1);
        p1.sub(p0);
        const lenPx = Math.max(p1.length(), 1);
        st.radPerPx = (0.4 / Math.max(st.hitPointLocal.length(), 0.44)) / lenPx;
        p1.normalize();

        st.rotAxis = rotAxis;
        st.screenDirX = p1.x;
        st.screenDirY = p1.y;
        st.lockStartX = st.startX;
        st.lockStartY = st.startY;
        st.mode = "layer-active";
        onDraggingChange(true);

        // Attach the 9 cubies in this slice (middle slices included) to layerPivot
        const hitGridVal = st.hitCubie ? st.hitCubie.grid[rotAxis] : 0;
        st.sliceCoord = hitGridVal;
        pivot.position.set(0, 0, 0);
        pivot.rotation.set(0, 0, 0);
        pivot.updateMatrixWorld();

        const slice: CubieRecord[] = [];
        for (const rec of cubies) {
          if (rec.grid[rotAxis] === hitGridVal) {
            slice.push(rec);
            pivot.attach(rec.group);
          }
        }
        st.sliceCubies = slice;
      }

      if (st.mode === "layer-active") {
        const dx = e.clientX - st.lockStartX;
        const dy = e.clientY - st.lockStartY;
        const projPx = dx * st.screenDirX + dy * st.screenDirY;
        const nextAngle = projPx * st.radPerPx * 1.45;
        const deltaAngle = nextAngle - st.currentLayerAngle;
        st.currentLayerAngle = nextAngle;
        st.layerVel = (deltaAngle / dtMs) * 16.667;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.lastMoveTimeMs = now;
        st.lastInteractionMs = now;

        pivot.rotation[st.rotAxis] = nextAngle;
        invalidate();
      }
    };

    const endPointer = (e: PointerEvent) => {
      const st = interactionRef.current;
      if (e.pointerId !== st.pointerId) return;
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }

      const prevMode = st.mode;
      st.mode = "none";
      st.pointerId = -1;
      st.lastInteractionMs = performance.now();
      onDraggingChange(false);

      // Detect 4 quick taps on the cube itself to trigger auto-solve spin
      if (
        e.type === "pointerup" &&
        (prevMode === "layer-pending" || prevMode === "cube")
      ) {
        const now = performance.now();
        const dist = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
        if (dist < 8) {
          if (now - tapStateRef.current.lastTapMs <= 1200) {
            tapStateRef.current.count += 1;
          } else {
            tapStateRef.current.count = 1;
          }
          tapStateRef.current.lastTapMs = now;
          if (tapStateRef.current.count >= 4) {
            tapStateRef.current.count = 0;
            autoSolveCube();
            return;
          }
        }
      }

      if (prevMode === "cube") {
        // Trigger gentle jelly wobble proportional to throw angular speed
        const throwAge = performance.now() - st.lastMoveTimeMs;
        if (throwAge > 60) {
          st.vx = 0;
          st.vy = 0;
        }
        const angularSpeedRadPerSec = Math.hypot(st.vx, st.vy) * 60;
        if (angularSpeedRadPerSec > THROW_WOBBLE_SPEED_THRESHOLD) {
          shaderUniforms.uWobble.value = THREE.MathUtils.clamp(
            (angularSpeedRadPerSec - THROW_WOBBLE_SPEED_THRESHOLD) / 5.5,
            0.25,
            1
          );
        }
        invalidate();
        return;
      }

      if (prevMode === "layer-active") {
        const cluster = cubeClusterRef.current;
        const pivot = layerPivotRef.current;
        if (!cluster || !pivot) return;

        isLockedAnimRef.current = true;
        const currentAngle = st.currentLayerAngle;
        let targetAngle =
          Math.round(currentAngle / (Math.PI / 2)) * (Math.PI / 2);

        // Flick gesture advances a quarter turn when near 0
        if (
          Math.abs(targetAngle) < 0.01 &&
          Math.abs(st.layerVel) > 0.035 &&
          Math.abs(currentAngle) > 0.08
        ) {
          targetAngle = Math.sign(st.layerVel) * (Math.PI / 2);
        }

        const axis = st.rotAxis;
        const slice = st.sliceCubies;

        activeTimelineRef.current?.kill();
        activeTimelineRef.current = gsap.to(pivot.rotation, {
          [axis]: targetAngle,
          duration: reducedMotion ? 0.16 : 0.25,
          ease: "power2.inOut",
          onUpdate: () => invalidate(),
          onComplete: () => {
            pivot.updateMatrixWorld();
            for (const rec of slice) {
              cluster.attach(rec.group);
              snapCubieToGrid(rec);
            }
            pivot.rotation.set(0, 0, 0);
            st.sliceCubies = [];
            st.lastInteractionMs = performance.now();
            isLockedAnimRef.current = false;

            const movedTurn = Math.abs(targetAngle) > 0.1;
            const nowSolved = checkIsSolved(cubies);

            if (movedTurn) {
              moveHistoryRef.current.push({
                axis,
                slice: st.sliceCoord,
                angle: targetAngle,
              });
            }

            if (movedTurn && !nowSolved) {
              wasUserScrambledRef.current = true;
              if (isSolvedRef.current) {
                isSolvedRef.current = false;
                emitStatus(false, false);
              }
            } else if (movedTurn && nowSolved && wasUserScrambledRef.current) {
              moveHistoryRef.current = [];
              isSolvedRef.current = true;
              wasUserScrambledRef.current = false;
              triggerSolvedCelebration();
            } else if (nowSolved) {
              moveHistoryRef.current = [];
            }
            invalidate();
          },
        });
      }
    };

    const onPointerLeave = () => {
      interactionRef.current.isHovering = false;
      interactionRef.current.hoverX = 0;
      interactionRef.current.hoverY = 0;
      invalidate();
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endPointer);
    el.addEventListener("pointercancel", endPointer);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endPointer);
      el.removeEventListener("pointercancel", endPointer);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [
    autoSolveCube,
    axisX,
    axisY,
    camera,
    cubies,
    deltaQuat,
    emitStatus,
    invalidate,
    ndcVec,
    onDraggingChange,
    projectWorldToPixels,
    raycaster,
    reducedMotion,
    shaderUniforms,
    stickerMeshes,
    tmpAxisUnit,
    tmpQuat,
    tmpQuatInv,
    tmpTan1,
    tmpTan2,
    tmpVecA,
    tmpVecB,
    tmpVecC,
    triggerSolvedCelebration,
    wrapperRef,
  ]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const st = interactionRef.current;
    const clampedDelta = Math.min(delta, 0.05);
    shaderUniforms.uTime.value += clampedDelta;

    let needsMoreFrames = false;

    // 1. Throw inertia & jelly wobble damping
    if (st.mode !== "cube" && (Math.abs(st.vx) > 1e-4 || Math.abs(st.vy) > 1e-4)) {
      deltaQuat.setFromAxisAngle(axisY, st.vx);
      baseQuatRef.current.premultiply(deltaQuat);
      deltaQuat.setFromAxisAngle(axisX, st.vy);
      baseQuatRef.current.premultiply(deltaQuat);
      baseQuatRef.current.normalize();

      const decay = Math.pow(0.92, clampedDelta * 60);
      st.vx *= decay;
      st.vy *= decay;
      if (Math.abs(st.vx) <= 1e-4) st.vx = 0;
      if (Math.abs(st.vy) <= 1e-4) st.vy = 0;
      needsMoreFrames = true;
    }

    if (shaderUniforms.uWobble.value > 0.002) {
      // Damp jelly wobble to zero within ~1.2s
      shaderUniforms.uWobble.value *= Math.pow(0.015, clampedDelta / 1.2);
      if (shaderUniforms.uWobble.value < 0.002) {
        shaderUniforms.uWobble.value = 0;
      } else {
        needsMoreFrames = true;
      }
    }

    // 2. Idle auto-rotation (resumes 1.5s after interaction; paused during layer turns and liquid melt)
    const isLayerTurning =
      st.mode === "layer-pending" || st.mode === "layer-active" || isLockedAnimRef.current;

    if (isLiquidSequenceRef.current && st.liquidSpinBoost > 0.001) {
      deltaQuat.setFromAxisAngle(idleAxis, clampedDelta * st.liquidSpinBoost);
      baseQuatRef.current.premultiply(deltaQuat).normalize();
      needsMoreFrames = true;
    } else if (!isLayerTurning && st.mode !== "cube" && Math.abs(st.vx) <= 1e-4 && Math.abs(st.vy) <= 1e-4) {
      const elapsedSinceInteraction =
        (performance.now() - st.lastInteractionMs) / 1000;
      if (elapsedSinceInteraction >= AUTO_ROTATE_RESUME_DELAY_S) {
        const ramp = THREE.MathUtils.clamp(
          (elapsedSinceInteraction - AUTO_ROTATE_RESUME_DELAY_S) / 0.6,
          0,
          1
        );
        const speed = (reducedMotion ? 0.08 : 0.32) * ramp;
        deltaQuat.setFromAxisAngle(idleAxis, clampedDelta * speed);
        baseQuatRef.current.premultiply(deltaQuat).normalize();
        needsMoreFrames = true;
      } else if (isVisible) {
        // Keep lightweight demand ticks until 1.5s auto-rotate delay elapses
        needsMoreFrames = true;
      }
    }

    // 3. Hover lean toward cursor
    const canLean =
      st.isHovering && st.mode === "none" && !isLockedAnimRef.current;
    const targetLeanX = canLean ? st.hoverY * 0.16 : 0;
    const targetLeanY = canLean ? st.hoverX * 0.16 : 0;
    leanEulerRef.current.set(targetLeanX, targetLeanY, 0);
    targetLeanQuatRef.current.setFromEuler(leanEulerRef.current);
    const leanDist = 1 - Math.abs(leanQuatRef.current.dot(targetLeanQuatRef.current));
    if (leanDist > 1e-5) {
      leanQuatRef.current.slerp(
        targetLeanQuatRef.current,
        THREE.MathUtils.clamp(clampedDelta * 8, 0, 1)
      );
      needsMoreFrames = true;
    }

    root.quaternion.copy(leanQuatRef.current).multiply(baseQuatRef.current);

    if (isVisible && (needsMoreFrames || isLockedAnimRef.current)) {
      invalidate();
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={cubeClusterRef}>
        <mesh ref={innerCoreRef} geometry={coreGeom} material={coreMaterial} />
        <group ref={layerPivotRef} />
      </group>
    </group>
  );
}

const CubeScene = forwardRef<CubeSceneHandle, CubeSceneProps>(function CubeScene(
  { onStatusChange },
  ref
) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const randomizeApiRef = useRef<(() => void) | null>(null);

  const isVisible = useSceneVisible();
  const reducedMotion = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      randomize: () => {
        randomizeApiRef.current?.();
      },
    }),
    []
  );

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label={siteContent.bento.profileCard.cubeAriaLabel}
      style={{ touchAction: "none" }}
      className={`relative aspect-square w-full select-none overflow-visible ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Solved soft white glow pulse */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.28)_0%,transparent_66%)] opacity-0 blur-md will-change-transform"
      />

      <Canvas
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        frameloop={isVisible ? "demand" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.45], fov: CAMERA_FOV_DEG }}
        gl={{ antialias: true, alpha: true }}
      >
        <ResponsiveCubeCamera wrapperRef={wrapperRef} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 4, 4]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-3.5, -2.5, 2.5]} intensity={1.0} color="#e4e4e7" />
        {/* Very subtle soft white rim light */}
        <directionalLight position={[0, 3.5, -4.5]} intensity={0.85} color="#ffffff" />
        <RubiksCubeInner
          wrapperRef={wrapperRef}
          glowRef={glowRef}
          isVisible={isVisible}
          reducedMotion={reducedMotion}
          onStatusChange={onStatusChange}
          onDraggingChange={setIsDragging}
          randomizeApiRef={randomizeApiRef}
        />
      </Canvas>
    </div>
  );
});

export default CubeScene;
