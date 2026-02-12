import { useEffect, useState, useMemo } from "react";
import { DataDebugBanner } from "@/components/DataDebugBanner";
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
import { Lock, Search, ArrowUpDown } from "lucide-react";
import { WindowedPagination } from "@/components/ui/windowed-pagination";
import { useScrollToFilters } from "@/hooks/useScrollToFilters";
import { ResourceCardSkeleton } from "@/components/ui/skeletons";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AnimatedSection, AnimatedChild } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { trackFilterUsed, trackCTAClick, trackSortChange, trackPagination, trackFavoriteAction, trackItemView } from "@/lib/analytics";
import { usePreferences } from "@/hooks/usePreferences";

type SortOption = 'newest' | 'oldest' | 'alphabetical';

const Resources = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [allResources, setAllResources] = useState<Resource[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchCompleted, setFetchCompleted] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [allIndustries, setAllIndustries] = useState<string[]>([]);
  const { user, loading: authLoading } = useAuth();
  const { isPaid, checking } = useIsPaid();
  const { isAdmin } = useIsAdmin();
  const { canViewContent } = useVisibilityGate();
  const { previewMode } = useAdminPreview();
  const { anchorRef, scrollToFilters } = useScrollToFilters();
  const { preferences, setPreference, hasPreferencesConsent } = usePreferences();
  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const PAGE_SIZE = 9;

  // Get filters from URL
  const currentType = searchParams.get('type') || 'all';
  const industryFilter = (searchParams.get("industry") || "").split(",").filter(Boolean);
  const searchQuery = searchParams.get("search") || "";
  const sortBy = searchParams.get("sort") as SortOption || "newest";
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);

  // Local state for search input (debounced)
  const [searchInput, setSearchInput] = useState(searchQuery);

  // Debounce search input to URL
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchQuery) {
        const next = new URLSearchParams(searchParams);
        if (!searchInput) {
          next.delete("search");
        } else {
          next.set("search", searchInput);
        }
        next.delete('page');
        setSearchParams(next);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync search input with URL on mount
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Hydrate filters from preferences on mount (if no URL params)
  useEffect(() => {
    if (filtersHydrated) return;
    
    const savedFilters = preferences.filtersResources || {};
    const hasUrlParams = searchParams.has("type") || searchParams.has("industry") || 
                         searchParams.has("search") || searchParams.has("sort") || 
                         searchParams.has("page");
    
    // Only hydrate from preferences if URL has no filter params
    if (!hasUrlParams && Object.keys(savedFilters).length > 0) {
      const next = new URLSearchParams();
      if (savedFilters.type && savedFilters.type !== "all") next.set("type", savedFilters.type);
      if (savedFilters.industry) next.set("industry", savedFilters.industry);
      if (savedFilters.search) {
        next.set("search", savedFilters.search);
        setSearchInput(savedFilters.search);
      }
      if (savedFilters.sort && savedFilters.sort !== "newest") next.set("sort", savedFilters.sort);
      if (savedFilters.page && savedFilters.page > 1) next.set("page", String(savedFilters.page));
      
      if (next.toString()) {
        setSearchParams(next, { replace: true });
      }
    }
    setFiltersHydrated(true);
  }, [preferences.filtersResources, filtersHydrated, searchParams, setSearchParams]);

  // Save filters to preferences when they change (debounced)
  useEffect(() => {
    if (!filtersHydrated || !hasPreferencesConsent) return;
    
    const timer = setTimeout(() => {
      const currentFilters: Record<string, any> = {};
      if (currentType !== "all") currentFilters.type = currentType;
      if (industryFilter.length > 0) currentFilters.industry = industryFilter.join(",");
      if (searchQuery) currentFilters.search = searchQuery;
      if (sortBy !== "newest") currentFilters.sort = sortBy;
      if (currentPage > 1) currentFilters.page = currentPage;
      
      setPreference("filtersResources", currentFilters);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [currentType, industryFilter.join(","), searchQuery, sortBy, currentPage, filtersHydrated, hasPreferencesConsent, setPreference]);

  const tabs = [
    { label: t("resources.allResources"), value: 'all' },
    { label: t("resources.businessTools"), value: 'business-tools' },
    { label: t("resources.podcasts"), value: 'podcasts' }
  ];

  // Load all distinct industries on mount (independent of filters)
  useEffect(() => {
    const loadAllIndustries = async () => {
      try {
        const { data, error } = await supabase.from('resources').select('industries').not('industries', 'is', null);
        if (error) throw error;
        const industriesSet = new Set<string>();
        (data || []).forEach((row: any) => {
          if (row.industries && Array.isArray(row.industries)) {
            row.industries.forEach((ind: string) => {
              if (ind && ind.trim()) {
                industriesSet.add(ind.trim());
              }
            });
          }
        });
        setAllIndustries(Array.from(industriesSet).sort());
      } catch (error) {
        console.error('Failed to load industries:', error);
      }
    };
    loadAllIndustries();
  }, []);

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

  // Track which RPC was used for debug overlay
  const [rpcUsed, setRpcUsed] = useState('');

  // Load resources with multi-select filters
  // Wait for auth to be ready so the RPC has a valid session (for tier-based access)
  useEffect(() => {
    // Don't fetch until auth is hydrated and paid status is known
    if (authLoading || checking) return;

    const loadResources = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const rpcName = isAdmin ? 'get_all_resources_admin' : 'get_resources_for_current_user';
        setRpcUsed(rpcName);
        console.log("[Resources] Fetching with RPC:", rpcName, "isAdmin:", isAdmin, "isPaid:", isPaid, "user:", user?.id ?? "anon");
        const { data, error } = await supabase.rpc(rpcName, {
          p_industries: industryFilter.length > 0 ? industryFilter : null
        });
        if (error) throw error;
        const rows = (data || []) as Resource[];
        console.log(`[Resources] Fetched ${rows.length} items, user: ${user?.id ?? "anon"}`);
        setAllResources(rows);
        setFetchCompleted(true);
      } catch (error: any) {
        const msg = error?.message || "Unknown error";
        console.error('[Resources] Failed to load:', msg);
        setFetchError(msg);
        toast({
          title: t("common.error"),
          description: t("resources.loadError"),
          variant: "destructive"
        });
        setFetchCompleted(true);
      } finally {
        setLoading(false);
      }
    };
    loadResources();
  }, [user?.id, isAdmin, isPaid, authLoading, checking, industryFilter.join(','), t]);

  // Filter, sort, and paginate resources in memory (no flickering)
  const { resources, totalPages, totalCount: displayCount } = useMemo(() => {
    // For admins: apply preview mode visibility filter
    // For regular users: RPC already filters by tier server-side, skip redundant client filter
    let filtered = isAdmin
      ? allResources.filter((r: any) => canViewContent(r.tier))
      : [...allResources];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((r: Resource) => {
        const title = (r.title || "").toLowerCase();
        const description = (r.description || "").toLowerCase();
        return title.includes(query) || description.includes(query);
      });
    }

    // Apply type filter
    if (currentType && currentType !== 'all') {
      filtered = filtered.filter((r: Resource) => r.kind === currentType);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      const aDate = (a as any).created_at || 0;
      const bDate = (b as any).created_at || 0;
      switch (sortBy) {
        case 'oldest':
          return new Date(aDate).getTime() - new Date(bDate).getTime();
        case 'alphabetical':
          return (a.title || "").localeCompare(b.title || "");
        case 'newest':
        default:
          return new Date(bDate).getTime() - new Date(aDate).getTime();
      }
    });
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    // Paginate
    const from = (currentPage - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE;
    const paginated = filtered.slice(from, to);
    return {
      resources: paginated,
      totalPages: pages,
      totalCount: total
    };
  }, [allResources, isAdmin, canViewContent, currentType, searchQuery, sortBy, currentPage, previewMode]);

  // Set page meta
  useEffect(() => {
    document.title = `${t("resources.title")} - Spryve`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', t("resources.subtitle"));
    }
  }, [t]);

  // Clamp currentPage if filters reduce results
  useEffect(() => {
    if (!loading && currentPage > totalPages && totalPages > 0) {
      const newParams = new URLSearchParams(searchParams);
      if (totalPages === 1) {
        newParams.delete('page');
      } else {
        newParams.set('page', String(totalPages));
      }
      setSearchParams(newParams);
      scrollToFilters();
    }
  }, [totalPages, currentPage, loading, searchParams, setSearchParams, scrollToFilters]);

  const handleTabChange = (type: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (type === 'all') {
      newParams.delete('type');
    } else {
      newParams.set('type', type);
    }
    newParams.delete('page'); // Reset to page 1
    setSearchParams(newParams);
    scrollToFilters();
    trackFilterUsed("/resources", "type", type);
  };

  const handleIndustryChange = (selected: string[]) => {
    const newParams = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      newParams.delete("industry");
    } else {
      newParams.set("industry", selected.join(","));
    }
    newParams.delete('page'); // Reset to page 1
    setSearchParams(newParams);
    scrollToFilters();
    trackFilterUsed("/resources", "industry", selected.join(",") || "none");
  };

  const handlePageChange = (page: number) => {
    const newParams = new URLSearchParams(searchParams);
    if (page === 1) {
      newParams.delete('page');
    } else {
      newParams.set('page', String(page));
    }
    setSearchParams(newParams);
    scrollToFilters();
    trackPagination("/resources", page);
  };

  // Build industry options from all distinct industries (not filtered data)
  const industryOptions = useMemo(() => {
    return allIndustries.map(industry => ({
      label: industry,
      value: industry
    }));
  }, [allIndustries]);

  const handleToggleFavorite = async (resource: Resource) => {
    await toggleFavorite(resource.id, 'resource', resource.title, favoriteIds, setFavoriteIds);
    trackFavoriteAction("/resources", favoriteIds.includes(resource.id) ? "remove" : "add", "resource", resource.id);
  };

  const handleLearnMore = (resource: Resource) => {
    setSelectedResource(resource);
    setDialogOpen(true);
    trackItemView("/resources", "resource", resource.id);
  };

  const handleSortChange = (value: SortOption) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'newest') {
      next.delete('sort');
    } else {
      next.set('sort', value);
    }
    next.delete('page');
    setSearchParams(next);
    scrollToFilters();
    trackSortChange("/resources", value);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setSearchInput("");
    scrollToFilters();
  };

  const hasActiveFilters = currentType !== "all" || industryFilter.length > 0 || searchQuery || sortBy !== 'newest';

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
            <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}>
              <motion.div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 bg-popover" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 0.1 }}>
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="text-sm font-medium text-foreground">{t("resources.badge")}</span>
              </motion.div>
              <motion.h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] sm:leading-[1.08] lg:leading-[1.06] tracking-tight pb-2 bg-gradient-primary bg-clip-text text-transparent" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
                {t("resources.heroTitle")}
                <span className="block">{t("resources.heroTitleLine2")}</span>
              </motion.h1>
              <motion.p className="text-lg text-muted-foreground max-w-2xl mx-auto" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
                {t("resources.subtitle")}
              </motion.p>
            </motion.div>

            {/* Filter Anchor - scroll target */}
            <div ref={anchorRef} id="filters-anchor" className="scroll-mt-20" />

            {/* Search and Sort Row */}
            <div className="flex flex-col sm:flex-row gap-4 max-w-4xl mx-auto mb-8">
              <div className="relative flex-1">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="text" 
                  placeholder={t("resources.searchPlaceholder")} 
                  value={searchInput} 
                  onChange={e => setSearchInput(e.target.value)} 
                  className="ps-10 h-12 text-base rounded-xl" 
                  aria-label={t("common.search")} 
                />
              </div>
              <Select value={sortBy} onValueChange={v => handleSortChange(v as SortOption)}>
                <SelectTrigger className="w-full sm:w-48 h-12 rounded-xl">
                  <ArrowUpDown className="h-4 w-4 me-2" />
                  <SelectValue placeholder={t("common.sortBy")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">{t("common.newest")}</SelectItem>
                  <SelectItem value="oldest">{t("common.oldest")}</SelectItem>
                  <SelectItem value="alphabetical">{t("common.alphabetical")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {tabs.map(tab => (
                <Button 
                  key={tab.value} 
                  variant={currentType === tab.value ? "default" : "outline"} 
                  onClick={() => handleTabChange(tab.value)} 
                  className={cn("transition-all duration-300", currentType === tab.value ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-accent/50")}
                >
                  {tab.label}
                </Button>
              ))}
            </div>

            {/* Multi-Select Filter Controls */}
            <div className="max-w-2xl mx-auto mb-8">
              <MultiSelect 
                options={industryOptions} 
                selected={industryFilter} 
                onSelectionChange={handleIndustryChange} 
                placeholder={t("filters.allIndustries")}
                emptyText={t("resources.noIndustries")}
                ariaLabel={t("resources.filterByIndustry")}
                className="h-12 text-base rounded-xl" 
              />
            </div>

            {/* Clear filters button */}
            {hasActiveFilters && (
              <div className="flex justify-center mb-12">
                <Button onClick={clearAllFilters} variant="outline" className="transition-all duration-300 hover:bg-accent/50">
                  {t("common.clearFilters")}
                </Button>
              </div>
            )}

            {/* Admin Debug Banner — surfaces fetch errors or unexpected empty */}
            <DataDebugBanner
              fetchError={fetchError}
              fetchCompleted={fetchCompleted}
              itemCount={allResources.length}
              pageName="Resources"
              debugInfo={{
                rpcName: rpcUsed,
                subscriptionSource: 'profiles+subscriptions',
                subscriptionStatus: checking ? 'checking…' : isPaid ? 'paid' : 'free',
                queryFilters: `industry=${industryFilter.join(',') || 'all'}, type=${currentType}`,
              }}
            />

            {/* Upsell Banner for non-premium users (hide for admins and while checking) */}
            {!checking && !isPaid && !isAdmin && (
              <StickyOnScroll offset={8} className="mb-12">
                <UpsellPremium />
              </StickyOnScroll>
            )}

            {/* Resources Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 9 }).map((_, i) => <ResourceCardSkeleton key={i} />)}
              </div>
            ) : resources.length > 0 ? (
              <>
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                  initial="hidden" 
                  animate="visible" 
                  variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } }}
                >
                  {resources.map(resource => (
                    <motion.div 
                      key={resource.id} 
                      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} 
                      transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
                    >
                      <ResourceCard 
                        resource={resource} 
                        isFavorite={favoriteIds.includes(resource.id)} 
                        onToggleFavorite={() => handleToggleFavorite(resource)} 
                        onLearnMore={() => handleLearnMore(resource)} 
                      />
                    </motion.div>
                  ))}
                </motion.div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12">
                    <WindowedPagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
                    <p className="text-center text-sm text-muted-foreground mt-4">
                      {t("common.showingResults", { from: ((currentPage - 1) * PAGE_SIZE) + 1, to: Math.min(currentPage * PAGE_SIZE, displayCount), total: displayCount })}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground mb-4">{t("common.noResults")}</p>
                {hasActiveFilters && (
                  <Button onClick={clearAllFilters} variant="outline">
                    {t("common.clearFilters")}
                  </Button>
                )}
              </div>
            )}

            {/* Unlock Premium CTA for free users */}
            {!checking && !isPaid && !isAdmin && resources.length > 0 && (
              <div className="mt-16 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 bg-primary/10">
                  <Lock className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">{t("resources.premiumContent")}</span>
                </div>
                <h3 className="text-2xl font-bold mb-2">{t("resources.unlockTitle")}</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">{t("resources.unlockDescription")}</p>
                <Button asChild className="bg-gradient-primary hover:shadow-glow">
                  <Link to="/subscription">{t("common.upgradeNow")}</Link>
                </Button>
              </div>
            )}
          </main>
        </div>

        {/* Resource Details Dialog */}
        <ResourceDetailsDialog 
          resource={selectedResource} 
          open={dialogOpen} 
          onOpenChange={setDialogOpen} 
        />

        <Footer />
      </div>
    </ComingSoonGate>
  );
};

export default Resources;
