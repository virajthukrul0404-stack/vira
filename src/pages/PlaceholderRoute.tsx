import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";

interface PlaceholderRouteProps {
  title: string;
  subtitle: string;
  gateNote?: string;
}

export function PlaceholderRoute({ title, subtitle, gateNote }: PlaceholderRouteProps) {
  return (
    <PageTransition>
      <section className="flex min-h-[85svh] flex-col items-center justify-center py-28 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-zinc-500">
          {subtitle}
        </p>
        <h1 className="mt-3 font-display text-5xl font-black uppercase tracking-tight sm:text-7xl">
          {title}
        </h1>
        {gateNote && (
          <p className="mt-4 max-w-md text-sm text-zinc-500">{gateNote}</p>
        )}
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--border-hover)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </section>
    </PageTransition>
  );
}
