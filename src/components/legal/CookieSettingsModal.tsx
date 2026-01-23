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
import { getCookiePrefs, setCookiePrefs } from "@/lib/cookies/prefs";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CookieSettingsModal() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleOpen = () => {
      const prefs = getCookiePrefs();
      setAnalytics(prefs.analytics);
      setMarketing(prefs.marketing);
      setOpen(true);
    };

    window.addEventListener("open-cookie-settings", handleOpen);
    return () => window.removeEventListener("open-cookie-settings", handleOpen);
  }, []);

  const handleSave = () => {
    // Save to localStorage
    setCookiePrefs({ analytics, marketing });

    toast({
      title: t("cookies.preferencesSaved"),
      description: t("cookies.preferencesUpdated"),
    });

    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("cookies.settingsTitle")}</DialogTitle>
          <DialogDescription>
            {t("cookies.settingsDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center justify-between space-x-4">
            <div className="flex-1 space-y-1">
              <Label className="text-base font-medium">{t("cookies.essential")}</Label>
              <p className="text-sm text-muted-foreground">
                {t("cookies.essentialDescription")}
              </p>
            </div>
            <Switch checked disabled />
          </div>

          <div className="flex items-center justify-between space-x-4">
            <div className="flex-1 space-y-1">
              <Label htmlFor="analytics" className="text-base font-medium">
                {t("cookies.analytics")}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t("cookies.analyticsDescription")}
              </p>
            </div>
            <Switch
              id="analytics"
              checked={analytics}
              onCheckedChange={setAnalytics}
            />
          </div>

          <div className="flex items-center justify-between space-x-4">
            <div className="flex-1 space-y-1">
              <Label htmlFor="marketing" className="text-base font-medium">
                {t("cookies.marketing")}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t("cookies.marketingDescription")}
              </p>
            </div>
            <Switch
              id="marketing"
              checked={marketing}
              onCheckedChange={setMarketing}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave}>{t("cookies.save")}</Button>
        </DialogFooter>

        <p className="text-xs text-muted-foreground text-center pt-2">
          {t("cookies.learnMore")}{" "}
          <a
            href="/cookie-policy"
            className="underline text-primary hover:text-primary/80"
          >
            {t("footer.cookiePolicy")}
          </a>
          .
        </p>
      </DialogContent>
    </Dialog>
  );
}
