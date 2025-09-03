import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import ResourceCard, { Resource } from "@/components/resource-card";
import { supabase } from "@/integrations/supabase/client";
import { toggleFavorite, getLocalFavorites, getUserFavorites } from "@/lib/favorites";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const Resources = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resources, setResources] = useState<Resource[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const currentType = searchParams.get('type') || 'all';

  const tabs = [
    { label: 'All Resources', value: 'all' },
    { label: 'Business Tools', value: 'business-tools' },
    { label: 'AI Tools', value: 'ai-tools' },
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

  // Load resources when type changes
  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('resources')
          .select('*')
          .order('created_at', { ascending: false });

        if (currentType && currentType !== 'all') {
          query = query.eq('kind', currentType);
        }

        const { data, error } = await query;
        if (error) throw error;

        setResources(data || []);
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
  }, [currentType]);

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

  const handleToggleFavorite = async (resource: Resource) => {
    await toggleFavorite(resource.id, resource.title, favoriteIds, setFavoriteIds);
  };

  const clearAllFilters = () => {
    const newParams = new URLSearchParams();
    setSearchParams(newParams);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-32 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent">
            Resources Hub
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Everything you need to build, grow, and scale your startup. From business tools to expert insights.
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap justify-center gap-2 mb-8" role="tablist" aria-label="Resource categories">
            {tabs.map((tab) => (
              <Button
                key={tab.value}
                variant={currentType === tab.value ? "default" : "outline"}
                onClick={() => handleTabChange(tab.value)}
                className={cn(
                  "px-6 py-2 rounded-lg transition-all duration-200",
                  currentType === tab.value
                    ? "bg-gradient-primary shadow-glow"
                    : "hover:bg-accent hover:text-accent-foreground"
                )}
                role="tab"
                aria-selected={currentType === tab.value}
                aria-pressed={currentType === tab.value}
                aria-label={`Filter by ${tab.label}`}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8" aria-live="polite">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : resources.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  isFavorite={favoriteIds.includes(resource.id)}
                  onToggleFavorite={() => handleToggleFavorite(resource)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold mb-4">No resources found</h3>
              <p className="text-muted-foreground mb-6">
                No resources match your current filter.
              </p>
              <Button onClick={clearAllFilters} variant="outline">
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Resources;