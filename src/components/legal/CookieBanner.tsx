import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { Button } from "@/components/ui/button";
import { CookieConsent } from "@/lib/consent";

interface CookieBannerProps {
  onOpenSettings: () => void;
}

export default function CookieBanner({ onOpenSettings }: CookieBannerProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const c = Cookies.get("ignitia_cookie_consent");
    if (!c) setShow(true);
  }, []);

  const setConsent = (consent: CookieConsent) => {
    Cookies.set("ignitia_cookie_consent", JSON.stringify(consent), {
      expires: 365,
      sameSite: "Lax",
    });
    setShow(false);
    window.dispatchEvent(new Event("ignitia:consent-updated"));
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[9999] bg-background/95 backdrop-blur border-t border-border px-4 py-4 md:px-6 md:py-5">
      <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <p className="text-sm text-foreground">
          We use cookies to improve your experience and analyze traffic. See our{" "}
          <a
            href="/cookie-policy"
            className="underline text-primary hover:text-primary/80"
          >
            Cookie Policy
          </a>{" "}
          and{" "}
          <a
            href="/privacy-policy"
            className="underline text-primary hover:text-primary/80"
          >
            Privacy Policy
          </a>
          .
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setConsent({ essential: true, analytics: false, marketing: false })
            }
          >
            Reject Non-Essential
          </Button>
          <Button variant="outline" size="sm" onClick={onOpenSettings}>
            Customize
          </Button>
          <Button
            size="sm"
            onClick={() =>
              setConsent({ essential: true, analytics: true, marketing: true })
            }
          >
            Accept All
          </Button>
        </div>
      </div>
    </div>
  );
}
