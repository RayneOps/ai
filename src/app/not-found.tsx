import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-32 text-center">
      <p className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-accent">404</p>
      <h1 className="balance-text mt-4 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">We couldn&rsquo;t find that page.</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-fg-muted">The page you&rsquo;re looking for may have moved or no longer exists.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/">Back to home</Button>
        <Button href="/contact" variant="secondary">
          Start a project
        </Button>
      </div>
    </div>
  );
}
