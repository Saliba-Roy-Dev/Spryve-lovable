import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getPurplSettings, updatePurplSettings, PurplConfig } from "@/lib/purplSettings";
import { Eye, EyeOff, ArrowLeft, Save } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

export default function AdminPaymentSettings() {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [config, setConfig] = useState<PurplConfig>({
    api_base_url: "",
    checkout_session_endpoint: "",
    webhook_secret: "",
    public_success_path: "",
    public_cancel_path: "",
    test_mode: true,
  });

  useEffect(() => {
    if (!checking && (!user || !isAdmin)) {
      navigate("/", { replace: true });
    }
  }, [checking, user, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) {
      loadSettings();
    }
  }, [isAdmin]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const settings = await getPurplSettings();
      setConfig(settings);
    } catch (error) {
      console.error("Failed to load settings:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load payment settings.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      await updatePurplSettings(config);
      toast({
        title: "Success",
        description: "Payment settings updated successfully.",
      });
    } catch (error) {
      console.error("Failed to save settings:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setSaving(false);
    }
  };

  if (checking || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto py-16 text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="rounded-2xl bg-card border-border">
          <CardHeader>
            <CardTitle className="text-2xl">Payment Integration Settings</CardTitle>
            <CardDescription>
              Configure Purpl payment integration settings. Changes take effect immediately.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="api_base_url">Purpl API Base URL</Label>
                <Input
                  id="api_base_url"
                  placeholder="https://api.purpl.example"
                  value={config.api_base_url}
                  onChange={(e) => setConfig({ ...config, api_base_url: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout_endpoint">Checkout Session Endpoint</Label>
                <Input
                  id="checkout_endpoint"
                  placeholder="/v1/checkout/sessions"
                  value={config.checkout_session_endpoint}
                  onChange={(e) => setConfig({ ...config, checkout_session_endpoint: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="public_success_path">Public Success Path</Label>
                <Input
                  id="public_success_path"
                  placeholder="/payment-callback"
                  value={config.public_success_path}
                  onChange={(e) => setConfig({ ...config, public_success_path: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="public_cancel_path">Public Cancel Path</Label>
                <Input
                  id="public_cancel_path"
                  placeholder="/payment-callback"
                  value={config.public_cancel_path}
                  onChange={(e) => setConfig({ ...config, public_cancel_path: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="webhook_secret">Webhook Secret</Label>
                <div className="relative">
                  <Input
                    id="webhook_secret"
                    type={showSecret ? "text" : "password"}
                    placeholder="Enter webhook secret (optional)"
                    value={config.webhook_secret}
                    onChange={(e) => setConfig({ ...config, webhook_secret: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={() => setShowSecret(!showSecret)}
                  >
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Used to verify webhook signatures from Purpl
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="test_mode"
                  checked={config.test_mode}
                  onCheckedChange={(checked) => setConfig({ ...config, test_mode: checked })}
                />
                <Label htmlFor="test_mode">Test Mode</Label>
              </div>

              <Button type="submit" disabled={saving} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
