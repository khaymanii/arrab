import { IDEA_STAGES, type IdeaStage } from "@/lib/content/schema";
import { STAGE_LABELS } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export function StageTrack({
  stage,
  className,
}: {
  stage: IdeaStage;
  className?: string;
}) {
  const currentIndex = IDEA_STAGES.indexOf(stage);
  return (
    <ol
      className={cn(
        "grid gap-px border border-line bg-line sm:grid-cols-7",
        className,
      )}
    >
      {IDEA_STAGES.map((item, index) => {
        const active = index === currentIndex;
        const passed = index < currentIndex;
        return (
          <li
            key={item}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex min-h-22 flex-col justify-between gap-3 bg-paper p-3",
              active && "bg-ink text-paper",
              passed && "bg-paper-2",
            )}
          >
            <span
              className={cn(
                "font-mono text-[0.55rem] tracking-widest",
                active ? "text-signal" : "text-ink-3",
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span
              className={cn(
                "text-[0.72rem] leading-tight",
                active ? "text-paper" : passed ? "text-ink" : "text-ink-3",
              )}
            >
              {STAGE_LABELS[item]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
