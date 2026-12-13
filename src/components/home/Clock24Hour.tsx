import { useEffect, useRef } from "react";

interface Clock24HourProps {
  timeZone: string;
}

function getZonedTimeParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const second = Number(parts.find((p) => p.type === "second")?.value ?? 0);
  return { hour, minute, second };
}

const HOUR_LABELS = ["24", "02", "04", "06", "08", "10", "12", "14", "16", "18", "20", "22"];

export function Clock24Hour({ timeZone }: Clock24HourProps) {
  const hourHandRef = useRef<SVGGElement>(null);
  const minuteHandRef = useRef<SVGGElement>(null);
  const secondHandRef = useRef<SVGGElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const date = new Date();
      const { hour, minute, second } = getZonedTimeParts(date, timeZone);
      const ms = date.getMilliseconds();
      const s = second + ms / 1000;
      const m = minute + s / 60;
      const h = hour + m / 60;
      hourHandRef.current?.setAttribute("transform", `rotate(${h * 15} 120 120)`);
      minuteHandRef.current?.setAttribute("transform", `rotate(${m * 6} 120 120)`);
      secondHandRef.current?.setAttribute("transform", `rotate(${s * 6} 120 120)`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timeZone]);

  return (
    <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[#060608] p-2 shadow-[0_0_50px_rgba(0,0,0,0.85)] sm:h-64 sm:w-64">
      {/* Subtle metallic inner ring */}
      <div className="relative h-full w-full rounded-full border border-white/10 bg-[radial-gradient(circle_at_50%_30%,#141418_0%,#060608_72%)]">
        <svg viewBox="0 0 240 240" className="h-full w-full" aria-label="24-hour analog clock">
          {/* Fine 60 ticks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const angle = i * 6;
            const isMajor = i % 5 === 0;
            return (
              <line
                key={i}
                x1="120"
                y1={isMajor ? "12" : "10"}
                x2="120"
                y2={isMajor ? "26" : "15"}
                stroke={isMajor ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0.28)"}
                strokeWidth={isMajor ? "2.4" : "1"}
                strokeLinecap="round"
                transform={`rotate(${angle} 120 120)`}
              />
            );
          })}

          {/* 24-hour numeric labels */}
          {HOUR_LABELS.map((label, idx) => {
            const angleDeg = idx * 30;
            const rad = ((angleDeg - 90) * Math.PI) / 180;
            const r = 82;
            const x = 120 + r * Math.cos(rad);
            const y = 120 + r * Math.sin(rad);
            return (
              <text
                key={label}
                x={x}
                y={y}
                fill="rgba(228,228,231,0.75)"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="500"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {label}
              </text>
            );
          })}

          {/* Hour Hand (24h scale) */}
          <g ref={hourHandRef} transform="rotate(0 120 120)">
            <line
              x1="120"
              y1="126"
              x2="120"
              y2="68"
              stroke="#e4e4e7"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </g>

          {/* Minute Hand */}
          <g ref={minuteHandRef} transform="rotate(0 120 120)">
            <line
              x1="120"
              y1="128"
              x2="120"
              y2="42"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>

          {/* Second Hand */}
          <g ref={secondHandRef} transform="rotate(0 120 120)">
            <line
              x1="120"
              y1="138"
              x2="120"
              y2="34"
              stroke="#a1a1aa"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* Center Pin */}
          <circle cx="120" cy="120" r="5" fill="#d4d4d8" stroke="#09090b" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
