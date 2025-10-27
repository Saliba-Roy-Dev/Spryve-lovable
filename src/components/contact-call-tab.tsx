import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mail, PhoneCall, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

export default function ContactCallTab() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      {/* Fixed floating button at bottom-right */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="contact-call-panel"
        className="fixed bottom-5 right-6 md:bottom-[20px] md:right-[24px] z-50 
                   inline-flex items-center gap-2 rounded-full bg-white/5 ring-1 ring-white/10 
                   px-4 py-2.5 text-sm text-white hover:bg-white/10 
                   shadow-[0_0_10px_rgba(255,255,255,0.15)] 
                   transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/60"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Contact / Book a call</span>
        <span className="sm:hidden">Contact</span>
      </button>

      {/* Panel */}
      {open && (
        <Card
          id="contact-call-panel"
          className="fixed bottom-[72px] right-6 md:bottom-[76px] md:right-[24px] 
                     w-[calc(100vw-2.5rem)] sm:w-[360px] p-3 
                     border-border/50 bg-card/90 backdrop-blur-sm z-50"
          role="dialog"
          aria-label="Contact or Book a call"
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
