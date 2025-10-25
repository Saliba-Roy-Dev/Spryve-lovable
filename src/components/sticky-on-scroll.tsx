import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export default function StickyOnScroll({
  children,
  className,
  offset = 8,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    
    const sentinel = document.createElement("div");
    sentinel.style.position = "absolute";
    sentinel.style.top = "0px";
    sentinel.style.height = "1px";
    sentinel.style.width = "1px";
    el.prepend(sentinel);

    const io = new IntersectionObserver(
      ([entry]) => setStuck(entry.intersectionRatio === 0),
      { threshold: [0] }
    );
    io.observe(sentinel);
    
    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn("sticky z-30", className)}
      style={{ top: `calc(var(--header-h, 64px) + ${offset}px)` }}
    >
      <div
        className={cn(
          "transition-all duration-300",
          stuck && "backdrop-blur bg-background/80 border border-border/40 shadow-lg rounded-2xl"
        )}
      >
        {children}
      </div>
    </div>
  );
}
