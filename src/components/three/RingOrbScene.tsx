import { useCallback, useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

interface RingOrbSceneProps {
  onTouchPreview?: () => void;
}

const POINTS_COUNT = 64;
const VIEWBOX_SIZE = 200;
const CENTER = VIEWBOX_SIZE / 2;
const BASE_RADIUS = 70;
const WOBBLE_RATIO = 0.125; // ~12.5% radial wobble (within 10-14%)
const HOVER_PADDING_PX = 20;

/**
 * Convert a closed loop of (x, y) points into a smooth C2 cubic Bezier SVG path
 * using Catmull-Rom spline interpolation.
 */
function buildClosedSplinePath(points: { x: number; y: number }[]): string {
  const n = points.length;
  if (n < 3) return "";

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

export default function RingOrbScene({ onTouchPreview }: RingOrbSceneProps) {
  const gradId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const mainPathRef = useRef<SVGPathElement>(null);
  const glowStrokeRef = useRef<SVGPathElement>(null);
  const innerGlowRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();
  const isVisible = useSceneVisible();

  const ampRef = useRef({ value: 1 });
  const isCircleRef = useRef(false);
  const touchTimerRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  const setCircleState = useCallback((toCircle: boolean) => {
    if (isCircleRef.current === toCircle) return;
    isCircleRef.current = toCircle;
    gsap.to(ampRef.current, {
      value: toCircle ? 0 : 1,
      duration: 0.6,
      ease: "power3.out",
      overwrite: true,
    });
  }, []);

  // Cleanup touch timer on unmount
  useEffect(() => {
    return () => {
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
      }
    };
  }, []);

  // Main 60fps SVG blob animation loop, paused when off-screen
  useEffect(() => {
    if (!isVisible) return;

    let rafId = 0;
    let lastTs = performance.now();
    const speedScale = reducedMotion ? 0.25 : 1;

    const points: { x: number; y: number }[] = Array.from(
      { length: POINTS_COUNT },
      () => ({ x: 0, y: 0 })
    );

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      timeRef.current += dt * speedScale;

      const t = timeRef.current;
      const amp = ampRef.current.value;

      for (let i = 0; i < POINTS_COUNT; i++) {
        const theta = (i / POINTS_COUNT) * Math.PI * 2;
        // Layered incommensurate time frequencies so the organic contour never visibly repeats
        const n1 = Math.sin(theta * 2 + t * 1.15);
        const n2 = Math.cos(theta * 3 - t * 0.79 * Math.SQRT2);
        const n3 = Math.sin(theta * 5 + t * 0.53 * 1.6180339);
        const n4 = Math.cos(theta * 7 - t * 0.37 * Math.E);
        const noise = n1 * 0.42 + n2 * 0.3 + n3 * 0.18 + n4 * 0.1;

        const r = BASE_RADIUS * (1 + amp * WOBBLE_RATIO * noise);
        points[i].x = CENTER + Math.cos(theta) * r;
        points[i].y = CENTER + Math.sin(theta) * r;
      }

      const d = buildClosedSplinePath(points);
      if (mainPathRef.current) {
        mainPathRef.current.setAttribute("d", d);
      }
      if (glowStrokeRef.current) {
        glowStrokeRef.current.setAttribute("d", d);
        glowStrokeRef.current.style.opacity = String(0.32 + amp * 0.28);
      }
      if (innerGlowRef.current) {
        // Tighter, crisper glow when snapped to a perfect circle
        const scale = 0.86 + amp * 0.14;
        innerGlowRef.current.style.opacity = String(0.65 + amp * 0.35);
        innerGlowRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const visualRingRadius = (BASE_RADIUS / VIEWBOX_SIZE) * rect.width;
    const dist = Math.hypot(dx, dy);
    setCircleState(dist <= visualRingRadius + HOVER_PADDING_PX);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    setCircleState(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    onTouchPreview?.();
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    const nextState = !isCircleRef.current;
    setCircleState(nextState);
    if (nextState) {
      touchTimerRef.current = window.setTimeout(() => {
        setCircleState(false);
        touchTimerRef.current = null;
      }, 1500);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none"
    >
      {/* Bounding circle + 20px padded pointer hit area */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        className="absolute -inset-5 z-10 cursor-pointer rounded-full"
      />

      {/* Soft inner radial glow */}
      <div
        ref={innerGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.34)_0%,rgba(56,189,248,0.16)_48%,transparent_72%)] blur-xl will-change-transform"
      />

      <svg
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        className="pointer-events-none relative h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ring-grad-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <filter id={`ring-glow-${gradId}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* Soft outer halo stroke */}
        <path
          ref={glowStrokeRef}
          fill="none"
          stroke={`url(#ring-grad-${gradId})`}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#ring-glow-${gradId})`}
        />

        {/* Crisp main gradient ring stroke */}
        <path
          ref={mainPathRef}
          fill="none"
          stroke={`url(#ring-grad-${gradId})`}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
