import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mail, PhoneCall, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

export default function ContactCallTab() {
  const [open, setOpen] = useState(false);
  const [offsetPx, setOffsetPx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const banner = document.getElementById("unlock-premium-banner");
    if (!banner) {
      setOffsetPx(0);
      return;
    }

    const update = () => {
      const rect = banner.getBoundingClientRect();
      const isVisible = rect.height > 0 && rect.bottom <= window.innerHeight && rect.top < window.innerHeight;
      setOffsetPx(isVisible ? Math.ceil(rect.height + 16) : 0);
    };

    const io = new IntersectionObserver(update, { root: null, threshold: [0, 0.01, 1] });
    io.observe(banner);

    const ro = new ResizeObserver(update);
    ro.observe(banner);

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <>
      {/* Floating FAB */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="contact-call-panel"
        className="fixed left-3 md:left-4 z-40 inline-flex items-center gap-2 rounded-full border border-border/40 bg-card/70 backdrop-blur-sm px-3 py-2 text-sm hover:bg-card/90 hover:border-border focus:outline-none focus:ring-2 focus:ring-primary/60 transition-all duration-200 shadow-lg"
        style={{ bottom: `calc(16px + ${offsetPx}px)` }}
      >
        <MessageCircle className="h-4 w-4" />
        <span>Contact / Book a call</span>
      </button>

      {/* Panel */}
      {open && (
        <Card
          id="contact-call-panel"
          className="fixed left-3 md:left-4 z-40 w-full sm:w-[360px] p-3 border-border/50 bg-card/90 backdrop-blur-sm shadow-xl transition-all duration-200"
          role="dialog"
          aria-label="Contact or Book a call"
          style={{ bottom: `calc(64px + ${offsetPx}px)` }}
        >
          <div className="grid grid-cols-1 gap-2">
            <Button
              variant="outline"
              className="justify-start gap-2"
              onClick={() => { setOpen(false); navigate("/contact"); }}
            >
              <Mail className="h-4 w-4" />
              Contact Us
            </Button>
            <Button
              className="justify-start gap-2 bg-gradient-primary hover:shadow-glow"
              onClick={() => window.open(SCHEDULER_URL, "_blank", "noopener,noreferrer")}
            >
              <PhoneCall className="h-4 w-4" />
              Book a Call
            </Button>
          </div>
        </Card>
      )}
    </>
  );
}
