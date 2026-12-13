import { Link } from "react-router-dom";
import { Github, Linkedin, Mail, Phone } from "lucide-react";
import { siteContent } from "@/data/content";

export function Footer() {
  const iconMap = {
    github: Github,
    linkedin: Linkedin,
    mail: Mail,
    phone: Phone,
    globe: Mail,
  } as const;

  return (
    <footer className="relative pt-4 pb-16">
      {/* Main Footer Card */}
      <div className="rounded-[28px] border border-[var(--border-subtle)] bg-zinc-100/80 p-7 dark:bg-[#0b0b0e] sm:p-10 md:p-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Signature & Bio */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="inline-block py-1 font-script text-4xl leading-[1.25] text-[var(--text-primary)] transition-opacity hover:opacity-80 sm:text-5xl"
            >
              {siteContent.footer.signature}
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[13px]">
              {siteContent.footer.bio}
            </p>
          </div>

          {/* Right Link Columns */}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5 lg:col-span-8">
            {siteContent.footer.columns.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-medium text-zinc-500">
                  {col.heading}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map((item) => {
                    const isExternal = "external" in item && item.external;
                    return (
                      <li key={item.label}>
                        {isExternal ? (
                          <a
                            href={item.path}
                            target={item.path.startsWith("http") ? "_blank" : undefined}
                            rel={
                              item.path.startsWith("http")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            className="text-xs font-medium text-[var(--text-primary)] underline-offset-4 transition-colors hover:text-zinc-400 hover:underline sm:text-[13px]"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link
                            to={item.path}
                            className="text-xs font-medium text-[var(--text-primary)] underline-offset-4 transition-colors hover:text-zinc-400 hover:underline sm:text-[13px]"
                          >
                            {item.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Social Row */}
      <div className="mt-6 flex flex-col items-center justify-between gap-4 px-2 sm:flex-row">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
          {siteContent.footer.copyright}
        </p>
        <div className="flex items-center gap-3">
          {siteContent.socials.map((social) => {
            const Icon = iconMap[social.icon];
            return (
              <a
                key={social.label}
                href={social.href}
                target={social.href.startsWith("http") ? "_blank" : undefined}
                rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                aria-label={social.label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-zinc-500 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.04] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] dark:text-zinc-400 dark:hover:text-white"
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
