import { cn } from "@/lib/utils";

/**
 * RayneOps monogram: a stem, an engineered bowl, and a diagonal leg meeting at a node. It stays legible
 * down to favicon size because the whole mark is built from flat fills, not strokes.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-8 w-8", className)} aria-hidden="true" focusable="false">
      <rect x="16" y="12" width="12" height="40" rx="3" fill="currentColor" />
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M16 12 H40 C46.6 12 52 17.4 52 24 C52 30.6 46.6 36 40 36 H24 V12 Z
           M28 19 H40 C42.76 19 45 21.24 45 24 C45 26.76 42.76 29 40 29 H28 Z"
      />
      <path d="M24 36 L34 36 L50 52 L38 52 Z" fill="currentColor" />
      <circle cx="40" cy="24" r="4.5" className="fill-accent" />
    </svg>
  );
}

export function Logo({ className, wordmarkClassName }: { className?: string; wordmarkClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-8 w-8 text-fg" />
      <span className={cn("font-display text-lg font-semibold leading-none tracking-tight text-fg", wordmarkClassName)}>
        RayneOps <span className="font-medium text-accent-text">AI</span>
      </span>
    </span>
  );
}
