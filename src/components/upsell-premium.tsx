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
        "rounded-2xl border border-border/40 bg-card/60 backdrop-blur p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
        className
      )}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div className="h-10 w-10 rounded-xl border border-border/30 bg-background/70 flex items-center justify-center flex-shrink-0">
          <Lock className="h-5 w-5 text-primary" />
        </div>
        <div>
          <div className="text-base sm:text-lg font-semibold">
            {t("upsell.title")}
          </div>
          <div className="text-xs sm:text-sm text-muted-foreground">
            {t("upsell.description")}
          </div>
        </div>
      </div>
      <Button asChild className="w-full sm:w-auto bg-gradient-primary hover:shadow-glow">
        <Link to="/subscription">{t("upsell.cta")}</Link>
      </Button>
    </div>
  );
}
