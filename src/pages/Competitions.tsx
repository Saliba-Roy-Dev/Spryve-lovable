import { useEffect, useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ComingSoonGate } from "@/components/coming-soon-gate";
import { Button } from "@/components/ui/button";
import ProgramCard, { Program } from "@/components/program-card";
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { Input } from "@/components/ui/input";

const Competitions = () => {
  const { user } = useAuth();
  const { isPaid, checking } = useIsPaid();
  const { isAdmin } = useIsAdmin();
  const { canViewContent } = useVisibilityGate();
  const { previewMode } = useAdminPreview();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allPrograms, setAllPrograms] = useState<Program[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [jumpToPage, setJumpToPage] = useState<string>("");
  const [showJumpInput, setShowJumpInput] = useState(false);

  const PAGE_SIZE = 6;
  const PREVIEW_SIZE = 3; // Show 3 cards for non-paid users

  // Helper function to map location to country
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
    return 'lebanon';
  };

  const industryFilter = (searchParams.get("industry") || "").split(",").filter(Boolean);
  const countryFilter = (searchParams.get("country") || "").split(",").filter(Boolean);
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);

  // Load favorites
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

  // Load ALL programs, then filter by category="competition"
  useEffect(() => {
    const loadPrograms = async () => {
      setLoading(true);
      try {
        const rpcName = isAdmin ? 'get_all_programs_admin' : 'get_programs_for_current_user';
        const { data, error } = await supabase.rpc(rpcName);
        if (error) throw error;

        const rows = (data || [])
          .filter((r: any) => String(r.category || "").toLowerCase() === "competition")
          .map((r: any) => ({
            ...r,
            title: r.title ?? r.name,
            subIndustry: r.sub_industry,
            country: mapLocationToCountry(r.location || ""),
          })) as Program[];

        setAllPrograms(rows);
      } catch (error) {
        console.error('Failed to load competitions:', error);
        toast({
          title: "Error",
          description: "Failed to load competitions. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    loadPrograms();
  }, [isAdmin]);

  useEffect(() => {
    document.title = "Entrepreneurship Competitions - Ignitia";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover entrepreneurship competitions to showcase your startup and win prizes.');
    }
  }, []);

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

  const industryOptions = useMemo(() => {
    const set = new Set<string>();
    allPrograms.forEach((p) => p.industry && set.add(String(p.industry)));
    return Array.from(set).sort().map((industry) => ({
      label: industry.charAt(0).toUpperCase() + industry.slice(1),
      value: industry.toLowerCase().replace(/\s+/g, '-')
    }));
  }, [allPrograms]);

  // Filter and paginate
  const { filteredPrograms, totalPages, totalCount, showPreview } = useMemo(() => {
    let filtered = allPrograms.filter((p: any) => canViewContent(p.tier));

    filtered = filtered.filter((program) => {
      const matchesIndustry = industryFilter.length === 0 || 
        industryFilter.includes(String(program.industry || "").toLowerCase().replace(/\s+/g, '-'));
      const matchesCountry = countryFilter.length === 0 || 
        countryFilter.includes(program.country || "");
      return matchesIndustry && matchesCountry;
    });

    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    
    // For non-paid users, show only preview
    const shouldShowPreview = !checking && !isPaid && !isAdmin;
    const displayPrograms = shouldShowPreview ? filtered.slice(0, PREVIEW_SIZE) : filtered;

    // Paginate only if paid
    let paginated = displayPrograms;
    if (!shouldShowPreview) {
      const from = (currentPage - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE;
      paginated = displayPrograms.slice(from, to);
    }

    return { 
      filteredPrograms: paginated, 
      totalPages: pages,
      totalCount: total,
      showPreview: shouldShowPreview
    };
  }, [allPrograms, canViewContent, industryFilter, countryFilter, previewMode, currentPage, checking, isPaid, isAdmin]);

  const handleIndustryChange = (selected: string[]) => {
    const next = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      next.delete("industry");
    } else {
      next.set("industry", selected.join(","));
    }
    next.delete('page');
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCountryChange = (selected: string[]) => {
    const next = new URLSearchParams(searchParams);
    if (selected.length === 0) {
      next.delete("country");
    } else {
      next.set("country", selected.join(","));
    }
    next.delete('page');
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageChange = (page: number) => {
    const newParams = new URLSearchParams(searchParams);
    if (page === 1) {
      newParams.delete('page');
    } else {
      newParams.set('page', String(page));
    }
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToPage = () => {
    const pageNum = parseInt(jumpToPage, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      handlePageChange(pageNum);
      setJumpToPage("");
      setShowJumpInput(false);
    } else {
      toast({
        title: "Invalid page number",
        description: `Please enter a number between 1 and ${totalPages}`,
        variant: "destructive",
      });
    }
  };

  const handleJumpInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleJumpToPage();
    } else if (e.key === 'Escape') {
      setShowJumpInput(false);
      setJumpToPage("");
    }
  };

  const clearAllFilters = () => {
    const newParams = new URLSearchParams();
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = async (program: Program) => {
    await toggleFavorite(program.id, 'program', program.title || program.name || "Program", favoriteIds, setFavoriteIds);
  };

  return (
    <ComingSoonGate section="programs">
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="bg-gradient-subtle pt-16">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <StickyOnScroll offset={8} className="mb-8">
              <div className="px-1">
                <ContactCallTab />
              </div>
            </StickyOnScroll>

            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/50 rounded-full mb-6">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-medium text-foreground">Competitions</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] sm:leading-[1.08] lg:leading-[1.06] tracking-tight pb-2 bg-gradient-primary bg-clip-text text-transparent">
                Entrepreneurship Competitions
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
                Showcase your startup, compete for prizes, and gain visibility in entrepreneurship competitions worldwide.
              </p>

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

              {(industryFilter.length > 0 || countryFilter.length > 0) && (
                <div className="flex justify-center">
                  <Button onClick={clearAllFilters} variant="outline" className="transition-all duration-300 hover:bg-accent/50">
                    Clear All Filters
                  </Button>
                </div>
              )}
            </div>

            {/* Premium Gate for non-paid users */}
            {!checking && !isPaid && !isAdmin && (
              <StickyOnScroll offset={8} className="mb-12">
                <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur p-6 flex flex-col items-center gap-4 text-center">
                  <div className="h-12 w-12 rounded-xl border border-border/30 bg-background/70 flex items-center justify-center">
                    <Lock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-xl font-semibold mb-2">Unlock Full Access</div>
                    <div className="text-sm text-muted-foreground mb-4">
                      Subscribe to Ignitia to view all {totalCount} competitions and unlock exclusive opportunities.
                    </div>
                  </div>
                  <Button asChild size="lg">
                    <Link to="/subscription">Upgrade Now</Link>
                  </Button>
                </div>
              </StickyOnScroll>
            )}

            {/* Programs Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : filteredPrograms.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {filteredPrograms.map((program) => (
                    <ProgramCard
                      key={program.id}
                      program={program}
                      isFavorite={favoriteIds.includes(program.id)}
                      onToggleFavorite={() => handleToggleFavorite(program)}
                    />
                  ))}
                </div>
                
                {/* Pagination (only for paid users) */}
                {!showPreview && totalPages > 1 && (
                  <div className="mt-12">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            onClick={() => handlePageChange(currentPage - 1)}
                            aria-disabled={currentPage === 1}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                          const showPage = page === 1 || 
                                          page === totalPages || 
                                          (page >= currentPage - 1 && page <= currentPage + 1);
                          
                          const showEllipsisBefore = page === currentPage - 2 && currentPage > 3;
                          const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2;

                          if (showEllipsisBefore || showEllipsisAfter) {
                            return (
                              <PaginationItem key={page}>
                                {showJumpInput ? (
                                  <div className="flex items-center gap-2 px-2">
                                    <Input
                                      type="number"
                                      min="1"
                                      max={totalPages}
                                      value={jumpToPage}
                                      onChange={(e) => setJumpToPage(e.target.value)}
                                      onKeyDown={handleJumpInputKeyDown}
                                      onBlur={() => {
                                        setTimeout(() => {
                                          setShowJumpInput(false);
                                          setJumpToPage("");
                                        }, 200);
                                      }}
                                      placeholder="Page"
                                      className="w-16 h-9 text-center"
                                      autoFocus
                                    />
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setShowJumpInput(true)}
                                    className="flex h-9 w-9 items-center justify-center hover:bg-accent rounded-md transition-colors"
                                    aria-label="Jump to page"
                                  >
                                    <PaginationEllipsis />
                                  </button>
                                )}
                              </PaginationItem>
                            );
                          }

                          if (!showPage) return null;

                          return (
                            <PaginationItem key={page}>
                              <PaginationLink
                                onClick={() => handlePageChange(page)}
                                isActive={currentPage === page}
                                className="cursor-pointer"
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        })}

                        <PaginationItem>
                          <PaginationNext
                            onClick={() => handlePageChange(currentPage + 1)}
                            aria-disabled={currentPage === totalPages}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}

                {/* Preview notice for non-paid users */}
                {showPreview && (
                  <div className="mt-12 text-center">
                    <div className="inline-flex items-center gap-3 px-6 py-4 bg-primary/10 border border-primary/20 rounded-2xl">
                      <Lock className="h-5 w-5 text-primary" />
                      <span className="text-sm font-medium">
                        Showing {PREVIEW_SIZE} of {totalCount} competitions. 
                        <Link to="/subscription" className="ml-2 text-primary hover:underline">
                          Upgrade to see all
                        </Link>
                      </span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <p className="text-muted-foreground">No competitions found matching your filters.</p>
                {(industryFilter.length > 0 || countryFilter.length > 0) && (
                  <Button onClick={clearAllFilters} variant="outline" className="mt-4">
                    Clear All Filters
                  </Button>
                )}
              </div>
            )}
          </main>
          <Footer />
        </div>
      </div>
    </ComingSoonGate>
  );
};

export default Competitions;
