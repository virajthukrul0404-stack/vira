import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Disc3 } from "lucide-react";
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
        <div className="overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
          <p className="curtains-heading-reveal font-mono text-[10px] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
            {siteContent.curtains.eyebrow}
          </p>
        </div>
        <div className="mt-2 overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
          <h2 className="curtains-heading-reveal text-3xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {siteContent.curtains.headingRegular}
          </h2>
        </div>
        <div className="overflow-hidden px-2 pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
          <p className="curtains-heading-reveal bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text pr-1 font-serif text-3xl font-normal italic leading-[1.2] text-transparent sm:text-5xl">
            {siteContent.curtains.headingItalic}
          </p>
        </div>
      </div>

      {/* 3 Equal Cards */}
      <div className="curtains-grid mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Open Source GitHub Spotlight with Glowing Green Arc */}
        <a
          href={siteContent.curtains.spotlightCard.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${siteContent.curtains.spotlightCard.brand} — ${siteContent.curtains.spotlightCard.ctaLabel} (${siteContent.curtains.spotlightCard.footerText})`}
          className="curtain-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.02] hover:border-[#3FB950]/45 hover:shadow-[0_0_28px_rgba(63,185,80,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3FB950]"
        >
          {/* Glowing GitHub Green Arc */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/2 h-52 w-[125%] -translate-x-1/2 rounded-[100%] border-[14px] border-[#2EA043]/80 opacity-80 blur-md transition-opacity duration-300 group-hover:opacity-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-1/2 h-40 w-full -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(63,185,80,0.32)_0%,rgba(46,160,67,0.22)_34%,rgba(35,134,54,0.10)_56%,transparent_70%)]"
          />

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
              <span className="block bg-gradient-to-r from-[#7EE787] to-[#3FB950] bg-clip-text pr-1 font-serif font-normal italic text-transparent">
                {siteContent.curtains.spotlightCard.headlineItalic}
              </span>
            </h3>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-8 text-xs">
            <span className="font-mono text-zinc-500">
              {siteContent.curtains.spotlightCard.footerText}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)] transition-transform duration-200 group-hover:translate-x-1">
              {siteContent.curtains.spotlightCard.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </a>

        {/* Card 2: Guestbook */}
        <div className="curtain-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.02] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-500">
              {siteContent.curtains.guestbookCard.eyebrow}
            </p>
            <h3 className="mt-3 text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
              {siteContent.curtains.guestbookCard.headingRegular}
              <span className="block bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text font-serif font-normal italic text-transparent">
                {siteContent.curtains.guestbookCard.headingItalic}
              </span>
            </h3>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {siteContent.curtains.guestbookCard.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-6">
            <div className="flex items-center gap-2.5">
              <div className="flex -space-x-2">
                {["V", "C", "A"].map((letter, idx) => (
                  <span
                    key={idx}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--bg-card)] bg-zinc-800 font-mono text-[10px] font-semibold text-zinc-300"
                  >
                    {letter}
                  </span>
                ))}
              </div>
              <span className="text-xs text-zinc-500">
                {siteContent.curtains.guestbookCard.caption}
              </span>
            </div>

            <Link
              to={siteContent.curtains.guestbookCard.path}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-black px-4 py-2 text-xs font-medium text-white shadow-[0_0_24px_rgba(249,115,22,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] hover:border-amber-400/70"
            >
              <span>{siteContent.curtains.guestbookCard.buttonLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 3: Last Played / Spotify Card with Spinning Vinyl */}
        <a
          href={track.songUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${track.isPlaying ? "Now Playing" : "Last Played"}: ${track.title} by ${track.artist} on Spotify`}
          className="curtain-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 pb-0 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.02] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {/* Atmospheric Album Art Backdrop */}
          <img
            src={track.albumImageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-35 transition-opacity duration-300 group-hover:opacity-45"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/90"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1DB954] text-black">
                  <Disc3 className="h-3.5 w-3.5" />
                </span>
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
        </a>
      </div>
    </section>
  );
}
