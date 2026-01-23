import { useEffect, useState } from "react";
import { X, Cookie, Shield, BarChart3 } from "lucide-react";
import { openCookieSettings } from "@/lib/cookies/events";
import { useConsent } from "@/contexts/ConsentContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";

export default function CookieBanner() {
  const { t, dir } = useLanguage();
  const { hasConsented, isLoading, acceptAll, rejectNonEssential } = useConsent();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Show banner only if user hasn't consented yet and loading is done
    if (!isLoading && !hasConsented) {
      // Small delay to avoid flash on page load
      const timer = setTimeout(() => setShow(true), 500);
      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [hasConsented, isLoading]);

  const handleAcceptAll = async () => {
    await acceptAll();
    setShow(false);
  };

  const handleRejectNonEssential = async () => {
    await rejectNonEssential();
    setShow(false);
  };

  const handleCustomize = () => {
    openCookieSettings();
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          dir={dir}
          className="fixed bottom-0 left-0 right-0 z-[9999] w-full"
        >
          <div className="bg-card/98 backdrop-blur-2xl border-t border-border/50 shadow-2xl shadow-primary/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Header with icon */}
              <div className="flex items-start gap-4 mb-4">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                  <Cookie className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-foreground mb-1">
                    {t("cookies.bannerTitle")}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t("cookies.body")}{" "}
                    <a
                      href="/cookie-policy"
                      className="underline text-primary hover:text-primary/80 transition"
                    >
                      {t("footer.cookiePolicy")}
                    </a>
                    .
                  </p>
                </div>
              </div>

              {/* Cookie types info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/50 border border-border/30">
                  <Shield className="w-4 h-4 text-green-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">{t("cookies.essential")}</p>
                    <p className="text-xs text-muted-foreground truncate">{t("cookies.alwaysOn")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/50 border border-border/30">
                  <Cookie className="w-4 h-4 text-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">{t("cookies.preferences")}</p>
                    <p className="text-xs text-muted-foreground truncate">{t("cookies.optional")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/50 border border-border/30">
                  <BarChart3 className="w-4 h-4 text-blue-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">{t("cookies.analytics")}</p>
                    <p className="text-xs text-muted-foreground truncate">{t("cookies.optional")}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
                <button
                  onClick={handleRejectNonEssential}
                  className="order-3 sm:order-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl px-4 py-2.5 text-sm font-medium transition border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  {t("cookies.reject")}
                </button>
                <button
                  onClick={handleCustomize}
                  className="order-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl px-4 py-2.5 text-sm font-medium transition border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  {t("cookies.customize")}
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="order-1 sm:order-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-5 py-2.5 text-sm font-semibold transition shadow-lg shadow-primary/25 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  {t("cookies.accept")}
                </button>

                {/* Close button */}
                <button
                  onClick={handleRejectNonEssential}
                  aria-label={t("cookies.reject")}
                  className="absolute top-4 end-4 sm:relative sm:top-auto sm:end-auto p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
