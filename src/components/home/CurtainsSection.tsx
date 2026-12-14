import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface SpotifyTrackState {
  isPlaying: boolean;
  title: string;
  artist: string;
  album: string;
  albumImageUrl: string;
  songUrl: string;
}

interface CurtainGlowCardProps {
  tone: "green" | "pink" | "spotify";
  reducedMotion: boolean;
  href?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  focusRingClass?: string;
  extraClassName?: string;
  children: ReactNode;
}

function CurtainGlowCard({
  tone,
  reducedMotion,
  href,
  target,
  rel,
  ariaLabel,
  focusRingClass = "",
  extraClassName = "",
  children,
}: CurtainGlowCardProps) {
  const cardRef = useRef<HTMLDivElement & HTMLAnchorElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const targetXRef = useRef(0);
  const currentXRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const next = currentXRef.current + (targetXRef.current - currentXRef.current) * 0.12;
    currentXRef.current = next;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${next.toFixed(2)}px, 0, 0)`;
    }
    if (Math.abs(targetXRef.current - next) > 0.15) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      currentXRef.current = targetXRef.current;
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${targetXRef.current.toFixed(2)}px, 0, 0)`;
      }
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(() => {
    if (reducedMotion) {
      stopLoop();
      targetXRef.current = 0;
      currentXRef.current = 0;
      if (trackRef.current) {
        trackRef.current.style.transform = "translate3d(0px, 0, 0)";
      }
    }
    return stopLoop;
  }, [reducedMotion, stopLoop]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const maxOffset = rect.width * 0.28;
    targetXRef.current = Math.max(-maxOffset, Math.min(maxOffset, relX * rect.width * 0.58));
    startLoop();
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    targetXRef.current = 0;
    if (!reducedMotion) {
      startLoop();
    }
  };

  const toneClass =
    tone === "green"
      ? "curtain-glow-green"
      : tone === "spotify"
        ? "curtain-glow-spotify"
        : "curtain-glow-pink";
  const sharedClassName = `curtain-card curtain-glow-card ${toneClass} group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border bg-[var(--bg-card)] p-6 ${extraClassName} ${focusRingClass}`;

  const glowLayers = (
    <>
      <div
        aria-hidden="true"
        className="curtain-glow-edge-tint pointer-events-none absolute inset-0 z-[1] rounded-[inherit]"
      />
      <div
        ref={trackRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
      >
        <div className="curtain-glow-arc h-full w-full will-change-[transform,opacity]">
          <div className="curtain-glow-arc-border pointer-events-none absolute -bottom-24 left-1/2 h-52 w-[125%] -translate-x-1/2 rounded-[100%] border-[14px] blur-md" />
          <div className="curtain-glow-arc-fill pointer-events-none absolute -bottom-12 left-1/2 h-40 w-full -translate-x-1/2" />
        </div>
      </div>
    </>
  );

  if (href) {
    return (
      <a
        ref={cardRef}
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={sharedClassName}
      >
        {glowLayers}
        {children}
      </a>
    );
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={sharedClassName}
    >
      {glowLayers}
      {children}
    </div>
  );
}

export function CurtainsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [track, setTrack] = useState<SpotifyTrackState>({
    isPlaying: false,
    title: siteContent.curtains.musicCard.trackTitle,
    artist: siteContent.curtains.musicCard.artist,
    album: siteContent.curtains.musicCard.album,
    albumImageUrl: siteContent.curtains.musicCard.coverImage,
    songUrl: siteContent.curtains.musicCard.spotifyUrl,
  });

  useEffect(() => {
    let active = true;

    const fetchLatestTrack = () => {
      if (document.hidden) return;
      fetch("/api/spotify", { cache: "no-store" })
        .then((res) => {
          const ct = res.headers.get("content-type") ?? "";
          if (!res.ok || !ct.includes("application/json")) {
            throw new Error("Spotify endpoint unavailable");
          }
          return res.json();
        })
        .then(
          (data: {
            configured?: boolean;
            isPlaying?: boolean;
            title?: string;
            artist?: string;
            album?: string;
            albumImageUrl?: string | null;
            songUrl?: string;
          }) => {
            if (!active || !data.configured || !data.title) return;
            setTrack({
              isPlaying: Boolean(data.isPlaying),
              title: data.title,
              artist: data.artist ?? siteContent.curtains.musicCard.artist,
              album: data.album ?? siteContent.curtains.musicCard.album,
              albumImageUrl:
                data.albumImageUrl ?? siteContent.curtains.musicCard.coverImage,
              songUrl: data.songUrl ?? siteContent.curtains.musicCard.spotifyUrl,
            });
          }
        )
        .catch(() => {
          // Keep Humraah fallback when running locally or before Spotify env vars are added
        });
    };

    fetchLatestTrack();
    const intervalId = window.setInterval(fetchLatestTrack, 20000);
    const handleVisibilityOrFocus = () => {
      if (!document.hidden) {
        fetchLatestTrack();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, []);

  useEffect(() => {
    const durationScale = reducedMotion ? 1.8 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".curtains-heading-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1 * durationScale,
          stagger: 0.12 * durationScale,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".curtain-card",
        { opacity: 0, y: 40, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.85 * durationScale,
          stagger: 0.08 * durationScale,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: ".curtains-grid",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-16 sm:py-24">
      {/* Header */}
      <div className="text-center">
        <div className="overflow-hidden font-mono text-[10px] -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
          <p className="curtains-heading-reveal px-[0.15em] pt-[0.15em] pb-[0.22em] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
            {siteContent.curtains.eyebrow}
          </p>
        </div>
        <div className="mt-2">
          <div className="overflow-hidden text-3xl sm:text-5xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
            <h2 className="curtains-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
              {siteContent.curtains.headingRegular}
            </h2>
          </div>
        </div>
        <div className="overflow-hidden font-serif text-3xl sm:text-5xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
          <p className="curtains-heading-reveal bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text px-[0.12em] pt-[0.12em] pb-[0.24em] font-normal italic leading-[1.2] text-transparent">
            {siteContent.curtains.headingItalic}
          </p>
        </div>
      </div>

      {/* 3 Equal Cards */}
      <div className="curtains-grid mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Open Source GitHub Spotlight with Shared Interactive Green Glow */}
        <CurtainGlowCard
          tone="green"
          reducedMotion={reducedMotion}
          href={siteContent.curtains.spotlightCard.href}
          target="_blank"
          rel="noopener noreferrer"
          ariaLabel={`${siteContent.curtains.spotlightCard.brand} — ${siteContent.curtains.spotlightCard.ctaLabel} (${siteContent.curtains.spotlightCard.footerText})`}
          focusRingClass="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3FB950]"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-sm font-bold text-[#3FB950]">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
                aria-hidden="true"
                className="h-5 w-5 shrink-0"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>{siteContent.curtains.spotlightCard.brand}</span>
            </div>
            <h3 className="mt-4 text-2xl font-bold leading-tight text-[var(--text-primary)]">
              {siteContent.curtains.spotlightCard.headlineRegular}{" "}
              <span className="block bg-gradient-to-r from-[#7EE787] to-[#3FB950] bg-clip-text pr-2 font-serif font-normal italic text-transparent">
                {siteContent.curtains.spotlightCard.headlineItalic}
              </span>
            </h3>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3 pt-8 text-xs">
            <span
              title={siteContent.curtains.spotlightCard.footerText}
              className="min-w-0 flex-1 truncate font-mono text-[11px] text-zinc-500 sm:text-xs"
            >
              {siteContent.curtains.spotlightCard.footerText}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold text-[var(--text-primary)] transition-transform duration-200 group-hover:translate-x-1">
              {siteContent.curtains.spotlightCard.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </span>
          </div>
        </CurtainGlowCard>

        {/* Card 2: Guestbook with Shared Interactive Pink Glow */}
        <CurtainGlowCard tone="pink" reducedMotion={reducedMotion}>
          <div className="relative z-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-500">
              {siteContent.curtains.guestbookCard.eyebrow}
            </p>
            <h3 className="mt-3 text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
              {siteContent.curtains.guestbookCard.headingRegular}
              <span className="block bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text pr-2 font-serif font-normal italic text-transparent">
                {siteContent.curtains.guestbookCard.headingItalic}
              </span>
            </h3>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {siteContent.curtains.guestbookCard.subtitle}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 gap-y-3 pt-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex shrink-0 -space-x-2">
                {["V", "C", "A"].map((letter, idx) => (
                  <span
                    key={idx}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--bg-card)] bg-zinc-800 font-mono text-[10px] font-semibold text-zinc-300"
                  >
                    {letter}
                  </span>
                ))}
              </div>
              <span className="truncate text-xs text-zinc-500">
                {siteContent.curtains.guestbookCard.caption}
              </span>
            </div>

            <Link
              to={siteContent.curtains.guestbookCard.path}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/40 bg-black px-4 py-2 text-xs font-medium text-white shadow-[0_0_24px_rgba(249,115,22,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] hover:border-amber-400/70"
            >
              <span>{siteContent.curtains.guestbookCard.buttonLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </CurtainGlowCard>

        {/* Card 3: Last Played / Spotify Card with Spinning Vinyl & Spotify Green Glow */}
        <CurtainGlowCard
          tone="spotify"
          reducedMotion={reducedMotion}
          href={track.songUrl}
          target="_blank"
          rel="noopener noreferrer"
          ariaLabel={`${track.isPlaying ? "Now Playing" : "Last Played"}: ${track.title} by ${track.artist} on Spotify`}
          extraClassName="pb-0"
          focusRingClass="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB954]"
        >
          {/* Atmospheric Album Art Backdrop */}
          <img
            src={track.albumImageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-top opacity-35 transition-opacity duration-300 group-hover:opacity-45"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-black/75 via-black/55 to-black/90"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="#1DB954"
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0"
                >
                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                </svg>
                <span>
                  {track.isPlaying
                    ? siteContent.curtains.musicCard.nowPlayingHeading
                    : siteContent.curtains.musicCard.heading}
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-300">
              {track.isPlaying ? "Currently listening to " : "I recently listened to "}
              <span className="font-semibold text-white">{track.title}</span> by{" "}
              <span className="font-semibold text-white">{track.artist}</span> from the
              album <span className="font-semibold text-white">{track.album}</span>.
            </p>
          </div>

          {/* Spinning Vinyl peeking behind square 1:1 album poster */}
          <div className="relative z-10 mt-5 flex h-40 items-end justify-center sm:h-44">
            {/* Vinyl Disc */}
            <div className="animate-spin-slow absolute bottom-10 h-32 w-32 rounded-full border border-white/15 bg-[radial-gradient(circle,#27272a_0%,#09090b_48%,#18181b_72%,#050507_100%)] shadow-2xl sm:bottom-12">
              <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-gradient-to-br from-rose-500 to-amber-500" />
              <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#050507]" />
            </div>

            {/* Front Square Album Poster (full 1:1 uncropped) */}
            <div className="relative z-10 h-32 w-32 overflow-hidden rounded-t-xl border border-b-0 border-white/20 bg-[#070709] shadow-[0_-10px_28px_rgba(0,0,0,0.9)] transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-36 sm:w-36">
              <img
                src={track.albumImageUrl}
                alt={`${track.title} — ${track.album}`}
                width={144}
                height={144}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </CurtainGlowCard>
      </div>
    </section>
  );
}
