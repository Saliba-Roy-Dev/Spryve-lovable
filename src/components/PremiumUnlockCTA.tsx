import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { trackCTAClick } from "@/lib/analytics";

interface PremiumUnlockCTAProps {
  /** Translation key prefix, e.g. "programs" or "resources" */
  section: "programs" | "resources";
  /** Analytics page path */
  pagePath: string;
}

export default function PremiumUnlockCTA({ section, pagePath }: PremiumUnlockCTAProps) {
  const { t } = useLanguage();

  return (
    <div className="mt-16 text-center">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 bg-primary/10">
        <Lock className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          {t(`${section}.premiumContent`)}
        </span>
      </div>
      <h3 className="text-2xl font-bold mb-2">{t(`${section}.unlockTitle`)}</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {t(`${section}.unlockDescription`)}
      </p>
      <Button
        asChild
        className="bg-gradient-primary hover:shadow-glow"
        onClick={() => trackCTAClick(pagePath, "upgrade_premium")}
      >
        <Link to="/subscription">{t("common.upgradeNow")}</Link>
      </Button>
    </div>
  );
}
