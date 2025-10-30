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
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function CookieSettingsModal() {
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const { user } = useAuth();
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

  const handleSave = async () => {
    // Save to localStorage
    setCookiePrefs({ analytics, marketing });

    // Sync to Supabase if authenticated
    if (user) {
      try {
        const { error } = await supabase
          .from("cookie_prefs")
          .upsert({
            user_id: user.id,
            analytics,
            marketing,
            updated_at: new Date().toISOString(),
          }, {
            onConflict: "user_id",
          });

        if (error) {
          console.error("Failed to sync cookie preferences:", error);
        }
      } catch (err) {
        console.error("Error syncing cookie preferences:", err);
      }
    }

    toast({
      title: "Preferences saved",
      description: "Your cookie preferences have been updated.",
    });

    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Cookie Settings</DialogTitle>
          <DialogDescription>
            Manage your cookie preferences. Essential cookies are always enabled
            as they're required for the site to function properly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center justify-between space-x-4">
            <div className="flex-1 space-y-1">
              <Label className="text-base font-medium">Essential Cookies</Label>
              <p className="text-sm text-muted-foreground">
                Required for authentication, security, and basic site
                functionality.
              </p>
            </div>
            <Switch checked disabled />
          </div>

          <div className="flex items-center justify-between space-x-4">
            <div className="flex-1 space-y-1">
              <Label htmlFor="analytics" className="text-base font-medium">
                Analytics Cookies
              </Label>
              <p className="text-sm text-muted-foreground">
                Help us understand how visitors interact with our platform.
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
                Marketing Cookies
              </Label>
              <p className="text-sm text-muted-foreground">
                Used to deliver personalized content and recommendations.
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
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Preferences</Button>
        </DialogFooter>

        <p className="text-xs text-muted-foreground text-center pt-2">
          Learn more in our{" "}
          <a
            href="/cookie-policy"
            className="underline text-primary hover:text-primary/80"
          >
            Cookie Policy
          </a>
          .
        </p>
      </DialogContent>
    </Dialog>
  );
}
