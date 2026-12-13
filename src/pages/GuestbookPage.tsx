import React, { useState } from "react";
import { Feather, Send } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  date: string;
}

const STORAGE_KEY = "vt-guestbook-entries";

export function GuestbookPage() {
  const [entries, setEntries] = useState<GuestbookEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as GuestbookEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    const next: GuestbookEntry[] = [
      {
        id: `${Date.now()}`,
        name: name.trim(),
        message: message.trim(),
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      },
      ...entries,
    ];
    setEntries(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setName("");
    setMessage("");
  };

  return (
    <PageTransition>
      <section className="pt-32 pb-16 sm:pt-40">
        <div className="text-center">
          <h1 className="font-display text-5xl font-black uppercase tracking-[-0.04em] text-[var(--text-primary)] sm:text-7xl md:text-8xl">
            GUESTBOOK
          </h1>
          <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.4em] text-zinc-500 sm:text-xs">
            VISITORS WALL
          </p>
          <p className="mt-1 font-serif text-3xl italic text-[var(--text-primary)] sm:text-4xl">
            leave your signature.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-2xl">
          <form
            onSubmit={handleSubmit}
            className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
              <Feather className="h-3.5 w-3.5" />
              <span>SIGN THE WALL (LOCAL PREVIEW)</span>
            </div>

            <div className="mt-5 space-y-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={60}
                required
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/[0.03] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-[var(--border-hover)] focus:outline-none dark:bg-white/[0.03]"
              />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a short note..."
                rows={3}
                maxLength={240}
                required
                className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-black/[0.03] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-[var(--border-hover)] focus:outline-none dark:bg-white/[0.03]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.02] dark:bg-white dark:text-black"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Post Signature</span>
              </button>
            </div>
          </form>

          <div className="mt-8 space-y-3">
            {entries.length === 0 ? (
              <p className="py-8 text-center font-mono text-xs text-zinc-500">
                No signatures yet in this browser. Be the first to leave one above.
              </p>
            ) : (
              entries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {entry.name}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {entry.date}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {entry.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </PageTransition>
  );
}
