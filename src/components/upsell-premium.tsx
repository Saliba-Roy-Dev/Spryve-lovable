import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

export default function UpsellPremium({ className }: { className?: string }) {
  const { t } = useLanguage();

  return (
    <div
      className={cn(
        "relative rounded-2xl border border-border/40 bg-card/60 backdrop-blur overflow-hidden",
        className
      )}
    >
      {/* Decorative background with geometric lines */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <svg
          className="w-full h-full max-w-md"
          viewBox="0 0 400 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Geometric connection lines */}
          <line x1="40" y1="30" x2="120" y2="60" className="stroke-primary/20" strokeWidth="1" />
          <line x1="120" y1="60" x2="160" y2="40" className="stroke-primary/20" strokeWidth="1" />
          <line x1="160" y1="40" x2="200" y2="50" className="stroke-primary/20" strokeWidth="1" />
          <line x1="240" y1="60" x2="280" y2="30" className="stroke-primary/20" strokeWidth="1" />
          <line x1="280" y1="30" x2="320" y2="50" className="stroke-primary/20" strokeWidth="1" />
          <line x1="320" y1="50" x2="360" y2="25" className="stroke-primary/20" strokeWidth="1" />
          
          {/* Decorative dots */}
          <circle cx="40" cy="30" r="3" className="fill-primary/30" />
          <circle cx="120" cy="60" r="3" className="fill-primary/30" />
          <circle cx="160" cy="40" r="3" className="fill-primary/30" />
          <circle cx="280" cy="30" r="3" className="fill-primary/30" />
          <circle cx="320" cy="50" r="3" className="fill-primary/30" />
          <circle cx="360" cy="25" r="3" className="fill-primary/30" />
        </svg>
      </div>

      {/* Lock and icon content */}
      <div className="relative flex flex-col items-center justify-center py-8">
        {/* Lock pill badge */}
        <div className="relative z-10 flex items-center justify-center mb-3">
          <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <Lock className="h-4 w-4 text-primary" />
          </div>
        </div>
        
        {/* Gradient rounded square icon */}
        <div className="relative z-10 w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20" />
        
        {/* Content */}
        <div className="relative z-10 mt-6 text-center px-4">
          <div className="text-base sm:text-lg font-semibold mb-1">
            {t("upsell.title")}
          </div>
          <div className="text-xs sm:text-sm text-muted-foreground mb-4">
            {t("upsell.description")}
          </div>
          <Button asChild size="sm">
            <Link to="/subscription">{t("common.upgradeNow")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
