import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const badgeVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 6 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 220, damping: 24 } },
  hover: { y: -2, scale: 1.02, transition: { duration: 0.18 } },
};

export function IconBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={badgeVariants}
      whileHover="hover"
      className={cn(
        // base size; shrinks on mobile via responsive utility
        "relative inline-flex h-14 w-14 items-center justify-center rounded-full",
        // ring + glow
        "ring-1 ring-primary/30 bg-primary/5 shadow-[0_0_30px_-8px_hsl(var(--primary)/0.4)]",
        // soft idle float (disabled for reduced motion)
        "animate-float-slow motion-reduce:animate-none",
        className
      )}
      aria-hidden="true"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        {children}
      </div>
      {/* faint radial highlight */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.12),transparent_60%)]" />
    </motion.div>
  );
}
