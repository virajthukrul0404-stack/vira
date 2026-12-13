import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";

export function NotFoundPage() {
  return (
    <PageTransition>
      <section className="flex min-h-[85svh] flex-col items-center justify-center py-28 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-zinc-500">
          ERROR 404
        </p>
        <h1 className="mt-3 font-display text-7xl font-black uppercase tracking-[-0.04em] text-[var(--text-primary)] sm:text-9xl">
          404
        </h1>
        <p className="mt-2 font-serif text-3xl italic text-zinc-500 sm:text-4xl">
          this page wandered off.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </section>
    </PageTransition>
  );
}
