import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ComingSoonGate } from "@/components/coming-soon-gate";
import { Button } from "@/components/ui/button";
import ProgramCard, { Program } from "@/components/program-card";
import { supabase } from "@/integrations/supabase/client";
import { toggleFavorite, getLocalFavorites, getUserFavorites } from "@/lib/unified-favorites";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export default function StartupPrograms() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // query params (match previous UI)
  const categoryFilter = (searchParams.get("category") || "all").toLowerCase();
  const industryFilter = (searchParams.get("industry") || "").split(",").filter(Boolean);
  const locationFilter = (searchParams.get("location") || "").split(",").filter(Boolean);

  // load favorites (same pattern used in Programs before)
  useEffect(() => {
    document.title = "Startup Programs - Ignitia";
    const loadFavorites = async () => {
      if (user) {
        try {
          const ids = await getUserFavorites();
          setFavoriteIds(ids);
        } catch (e) {
          console.error("Failed to load favorites", e);
        }
      } else {
        setFavoriteIds(getLocalFavorites());
      }
    };
    loadFavorites();
  }, [user]);

  // fetch programs from Supabase (mirrors Resources page behavior)
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let q = supabase
          .from("resources")
          .select("id, slug, title, short_desc:description, description, kind:category, location:tags, industry:tags, logo_url, created_at, tags, is_public")
          .eq("is_public", true)
          .order("created_at", { ascending: false });

        // Filter on server where possible
        if (categoryFilter !== "all") q = q.ilike("kind", categoryFilter);

        const { data, error } = await q;
        if (error) throw error;

        const rows = (data || []).map((r: any) => ({
          ...r,
          // Normalize some field names to match ProgramCard props
          title: r.title ?? r.name,
          category: r.kind,
          // Extract location/industry from tags if needed
          location: Array.isArray(r.tags) && r.tags.length > 0 ? r.tags[0] : null,
          industry: Array.isArray(r.tags) && r.tags.length > 1 ? r.tags[1] : null,
          deadline: null, // programs table would have actual deadline
        })) as Program[];

        // Client-side filters for industry/location (OR matching)
        const filtered = rows.filter((p) => {
          const okIndustry = industryFilter.length === 0 || industryFilter.includes(String(p.industry || "").toLowerCase());
          const okLocation = locationFilter.length === 0 || locationFilter.includes(String(p.location || "").toLowerCase());
          return okIndustry && okLocation;
        });

        setPrograms(filtered);
      } catch (e: any) {
        console.error("Failed to load programs:", e);
        toast({
          title: "Error",
          description: "Failed to load programs. Please try again.",
          variant: "destructive",
        });
        setPrograms([]);
      } finally {
        setLoading(false); // avoid infinite spinner
      }
    };
    load();
  }, [categoryFilter, industryFilter.join(","), locationFilter.join(",")]);

  // build filter options from loaded rows (like Resources UX)
  const industryOptions = useMemo(() => {
    const set = new Set<string>();
    programs.forEach((p) => p.industry && set.add(String(p.industry)));
    return Array.from(set).sort().map((x) => ({ label: x, value: x.toLowerCase() }));
  }, [programs]);

  const locationOptions = useMemo(() => {
    const set = new Set<string>();
    programs.forEach((p) => p.location && set.add(String(p.location)));
    return Array.from(set).sort().map((x) => ({ label: x, value: x.toLowerCase() }));
  }, [programs]);

  const filterButtons = [
    { label: "All Programs", value: "all" },
    { label: "Competitions", value: "competition" },
    { label: "Incubators", value: "incubator" },
    { label: "Accelerators", value: "accelerator" },
  ];

  const handleFilterChange = (key: "category"|"industry"|"location", values: string | string[]) => {
    const next = new URLSearchParams(searchParams);
    if (key === "category") {
      const v = String(values);
      if (v === "all") next.delete("category"); else next.set("category", v);
    } else {
      const arr = Array.isArray(values) ? values : [values];
      if (arr.length === 0) next.delete(key); else next.set(key, arr.join(","));
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => setSearchParams({});

  const onToggleFavorite = (id: string, title: string) =>
    toggleFavorite(id, "program", title, favoriteIds, setFavoriteIds);

  return (
    <ComingSoonGate section="programs">
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="pt-20">
          {/* Header + filters match Resources look & feel */}
          <section className="py-16 px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl mb-6 bg-gradient-primary bg-clip-text text-transparent font-bold md:text-6xl">
                Startup Programs
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Discover competitions, incubators, and accelerators that match your startup's vision.
              </p>

              {/* Category pills */}
              <div className="flex flex-wrap justify-center gap-4 mb-6">
                {filterButtons.map(({ label, value }) => {
                  const active = categoryFilter === value;
                  return (
                    <Button
                      key={value}
                      variant={active ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleFilterChange("category", value)}
                      aria-pressed={active}
                      className={active ? "bg-primary text-primary-foreground" : ""}
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>

              {/* Simple selects built from loaded rows (kept minimal to avoid extra component deps) */}
              <div className="flex justify-center gap-4 flex-wrap">
                <select
                  value={industryFilter.join(",")}
                  onChange={(e) => handleFilterChange("industry", e.target.value ? [e.target.value] : [])}
                  className="border rounded px-3 py-2 text-sm"
                >
                  <option value="">All industries</option>
                  {industryOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <select
                  value={locationFilter.join(",")}
                  onChange={(e) => handleFilterChange("location", e.target.value ? [e.target.value] : [])}
                  className="border rounded px-3 py-2 text-sm"
                >
                  <option value="">All locations</option>
                  {locationOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                {(categoryFilter !== "all" || industryFilter.length || locationFilter.length) && (
                  <Button variant="outline" size="sm" onClick={clearAllFilters}>Clear All Filters</Button>
                )}
              </div>
            </div>
          </section>

          {/* Programs grid — identical rhythm to Resources */}
          <section className="px-4 sm:px-6 lg:px-8 pb-20" aria-live="polite">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : programs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {programs.map((p) => (
                    <ProgramCard
                      key={p.id}
                      program={p}
                      isFavorite={favoriteIds.includes(p.id)}
                      onToggleFavorite={() => onToggleFavorite(p.id, p.title ?? p.name ?? "Program")}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <h3 className="text-xl font-semibold mb-2">No programs found</h3>
                  <p className="text-muted-foreground mb-6">Try clearing your filters.</p>
                  <Button onClick={clearAllFilters} variant="outline">Show all programs</Button>
                </div>
              )}
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </ComingSoonGate>
  );
}