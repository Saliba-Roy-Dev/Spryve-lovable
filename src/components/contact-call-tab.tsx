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
    <div className="w-full">
      {/* Trigger pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="contact-call-panel"
        className="inline-flex items-center gap-2 rounded-full border border-border/40 bg-card/70 px-3 py-1.5 text-sm hover:border-border focus:outline-none focus:ring-2 focus:ring-primary/60 transition-all"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Contact / Book a call</span>
      </button>

      {/* Panel */}
      {open && (
        <Card
          id="contact-call-panel"
          className="mt-2 w-full sm:w-[360px] p-3 border-border/50 bg-card/90 backdrop-blur-sm"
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
    </div>
  );
}
