import { useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Settings as SettingsIcon, Palette, Globe, Filter, Trash2, ArrowLeft, Loader2, Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "next-themes";
import { usePreferences } from "@/hooks/usePreferences";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { trackCTAClick, trackThemeChange, trackLanguageChange } from "@/lib/analytics";

const Settings = () => {
  const { t, lang, setLang, dir } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { 
    preferences, 
    isLoading, 
    setPreference, 
    hasPreferencesConsent 
  } = usePreferences();
  
  const [clearingPrograms, setClearingPrograms] = useState(false);
  const [clearingResources, setClearingResources] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);

  const handleThemeChange = (value: string) => {
    setTheme(value);
    setPreference("theme", value as "light" | "dark" | "system");
    trackThemeChange(value);
    toast.success(t("settings.themeSaved"));
  };

  const handleLanguageChange = (value: string) => {
    setLang(value as "en" | "fr" | "ar");
    setPreference("language", value as "en" | "fr" | "ar");
    trackLanguageChange(value);
    toast.success(t("settings.languageSaved"));
  };

  const handleClearProgramFilters = async () => {
    setClearingPrograms(true);
    try {
      await setPreference("filtersPrograms", {});
      trackCTAClick("/settings", "clear_program_filters");
      toast.success(t("settings.programFiltersCleared"));
    } catch (error) {
      toast.error(t("settings.clearError"));
    } finally {
      setClearingPrograms(false);
    }
  };

  const handleClearResourceFilters = async () => {
    setClearingResources(true);
    try {
      await setPreference("filtersResources", {});
      trackCTAClick("/settings", "clear_resource_filters");
      toast.success(t("settings.resourceFiltersCleared"));
    } catch (error) {
      toast.error(t("settings.clearError"));
    } finally {
      setClearingResources(false);
    }
  };

  const handleClearAllPreferences = async () => {
    setClearingAll(true);
    try {
      await setPreference("filtersPrograms", {});
      await setPreference("filtersResources", {});
      await setPreference("viewMode", "comfortable");
      // Keep theme and language as user preference
      trackCTAClick("/settings", "clear_all_preferences");
      toast.success(t("settings.allPreferencesCleared"));
    } catch (error) {
      toast.error(t("settings.clearError"));
    } finally {
      setClearingAll(false);
    }
  };

  // Helper to count non-empty filter values
  const countFilters = (filters: Record<string, any> | null | undefined): number => {
    if (!filters || typeof filters !== 'object') return 0;
    return Object.values(filters).filter(v => v !== null && v !== undefined && v !== '' && v !== 'newest').length;
  };

  // Helper to summarize filters
  const summarizeFilters = (filters: Record<string, any> | null | undefined): string[] => {
    if (!filters || typeof filters !== 'object') return [];
    const summary: string[] = [];
    
    if (filters.search) summary.push(`${t("common.search")}: "${filters.search}"`);
    if (filters.category) summary.push(`Category: ${filters.category}`);
    if (filters.type && filters.type !== 'all') summary.push(`Type: ${filters.type}`);
    if (filters.industry) summary.push(`Industry: ${filters.industry}`);
    if (filters.country) summary.push(`Country: ${filters.country}`);
    if (filters.sort && filters.sort !== 'newest') summary.push(`${t("common.sort")}: ${filters.sort}`);
    if (filters.page && filters.page > 1) summary.push(`${t("common.page")}: ${filters.page}`);
    
    return summary;
  };

  const programFilterCount = countFilters(preferences.filtersPrograms);
  const resourceFilterCount = countFilters(preferences.filtersResources);
  const programFilterSummary = summarizeFilters(preferences.filtersPrograms);
  const resourceFilterSummary = summarizeFilters(preferences.filtersResources);

  const hasFilters = programFilterCount > 0 || resourceFilterCount > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="bg-gradient-subtle pt-16">
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Header */}
          <motion.div 
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <div className={`flex items-center gap-3 mb-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <div className="p-2 rounded-xl bg-primary/10">
                <SettingsIcon className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                {t("settings.title")}
              </h1>
            </div>
            <p className="text-muted-foreground text-lg">
              {t("settings.subtitle")}
            </p>
          </motion.div>

          <div className="space-y-6">
            {/* Appearance Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <Palette className="h-5 w-5 text-primary" />
                    <div>
                      <CardTitle>{t("settings.appearance")}</CardTitle>
                      <CardDescription>{t("settings.appearanceDesc")}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className={`flex items-center justify-between gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <Label htmlFor="theme" className="text-base">{t("settings.theme")}</Label>
                      <Select value={theme || "dark"} onValueChange={handleThemeChange}>
                        <SelectTrigger className="w-40" id="theme">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">{t("settings.themeLight")}</SelectItem>
                          <SelectItem value="dark">{t("settings.themeDark")}</SelectItem>
                          <SelectItem value="system">{t("settings.themeSystem")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Language Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <Globe className="h-5 w-5 text-primary" />
                    <div>
                      <CardTitle>{t("settings.language")}</CardTitle>
                      <CardDescription>{t("settings.languageDesc")}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className={`flex items-center justify-between gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <Label htmlFor="language" className="text-base">{t("settings.selectLanguage")}</Label>
                      <Select value={lang} onValueChange={handleLanguageChange}>
                        <SelectTrigger className="w-40" id="language">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="fr">Français</SelectItem>
                          <SelectItem value="ar">العربية</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Saved Filters Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <Filter className="h-5 w-5 text-primary" />
                    <div>
                      <CardTitle>{t("settings.savedFilters")}</CardTitle>
                      <CardDescription>{t("settings.savedFiltersDesc")}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                <div className="space-y-4">
                    <div className={`flex items-start justify-between gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-1">
                        <p className="font-medium">{t("settings.programFilters")}</p>
                        {programFilterCount > 0 ? (
                          <div className="mt-1 space-y-1">
                            <p className="text-sm text-muted-foreground">
                              {t("settings.hasFilters", { count: programFilterCount })}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {programFilterSummary.map((item, i) => (
                                <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded">
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">{t("settings.noFilters")}</p>
                        )}
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleClearProgramFilters}
                        disabled={clearingPrograms || programFilterCount === 0}
                      >
                        {clearingPrograms ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span className="ms-2">{t("settings.clear")}</span>
                      </Button>
                    </div>

                    <Separator />

                    <div className={`flex items-start justify-between gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-1">
                        <p className="font-medium">{t("settings.resourceFilters")}</p>
                        {resourceFilterCount > 0 ? (
                          <div className="mt-1 space-y-1">
                            <p className="text-sm text-muted-foreground">
                              {t("settings.hasFilters", { count: resourceFilterCount })}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {resourceFilterSummary.map((item, i) => (
                                <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded">
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">{t("settings.noFilters")}</p>
                        )}
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleClearResourceFilters}
                        disabled={clearingResources || resourceFilterCount === 0}
                      >
                        {clearingResources ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span className="ms-2">{t("settings.clear")}</span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Data Management Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              <Card className="border-border/50 shadow-lg border-destructive/20">
                <CardHeader>
                  <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <Trash2 className="h-5 w-5 text-destructive" />
                    <div>
                      <CardTitle>{t("settings.dataManagement")}</CardTitle>
                      <CardDescription>{t("settings.dataManagementDesc")}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={`flex items-center justify-between gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <div>
                      <p className="font-medium">{t("settings.clearAllPreferences")}</p>
                      <p className="text-sm text-muted-foreground">
                        {t("settings.clearAllPreferencesDesc")}
                      </p>
                    </div>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={handleClearAllPreferences}
                      disabled={clearingAll || !hasFilters}
                    >
                      {clearingAll ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      <span className="ms-2">{t("settings.clearAll")}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Consent Notice */}
            {!hasPreferencesConsent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Card className="border-border/50 bg-muted/50">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground text-center">
                      {t("settings.consentNotice")}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Back to Home */}
          <motion.div 
            className="mt-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            <Button variant="outline" asChild>
              <Link to="/" className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <ArrowLeft className={`h-4 w-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                {t("common.backToHome")}
              </Link>
            </Button>
          </motion.div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Settings;
