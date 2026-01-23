import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { openCookieSettings } from "@/lib/cookies/events";
import { setCookiePrefs, hasSetPreferences } from "@/lib/cookies/prefs";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CookieBanner() {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Show banner only if preferences haven't been set
    if (!hasSetPreferences()) {
      setShow(true);
    }
  }, []);

  const handleAcceptAll = () => {
    setCookiePrefs({ analytics: true, marketing: true });
    setShow(false);
  };

  const handleRejectNonEssential = () => {
    setCookiePrefs({ analytics: false, marketing: false });
    setShow(false);
  };

  const handleCustomize = () => {
    openCookieSettings();
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] w-full bg-card/95 backdrop-blur-xl border-t border-border/50 px-4 sm:px-6 md:px-10 py-5 pb-12 shadow-2xl shadow-primary/10">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative md:me-36">
        
        {/* Text */}
        <p className="text-sm text-muted-foreground leading-relaxed md:max-w-[65%]">
          {t("cookies.body")}{" "}
          <a
            href="/cookie-policy"
            className="underline text-primary hover:text-primary/80 transition"
          >
            {t("footer.cookiePolicy")}
          </a>
          ,{" "}
          <a
            href="/privacy-policy"
            className="underline text-primary hover:text-primary/80 transition"
          >
            {t("footer.privacyPolicy")}
          </a>
          , {t("common.and")}{" "}
          <a
            href="/terms-and-conditions"
            className="underline text-primary hover:text-primary/80 transition"
          >
            {t("footer.termsAndConditions")}
          </a>
          .
        </p>

        {/* Buttons + X */}
        <div className="flex flex-wrap items-center justify-end gap-2 md:gap-3 md:ms-auto">
          <button
            onClick={handleRejectNonEssential}
            className="bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl px-3.5 py-2 text-sm transition border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            {t("cookies.reject")}
          </button>
          <button
            onClick={handleCustomize}
            className="bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl px-3.5 py-2 text-sm transition border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            {t("cookies.customize")}
          </button>
          <button
            onClick={handleAcceptAll}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-4 py-2 text-sm font-medium transition shadow-lg shadow-primary/25 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            {t("cookies.accept")}
          </button>

          {/* X button */}
          <button
            onClick={handleRejectNonEssential}
            aria-label={t("cookies.reject")}
            className="ms-2 p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
