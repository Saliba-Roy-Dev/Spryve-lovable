import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Enable hover lift effect with shadow */
  hoverLift?: boolean;
  /** Enable border glow on hover */
  hoverGlow?: boolean;
  /** Glass intensity - affects backdrop blur and transparency */
  glassIntensity?: "subtle" | "medium" | "strong";
}

const glassIntensityStyles = {
  subtle: "bg-card/30 backdrop-blur-sm",
  medium: "bg-card/50 backdrop-blur-md",
  strong: "bg-card/70 backdrop-blur-xl",
};

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      className,
      hoverLift = true,
      hoverGlow = true,
      glassIntensity = "medium",
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(
        // Base styles
        "rounded-xl border border-border/50 text-card-foreground",
        // Glass morphism
        glassIntensityStyles[glassIntensity],
        // Premium shadow
        "shadow-lg shadow-primary/5",
        // Smooth transitions
        "transition-all duration-300 ease-out",
        // Hover lift effect
        hoverLift && "hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10",
        // Hover glow effect
        hoverGlow && "hover:border-primary/30",
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = "GlassCard";

const GlassCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
GlassCardHeader.displayName = "GlassCardHeader";

const GlassCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-xl font-semibold leading-none tracking-tight text-foreground",
      "transition-colors duration-200",
      className
    )}
    {...props}
  />
));
GlassCardTitle.displayName = "GlassCardTitle";

const GlassCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground leading-relaxed", className)}
    {...props}
  />
));
GlassCardDescription.displayName = "GlassCardDescription";

const GlassCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
GlassCardContent.displayName = "GlassCardContent";

const GlassCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
GlassCardFooter.displayName = "GlassCardFooter";

export {
  GlassCard,
  GlassCardHeader,
  GlassCardFooter,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardContent,
};
