import { useCallback, useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisible } from "@/components/common/LazyInView";

interface RingOrbSceneProps {
  onTouchPreview?: () => void;
}

const PARTICLE_COUNT = 160;
const RING_RADIUS_RATIO = 0.35; // 70/200 of container width, matching ring footprint
const HOVER_PADDING_PX = 20;

interface Particle {
  ringAngle: number;
  wanderRadius: number;
  wanderAngle: number;
  orbitSpeed: number;
  freq1: number;
  freq2: number;
  phase1: number;
  phase2: number;
  size: number;
  alpha: number;
  color: string;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerpColorHex(angleNorm: number): string {
  // #38bdf8 (56,189,248) -> #6366f1 (99,102,241) -> #c084fc (192,132,252)
  const stops = [
    [56, 189, 248],
    [99, 102, 241],
    [192, 132, 252],
    [56, 189, 248],
  ];
  const scaled = (((angleNorm % 1) + 1) % 1) * 3;
  const idx = Math.floor(scaled);
  const f = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  const r = Math.round(a[0] + (b[0] - a[0]) * f);
  const g = Math.round(a[1] + (b[1] - a[1]) * f);
  const bl = Math.round(a[2] + (b[2] - a[2]) * f);
  return `rgb(${r}, ${g}, ${bl})`;
}

export default function RingOrbScene({ onTouchPreview }: RingOrbSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const innerGlowRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();
  const isVisible = useSceneVisible();

  const assembleRef = useRef({ value: 0 }); // 0 = random moving particles, 1 = circular ring outline
  const isCircleRef = useRef(false);
  const touchTimerRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  const particles = useMemo<Particle[]>(() => {
    const rng = createRng(4242);
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const ringAngle = (i / PARTICLE_COUNT) * Math.PI * 2;
      const angleNorm = i / PARTICLE_COUNT;
      return {
        ringAngle,
        wanderRadius: 0.16 + rng() * 0.92,
        wanderAngle: rng() * Math.PI * 2,
        orbitSpeed: (rng() > 0.5 ? 1 : -1) * (0.28 + rng() * 0.55),
        freq1: 0.55 + rng() * 1.1,
        freq2: 0.45 + rng() * 0.95,
        phase1: rng() * Math.PI * 2,
        phase2: rng() * Math.PI * 2,
        size: 1.35 + rng() * 1.65,
        alpha: 0.55 + rng() * 0.45,
        color: lerpColorHex(angleNorm),
      };
    });
  }, []);

  const setCircleState = useCallback((toCircle: boolean) => {
    if (isCircleRef.current === toCircle) return;
    isCircleRef.current = toCircle;
    gsap.to(assembleRef.current, {
      value: toCircle ? 1 : 0,
      duration: 0.65,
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

  // Size canvas sharply with ResizeObserver (DPR capped at 2)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Main 60fps particle animation loop, paused when off-screen
  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    const speedScale = reducedMotion ? 0.25 : 1;

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      timeRef.current += dt * speedScale;

      const t = timeRef.current;
      const assemble = assembleRef.current.value;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cx = w / 2;
      const cy = h / 2;
      const ringR = Math.min(w, h) * RING_RADIUS_RATIO;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Update inner ambient glow (tighter when assembled into a circular ring)
      if (innerGlowRef.current) {
        const scale = 1 - assemble * 0.14;
        innerGlowRef.current.style.opacity = String(0.95 - assemble * 0.3);
        innerGlowRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }

      // Faint crisp circular ring outline fading in as particles lock onto the ring
      if (assemble > 0.35) {
        const ringAlpha = Math.min(1, (assemble - 0.35) / 0.65);
        const grad = ctx.createLinearGradient(cx - ringR, cy - ringR, cx + ringR, cy + ringR);
        grad.addColorStop(0, "#38bdf8");
        grad.addColorStop(0.5, "#6366f1");
        grad.addColorStop(1, "#c084fc");

        ctx.save();
        ctx.globalAlpha = ringAlpha * 0.68;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = "rgba(99, 102, 241, 0.75)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw particles: roaming freely when idle, transferring onto the circular ring on hover
      const ringSpin = t * 0.35;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic random-like roaming coordinates inside the orb cloud
        const a = p.wanderAngle + t * p.orbitSpeed;
        const rJitter =
          p.wanderRadius +
          Math.sin(t * p.freq1 + p.phase1) * 0.16 +
          Math.cos(t * p.freq2 + p.phase2) * 0.12;
        const wx =
          cx +
          Math.cos(a) * ringR * rJitter +
          Math.sin(t * p.freq2 * 1.3 + p.phase1) * (ringR * 0.14);
        const wy =
          cy +
          Math.sin(a) * ringR * rJitter +
          Math.cos(t * p.freq1 * 1.2 + p.phase2) * (ringR * 0.14);

        // Target coordinate on the crisp circular ring outline
        const targetAngle = p.ringAngle + ringSpin;
        const rx = cx + Math.cos(targetAngle) * ringR;
        const ry = cy + Math.sin(targetAngle) * ringR;

        // Smooth transfer from random cloud -> circular ring outline
        const px = wx + (rx - wx) * assemble;
        const py = wy + (ry - wy) * assemble;
        const pSize = p.size + (2.05 - p.size) * assemble;

        ctx.globalAlpha = p.alpha * (0.85 + assemble * 0.15);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6 + assemble * 4;
        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, particles, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    const visualRingRadius = rect.width * RING_RADIUS_RATIO;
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
    <div ref={containerRef} className="relative h-full w-full select-none">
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

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none relative h-full w-full"
      />
    </div>
  );
}
