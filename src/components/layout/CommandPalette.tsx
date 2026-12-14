import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Copy,
  Feather,
  FolderKanban,
  Github,
  Home,
  Instagram,
  Laptop,
  Link2,
  Linkedin,
  Mail,
  Search,
  User,
  X,
} from "lucide-react";
import { siteContent } from "@/data/content";
import { XIcon } from "@/components/common/SocialIcon";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  group: "Pages" | "Connect" | "Actions";
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.profile.email);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        onClose();
      }, 900);
    } catch {
      onClose();
    }
  };

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "home",
        group: "Pages",
        label: "Home",
        hint: "/",
        icon: Home,
        action: () => {
          navigate("/");
          onClose();
        },
      },
      {
        id: "about",
        group: "Pages",
        label: "About",
        hint: "/about",
        icon: User,
        action: () => {
          navigate("/about");
          onClose();
        },
      },
      {
        id: "work",
        group: "Pages",
        label: "Work / Projects",
        hint: "/projects",
        icon: FolderKanban,
        action: () => {
          navigate("/projects");
          onClose();
        },
      },
      {
        id: "blogs",
        group: "Pages",
        label: "Blogs",
        hint: "/blogs",
        icon: BookOpen,
        action: () => {
          navigate("/blogs");
          onClose();
        },
      },
      {
        id: "links",
        group: "Pages",
        label: "Links",
        hint: "/links",
        icon: Link2,
        action: () => {
          navigate("/links");
          onClose();
        },
      },
      {
        id: "uses",
        group: "Pages",
        label: "Uses",
        hint: "/uses",
        icon: Laptop,
        action: () => {
          navigate("/uses");
          onClose();
        },
      },
      {
        id: "guestbook",
        group: "Pages",
        label: "Guestbook",
        hint: "/guestbook",
        icon: Feather,
        action: () => {
          navigate("/guestbook");
          onClose();
        },
      },
      {
        id: "book-call",
        group: "Pages",
        label: "Book a Call",
        hint: "/book-call",
        icon: Calendar,
        action: () => {
          navigate("/book-call");
          onClose();
        },
      },
      {
        id: "contact",
        group: "Pages",
        label: "Contact",
        hint: "/contact",
        icon: Mail,
        action: () => {
          navigate("/contact");
          onClose();
        },
      },
      {
        id: "github",
        group: "Connect",
        label: "GitHub — virajthukrul0404-stack",
        hint: "External",
        icon: Github,
        action: () => {
          const href =
            siteContent.socials.find((s) => s.icon === "github")?.href ??
            "https://github.com/virajthukrul0404-stack";
          window.open(href, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "linkedin",
        group: "Connect",
        label: "LinkedIn — Viraj Thukrul",
        hint: "External",
        icon: Linkedin,
        action: () => {
          const href =
            siteContent.socials.find((s) => s.icon === "linkedin")?.href ??
            "https://linkedin.com/in/virajthukrul";
          window.open(href, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "instagram",
        group: "Connect",
        label: "Instagram — @thk.viraj",
        hint: "External",
        icon: Instagram,
        action: () => {
          const href =
            siteContent.socials.find((s) => s.icon === "instagram")?.href ??
            "https://www.instagram.com/thk.viraj?evlk=ZDNlZDc0MzIxNw==";
          window.open(href, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "x",
        group: "Connect",
        label: "X — @viraj_thuk64094",
        hint: "External",
        icon: XIcon,
        action: () => {
          const href =
            siteContent.socials.find((s) => s.icon === "x")?.href ??
            "https://x.com/viraj_thuk64094";
          window.open(href, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "copy-email",
        group: "Actions",
        label: copied ? "Copied email!" : `Copy email (${siteContent.profile.email})`,
        hint: "Clipboard",
        icon: copied ? Check : Copy,
        action: handleCopyEmail,
      },
    ],
    [copied, navigate, onClose]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const groups = (["Pages", "Connect", "Actions"] as const)
    .map((group) => ({
      group,
      entries: filtered.filter((item) => item.group === group),
    }))
    .filter((g) => g.entries.length > 0);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || filtered.length === 0) return;
    const onArrowKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter" && document.activeElement === inputRef.current) {
        e.preventDefault();
        filtered[activeIndex]?.action();
      }
    };
    window.addEventListener("keydown", onArrowKey);
    return () => window.removeEventListener("keydown", onArrowKey);
  }, [open, filtered, activeIndex]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.2 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white/95 shadow-2xl backdrop-blur-2xl dark:bg-[#0d0d10]/95"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search pages..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {groups.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500">No matching commands.</p>
              ) : (
                groups.map(({ group, entries }) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      {group}
                    </div>
                    {entries.map((item) => {
                      const Icon = item.icon;
                      const isActive = filtered[activeIndex]?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={item.action}
                          onMouseEnter={() => {
                            const idx = filtered.findIndex((f) => f.id === item.id);
                            if (idx >= 0) setActiveIndex(idx);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-white/50 ${
                            isActive
                              ? "bg-black/5 dark:bg-white/[0.08]"
                              : "hover:bg-black/5 dark:hover:bg-white/[0.07]"
                          }`}
                        >
                          <span className="flex items-center gap-3 text-[var(--text-primary)]">
                            <Icon className="h-4 w-4 text-zinc-400" />
                            <span>{item.label}</span>
                          </span>
                          <span className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                            {item.hint}
                            {item.hint === "External" && <ArrowUpRight className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 font-mono text-[10px] text-zinc-500">
              <span>VIRAJ THUKRUL · NAVIGATION</span>
              <span>ESC TO CLOSE</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
