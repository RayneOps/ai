import Link from "next/link";

import { Logo } from "@/components/marketing/logo";
import { BUSINESS_EMAIL, CORE_MESSAGE, POSITIONING, WHATSAPP_URL } from "@/lib/config/site";
import { footerNav } from "@/lib/data/nav";

const linkClass = "text-sm text-fg-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-fg";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.8fr_0.8fr]">
          <div>
            <Logo />
            <p className="mt-4 font-display text-base font-medium text-fg">{CORE_MESSAGE}</p>
            <p className="mt-2 text-sm text-fg-muted">{POSITIONING}</p>
            <ul className="mt-5 space-y-2">
              <li>
                <a href={`mailto:${BUSINESS_EMAIL}`} className={linkClass}>
                  Email us
                </a>
              </li>
              <li>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {footerNav.map((column) => (
            <div key={column.heading}>
              <h2 className="text-sm font-semibold text-fg">{column.heading}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("http") ? (
                      <a href={link.href} className={linkClass} rel="noopener">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-12 border-t border-border pt-8 text-sm text-fg-subtle">&copy; 2026 RayneOps. RayneOps AI is the AI engineering and automation practice of RayneOps. All rights reserved.</p>
      </div>
    </footer>
  );
}
