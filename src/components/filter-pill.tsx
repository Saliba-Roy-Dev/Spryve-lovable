import { cn } from "@/lib/utils";

export function FilterPill({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center px-4 h-9 rounded-full border transition-all text-sm font-medium whitespace-nowrap",
        selected
          ? "bg-primary text-primary-foreground border-primary shadow-sm"
          : "bg-background text-foreground border-border hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {label}
    </button>
  );
}
