import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ChevronDown,
  Command,
  Contrast,
  Feather,
  Laptop,
  Menu,
  Users,
  X,
} from "lucide-react";
import { siteContent } from "@/data/content";
import { useTheme } from "@/context/ThemeContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface NavbarProps {
  onOpenCommand: () => void;
}

const moreRoutes = ["/links", "/uses", "/guestbook"];

export function Navbar({ onOpenCommand }: NavbarProps) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    if (!moreOpen && !mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
        moreButtonRef.current?.focus();
      } else if (moreOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        const links = moreMenuRef.current?.querySelectorAll<HTMLAnchorElement>("a");
        if (!links || links.length === 0) return;
        e.preventDefault();
        const currentIdx = Array.from(links).indexOf(
          document.activeElement as HTMLAnchorElement
        );
        const nextIdx =
          e.key === "ArrowDown"
            ? (currentIdx + 1) % links.length
            : (currentIdx - 1 + links.length) % links.length;
        links[nextIdx]?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moreOpen, mobileOpen]);

  const isMoreActive = moreRoutes.includes(location.pathname);

  const iconMap = {
    users: Users,
    laptop: Laptop,
    feather: Feather,
  } as const;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-8 md:px-14 lg:px-20">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4">
        {/* Left: Monogram + divider + live dot + two-line status */}
        <Link
          to="/"
          className="pointer-events-auto group flex items-center gap-3.5 rounded-full py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <img
            src="/assets/logo-v.png"
            alt={siteContent.profile.fullName}
            width={34}
            height={23}
            className="h-5 w-auto select-none invert transition-transform duration-300 group-hover:scale-105 dark:invert-0 sm:h-[22px]"
          />
          <span className="hidden h-5 w-px bg-[var(--border-subtle)] sm:block" />
          <div className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.85)] animate-pulse-dot" />
            <div className="flex flex-col text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.35]">
              <span className="text-zinc-500 dark:text-zinc-400">
                {siteContent.profile.taglineTop}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {siteContent.profile.taglineBottom}
              </span>
            </div>
          </div>
        </Link>

        {/* Center: Floating Glass Pill Nav (Desktop) */}
        <div ref={moreRef} className="pointer-events-auto relative hidden md:block">
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--nav-bg)] p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl"
          >
            <LayoutGroup id="nav-pill">
            {siteContent.navigation.primary.map((item) => {
              const active =
                item.path === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative z-10 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-white/50 ${
                    active
                      ? "text-[var(--nav-pill-active-text)]"
                      : "text-zinc-500 hover:text-[var(--text-primary)] dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={
                        reducedMotion
                          ? { duration: 0.1 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--nav-pill-active-bg)] shadow-sm"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}

            {/* More Dropdown Trigger */}
            <button
              ref={moreButtonRef}
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`relative z-10 flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-white/50 ${
                isMoreActive
                  ? "text-[var(--nav-pill-active-text)]"
                  : "text-zinc-500 hover:text-[var(--text-primary)] dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {isMoreActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={
                    reducedMotion
                      ? { duration: 0.1 }
                      : { type: "spring", stiffness: 380, damping: 32 }
                  }
                  className="absolute inset-0 -z-10 rounded-full bg-[var(--nav-pill-active-bg)] shadow-sm"
                />
              )}
              <span>More</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            </LayoutGroup>

            <span className="mx-1.5 h-5 w-px bg-[var(--border-subtle)]" />

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-black/5 text-zinc-600 transition-all duration-200 hover:scale-105 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-white/[0.06] dark:text-zinc-300 dark:hover:text-white dark:focus-visible:ring-white/50"
            >
              <Contrast
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  theme === "light" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Book a Call CTA */}
            <Link
              to={siteContent.navigation.cta.path}
              className="ml-1 rounded-full border border-[var(--border-subtle)] bg-black/5 px-4 py-1.5 text-[13px] font-medium text-[var(--text-primary)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-[var(--border-hover)] hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-white/[0.07] dark:text-white/90 dark:hover:bg-white/[0.14] dark:focus-visible:ring-white/50"
            >
              {siteContent.navigation.cta.label}
            </Link>
          </nav>

          {/* More Popover Cards */}
          <AnimatePresence>
            {moreOpen && (
              <motion.div
                ref={moreMenuRef}
                role="menu"
                aria-label="More pages"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-1/2 mt-3 grid w-[420px] -translate-x-1/2 grid-cols-12 gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-white/95 p-2.5 shadow-2xl backdrop-blur-2xl dark:bg-[#0d0d0f]/95"
              >
                {/* Labs Feature Card with 3D Box SVG */}
                <Link
                  to={siteContent.navigation.more.featured.path}
                  role="menuitem"
                  className="group relative col-span-5 flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-zinc-100/80 p-3.5 transition-colors hover:border-[var(--border-hover)] hover:bg-zinc-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] dark:focus-visible:ring-white/50"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {siteContent.navigation.more.featured.label}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-center">
                    <svg
                      viewBox="0 0 120 110"
                      className="h-24 w-24 transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5"
                      fill="none"
                      aria-hidden="true"
                    >
                      {/* Isometric 3D open box */}
                      <polygon
                        points="60,26 98,44 60,62 22,44"
                        className="fill-zinc-400/20 stroke-zinc-400/40 dark:fill-white/10 dark:stroke-white/25"
                        strokeWidth="1"
                      />
                      <polygon
                        points="22,44 60,62 60,96 22,78"
                        className="fill-zinc-500/25 stroke-zinc-400/30 dark:fill-white/[0.07] dark:stroke-white/15"
                        strokeWidth="1"
                      />
                      <polygon
                        points="98,44 60,62 60,96 98,78"
                        className="fill-zinc-600/30 stroke-zinc-400/30 dark:fill-white/[0.04] dark:stroke-white/15"
                        strokeWidth="1"
                      />
                      {/* Open flaps */}
                      <polygon
                        points="22,44 60,26 48,14 12,32"
                        className="fill-zinc-300/40 stroke-zinc-400/40 dark:fill-white/15 dark:stroke-white/30"
                        strokeWidth="1"
                      />
                      <polygon
                        points="98,44 60,26 72,14 108,32"
                        className="fill-zinc-300/35 stroke-zinc-400/40 dark:fill-white/15 dark:stroke-white/30"
                        strokeWidth="1"
                      />
                      <polygon
                        points="22,44 60,62 50,74 14,56"
                        className="fill-zinc-200/50 stroke-zinc-400/40 dark:fill-white/20 dark:stroke-white/35"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>
                </Link>

                {/* Stacked 3 Quick Cards */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: {
                      transition: { staggerChildren: reducedMotion ? 0 : 0.05 },
                    },
                  }}
                  className="col-span-7 flex flex-col gap-2"
                >
                  {siteContent.navigation.more.items.map((sub) => {
                    const Icon = iconMap[sub.icon];
                    return (
                      <motion.div
                        key={sub.path}
                        variants={{
                          hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 },
                          visible: { opacity: 1, y: 0 },
                        }}
                      >
                        <Link
                          to={sub.path}
                          role="menuitem"
                          className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-zinc-100/80 px-3.5 py-2.5 transition-colors hover:border-[var(--border-hover)] hover:bg-zinc-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] dark:focus-visible:ring-white/50"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/5 text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-300">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                              {sub.label}
                            </div>
                            <div className="text-[11px] text-zinc-500">{sub.subtitle}</div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Command Palette Button & Mobile Menu Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--nav-bg)] text-[var(--text-primary)] backdrop-blur-xl md:hidden"
          >
            <Contrast className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette (Ctrl+K)"
            title="Command Palette (Ctrl+K)"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--nav-bg)] text-zinc-600 shadow-lg backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-300 dark:hover:text-white dark:focus-visible:ring-white/50"
          >
            <Command className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--nav-bg)] text-[var(--text-primary)] backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-white/50 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mx-auto mt-3 max-w-md rounded-2xl border border-[var(--border-subtle)] bg-white/95 p-3 shadow-2xl backdrop-blur-2xl dark:bg-[#0c0c0f]/95 md:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {[
                ...siteContent.navigation.primary,
                { label: "Links", path: "/links" },
                { label: "Uses", path: "/uses" },
                { label: "Guestbook", path: "/guestbook" },
                { label: "Book a Call", path: "/book-call" },
              ].map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--nav-pill-active-bg)] text-[var(--nav-pill-active-text)]"
                        : "text-zinc-500 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
