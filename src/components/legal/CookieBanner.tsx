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
    <div className="fixed bottom-0 left-0 right-0 z-[9999] w-full bg-[#0b0b0f]/95 backdrop-blur-md border-t border-white/10 px-4 sm:px-6 md:px-10 py-5 pb-12">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative md:mr-36">
        
        {/* Text */}
        <p className="text-sm text-white/85 leading-relaxed md:max-w-[65%]">
          We use cookies to improve your experience and analyze traffic. See our{" "}
          <a
            href="/cookie-policy"
            className="underline text-indigo-400 hover:text-indigo-300 transition"
          >
            Cookie Policy
          </a>
          ,{" "}
          <a
            href="/privacy-policy"
            className="underline text-indigo-400 hover:text-indigo-300 transition"
          >
            Privacy Policy
          </a>
          , and{" "}
          <a
            href="/terms-and-conditions"
            className="underline text-indigo-400 hover:text-indigo-300 transition"
          >
            Terms &amp; Conditions
          </a>
          .
        </p>

        {/* Buttons + X */}
        <div className="flex flex-wrap items-center justify-end gap-2 md:gap-3 md:ml-auto">
          <button
            onClick={handleRejectNonEssential}
            className="bg-white/10 hover:bg-white/20 text-white rounded-md px-3.5 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Reject Non-Essential
          </button>
          <button
            onClick={handleCustomize}
            className="bg-white/10 hover:bg-white/20 text-white rounded-md px-3.5 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Customize
          </button>
          <button
            onClick={handleAcceptAll}
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-md px-4 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Accept All
          </button>

          {/* X button */}
          <button
            onClick={handleRejectNonEssential}
            aria-label="Reject all cookies"
            className="ml-2 p-2.5 rounded-md text-white/70 hover:text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
