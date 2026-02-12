import { useEffect, useState, useMemo, useCallback } from "react";
import { DataDebugBanner } from "@/components/DataDebugBanner";
import { useSearchParams, Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ComingSoonGate } from "@/components/coming-soon-gate";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Award, TrendingUp, Target, Heart, Search, ArrowUpDown } from "lucide-react";
import ProgramCard, { Program } from "@/components/program-card";
import ProgramDetailDialog from "@/components/program-detail-dialog";
import ProgramFilters from "@/components/program-filters";
import { MultiSelect } from "@/components/multi-select";
import { supabase } from "@/integrations/supabase/client";
import { toggleFavorite, getLocalFavorites, getUserFavorites } from "@/lib/unified-favorites";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { useIsPaid } from "@/hooks/useIsPaid";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useVisibilityGate } from "@/hooks/useVisibilityGate";
import { useAdminPreview } from "@/contexts/AdminPreviewContext";
import { cn } from "@/lib/utils";
import UpsellPremium from "@/components/upsell-premium";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { Lock } from "lucide-react";
import { WindowedPagination } from "@/components/ui/windowed-pagination";
import { useScrollToFilters } from "@/hooks/useScrollToFilters";
import { ProgramCardSkeleton } from "@/components/ui/skeletons";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AnimatedSection, AnimatedChild } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { trackFilterUsed, trackCTAClick, trackSortChange, trackPagination, trackFavoriteAction } from "@/lib/analytics";
import { usePreferences } from "@/hooks/usePreferences";

type SortOption = 'newest' | 'oldest' | 'alphabetical';

const StartupPrograms = () => {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const { isPaid, checking: checkingPaid } = useIsPaid();
  const { isAdmin, checking: checkingAdmin } = useIsAdmin();
  const { canViewContent } = useVisibilityGate();
  const { previewMode } = useAdminPreview();
  const [searchParams, setSearchParams] = useSearchParams();
  const { anchorRef, scrollToFilters } = useScrollToFilters();
  const { preferences, setPreference, hasPreferencesConsent } = usePreferences();
  const [allPrograms, setAllPrograms] = useState<Program[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchCompleted, setFetchCompleted] = useState(false);
  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const PAGE_SIZE = 6;

  // Helper function to map location to country (temporary until DB has country field)
  const mapLocationToCountry = (location: string): string => {
    const loc = location.toLowerCase();
    if (loc.includes('lebanon') || loc.includes('beirut')) return 'lebanon';
    if (loc.includes('france') || loc.includes('paris')) return 'france';
    if (loc.includes('uk') || loc.includes('london') || loc.includes('united kingdom')) return 'uk';
    if (loc.includes('saudi') || loc.includes('riyadh')) return 'saudi-arabia';
    if (loc.includes('usa') || loc.includes('united states') || loc.includes('america')) return 'usa';
    if (loc.includes('germany') || loc.includes('berlin')) return 'germany';
    if (loc.includes('uae') || loc.includes('dubai') || loc.includes('emirates')) return 'uae';
    if (loc.includes('qatar') || loc.includes('doha')) return 'qatar';
    if (loc.includes('egypt') || loc.includes('cairo')) return 'egypt';
    if (loc.includes('canada') || loc.includes('toronto')) return 'canada';
    if (loc.includes('singapore')) return 'singapore';
    if (loc.includes('japan') || loc.includes('tokyo')) return 'japan';
    return 'lebanon'; // default
  };

  // query params for filters
  const categoryFilter = searchParams.get("category") || "";
  const industryFilter = (searchParams.get("industry") || "").split(",").filter(Boolean);
  const countryFilter = (searchParams.get("country") || "").split(",").filter(Boolean);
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
    
    const savedFilters = preferences.filtersPrograms || {};
    const hasUrlParams = searchParams.has("category") || searchParams.has("industry") || 
                         searchParams.has("country") || searchParams.has("search") || 
                         searchParams.has("sort") || searchParams.has("page");
    
    // Only hydrate from preferences if URL has no filter params
    if (!hasUrlParams && Object.keys(savedFilters).length > 0) {
      const next = new URLSearchParams();
      if (savedFilters.category) next.set("category", savedFilters.category);
      if (savedFilters.industry) next.set("industry", savedFilters.industry);
      if (savedFilters.country) next.set("country", savedFilters.country);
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
  }, [preferences.filtersPrograms, filtersHydrated, searchParams, setSearchParams]);

  // Save filters to preferences when they change (debounced)
  useEffect(() => {
    if (!filtersHydrated || !hasPreferencesConsent) return;
    
    const timer = setTimeout(() => {
      const currentFilters: Record<string, any> = {};
      if (categoryFilter) currentFilters.category = categoryFilter;
      if (industryFilter.length > 0) currentFilters.industry = industryFilter.join(",");
      if (countryFilter.length > 0) currentFilters.country = countryFilter.join(",");
      if (searchQuery) currentFilters.search = searchQuery;
      if (sortBy !== "newest") currentFilters.sort = sortBy;
      if (currentPage > 1) currentFilters.page = currentPage;
      
      setPreference("filtersPrograms", currentFilters);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [categoryFilter, industryFilter.join(","), countryFilter.join(","), searchQuery, sortBy, currentPage, filtersHydrated, hasPreferencesConsent, setPreference]);

  // Load favorites on mount (same pattern as Resources)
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

  // Load ALL programs once auth and admin check are ready
  // Re-fetch when user changes (login/logout) to get correct tier-filtered data
  useEffect(() => {
    // Don't fetch until auth is hydrated, admin check is complete, and paid status is known
    if (authLoading || checkingAdmin || checkingPaid) return;

    const loadPrograms = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const rpcName = isAdmin ? 'get_all_programs_admin' : 'get_programs_for_current_user';
        console.log("[Programs] Fetching with RPC:", rpcName, "isAdmin:", isAdmin, "user:", user?.id ?? "anon");
        const { data, error } = await supabase.rpc(rpcName);
        if (error) throw error;
        const rows = (data || []).map((r: any) => ({
          ...r,
          title: r.title ?? r.name,
          subIndustry: r.sub_industry,
          country: mapLocationToCountry(r.location || "")
        })) as Program[];
        console.log(`[Programs] Fetched ${rows.length} items, user: ${user?.id ?? "anon"}`);
        setAllPrograms(rows);
        setFetchCompleted(true);
      } catch (error: any) {
        const errorMessage = error?.message || error?.error_description || "Unknown error";
        console.error('[Programs] Failed to load:', errorMessage);
        setFetchError(errorMessage);
        toast({
          title: t("programs.loadError") || "Failed to load programs",
          description: errorMessage,
          variant: "destructive"
        });
        setFetchCompleted(true);
      } finally {
        setLoading(false);
      }
    };
    loadPrograms();
  }, [user?.id, isAdmin, isPaid, authLoading, checkingAdmin, checkingPaid, t]);

  // Set page meta
  useEffect(() => {
    document.title = `${t("programs.title")} - Spryve`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', t("programs.subtitle"));
    }
  }, [t]);

  // Fixed country options
  const countryOptions = [
    { label: t("countries.lebanon"), value: "lebanon" },
    { label: t("countries.france"), value: "france" },
    { label: t("countries.uk"), value: "uk" },
    { label: t("countries.saudiArabia"), value: "saudi-arabia" },
    { label: t("countries.usa"), value: "usa" },
    { label: t("countries.germany"), value: "germany" },
    { label: t("countries.uae"), value: "uae" },
    { label: t("countries.qatar"), value: "qatar" },
    { label: t("countries.egypt"), value: "egypt" },
    { label: t("countries.canada"), value: "canada" },
    { label: t("countries.singapore"), value: "singapore" },
    { label: t("countries.japan"), value: "japan" }
  ];

  // Category options for pills
  const categoryOptions = [
    { label: t("programs.allPrograms"), value: "" },
    { label: t("programs.categories.competition") || "Competition", value: "competition" },
    { label: t("programs.categories.incubator") || "Incubator", value: "incubator" },
    { label: t("programs.categories.accelerator") || "Accelerator", value: "accelerator" }
  ];

  // Build industry options from loaded programs
  const industryOptions = useMemo(() => {
    const set = new Set<string>();
    allPrograms.forEach(p => p.industry && set.add(String(p.industry)));
    return Array.from(set).sort().map(industry => ({
      label: industry.charAt(0).toUpperCase() + industry.slice(1),
      value: industry.toLowerCase().replace(/\s+/g, '-')
    }));
  }, [allPrograms]);

  // Filter, sort, and paginate programs
  const { filteredPrograms, totalPages, totalCount } = useMemo(() => {
    // For admins: apply preview mode visibility filter
    // For regular users: RPC already filters by tier server-side, skip redundant client filter
    let filtered = isAdmin
      ? allPrograms.filter((p: any) => canViewContent(p.tier))
      : [...allPrograms];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(program => {
        const title = (program.title || program.name || "").toLowerCase();
        const description = (program.description || "").toLowerCase();
        return title.includes(query) || description.includes(query);
      });
    }

    // Then apply user filters
    filtered = filtered.filter(program => {
      const matchesCategory = !categoryFilter || String(program.category || "").toLowerCase() === categoryFilter.toLowerCase();
      const matchesIndustry = industryFilter.length === 0 || industryFilter.includes(String(program.industry || "").toLowerCase().replace(/\s+/g, '-'));
      const matchesCountry = countryFilter.length === 0 || countryFilter.includes(program.country || "");
      return matchesCategory && matchesIndustry && matchesCountry;
    });

    // Sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        case 'alphabetical':
          return (a.title || a.name || "").localeCompare(b.title || b.name || "");
        case 'newest':
        default:
          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      }
    });
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    // Paginate
    const from = (currentPage - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE;
    const paginated = filtered.slice(from, to);
    return {
      filteredPrograms: paginated,
      totalPages: pages,
      totalCount: total
    };
  }, [allPrograms, isAdmin, canViewContent, categoryFilter, industryFilter, countryFilter, searchQuery, sortBy, previewMode, currentPage]);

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

  const handleCategoryChange = (category: string) => {
    const next = new URLSearchParams(searchParams);
    if (!category) {
      next.delete("category");
    } else {
      next.set("category", category);
    }
    next.delete('page'); // Reset to page 1
    setSearchParams(next);
    scrollToFilters();
    trackFilterUsed("/programs", "category", category || "all");
  };

  const handleIndustryChange = (selected: string[]) => {
    const next = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      next.delete("industry");
    } else {
      next.set("industry", selected.join(","));
    }
    next.delete('page'); // Reset to page 1
    setSearchParams(next);
    scrollToFilters();
    trackFilterUsed("/programs", "industry", selected.join(",") || "none");
  };

  const handleCountryChange = (selected: string[]) => {
    const next = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      next.delete("country");
    } else {
      next.set("country", selected.join(","));
    }
    next.delete('page'); // Reset to page 1
    setSearchParams(next);
    scrollToFilters();
    trackFilterUsed("/programs", "country", selected.join(",") || "none");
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
    trackPagination("/programs", page);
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
    trackSortChange("/programs", value);
  };

  const clearAllFilters = () => {
    const newParams = new URLSearchParams();
    setSearchParams(newParams);
    setSearchInput("");
    scrollToFilters();
  };

  const hasActiveFilters = categoryFilter || industryFilter.length > 0 || countryFilter.length > 0 || searchQuery || sortBy !== 'newest';

  const handleToggleFavorite = async (program: Program) => {
    await toggleFavorite(program.id, 'program', program.title || program.name || "Program", favoriteIds, setFavoriteIds);
    trackFavoriteAction("/programs", favoriteIds.includes(program.id) ? "remove" : "add", "program", program.id);
  };

  return (
    <ComingSoonGate section="programs">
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
                <span className="text-sm font-medium text-foreground">{t("programs.badge")}</span>
              </motion.div>
              <motion.h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] sm:leading-[1.08] lg:leading-[1.06] tracking-tight pb-2 bg-gradient-primary bg-clip-text text-transparent" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
                {t("programs.heroTitle")}
                <span className="block">{t("programs.heroTitleLine2")}</span>
              </motion.h1>
              <motion.p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
                {t("programs.subtitle")}
              </motion.p>

              {/* Filter Anchor - scroll target */}
              <div ref={anchorRef} id="filters-anchor" className="scroll-mt-20" />

              {/* Search and Sort Row */}
              <div className="flex flex-col sm:flex-row gap-4 max-w-4xl mx-auto mb-8">
                <div className="relative flex-1">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder={t("programs.searchPlaceholder")} 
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

              {/* Category Pills */}
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                {categoryOptions.map(option => (
                  <Button 
                    key={option.value} 
                    variant={categoryFilter === option.value ? "default" : "outline"} 
                    onClick={() => handleCategoryChange(option.value)} 
                    className={cn(
                      "transition-all duration-300",
                      categoryFilter === option.value 
                        ? "bg-primary text-primary-foreground shadow-lg" 
                        : "!text-foreground dark:!text-white hover:bg-accent/50"
                    )}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto mb-8">
                <MultiSelect 
                  options={industryOptions} 
                  selected={industryFilter} 
                  onSelectionChange={handleIndustryChange} 
                  placeholder={t("filters.allIndustries")}
                  emptyText={t("programs.noIndustries")}
                  ariaLabel={t("programs.filterByIndustry")}
                  className="h-12 text-base rounded-xl" 
                />
                <MultiSelect 
                  options={countryOptions} 
                  selected={countryFilter} 
                  onSelectionChange={handleCountryChange} 
                  placeholder={t("filters.allCountries")}
                  emptyText={t("programs.noCountries")}
                  ariaLabel={t("programs.filterByCountry")}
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
            </motion.div>

            {/* Admin Debug Banner — surfaces fetch errors or unexpected empty */}
            <DataDebugBanner
              fetchError={fetchError}
              fetchCompleted={fetchCompleted}
              itemCount={allPrograms.length}
              pageName="Programs"
              debugInfo={{
                rpcName: isAdmin ? 'get_all_programs_admin' : 'get_programs_for_current_user',
                subscriptionSource: 'profiles+subscriptions',
                subscriptionStatus: checkingPaid ? 'checking…' : isPaid ? 'paid' : 'free',
                queryFilters: `category=${categoryFilter || 'all'}, industry=${industryFilter.join(',') || 'all'}, country=${countryFilter.join(',') || 'all'}`,
              }}
            />

            {/* Upsell Banner for non-premium users (hide for admins and while checking) */}
            {!checkingPaid && !isPaid && !isAdmin && (
              <StickyOnScroll offset={8} className="mb-12">
                <UpsellPremium />
              </StickyOnScroll>
            )}

            {/* Programs Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => <ProgramCardSkeleton key={i} />)}
              </div>
            ) : filteredPrograms.length > 0 ? (
              <>
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                  initial="hidden" 
                  animate="visible" 
                  variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } }}
                >
                  {filteredPrograms.map(program => (
                    <motion.div 
                      key={program.id} 
                      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} 
                      transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
                    >
                      <ProgramCard 
                        program={program} 
                        isFavorite={favoriteIds.includes(program.id)} 
                        onToggleFavorite={() => handleToggleFavorite(program)} 
                      />
                    </motion.div>
                  ))}
                </motion.div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12">
                    <WindowedPagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
                    <p className="text-center text-sm text-muted-foreground mt-4">
                      {t("common.showingResults", { from: ((currentPage - 1) * PAGE_SIZE) + 1, to: Math.min(currentPage * PAGE_SIZE, totalCount), total: totalCount })}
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
            {!checkingPaid && !isPaid && !isAdmin && filteredPrograms.length > 0 && (
              <div className="mt-16 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 bg-primary/10">
                  <Lock className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">{t("programs.premiumContent")}</span>
                </div>
                <h3 className="text-2xl font-bold mb-2">{t("programs.unlockTitle")}</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">{t("programs.unlockDescription")}</p>
                <Button asChild className="bg-gradient-primary hover:shadow-glow" onClick={() => trackCTAClick("/programs", "upgrade_premium")}>
                  <Link to="/subscription">{t("common.upgradeNow")}</Link>
                </Button>
              </div>
            )}
          </main>
        </div>
        <Footer />
      </div>
    </ComingSoonGate>
  );
};

export default StartupPrograms;
