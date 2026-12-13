import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, Check, Loader2, Mail, Send } from "lucide-react";
import { siteContent } from "@/data/content";

export interface DirectMailPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

async function sendDirectMail(payload: DirectMailPayload): Promise<void> {
  const name = payload.name.trim();
  const email = payload.email.trim();
  const message = payload.message.trim();
  const subject = (payload.subject ?? `Direct mail from ${name}`).trim();

  if (!name) {
    throw new Error("Please enter your name.");
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!message || message.length < 2) {
    throw new Error("Please type a message before sending.");
  }

  // 1. Try Vercel serverless handler (/api/contact) when configured
  try {
    const apiRes = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, subject, message }),
    });
    const contentType = apiRes.headers.get("content-type") ?? "";
    if (apiRes.ok && contentType.includes("application/json")) {
      const data = (await apiRes.json()) as {
        ok?: boolean;
        configured?: boolean;
        error?: string;
      };
      if (data.configured && data.ok) {
        return;
      }
      if (data.error) {
        throw new Error(data.error);
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message !== "Failed to fetch") {
      if (
        err.message.includes("name") ||
        err.message.includes("email") ||
        err.message.includes("message")
      ) {
        throw err;
      }
    }
  }

  // 2. Zero-config FormSubmit AJAX delivery directly to Viraj's inbox
  const fsRes = await fetch(`https://formsubmit.co/ajax/${siteContent.profile.email}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      name,
      email,
      _replyto: email,
      _subject: subject,
      message,
      _captcha: "false",
    }),
  });

  if (!fsRes.ok) {
    throw new Error("Could not send right now. Please try again.");
  }
}

interface DirectMailBoxProps {
  variant?: "card-back" | "page";
  onBack?: () => void;
  autoFocus?: boolean;
}

export function DirectMailBox({
  variant = "page",
  onBack,
  autoFocus = false,
}: DirectMailBoxProps) {
  const uid = useId().replace(/:/g, "");
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!autoFocus) return;
    const id = window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 140);
    return () => window.clearTimeout(id);
  }, [autoFocus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorMsg("");

    try {
      await sendDirectMail({
        name,
        email,
        subject: variant === "page" && subject.trim() ? subject : undefined,
        message,
      });
      setStatus("sent");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to send mail. Please try again."
      );
    }
  };

  const isCardBack = variant === "card-back";

  return (
    <div
      className={
        isCardBack
          ? "flex h-full flex-col justify-between"
          : "rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-left shadow-lg sm:p-8"
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Mail className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              MAILBOX
            </p>
            {!isCardBack && (
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Send a message directly to {siteContent.profile.email}
              </p>
            )}
          </div>
        </div>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-black/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back</span>
          </button>
        )}
      </div>

      {status === "sent" ? (
        <div className="my-auto flex flex-col items-center justify-center py-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Check className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-[var(--text-primary)]">
            Mail sent directly to Viraj!
          </h3>
          <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
            Thanks for reaching out — your message has been delivered to {siteContent.profile.email}.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
            >
              Send another
            </button>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="rounded-full bg-zinc-900 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white dark:bg-white dark:text-black"
              >
                Back to card
              </button>
            )}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className={isCardBack ? "mt-3 flex flex-1 flex-col justify-between gap-2.5" : "mt-5 space-y-3"}
        >
          <div className={isCardBack ? "space-y-2" : "grid grid-cols-1 gap-3 sm:grid-cols-2"}>
            <div>
              <label className="sr-only" htmlFor={`mailbox-name-${uid}`}>
                Your Name
              </label>
              <input
                id={`mailbox-name-${uid}`}
                ref={nameInputRef}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/[0.02] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-emerald-400/70 focus:outline-none dark:bg-white/[0.03]"
              />
            </div>

            <div>
              <label className="sr-only" htmlFor={`mailbox-email-${uid}`}>
                Your Email
              </label>
              <input
                id={`mailbox-email-${uid}`}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email (you@domain.com)"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/[0.02] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-emerald-400/70 focus:outline-none dark:bg-white/[0.03]"
              />
            </div>
          </div>

          {!isCardBack && (
            <div>
              <label className="sr-only" htmlFor={`mailbox-subject-${uid}`}>
                Subject
              </label>
              <input
                id={`mailbox-subject-${uid}`}
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (optional)"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/[0.02] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-emerald-400/70 focus:outline-none dark:bg-white/[0.03]"
              />
            </div>
          )}

          <div className="flex-1">
            <label className="sr-only" htmlFor={`mailbox-message-${uid}`}>
              Message
            </label>
            <textarea
              id={`mailbox-message-${uid}`}
              required
              rows={isCardBack ? 4 : 4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message to Viraj..."
              className="h-full min-h-[84px] w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-black/[0.02] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-emerald-400/70 focus:outline-none dark:bg-white/[0.03]"
            />
          </div>

          {status === "error" && errorMsg && (
            <p role="alert" className="text-[11px] text-rose-500">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-black shadow-sm transition-all duration-200 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-60"
          >
            {status === "sending" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Send Mail</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
