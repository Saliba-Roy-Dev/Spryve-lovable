import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { getPurplSettings, updatePurplSettings, PurplConfig } from "@/lib/purplSettings";
import { Eye, EyeOff, ArrowLeft, Save, Lock, ShieldAlert, Tag } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

export default function AdminPaymentSettings() {
  const { user } = useAuth();
  const { role, permissions, checking } = useAdminRole();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showClientSecret, setShowClientSecret] = useState(false);
  const [config, setConfig] = useState<PurplConfig>({
    api_base_url: "",
    create_order_endpoint: "",
    token_endpoint: "",
    client_id: "",
    client_secret: "",
    webhook_secret: "",
    test_mode: true,
    variation_id_monthly: "859",
    variation_id_quarterly: "857",
    variation_id_yearly: "858",
  });

  useEffect(() => {
    if (!checking && (!user || !permissions.canViewAdmin)) {
      navigate("/", { replace: true });
    }
  }, [checking, user, permissions, navigate]);

  useEffect(() => {
    if (permissions.canManagePaymentSettings) {
      loadSettings();
    }
  }, [permissions]);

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
    
    if (!permissions.canManagePaymentSettings) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Only super admins can update payment settings.",
      });
      return;
    }
    
    try {
      setSaving(true);
      await updatePurplSettings(config);
      
      await loadSettings();
      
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
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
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
                <Label htmlFor="create_order_endpoint">Create Order Endpoint</Label>
                <Input
                  id="create_order_endpoint"
                  placeholder="/v1/orders/create"
                  value={config.create_order_endpoint}
                  onChange={(e) => setConfig({ ...config, create_order_endpoint: e.target.value })}
                  required
                />
                <p className="text-sm text-muted-foreground">
                  The endpoint to create a new order and get checkout URL
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="token_endpoint">Token Endpoint</Label>
                <Input
                  id="token_endpoint"
                  placeholder="/oauth/token"
                  value={config.token_endpoint}
                  onChange={(e) => setConfig({ ...config, token_endpoint: e.target.value })}
                  required
                />
                <p className="text-sm text-muted-foreground">
                  OAuth token endpoint for authentication
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="client_id">Client ID</Label>
                <Input
                  id="client_id"
                  placeholder="Enter your Purpl Client ID"
                  value={config.client_id}
                  onChange={(e) => setConfig({ ...config, client_id: e.target.value })}
                  required
                />
                <p className="text-sm text-muted-foreground">
                  OAuth client ID for API authentication
                </p>
              </div>

              <div className="space-y-4 p-4 rounded-lg border border-border bg-muted/30">
                <h4 className="font-medium flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Secret Configuration
                </h4>
                
                <div className="space-y-2">
                  <Label htmlFor="client_secret">Client Secret</Label>
                  <div className="relative">
                    <Input
                      id="client_secret"
                      type={showClientSecret ? "text" : "password"}
                      placeholder={config.client_secret === "••••••••••••••••" ? "Secret already saved (hidden for security)" : "Enter your Purpl Client Secret"}
                      value={config.client_secret}
                      onChange={(e) => setConfig({ ...config, client_secret: e.target.value })}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowClientSecret(!showClientSecret)}
                    >
                      {showClientSecret ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {config.client_secret === "••••••••••••••••" 
                      ? "Encrypted secret is saved. Enter a new value to update it."
                      : "This will be stored encrypted in the database and used by edge functions"}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="webhook_secret">Webhook Secret (Optional)</Label>
                  <div className="relative">
                    <Input
                      id="webhook_secret"
                      type={showSecret ? "text" : "password"}
                      placeholder={config.webhook_secret === "••••••••••••••••" ? "Secret already saved (hidden for security)" : "Enter Purpl Webhook Secret (optional)"}
                      value={config.webhook_secret}
                      onChange={(e) => setConfig({ ...config, webhook_secret: e.target.value })}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowSecret(!showSecret)}
                    >
                      {showSecret ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {config.webhook_secret === "••••••••••••••••"
                      ? "Encrypted secret is saved. Enter a new value to update it."
                      : "Used to verify webhook requests from Purpl"}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="test_mode"
                  checked={config.test_mode}
                  onCheckedChange={(checked) => setConfig({ ...config, test_mode: checked })}
                />
                <Label htmlFor="test_mode">Test Mode</Label>
              </div>

              {/* Product Variation IDs */}
              <div className="space-y-4 p-4 rounded-lg border border-border bg-muted/30">
                <h4 className="font-medium flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Product Variation IDs
                </h4>
                <p className="text-sm text-muted-foreground">
                  Purpl product variation IDs for each plan. Update these when running discount campaigns or changing products.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="variation_id_monthly">Monthly</Label>
                    <Input
                      id="variation_id_monthly"
                      placeholder="e.g. 859"
                      value={config.variation_id_monthly}
                      onChange={(e) => setConfig({ ...config, variation_id_monthly: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="variation_id_quarterly">Quarterly</Label>
                    <Input
                      id="variation_id_quarterly"
                      placeholder="e.g. 857"
                      value={config.variation_id_quarterly}
                      onChange={(e) => setConfig({ ...config, variation_id_quarterly: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="variation_id_yearly">Yearly</Label>
                    <Input
                      id="variation_id_yearly"
                      placeholder="e.g. 858"
                      value={config.variation_id_yearly}
                      onChange={(e) => setConfig({ ...config, variation_id_yearly: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit" 
                disabled={saving || !permissions.canManagePaymentSettings} 
                className="w-full"
              >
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
