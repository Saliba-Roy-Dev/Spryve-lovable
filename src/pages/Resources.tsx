import { useEffect, useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ComingSoonGate } from "@/components/coming-soon-gate";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/multi-select";
import ResourceCard, { Resource } from "@/components/resource-card";
import ResourceDetailsDialog from "@/components/resource-details-dialog";
import { supabase } from "@/integrations/supabase/client";
import { toggleFavorite, getLocalFavorites, getUserFavorites } from "@/lib/unified-favorites";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useIsPaid } from "@/hooks/useIsPaid";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useVisibilityGate } from "@/hooks/useVisibilityGate";
import { useAdminPreview } from "@/contexts/AdminPreviewContext";
import { cn } from "@/lib/utils";
import UpsellPremium from "@/components/upsell-premium";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { Lock } from "lucide-react";

const Resources = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allResources, setAllResources] = useState<Resource[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user } = useAuth();
  const { isPaid } = useIsPaid();
  const { isAdmin } = useIsAdmin();
  const { canViewContent, shouldShowPaymentGate } = useVisibilityGate();
  const { previewMode } = useAdminPreview();

  // Get filters from URL
  const currentType = searchParams.get('type') || 'all';
  const industryFilter = (searchParams.get("industry") || "").split(",").filter(Boolean);
  const countryFilter = (searchParams.get("country") || "").split(",").filter(Boolean);

  const tabs = [
    { label: 'All Resources', value: 'all' },
    { label: 'Business Tools', value: 'business-tools' },
    { label: 'Podcasts', value: 'podcasts' },
  ];

  // Load favorites on mount
  useEffect(() => {
    const loadFavorites = async () => {
      if (user) {
        try {
          const userFavorites = await getUserFavorites();
          setFavoriteIds(userFavorites);
        } catch (error) {
          console.error('Failed to load favorites:', error);
        }
      } else {
        setFavoriteIds(getLocalFavorites());
      }
    };

    loadFavorites();
  }, [user]);

  // Load resources with multi-select filters (server-side filtering via RPC)
  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        const rpcName = isAdmin ? 'get_all_resources_admin' : 'get_resources_for_current_user';
        const { data, error } = await supabase.rpc(rpcName, {
          p_industries: industryFilter.length > 0 ? industryFilter : null,
          p_countries: countryFilter.length > 0 ? countryFilter : null,
        });
        if (error) throw error;

        setAllResources((data || []) as Resource[]);
      } catch (error) {
        console.error('Failed to load resources:', error);
        toast({
          title: "Error",
          description: "Failed to load resources. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, [isAdmin, industryFilter.join(','), countryFilter.join(',')]);

  // Filter resources in memory based on preview mode and type
  const resources = useMemo(() => {
    let filtered = allResources;

    // Apply visibility filter based on preview mode (for admins) or payment status
    filtered = filtered.filter((r: any) => canViewContent(r.tier));

    // Apply type filter if specified
    if (currentType && currentType !== 'all') {
      filtered = filtered.filter((r: Resource) => r.kind === currentType);
    }

    return filtered;
  }, [allResources, canViewContent, currentType, previewMode]);

  // Set page meta
  useEffect(() => {
    document.title = "Resources - Ignitia";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Explore business tools, AI tools, podcasts and more resources to help your startup succeed.');
    }
  }, []);

  const handleTabChange = (type: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (type === 'all') {
      newParams.delete('type');
    } else {
      newParams.set('type', type);
    }
    setSearchParams(newParams);
  };

  const handleIndustryChange = (selected: string[]) => {
    const newParams = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      newParams.delete("industry");
    } else {
      newParams.set("industry", selected.join(","));
    }
    setSearchParams(newParams);
  };

  const handleCountryChange = (selected: string[]) => {
    const newParams = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      newParams.delete("country");
    } else {
      newParams.set("country", selected.join(","));
    }
    setSearchParams(newParams);
  };

  // Build industry options from loaded resources
  const industryOptions = useMemo(() => {
    const set = new Set<string>();
    allResources.forEach((r) => {
      if (r.industries && Array.isArray(r.industries)) {
        r.industries.forEach(ind => set.add(ind));
      } else if (r.industry) {
        set.add(r.industry);
      }
    });
    return Array.from(set).sort().map((industry) => ({
      label: industry.charAt(0).toUpperCase() + industry.slice(1),
      value: industry.toLowerCase().replace(/\s+/g, '-')
    }));
  }, [allResources]);

  // Fixed country options (can be expanded based on your data)
  const countryOptions = [
    { label: "United Arab Emirates", value: "uae" },
    { label: "Egypt", value: "egypt" },
    { label: "Saudi Arabia", value: "saudi-arabia" },
    { label: "Lebanon", value: "lebanon" },
    { label: "United States", value: "usa" },
    { label: "United Kingdom", value: "uk" },
    { label: "France", value: "france" },
    { label: "Germany", value: "germany" },
    { label: "Canada", value: "canada" },
    { label: "Singapore", value: "singapore" },
  ];

  const handleToggleFavorite = async (resource: Resource) => {
    await toggleFavorite(resource.id, 'resource', resource.title, favoriteIds, setFavoriteIds);
  };

  const handleLearnMore = (resource: Resource) => {
    setSelectedResource(resource);
    setDialogOpen(true);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <ComingSoonGate section="resources">
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="bg-gradient-subtle pt-16">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            {/* Contact/Call Tab */}
            <StickyOnScroll offset={8} className="mb-8">
              <div className="px-1">
                <ContactCallTab />
              </div>
            </StickyOnScroll>

            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/50 rounded-full mb-6">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="text-sm font-medium text-foreground">Startup Resources</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] sm:leading-[1.08] lg:leading-[1.06] tracking-tight pb-2 bg-gradient-primary bg-clip-text text-transparent">
                Essential Tools & Resources
                <span className="block">For Your Startup</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Discover curated tools, guides, and resources to help you build, grow, and scale your startup effectively.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {tabs.map((tab) => (
                <Button
                  key={tab.value}
                  variant={currentType === tab.value ? "default" : "outline"}
                  onClick={() => handleTabChange(tab.value)}
                  className={cn(
                    "transition-all duration-300",
                    currentType === tab.value
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "hover:bg-accent/50"
                  )}
                >
                  {tab.label}
                </Button>
              ))}
            </div>

            {/* Multi-Select Filter Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto mb-8">
              <MultiSelect
                options={industryOptions}
                selected={industryFilter}
                onSelectionChange={handleIndustryChange}
                placeholder="Select Industries..."
                emptyText="No industries found."
                ariaLabel="Filter by industry"
                className="h-12 text-base rounded-xl"
              />
              <MultiSelect
                options={countryOptions}
                selected={countryFilter}
                onSelectionChange={handleCountryChange}
                placeholder="Select Countries..."
                emptyText="No countries found."
                ariaLabel="Filter by country"
                className="h-12 text-base rounded-xl"
              />
            </div>

            {/* Clear filters button */}
            {(currentType !== "all" || industryFilter.length > 0 || countryFilter.length > 0) && (
              <div className="flex justify-center mb-12">
                <Button onClick={clearAllFilters} variant="outline" className="transition-all duration-300 hover:bg-accent/50">
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Upsell Banner for non-premium users (hide for admins) */}
            {shouldShowPaymentGate && (
              <StickyOnScroll offset={8} className="mb-12">
                <UpsellPremium />
              </StickyOnScroll>
            )}

            {/* Resources Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : resources.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {resources.map((resource) => (
                    <ResourceCard
                      key={resource.id}
                      resource={resource}
                      isFavorite={favoriteIds.includes(resource.id)}
                      onToggleFavorite={() => handleToggleFavorite(resource)}
                      onLearnMore={() => handleLearnMore(resource)}
                    />
                  ))}
                </div>
                
                {/* Unlock CTA for free users (hide for admins) */}
                {shouldShowPaymentGate && (
                  <div className="mt-16 text-center">
                    <div className="inline-flex items-center gap-3 px-6 py-4 bg-primary/10 border border-primary/20 rounded-2xl">
                      <Lock className="h-5 w-5 text-primary" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">Unlock Premium Content</p>
                        <p className="text-xs text-muted-foreground">Get access to exclusive resources and tools</p>
                      </div>
                      <Button asChild size="sm" className="ml-4">
                        <Link to="/subscription">Upgrade Now</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <div className="mb-6">
                  <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No resources found</h3>
                  <p className="text-muted-foreground mb-6">
                    We couldn't find any resources matching your current filter.
                  </p>
                  <Button onClick={clearAllFilters} variant="outline">
                    Show all resources
                  </Button>
                </div>
              </div>
            )}
          </main>
        </div>
        <Footer />
        
        {/* Resource Details Modal */}
        {selectedResource && (
          <ResourceDetailsDialog
            resource={selectedResource}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          />
        )}
      </div>
    </ComingSoonGate>
  );
};

export default Resources;