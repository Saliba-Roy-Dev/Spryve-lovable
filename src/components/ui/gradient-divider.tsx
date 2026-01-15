import { cn } from "@/lib/utils";

interface GradientDividerProps {
  className?: string;
  glow?: boolean;
}

/**
 * Premium hairline gradient divider
 * Uses a gradient from transparent → subtle white → transparent
 * Optional subtle cyan glow effect
 */
const GradientDivider = ({ className, glow = false }: GradientDividerProps) => {
  return (
    <div
      className={cn(
        "h-px w-full",
        "bg-gradient-to-r from-transparent via-white/10 to-transparent",
        glow && "shadow-[0_0_16px_rgba(34,211,238,0.08)]",
        className
      )}
      aria-hidden="true"
    />
  );
};

export { GradientDivider };
