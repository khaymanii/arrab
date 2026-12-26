import { cn } from "@/lib/utils";

export function StudioMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-4 w-4", className)}
      aria-hidden="true"
      fill="none"
    >
      <rect x="1" y="1" width="10" height="10" fill="currentColor" />
      <rect x="13" y="1" width="10" height="10" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="13" width="10" height="10" stroke="currentColor" strokeWidth="1.5" />
      <rect x="13" y="13" width="10" height="10" fill="currentColor" />
    </svg>
  );
}
