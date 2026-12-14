import React, { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Send,
  Shuffle,
  Sparkles,
  Video,
} from "lucide-react";
import { siteContent } from "@/data/content";
import type { CubeSceneHandle, CubeStatusState } from "@/components/three/CubeScene";
import { DirectMailBox } from "@/components/common/DirectMailBox";
import { LazyInView } from "@/components/common/LazyInView";
import { socialIconMap } from "@/components/common/SocialIcon";
import { Clock24Hour } from "./Clock24Hour";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const CubeScene = React.lazy(() => import("@/components/three/CubeScene"));
const GlobeScene = React.lazy(() => import("@/components/three/GlobeScene"));

function formatLiveTime(timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

export function BentoGridSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const [activePhilosophyId, setActivePhilosophyId] = useState(
    siteContent.bento.centerCard.philosophies[0].id
  );
  const [selectedTimezone, setSelectedTimezone] = useState(
    siteContent.bento.globeCard.timezones[1] // India default
  );
  const [mumbaiTime, setMumbaiTime] = useState(() =>
    formatLiveTime(siteContent.profile.timeZone)
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [showMailboxBack, setShowMailboxBack] = useState(false);
  const cubeRef = useRef<CubeSceneHandle>(null);
  const [cubeStatus, setCubeStatus] = useState<CubeStatusState>({
    isMixing: false,
    isSolved: false,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setMumbaiTime(formatLiveTime(siteContent.profile.timeZone));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.fromTo(
          ".bento-card",
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.4,
            stagger: 0.06,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
        return;
      }

      gsap.fromTo(
        ".bento-card",
        { opacity: 0, y: 40, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const activePhilosophy =
    siteContent.bento.centerCard.philosophies.find(
      (p) => p.id === activePhilosophyId
    ) ?? siteContent.bento.centerCard.philosophies[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.profile.phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Overview Bento Grid"
      className="relative py-12 sm:py-16"
    >
      <div className="relative">
        {/* ROW 1 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Card 1: Profile + 3D Cube */}
          <div className="bento-card group relative flex min-h-0 flex-col justify-between gap-5 overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-gradient-to-b from-zinc-100 to-white p-5 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.015] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)] dark:from-[#0e0e11] dark:to-[#070709] sm:p-6 lg:col-span-3 lg:min-h-[410px] lg:gap-0">
            <div>
              <h2 className="text-2xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-[1.7rem]">
                {siteContent.bento.profileCard.firstName}{" "}
                <span className="pr-1 font-serif font-normal italic text-zinc-500">
                  {siteContent.bento.profileCard.lastName}
                </span>
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>
                  {siteContent.bento.profileCard.locationLabel} • {mumbaiTime}
                </span>
              </p>
            </div>

            {/* 3D Rubik's Cube with grey radial spotlight + Randomize & status */}
            <div className="my-1 flex flex-col items-center">
              <div className="relative mx-auto flex aspect-square w-48 max-w-full items-center justify-center overflow-visible">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14)_0%,transparent_68%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                />
                <LazyInView
                  className="h-full w-full overflow-visible"
                  fallback={
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="h-24 w-24 rotate-12 rounded-2xl border border-white/10 bg-white/5" />
                    </div>
                  }
                >
                  <Suspense fallback={null}>
                    <CubeScene ref={cubeRef} onStatusChange={setCubeStatus} />
                  </Suspense>
                </LazyInView>
              </div>

              <div className="mt-1.5 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={cubeStatus.isMixing}
                  onClick={() => cubeRef.current?.randomize()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-black/[0.04] px-3.5 py-1 text-[11px] font-medium text-[var(--text-primary)] backdrop-blur-md transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 active:translate-y-[1px] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white/[0.05] dark:text-white"
                >
                  <Shuffle className={`h-3 w-3 ${cubeStatus.isMixing ? "animate-spin" : ""}`} />
                  <span>
                    {cubeStatus.isMixing
                      ? siteContent.bento.profileCard.mixingLabel
                      : siteContent.bento.profileCard.randomizeLabel}
                  </span>
                </button>
                <p
                  aria-live="polite"
                  className="text-center font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-500"
                >
                  {cubeStatus.isSolved
                    ? siteContent.bento.profileCard.statusSolved
                    : siteContent.bento.profileCard.statusHint}
                </p>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center justify-center gap-2.5 pt-2 sm:gap-3">
              {siteContent.socials.map((item) => {
                const Icon = socialIconMap[item.icon];
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    aria-label={item.label}
                    title={item.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-zinc-500 transition-all duration-200 hover:scale-110 hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-white dark:focus-visible:ring-white/50"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Card 2: Center Philosophy + Clock Notch Space */}
          <div className="bento-card relative flex min-h-0 flex-col justify-between gap-5 overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-gradient-to-b from-zinc-100 to-white p-5 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.015] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)] dark:from-[#0e0e11] dark:to-[#070709] sm:p-7 lg:col-span-6 lg:min-h-[410px] lg:gap-0 lg:pb-40">
            {/* Top Meta Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                <Navigation className="h-3 w-3" />
                <span>{siteContent.bento.centerCard.eyebrow}</span>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                {siteContent.bento.centerCard.philosophyHeading} +
              </div>
            </div>

            {/* Main Split Content */}
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <h2 className="text-3xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-[2.15rem]">
                  {siteContent.bento.centerCard.headingRegular}
                  <span className="block pr-1 font-serif font-normal italic leading-[1.18] text-zinc-500">
                    {siteContent.bento.centerCard.headingItalic}
                  </span>
                </h2>
                <p className="mt-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[13px]">
                  {siteContent.bento.centerCard.description}
                </p>
              </div>

              <div className="flex flex-col items-start sm:col-span-6 sm:items-end sm:text-right">
                <div className="flex flex-wrap gap-1.5 sm:justify-end">
                  {siteContent.bento.centerCard.philosophies.map((chip) => {
                    const active = chip.id === activePhilosophyId;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActivePhilosophyId(chip.id)}
                        className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                          active
                            ? "border-purple-500/60 bg-purple-500/15 text-[var(--text-primary)] shadow-[0_0_16px_rgba(168,85,247,0.2)] dark:text-white"
                            : "border-[var(--border-subtle)] bg-black/[0.03] text-zinc-500 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-white"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 min-h-[76px] w-full">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePhilosophy.id}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "none" }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                      transition={{ duration: 0.22 }}
                    >
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {activePhilosophy.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {activePhilosophy.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="hidden lg:block" />
          </div>

          {/* Card 3: Availability + Mail / Phone + Mailbox Back Form */}
          <div className="bento-card relative flex min-h-0 flex-col justify-between gap-5 overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-gradient-to-b from-zinc-100 to-white p-5 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.015] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)] dark:from-[#0e0e11] dark:to-[#070709] sm:p-6 lg:col-span-3 lg:min-h-[410px] lg:gap-0">
            <AnimatePresence mode="wait" initial={false}>
              {showMailboxBack ? (
                <motion.div
                  key="card-3-back"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: -18, scale: 0.97 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: 18, scale: 0.97 }}
                  transition={{ duration: reducedMotion ? 0.35 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-1 flex-col"
                >
                  <DirectMailBox
                    variant="card-back"
                    onBack={() => setShowMailboxBack(false)}
                    autoFocus
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="card-3-front"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: 18, scale: 0.97 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: -18, scale: 0.97 }}
                  transition={{ duration: reducedMotion ? 0.35 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-1 flex-col justify-between"
                >
                  {/* Top Status Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-black/5 dark:bg-white/[0.04]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]" />
                    </div>
                    <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-black/[0.03] px-3 py-1 text-[11px] font-medium text-zinc-700 dark:bg-white/[0.04] dark:text-zinc-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.85)] animate-pulse-dot" />
                      <span>{siteContent.bento.connectCard.eyebrow}</span>
                    </div>
                  </div>

                  {/* Headline */}
                  <div className="my-3">
                    <h2 className="text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-2xl">
                      {siteContent.bento.connectCard.headingRegular}
                    </h2>
                    <p className="pr-1 font-serif text-2xl italic leading-[1.2] text-zinc-500 sm:text-3xl">
                      {siteContent.bento.connectCard.headingItalic}
                    </p>
                  </div>

                  {/* Email (Opens Mail App) + Phone Block */}
                  <div className="border-t border-[var(--border-subtle)] pt-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={`mailto:${siteContent.profile.email}`}
                        aria-label={`Send email to ${siteContent.profile.email}`}
                        className="group/mail flex min-w-0 flex-1 flex-col items-start rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        <span className="flex w-full items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors group-hover/mail:text-emerald-400">
                          <Mail className="h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover/mail:text-emerald-400" />
                          <span className="truncate">{siteContent.profile.email}</span>
                        </span>
                        <span className="mt-1 pl-6 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                          {copiedEmail
                            ? siteContent.bento.connectCard.copiedToast
                            : siteContent.bento.connectCard.copyPrompt}
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label={`Copy email address ${siteContent.profile.email}`}
                        title="Copy email"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-zinc-500 transition-colors hover:border-[var(--border-hover)] hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        {copiedEmail ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {siteContent.profile.showPhone && (
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <a
                          href={`tel:${siteContent.profile.phone.replace(/\s+/g, "")}`}
                          aria-label={`Call ${siteContent.profile.phone}`}
                          className="group/phone flex min-w-0 items-center gap-2 rounded-lg text-xs font-medium text-zinc-600 transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:text-zinc-300 dark:hover:text-white"
                        >
                          <Phone className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-colors group-hover/phone:text-emerald-400" />
                          <span className="truncate font-mono">{siteContent.profile.phone}</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyPhone}
                          aria-label={`Copy phone number ${siteContent.profile.phone}`}
                          title="Copy phone number"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] text-zinc-500 transition-colors hover:border-[var(--border-hover)] hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                          {copiedPhone ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Actions: Quick Mailbox Flip + Connect Now */}
                  <div className="space-y-2 pt-3.5">
                    <button
                      type="button"
                      onClick={() => setShowMailboxBack(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600 transition-all duration-200 hover:border-emerald-500/60 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:text-emerald-300"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Open Mailbox</span>
                    </button>

                    <Link
                      to={siteContent.bento.connectCard.buttonPath}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_4px_0_#3f3f46] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 active:translate-y-[3px] active:scale-[0.99] active:shadow-[0_1px_0_#3f3f46] dark:bg-white dark:text-black dark:shadow-[0_4px_0_#a1a1aa] dark:hover:bg-zinc-100 dark:focus-visible:ring-white/60 dark:active:shadow-[0_1px_0_#a1a1aa]"
                    >
                      <span>{siteContent.bento.connectCard.buttonLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Center Floating 24-Hour Clock Notch */}
        <div className="my-4 flex justify-center lg:pointer-events-auto lg:absolute lg:left-1/2 lg:top-[50%] lg:z-20 lg:my-0 lg:-translate-x-1/2 lg:-translate-y-1/2">
          <div className="rounded-full bg-[var(--bg-primary)] p-3 shadow-[0_0_0_1px_var(--border-subtle)]">
            <Clock24Hour timeZone={selectedTimezone.timeZone} />
          </div>
        </div>

        {/* ROW 2 */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Card 4: Dotted Three.js Globe + Timezones */}
          <div className="bento-card relative flex min-h-0 flex-col justify-between overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-gradient-to-b from-zinc-100 to-white p-5 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.015] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)] dark:from-[#0e0e11] dark:to-[#070709] sm:p-7 lg:col-span-6 lg:min-h-[360px]">
            <div className="lg:pr-28">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                {siteContent.bento.globeCard.eyebrow}
              </p>
              <h2 className="mt-2 whitespace-pre-line text-2xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {siteContent.bento.globeCard.heading}
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
              {/* Globe Canvas (at least square, overflow: visible) */}
              <div className="relative mx-auto aspect-square w-60 max-w-full overflow-visible sm:col-span-7">
                <LazyInView
                  className="h-full w-full overflow-visible"
                  fallback={
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="h-40 w-40 rounded-full border border-white/10 bg-white/[0.02]" />
                    </div>
                  }
                >
                  <Suspense fallback={null}>
                    <GlobeScene
                      coordinates={selectedTimezone.coordinates}
                      activeLabel={selectedTimezone.label}
                      activeFlag={selectedTimezone.flag}
                    />
                  </Suspense>
                </LazyInView>
              </div>

              {/* Timezone Pills + Remote Label */}
              <div className="flex flex-col items-center gap-2 text-center sm:col-span-5 sm:items-end sm:text-right">
                <div className="flex flex-wrap justify-center gap-2 sm:flex-col sm:items-end">
                  {siteContent.bento.globeCard.timezones.map((tz) => {
                    const active = tz.id === selectedTimezone.id;
                    return (
                      <button
                        key={tz.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTimezone(tz)}
                        className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-white/50 ${
                          active
                            ? "border-transparent bg-zinc-900 text-white shadow-md dark:bg-white dark:text-black"
                            : "border-[var(--border-subtle)] bg-black/[0.03] text-zinc-600 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-white"
                        }`}
                      >
                        <span>{tz.label}</span>
                        <span>{tz.flag}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 text-center sm:mt-4 sm:text-right">
                  <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 sm:justify-end">
                    <MapPin className="h-3 w-3" />
                    <span>{siteContent.bento.globeCard.remoteLabel}</span>
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                    {selectedTimezone.label} • {formatLiveTime(selectedTimezone.timeZone)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 5: Built Clario + Three Tilted Phone Mockups */}
          <div className="bento-card group relative flex min-h-0 flex-col justify-between overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-gradient-to-b from-zinc-100 to-white p-5 pb-0 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.015] hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.06)] dark:from-[#0e0e11] dark:to-[#070709] sm:p-7 sm:pb-0 lg:col-span-6 lg:min-h-[360px]">
            {/* Top-right heading */}
            <div className="flex flex-col items-end text-right lg:pl-28">
              <h2 className="text-2xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {siteContent.bento.ventureCard.headingRegular}{" "}
                <span className="bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text pr-2 font-serif text-3xl font-normal italic text-transparent sm:text-4xl">
                  {siteContent.bento.ventureCard.headingItalic}
                </span>
              </h2>
              <p className="mt-1 font-mono text-[11px] italic text-zinc-500">
                {siteContent.bento.ventureCard.tagline}
              </p>
            </div>

            {/* Three Tilted Phone Mockups */}
            <a
              href={siteContent.bento.ventureCard.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Clario live platform"
              className="relative mt-5 flex h-52 items-end justify-center gap-1.5 px-1 pt-3 sm:mt-6 sm:h-64 sm:gap-3 sm:px-2 sm:pt-4"
            >
              {/* Left Phone */}
              <div className="relative h-44 w-[96px] -rotate-6 translate-y-4 overflow-hidden rounded-t-[20px] border border-white/15 bg-[#09090b] p-2 shadow-2xl transition-transform duration-300 group-hover:-rotate-3 group-hover:translate-y-2 sm:h-52 sm:w-40 sm:rounded-t-[24px] sm:p-3">
                <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-white/15" />
                <div className="flex items-center justify-between text-[9px] text-zinc-400">
                  <span className="font-semibold text-white">Clario</span>
                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[8px] text-rose-300">
                    LIVE
                  </span>
                </div>
                <div className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-white">
                    <Video className="h-3 w-3 text-rose-400" />
                    <span>WebRTC Room</span>
                  </div>
                  <p className="mt-1 text-[8px] leading-relaxed text-zinc-400">
                    Low-latency P2P audio/video with TURN fallback.
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <div className="h-12 rounded-lg bg-gradient-to-br from-rose-500/25 to-transparent border border-white/10" />
                  <div className="h-12 rounded-lg bg-white/[0.04] border border-white/10" />
                </div>
              </div>

              {/* Center Featured Phone */}
              <div className="relative z-10 h-52 w-[138px] overflow-hidden rounded-t-[22px] border border-white/20 bg-[#0b0b0e] p-2.5 shadow-[0_-10px_40px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:-translate-y-2 sm:h-60 sm:w-44 sm:rounded-t-[26px] sm:p-3.5">
                <div className="mx-auto mb-3 h-2 w-12 rounded-full bg-black ring-1 ring-white/15" />
                <div className="text-[9px] font-mono uppercase tracking-[0.18em] text-rose-400">
                  FIXFORWARD TOP 5
                </div>
                <div className="mt-1 text-xs font-bold leading-snug text-white">
                  Collaborative EdTech for builders.
                </div>
                <p className="mt-1.5 text-[9px] leading-relaxed text-zinc-400">
                  Live video rooms, Socket.io signaling, Prisma schema &amp; AI summaries.
                </p>
                <div className="mt-3 flex items-center justify-center rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 py-1.5 text-[9px] font-semibold text-white">
                  Explore Clario →
                </div>
                <div className="mt-2.5 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-[8px] text-zinc-400">
                  Ratan Tata Innovation Hub
                </div>
              </div>

              {/* Right Phone */}
              <div className="relative h-44 w-[96px] rotate-6 translate-y-4 overflow-hidden rounded-t-[20px] border border-white/15 bg-[#09090b] p-2 shadow-2xl transition-transform duration-300 group-hover:rotate-3 group-hover:translate-y-2 sm:h-52 sm:w-40 sm:rounded-t-[24px] sm:p-3">
                <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-white/15" />
                <div className="flex items-center gap-1 text-[9px] font-semibold text-white">
                  <Sparkles className="h-3 w-3 text-amber-400" />
                  <span>AI Summary</span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                    <div className="h-1.5 w-16 rounded bg-white/30" />
                    <div className="mt-1.5 h-1 w-24 rounded bg-white/15" />
                    <div className="mt-1 h-1 w-20 rounded bg-white/15" />
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                    <div className="h-1.5 w-12 rounded bg-emerald-400/50" />
                    <div className="mt-1.5 h-1 w-20 rounded bg-white/15" />
                  </div>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
