import Link from "next/link";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Overview", href: "/archive" },
  { label: "Ideas & Experiments", href: "/ideas" },
  { label: "Collaborations", href: "/collaborations" },
  { label: "Achievements", href: "/achievements" },
  { label: "Journal", href: "/journal" },
];

export function ArchiveNav({ active }: { active: string }) {
  return (
    <nav
      aria-label="Archive sections"
      className="-mx-4 overflow-x-auto px-4 no-scrollbar"
    >
      <ul className="flex min-w-max items-center gap-1 border-y border-line py-2">
        {LINKS.map((link) => {
          const isActive = active === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "eyebrow-sm inline-flex px-3 py-2 transition-colors",
                  isActive
                    ? "bg-ink text-paper"
                    : "text-ink-3 hover:bg-paper-2 hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
