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
      <div className="absolute inset-0 pointer-events-none">
        <svg
          className="w-full h-full"
          viewBox="0 0 800 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Left side lines */}
          <line x1="50" y1="40" x2="150" y2="80" className="stroke-primary/20" strokeWidth="1" />
          <line x1="150" y1="80" x2="200" y2="50" className="stroke-primary/20" strokeWidth="1" />
          <line x1="200" y1="50" x2="280" y2="90" className="stroke-primary/20" strokeWidth="1" />
          <line x1="280" y1="90" x2="350" y2="60" className="stroke-primary/20" strokeWidth="1" />
          
          {/* Right side lines */}
          <line x1="450" y1="70" x2="520" y2="40" className="stroke-primary/20" strokeWidth="1" />
          <line x1="520" y1="40" x2="600" y2="80" className="stroke-primary/20" strokeWidth="1" />
          <line x1="600" y1="80" x2="680" y2="50" className="stroke-primary/20" strokeWidth="1" />
          <line x1="680" y1="50" x2="750" y2="30" className="stroke-primary/20" strokeWidth="1" />
          
          {/* Bottom lines */}
          <line x1="100" y1="170" x2="200" y2="150" className="stroke-primary/20" strokeWidth="1" />
          <line x1="600" y1="160" x2="700" y2="140" className="stroke-primary/20" strokeWidth="1" />
          
          {/* Decorative dots - left */}
          <circle cx="50" cy="40" r="4" className="fill-primary/30" />
          <circle cx="150" cy="80" r="3" className="fill-primary/30" />
          <circle cx="200" cy="50" r="3" className="fill-primary/30" />
          <circle cx="280" cy="90" r="4" className="fill-primary/30" />
          <circle cx="350" cy="60" r="3" className="fill-primary/30" />
          
          {/* Decorative dots - right */}
          <circle cx="450" cy="70" r="3" className="fill-primary/30" />
          <circle cx="520" cy="40" r="4" className="fill-primary/30" />
          <circle cx="600" cy="80" r="3" className="fill-primary/30" />
          <circle cx="680" cy="50" r="3" className="fill-primary/30" />
          <circle cx="750" cy="30" r="4" className="fill-primary/30" />
          
          {/* Bottom dots */}
          <circle cx="100" cy="170" r="3" className="fill-primary/30" />
          <circle cx="200" cy="150" r="4" className="fill-primary/30" />
          <circle cx="600" cy="160" r="3" className="fill-primary/30" />
          <circle cx="700" cy="140" r="4" className="fill-primary/30" />
        </svg>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center py-10 px-4">
        {/* Lock pill badge */}
        <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
          <Lock className="h-4 w-4 text-primary" />
        </div>
        
        {/* Gradient rounded square icon */}
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20 mb-6" />
        
        {/* Text content */}
        <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">
          {t("upsell.title")}
        </h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-md text-center">
          {t("upsell.description")}
        </p>
        
        {/* CTA Button */}
        <Button asChild>
          <Link to="/subscription">{t("common.upgradeNow")}</Link>
        </Button>
      </div>
    </div>
  );
}
