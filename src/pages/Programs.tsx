import { useEffect, useState, useMemo } from "react";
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

type SortOption = 'newest' | 'oldest' | 'alphabetical';

const StartupPrograms = () => {
  const { user } = useAuth();
  const { isPaid, checking } = useIsPaid();
  const { isAdmin } = useIsAdmin();
  const { canViewContent } = useVisibilityGate();
  const { previewMode } = useAdminPreview();
  const [searchParams, setSearchParams] = useSearchParams();
  const { anchorRef, scrollToFilters } = useScrollToFilters();

  const [allPrograms, setAllPrograms] = useState<Program[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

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
  const sortBy = (searchParams.get("sort") as SortOption) || "newest";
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

  // Load ALL programs once (fetch only, no filtering here)
  useEffect(() => {
    const loadPrograms = async () => {
      setLoading(true);
      try {
        // Admins fetch ALL programs, regular users get filtered by tier
        const rpcName = isAdmin ? 'get_all_programs_admin' : 'get_programs_for_current_user';
        const { data, error } = await supabase.rpc(rpcName);
        if (error) throw error;

        const rows = (data || []).map((r: any) => ({
          ...r,
          title: r.title ?? r.name,
          subIndustry: r.sub_industry,
          country: mapLocationToCountry(r.location || ""),
        })) as Program[];

        setAllPrograms(rows);
      } catch (error) {
        console.error('Failed to load programs:', error);
        toast({
          title: "Error",
          description: "Failed to load programs. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadPrograms();
  }, [isAdmin]);

  // Set page meta
  useEffect(() => {
    document.title = "Launch Paths - Spryve";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Explore accelerators, incubators, competitions, and funding opportunities designed to move your startup forward.');
    }
  }, []);

  // Fixed country options
  const countryOptions = [
    { label: "Lebanon", value: "lebanon" },
    { label: "France", value: "france" },
    { label: "United Kingdom", value: "uk" },
    { label: "Saudi Arabia", value: "saudi-arabia" },
    { label: "United States", value: "usa" },
    { label: "Germany", value: "germany" },
    { label: "United Arab Emirates", value: "uae" },
    { label: "Qatar", value: "qatar" },
    { label: "Egypt", value: "egypt" },
    { label: "Canada", value: "canada" },
    { label: "Singapore", value: "singapore" },
    { label: "Japan", value: "japan" },
  ];

  // Category options for pills
  const categoryOptions = [
    { label: "All Programs", value: "" },
    { label: "Competition", value: "competition" },
    { label: "Incubator", value: "incubator" },
    { label: "Accelerator", value: "accelerator" },
  ];

  // Build industry options from loaded programs
  const industryOptions = useMemo(() => {
    const set = new Set<string>();
    allPrograms.forEach((p) => p.industry && set.add(String(p.industry)));
    return Array.from(set).sort().map((industry) => ({
      label: industry.charAt(0).toUpperCase() + industry.slice(1),
      value: industry.toLowerCase().replace(/\s+/g, '-')
    }));
  }, [allPrograms]);

  // Filter, sort, and paginate programs
  const { filteredPrograms, totalPages, totalCount } = useMemo(() => {
    // First apply visibility filter based on preview mode (for admins) or payment status
    let filtered = allPrograms.filter((p: any) => canViewContent(p.tier));

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((program) => {
        const title = (program.title || program.name || "").toLowerCase();
        const description = (program.description || "").toLowerCase();
        return title.includes(query) || description.includes(query);
      });
    }

    // Then apply user filters
    filtered = filtered.filter((program) => {
      const matchesCategory = !categoryFilter || 
        String(program.category || "").toLowerCase() === categoryFilter.toLowerCase();
      const matchesIndustry = industryFilter.length === 0 || 
        industryFilter.includes(String(program.industry || "").toLowerCase().replace(/\s+/g, '-'));
      const matchesCountry = countryFilter.length === 0 || 
        countryFilter.includes(program.country || "");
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
  }, [allPrograms, canViewContent, categoryFilter, industryFilter, countryFilter, searchQuery, sortBy, previewMode, currentPage]);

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
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <motion.div 
                className="inline-flex items-center gap-2 px-4 py-2 bg-accent/50 rounded-full mb-6"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="text-sm font-medium text-foreground">Startup Programs</span>
              </motion.div>
              <motion.h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] sm:leading-[1.08] lg:leading-[1.06] tracking-tight pb-2 bg-gradient-primary bg-clip-text text-transparent"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
              >
                Startup Programs & Accelerators
                <span className="block">For Your Growth</span>
              </motion.h1>
              <motion.p 
                className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Discover competitions, incubators, and accelerators that match your startup's vision and help you scale.
              </motion.p>

              {/* Filter Anchor - scroll target */}
              <div ref={anchorRef} id="filters-anchor" className="scroll-mt-20" />

              {/* Search and Sort Row */}
              <div className="flex flex-col sm:flex-row gap-4 max-w-4xl mx-auto mb-8">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search programs by title or description..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pl-10 h-12 text-base rounded-xl"
                    aria-label="Search programs"
                  />
                </div>
                <Select value={sortBy} onValueChange={(v) => handleSortChange(v as SortOption)}>
                  <SelectTrigger className="w-full sm:w-48 h-12 rounded-xl">
                    <ArrowUpDown className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Sort by..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="alphabetical">A-Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                {categoryOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={categoryFilter === option.value ? "default" : "outline"}
                    onClick={() => handleCategoryChange(option.value)}
                    className={cn(
                      "transition-all duration-300",
                      categoryFilter === option.value
                        ? "bg-primary text-primary-foreground shadow-lg"
                        : "hover:bg-accent/50"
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

              {/* Clear Filters Button */}
              {hasActiveFilters && (
                <div className="flex justify-center">
                  <Button onClick={clearAllFilters} variant="outline" className="transition-all duration-300 hover:bg-accent/50">
                    Clear All Filters
                  </Button>
                </div>
              )}
            </motion.div>

            {/* Upsell Banner for non-premium users (hide for admins and while checking) */}
            {!checking && !isPaid && !isAdmin && (
              <StickyOnScroll offset={8} className="mb-12">
                <UpsellPremium />
              </StickyOnScroll>
            )}

            {/* Programs Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProgramCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredPrograms.length > 0 ? (
              <>
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 }
                    }
                  }}
                >
                  {filteredPrograms.map((program, index) => (
                    <motion.div
                      key={program.id}
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 }
                      }}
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
                    <WindowedPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}

                {/* Unlock CTA for free users (hide for admins and while checking) */}
                {!checking && !isPaid && !isAdmin && (
                  <div className="mt-16 text-center">
                    <div className="inline-flex items-center gap-3 px-6 py-4 bg-primary/10 border border-primary/20 rounded-2xl">
                      <Lock className="h-5 w-5 text-primary" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">Unlock Premium Programs</p>
                        <p className="text-xs text-muted-foreground">Get access to exclusive accelerators and competitions</p>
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
                  <h3 className="text-xl font-semibold text-foreground mb-2">No programs found</h3>
                  <p className="text-muted-foreground mb-6">
                    We couldn't find any programs matching your current filters.
                  </p>
                  <Button onClick={clearAllFilters} variant="outline">
                    Show all programs
                  </Button>
                </div>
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