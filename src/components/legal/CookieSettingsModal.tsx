import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useConsent } from "@/contexts/ConsentContext";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Shield, Cookie, BarChart3, ExternalLink } from "lucide-react";

export default function CookieSettingsModal() {
  const { t, dir } = useLanguage();
  const { consent, setConsent } = useConsent();
  const [open, setOpen] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleOpen = () => {
      setPreferences(consent.preferences);
      setAnalytics(consent.analytics);
      setOpen(true);
    };

    window.addEventListener("open-cookie-settings", handleOpen);
    return () => window.removeEventListener("open-cookie-settings", handleOpen);
  }, [consent]);

  const handleSave = async () => {
    await setConsent({ preferences, analytics });

    toast({
      title: t("cookies.preferencesSaved"),
      description: t("cookies.preferencesUpdated"),
    });

    setOpen(false);
  };

  const handleAcceptAll = async () => {
    setPreferences(true);
    setAnalytics(true);
    await setConsent({ preferences: true, analytics: true });

    toast({
      title: t("cookies.preferencesSaved"),
      description: t("cookies.preferencesUpdated"),
    });

    setOpen(false);
  };

  const handleRejectAll = async () => {
    setPreferences(false);
    setAnalytics(false);
    await setConsent({ preferences: false, analytics: false });

    toast({
      title: t("cookies.preferencesSaved"),
      description: t("cookies.preferencesUpdated"),
    });

    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[520px]" dir={dir}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cookie className="w-5 h-5 text-primary" />
            {t("cookies.settingsTitle")}
          </DialogTitle>
          <DialogDescription>
            {t("cookies.settingsDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Essential Cookies */}
          <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-muted/50 border border-border/30">
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-green-500/10 text-green-500 shrink-0 h-fit">
                <Shield className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <Label className="text-base font-medium">{t("cookies.essential")}</Label>
                <p className="text-sm text-muted-foreground">
                  {t("cookies.essentialDescription")}
                </p>
              </div>
            </div>
            <Switch checked disabled className="data-[state=checked]:bg-green-500" />
          </div>

          {/* Preferences Cookies */}
          <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-muted/50 border border-border/30">
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 shrink-0 h-fit">
                <Cookie className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="preferences" className="text-base font-medium">
                  {t("cookies.preferences")}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {t("cookies.preferencesDescription")}
                </p>
              </div>
            </div>
            <Switch
              id="preferences"
              checked={preferences}
              onCheckedChange={setPreferences}
            />
          </div>

          {/* Analytics Cookies */}
          <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-muted/50 border border-border/30">
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500 shrink-0 h-fit">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="analytics" className="text-base font-medium">
                  {t("cookies.analytics")}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {t("cookies.analyticsDescription")}
                </p>
              </div>
            </div>
            <Switch
              id="analytics"
              checked={analytics}
              onCheckedChange={setAnalytics}
            />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleRejectAll}
            className="w-full sm:w-auto"
          >
            {t("cookies.rejectAll")}
          </Button>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            className="w-full sm:w-auto"
          >
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} className="w-full sm:w-auto">
            {t("cookies.save")}
          </Button>
          <Button
            onClick={handleAcceptAll}
            variant="default"
            className="w-full sm:w-auto bg-primary"
          >
            {t("cookies.acceptAll")}
          </Button>
        </DialogFooter>

        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground pt-2">
          <span>{t("cookies.learnMore")}</span>
          <a
            href="/cookie-policy"
            className="inline-flex items-center gap-1 underline text-primary hover:text-primary/80 transition"
          >
            {t("footer.cookiePolicy")}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
