import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { openCookieSettings } from "@/lib/cookies/events";
import { setCookiePrefs, hasSetPreferences } from "@/lib/cookies/prefs";

export default function CookieBanner() {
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
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative md:mr-36">
        
        {/* Text */}
        <p className="text-sm text-muted-foreground leading-relaxed md:max-w-[65%]">
          We use cookies to improve your experience and analyze traffic. See our{" "}
          <a
            href="/cookie-policy"
            className="underline text-primary hover:text-primary/80 transition"
          >
            Cookie Policy
          </a>
          ,{" "}
          <a
            href="/privacy-policy"
            className="underline text-primary hover:text-primary/80 transition"
          >
            Privacy Policy
          </a>
          , and{" "}
          <a
            href="/terms-and-conditions"
            className="underline text-primary hover:text-primary/80 transition"
          >
            Terms &amp; Conditions
          </a>
          .
        </p>

        {/* Buttons + X */}
        <div className="flex flex-wrap items-center justify-end gap-2 md:gap-3 md:ml-auto">
          <button
            onClick={handleRejectNonEssential}
            className="bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl px-3.5 py-2 text-sm transition border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            Reject Non-Essential
          </button>
          <button
            onClick={handleCustomize}
            className="bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl px-3.5 py-2 text-sm transition border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            Customize
          </button>
          <button
            onClick={handleAcceptAll}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-4 py-2 text-sm font-medium transition shadow-lg shadow-primary/25 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            Accept All
          </button>

          {/* X button */}
          <button
            onClick={handleRejectNonEssential}
            aria-label="Reject all cookies"
            className="ml-2 p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
