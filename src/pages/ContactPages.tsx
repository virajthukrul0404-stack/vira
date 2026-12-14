import { useState } from "react";
import { ArrowUpRight, Check, Copy, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { siteContent } from "@/data/content";
import { DirectMailBox } from "@/components/common/DirectMailBox";
import { PageTransition } from "@/components/layout/PageTransition";
import { Footer } from "@/components/layout/Footer";

interface ContactPagesProps {
  mode: "book-call" | "contact";
}

export function ContactPages({ mode }: ContactPagesProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.profile.phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <PageTransition>
      <section className="pt-32 pb-20 sm:pt-40">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1 text-xs text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span>{siteContent.profile.availabilityText}</span>
          </div>

          <h1 className="mt-6 font-display text-5xl font-black uppercase leading-[1.06] tracking-normal text-[var(--text-primary)] sm:text-7xl">
            {mode === "book-call" ? "BOOK A CALL" : "GET IN TOUCH"}
          </h1>
          <p className="mt-2 font-serif text-3xl italic leading-[1.2] text-zinc-500 sm:text-4xl">
            {mode === "book-call"
              ? "let's talk about your next product."
              : "build something useful together."}
          </p>

          <div
            className={`mt-12 grid grid-cols-1 gap-4 text-left ${
              siteContent.profile.showPhone ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <a
              href={`mailto:${siteContent.profile.email}`}
              className="group flex flex-col justify-between rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <div className="flex items-center justify-between">
                <Mail className="h-5 w-5 text-zinc-400" />
                <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-8">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  EMAIL DIRECTLY
                </div>
                <div className="mt-1 [overflow-wrap:anywhere] text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                  {siteContent.profile.email}
                </div>
              </div>
            </a>

            {siteContent.profile.showPhone && (
              <a
                href={`tel:${siteContent.profile.phone.replace(/\s+/g, "")}`}
                className="group flex flex-col justify-between rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
              >
                <div className="flex items-center justify-between">
                  <Phone className="h-5 w-5 text-zinc-400" />
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="mt-8">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    PHONE / CALL
                  </div>
                  <div className="mt-1 [overflow-wrap:anywhere] font-mono text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    {siteContent.profile.phone}
                  </div>
                </div>
              </a>
            )}

            <a
              href={
                siteContent.socials.find((s) => s.icon === "linkedin")?.href ??
                "https://linkedin.com/in/virajthukrul"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              <div className="flex items-center justify-between">
                <Linkedin className="h-5 w-5 text-zinc-400" />
                <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-8">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  LINKEDIN
                </div>
                <div className="mt-1 [overflow-wrap:anywhere] text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                  linkedin.com/in/virajthukrul
                </div>
              </div>
            </a>
          </div>

          <div className="mt-6">
            <DirectMailBox variant="page" />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedEmail ? "Copied Email" : "Copy Email"}</span>
            </button>

            {siteContent.profile.showPhone && (
              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {copiedPhone ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedPhone ? "Copied Phone" : "Copy Phone"}</span>
              </button>
            )}

            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              <MapPin className="h-3.5 w-3.5" />
              <span>{siteContent.profile.location}</span>
            </span>
          </div>
        </div>
      </section>

      <Footer />
    </PageTransition>
  );
}
