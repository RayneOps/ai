"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { primaryNav } from "@/lib/data/nav";
import { cn } from "@/lib/utils";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-7">
      {primaryNav.map((link) => {
        const active = pathname === link.href;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn("text-sm font-medium transition-colors hover:text-fg", active ? "text-fg" : "text-fg-muted")}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
