import { MessageSquareQuote } from "lucide-react";
import { siteContent, TestimonialItem } from "@/data/content";

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <article className="flex w-[330px] shrink-0 flex-col justify-between rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-lg sm:w-[400px]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/[0.06] font-mono text-xs font-bold text-zinc-300">
            {item.avatarUrl ? (
              <img
                src={item.avatarUrl}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>PH</span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
              {item.name}
            </h3>
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              {item.role}
            </p>
          </div>
        </div>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-black/5 text-zinc-500 dark:bg-white/[0.04]">
          <MessageSquareQuote className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-zinc-100/70 p-4 dark:bg-[#050507]">
        <p className="font-syne text-xs font-extrabold uppercase leading-relaxed tracking-tight text-[var(--text-primary)] sm:text-[13px]">
          {item.quote}
        </p>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const items = siteContent.testimonials.items;
  const reversed = [...items].reverse();

  return (
    <section className="relative py-16 sm:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {siteContent.testimonials.headingRegular}{" "}
          <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text font-serif font-normal italic text-transparent">
            {siteContent.testimonials.headingItalic}
          </span>
        </h2>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
          PLACEHOLDER CARDS · SUPPLY REAL QUOTES IN CONTENT.TS
        </p>
      </div>

      {/* Full-width opposite marquee rows with edge fade */}
      <div className="pause-on-hover relative left-1/2 mt-10 w-screen -translate-x-1/2 space-y-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="animate-marquee-left gap-4">
          {[...items, ...items, ...items].map((item, idx) => (
            <div key={`row1-${item.id}-${idx}`} className="pr-4">
              <TestimonialCard item={item} />
            </div>
          ))}
        </div>

        <div className="animate-marquee-right gap-4">
          {[...reversed, ...reversed, ...reversed].map((item, idx) => (
            <div key={`row2-${item.id}-${idx}`} className="pr-4">
              <TestimonialCard item={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
