import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { X } from "lucide-react";
import { openCookieSettings } from "@/components/legal/CookieSettingsModal";

const COOKIE_NAME = "ignitia_cookie_consent";
const COOKIE_POLICY_VERSION = "2025-11-01";

type Consent = { essential: true; analytics: boolean; marketing: boolean; v: string };

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const raw = Cookies.get(COOKIE_NAME);
      const saved: Consent | undefined = raw ? JSON.parse(raw) : undefined;
      const needsConsent = !saved || saved.v !== COOKIE_POLICY_VERSION;
      if (needsConsent) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  const save = (consent: Omit<Consent, "v">) => {
    Cookies.set(
      COOKIE_NAME,
      JSON.stringify({ ...consent, v: COOKIE_POLICY_VERSION }),
      { expires: 365, sameSite: "Lax", path: "/" }
    );
    setShow(false);
    window.dispatchEvent(new Event("ignitia:consent-updated"));
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] w-full bg-[#0b0b0f]/95 backdrop-blur-md border-t border-white/10 px-4 sm:px-6 md:px-10 py-5">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative">
        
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
            onClick={() =>
              save({ essential: true, analytics: false, marketing: false })
            }
            className="bg-white/10 hover:bg-white/20 text-white rounded-md px-3.5 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Reject Non-Essential
          </button>
          <button
            onClick={() => openCookieSettings()}
            className="bg-white/10 hover:bg-white/20 text-white rounded-md px-3.5 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Customize
          </button>
          <button
            onClick={() =>
              save({ essential: true, analytics: true, marketing: true })
            }
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-md px-4 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Accept All
          </button>

          {/* X button */}
          <button
            onClick={() =>
              save({ essential: true, analytics: false, marketing: false })
            }
            aria-label="Reject all cookies"
            className="ml-2 p-1.5 rounded-md text-white/70 hover:text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
