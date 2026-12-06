export function IllustrativeBadge({ label = "Illustrative scenario" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-warning" />
      {label}
    </span>
  );
}
