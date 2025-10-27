import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

export default function UpsellPremium({ className }: { className?: string }) {
  return (
    <div
      id="unlock-premium-banner"
      className={cn(
        "fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-border/40 bg-card/80 backdrop-blur-lg p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg",
        className
      )}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div className="h-10 w-10 rounded-xl border border-border/30 bg-background/70 flex items-center justify-center flex-shrink-0">
          <Lock className="h-5 w-5 text-primary" />
        </div>
        <div>
          <div className="text-base sm:text-lg font-semibold">
            Unlock Premium Content
          </div>
          <div className="text-xs sm:text-sm text-muted-foreground">
            Get access to exclusive resources and tools
          </div>
        </div>
      </div>
      <Button asChild className="w-full sm:w-auto">
        <Link to="/subscription">Upgrade Now</Link>
      </Button>
    </div>
  );
}
