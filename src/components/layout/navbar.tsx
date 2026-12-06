import Link from "next/link";

import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { Logo } from "@/components/marketing/logo";
import { Button } from "@/components/ui/button";
import { PRIMARY_CTA } from "@/lib/data/nav";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href="/" aria-label="RayneOps AI home">
          <Logo wordmarkClassName="max-[399px]:hidden" />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-3">
          <Button href={PRIMARY_CTA.href} size="sm">
            {PRIMARY_CTA.label}
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
