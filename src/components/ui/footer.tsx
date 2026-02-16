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
import { useLanguage } from "@/contexts/LanguageContext";
import { useContactSettings } from "@/hooks/useContactSettings";
import { useIsPaid } from "@/hooks/useIsPaid";
import spryveLogo from "@/assets/spryve-logo.png";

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
  dir,
}: {
  href: string;
  icon: string;
  children: React.ReactNode;
  dir?: "ltr" | "rtl";
}) {
  return (
    <Link
      to={href}
      className={`group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded ${dir === "rtl" ? "flex-row-reverse" : ""}`}
    >
      <Icon name={icon} className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition" />
      {children}
    </Link>
  );
}

const Footer = () => {
  const { user } = useAuth();
  const { isPaid } = useIsPaid();
  const { t, dir } = useLanguage();
  const { data: settings } = useContactSettings();
  const phone = settings?.find((s) => s.key === "phone")?.value || "+961 76 530 993";
  const email = settings?.find((s) => s.key === "email")?.value || "hello@spryve.io";

  return (
    <footer className="relative overflow-hidden">
      {/* Top gradient divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div
          className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.08)]"
          aria-hidden="true"
        />
      </div>

      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-primary/5 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 md:pt-10 pb-10 md:pb-14 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className={`flex items-center gap-2 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <div className="h-8 w-8 rounded-lg overflow-hidden bg-[#0B1220] flex items-center justify-center">
                <img src={spryveLogo} alt="Spryve" className="h-8 w-8 object-cover" />
              </div>
              <h3 className="text-lg font-semibold bg-gradient-primary bg-clip-text text-transparent">Spryve</h3>
            </div>
            <p className={`text-sm text-muted-foreground ${dir === "rtl" ? "text-right" : ""}`}>
              {t("footer.tagline")}
            </p>
            <div className={`flex flex-col sm:flex-row gap-3 pt-2 ${dir === "rtl" ? "sm:flex-row-reverse" : ""}`}>
              {!user ? (
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-xl bg-gradient-primary text-primary-foreground hover:shadow-glow transition text-center focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  {t("nav.getStarted")}
                </Link>
              ) : !isPaid ? (
                <Link
                  to="/subscription"
                  className="px-4 py-2 rounded-xl bg-gradient-primary text-primary-foreground hover:shadow-glow transition text-center focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  {t("footer.upgradeToGo")}
                </Link>
              ) : null}
              <Link to="/about" className="spryve-hover px-4 py-2 rounded-full text-center">
                {t("footer.aboutUs")}
              </Link>
            </div>
            <div className={`flex items-center gap-3 pt-2 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <a
                href="https://www.linkedin.com/company/spryve/"
                target="_blank"
                rel="noopener noreferrer"
                className="spryve-hover p-2 rounded-full"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://x.com/spryve_io/"
                target="_blank"
                rel="noopener noreferrer"
                className="spryve-hover p-2 rounded-full"
                aria-label="X (Twitter)"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/spryve_io/"
                target="_blank"
                rel="noopener noreferrer"
                className="spryve-hover p-2 rounded-full"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold text-foreground ${dir === "rtl" ? "text-right" : ""}`}>
              {t("footer.newsletter")}
            </h3>
            <p className={`text-sm text-muted-foreground pb-[17px] ${dir === "rtl" ? "text-right" : ""}`}>
              {t("footer.newsletterDesc")}
            </p>
            <Link to="/newsletter">
              <button
                className="w-full rounded-xl px-4 py-3 bg-gradient-primary hover:shadow-glow text-primary-foreground font-medium ring-1 ring-border transition-all duration-300 text-sm"
                aria-label={t("footer.viewNewsletter")}
              >
                {t("footer.viewNewsletter")}
              </button>
            </Link>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold text-foreground ${dir === "rtl" ? "text-right" : ""}`}>
              {t("footer.quickLinks")}
            </h3>
            <nav className="grid grid-cols-1 gap-2">
              <FooterLink href="/programs" icon="Layers" dir={dir}>
                {t("footer.launchPaths")}
              </FooterLink>
              <FooterLink href="/resources" icon="BookOpen" dir={dir}>
                {t("footer.buildLibrary")}
              </FooterLink>
              <FooterLink href="/newsletter" icon="Mail" dir={dir}>
                {t("nav.newsletter")}
              </FooterLink>
              <FooterLink href="/about" icon="Info" dir={dir}>
                {t("footer.aboutUs")}
              </FooterLink>
              <FooterLink href="/contact" icon="Phone" dir={dir}>
                {t("nav.contact")}
              </FooterLink>
              <FooterLink href="#" icon="HelpCircle" dir={dir}>
                {t("footer.faq")}
              </FooterLink>
              <FooterLink href="/terms-and-conditions" icon="FileText" dir={dir}>
                {t("footer.terms")}
              </FooterLink>
              <FooterLink href="/privacy-policy" icon="Shield" dir={dir}>
                {t("footer.privacy")}
              </FooterLink>
              <FooterLink href="/cookie-policy" icon="Cookie" dir={dir}>
                {t("footer.cookiePolicy")}
              </FooterLink>
              <button
                onClick={() => import("@/lib/cookies/events").then((m) => m.openCookieSettings())}
                className={`group flex items-center gap-2 text-left text-sm text-muted-foreground hover:text-primary transition focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded ${dir === "rtl" ? "flex-row-reverse text-right" : ""}`}
              >
                <Icon
                  name="Settings"
                  className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition"
                />
                {t("footer.cookieSettings")}
              </button>
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold text-foreground ${dir === "rtl" ? "text-right" : ""}`}>
              {t("footer.contactInfo")}
            </h3>
            <ul className="space-y-2 text-sm">
              <li
                className={`flex items-center gap-2 text-muted-foreground ${dir === "rtl" ? "flex-row-reverse" : ""}`}
              >
                <Icon name="Mail" className="w-4 h-4 text-primary" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-foreground transition focus:outline-none focus:underline"
                >
                  {email}
                </a>
              </li>
              <li
                className={`flex items-center gap-2 text-muted-foreground ${dir === "rtl" ? "flex-row-reverse" : ""}`}
              >
                <Icon name="Phone" className="w-4 h-4 text-primary" />
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground transition focus:outline-none focus:underline"
                >
                  {phone}
                </a>
              </li>
              <li
                className={`flex items-center gap-2 text-muted-foreground ${dir === "rtl" ? "flex-row-reverse" : ""}`}
              >
                <Icon name="MapPin" className="w-4 h-4 text-primary" />
                <span>{t("footer.global")}</span>
              </li>
            </ul>
            <Link to="/contact" className="block pt-2">
              <button
                className="w-full rounded-xl px-4 py-3 bg-gradient-primary hover:shadow-glow text-primary-foreground font-medium ring-1 ring-border transition-all duration-300 text-sm"
                aria-label={t("nav.contact")}
              >
                {t("nav.contact")}
              </button>
            </Link>
          </div>
        </div>

        {/* Bottom row */}
        <div
          className={`mt-10 border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground ${dir === "rtl" ? "md:flex-row-reverse" : ""}`}
        >
          <div className={`flex items-center gap-3 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
            <span>{t("footer.copyright", { year: new Date().getFullYear() })}</span>
            <span className="opacity-50">·</span>
            <span className="opacity-50">v{import.meta.env.VITE_APP_VERSION || "0.0.0"}</span>
          </div>
          <div className={`flex items-center gap-4 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
            <Link
              to="/terms-and-conditions"
              className="hover:text-foreground transition focus:outline-none focus:underline"
            >
              {t("footer.terms")}
            </Link>
            <Link to="/privacy-policy" className="hover:text-foreground transition focus:outline-none focus:underline">
              {t("footer.privacy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
