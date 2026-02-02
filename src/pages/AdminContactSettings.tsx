import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useContactSettings } from "@/hooks/useContactSettings";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

const AdminContactSettings = () => {
  const navigate = useNavigate();
  const { data: settings, isLoading } = useContactSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(formData).map(([key, value]) => ({
        key,
        value,
      }));

      for (const update of updates) {
        // Validate URLs - prevent localhost/invalid URLs
        if (update.key === 'scheduler_url' || update.key.includes('url')) {
          try {
            const url = new URL(update.value);
            if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
              throw new Error(`Cannot use localhost URLs for ${update.key}`);
            }
          } catch (urlError: any) {
            if (urlError.message.includes('localhost')) {
              throw urlError;
            }
            // Only throw if the value is not empty and is invalid
            if (update.value && update.value.trim() !== '') {
              throw new Error(`Invalid URL format for ${update.key}`);
            }
          }
        }

        const { data, error, count } = await supabase
          .from("contact_settings")
          .update({ value: update.value, updated_at: new Date().toISOString() })
          .eq("key", update.key)
          .select();

        if (error) {
          console.error('Update error:', error);
          if (error.code === '42501' || error.message.includes('RLS') || error.message.includes('policy')) {
            throw new Error('Permission denied. Only admins can update contact settings.');
          }
          throw error;
        }
        
        // Check if any row was actually updated
        if (!data || data.length === 0) {
          throw new Error(`Setting "${update.key}" not found or update not permitted.`);
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["contact-settings"] });
      
      toast({
        title: "Success",
        description: "Contact settings updated successfully",
      });

      setFormData({});
    } catch (error: any) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update contact settings. Check admin permissions.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const getValue = (key: string, defaultValue: string) => {
    return formData[key] !== undefined ? formData[key] : defaultValue;
  };

  const hasChanges = Object.keys(formData).length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const contactSettings = settings?.filter((s) => s.category === "contact") || [];
  const linkSettings = settings?.filter((s) => s.category === "links") || [];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="bg-gradient-subtle pt-16">
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/admin")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Admin
          </Button>

          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Contact Settings</h1>
            <p className="text-muted-foreground">
              Manage contact information displayed across the website
            </p>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>
                  Update phone number, email, and address
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {contactSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={setting.key}>{setting.label}</Label>
                    <Input
                      id={setting.key}
                      value={getValue(setting.key, setting.value)}
                      onChange={(e) => handleInputChange(setting.key, e.target.value)}
                      placeholder={setting.label}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Links</CardTitle>
                <CardDescription>
                  Update external links like scheduler URL
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {linkSettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label htmlFor={setting.key}>{setting.label}</Label>
                    <Input
                      id={setting.key}
                      value={getValue(setting.key, setting.value)}
                      onChange={(e) => handleInputChange(setting.key, e.target.value)}
                      placeholder={setting.label}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setFormData({})}
                disabled={!hasChanges || saving}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!hasChanges || saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AdminContactSettings;
