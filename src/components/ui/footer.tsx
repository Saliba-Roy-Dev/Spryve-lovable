import {
  Mail,
  Phone,
  MapPin,
  Settings,
  Layers,
  BookOpen,
  Info,
  HelpCircle,
  FileText,
  Shield,
  Cookie,
  Linkedin,
  Twitter,
  Instagram,
  LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

// Icon map for dynamic lookup
const iconMap: Record<string, LucideIcon> = {
  Mail,
  Phone,
  MapPin,
  Settings,
  Layers,
  BookOpen,
  Info,
  HelpCircle,
  FileText,
  Shield,
  Cookie,
  Linkedin,
  Twitter,
  Instagram,
};

// Helper component for icons
function Icon({ name, className }: { name: string; className?: string }) {
  const IconComponent = iconMap[name];
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
}

// Helper component for footer links
function FooterLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={href}
      className="group flex items-center gap-2 text-sm text-white/70 hover:text-indigo-400 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f] rounded"
    >
      <Icon name={icon} className="w-4 h-4 text-white/40 group-hover:text-indigo-400 transition" />
      {children}
    </Link>
  );
}

const Footer = () => {
  const { user } = useAuth();

  return (
    <footer className="bg-[#0b0b0f] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Ignitia</h3>
            <p className="text-sm text-white/70">
              Connecting ambitious entrepreneurs with transformative opportunities.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {!user ? (
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f]"
                >
                  Get Started
                </Link>
              ) : (
                <Link
                  to="/subscription"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f]"
                >
                  Get Started
                </Link>
              )}
              <Link
                to="/about"
                className="px-4 py-2 rounded-xl bg-white/5 text-white hover:bg-white/10 ring-1 ring-white/10 transition text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f]"
              >
                About Us
              </Link>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.linkedin.com/company/ignitia-global/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/5 text-white/70 hover:bg-indigo-600 hover:text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f]"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://x.com/ignitiaglobal?s=11"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/5 text-white/70 hover:bg-indigo-600 hover:text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f]"
                aria-label="X (Twitter)"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/ignitiaglobal?igsh=bWNsajJzeDl3ZDJu&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/5 text-white/70 hover:bg-indigo-600 hover:text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f]"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Newsletter</h3>
            <p className="text-sm text-white/70">
              Stay updated with the latest startup opportunities and resources.
            </p>

            <div className="space-y-2">
              <input
                type="email"
                disabled
                placeholder="Coming soon"
                className="w-full rounded-xl bg-white/5 text-white/70 placeholder-white/40 ring-1 ring-white/10 px-4 py-3 cursor-not-allowed"
                aria-label="Newsletter email (coming soon)"
              />
              <button
                disabled
                className="w-full rounded-xl px-4 py-3 bg-white/5 text-white/60 ring-1 ring-white/10 cursor-not-allowed text-sm"
                aria-label="Subscribe (coming soon)"
              >
                Coming soon
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Quick Links</h3>
            <nav className="grid grid-cols-1 gap-2">
              <FooterLink href="/programs" icon="Layers">
                Programs
              </FooterLink>
              <FooterLink href="/resources" icon="BookOpen">
                Resources
              </FooterLink>
              <FooterLink href="/about" icon="Info">
                About Us
              </FooterLink>
              <FooterLink href="#" icon="HelpCircle">
                FAQ
              </FooterLink>
              <FooterLink href="/terms-and-conditions" icon="FileText">
                Terms &amp; Conditions
              </FooterLink>
              <FooterLink href="/privacy-policy" icon="Shield">
                Privacy Policy
              </FooterLink>
              <FooterLink href="/cookie-policy" icon="Cookie">
                Cookie Policy
              </FooterLink>
              <button
                onClick={() =>
                  import("@/lib/cookies/events").then((m) =>
                    m.openCookieSettings()
                  )
                }
                className="group flex items-center gap-2 text-left text-sm text-white/70 hover:text-indigo-400 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0b0b0f] rounded"
              >
                <Icon
                  name="Settings"
                  className="w-4 h-4 text-white/40 group-hover:text-indigo-400 transition"
                />
                Cookie Settings
              </button>
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Contact Info</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-white/80">
                <Icon name="Mail" className="w-4 h-4 text-indigo-400" />
                <a
                  href="mailto:info@ignitiaglobal.com"
                  className="hover:text-white transition focus:outline-none focus:underline"
                >
                  info@ignitiaglobal.com
                </a>
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Icon name="Phone" className="w-4 h-4 text-indigo-400" />
                <a
                  href="tel:+15551234567"
                  className="hover:text-white transition focus:outline-none focus:underline"
                >
                  +1 (555) 123-4567
                </a>
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Icon name="MapPin" className="w-4 h-4 text-indigo-400" />
                <span>Beirut, Lebanon</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <span>&copy; {new Date().getFullYear()} Ignitia. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link
              to="/terms-and-conditions"
              className="hover:text-white transition focus:outline-none focus:underline"
            >
              Terms
            </Link>
            <Link
              to="/privacy-policy"
              className="hover:text-white transition focus:outline-none focus:underline"
            >
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;