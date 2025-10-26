import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ComingSoonGate } from "@/components/coming-soon-gate";
import { Button } from "@/components/ui/button";
import ResourceCard, { Resource } from "@/components/resource-card";
import ResourcesIndustryBar from "@/components/resources-industry-bar";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const Resources = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndustry, setSelectedIndustry] = useState("");

  const currentType = searchParams.get('type') || 'all';

  const tabs = [
    { label: 'All Resources', value: 'all' },
    { label: 'Business Tools', value: 'business-tools' },
    { label: 'AI Tools', value: 'ai-tools' },
    { label: 'Podcasts', value: 'podcasts' },
  ];

  // Set page meta
  useEffect(() => {
    document.title = "Resources - Ignitia";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Explore business tools, AI tools, podcasts and more resources to help your startup succeed.');
    }
  }, []);

  // Load resources when filters change
  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (currentType && currentType !== 'all') {
          params.set('type', currentType);
        }
        if (selectedIndustry) {
          params.set('industry', selectedIndustry);
        }

        const { data, error } = await supabase.functions.invoke('resources-api', {
          body: { params: params.toString() }
        });

        if (error) throw error;

        setResources(data?.resources || []);
      } catch (error) {
        console.error('Failed to load resources:', error);
        setResources([]);
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, [currentType, selectedIndustry]);

  const handleTabChange = (type: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (type === 'all') {
      newParams.delete('type');
    } else {
      newParams.set('type', type);
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setSelectedIndustry("");
  };

  return (
    <ComingSoonGate section="resources">
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="bg-gradient-subtle pt-16">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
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

            {/* Industry Filter Bar */}
            <div className="mb-12">
              <ResourcesIndustryBar onChange={setSelectedIndustry} />
            </div>

            {/* Resources Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : resources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resources.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="mb-6">
                  <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No resources found</h3>
                  <p className="text-muted-foreground mb-6">
                    We couldn't find any resources matching your current filters.
                  </p>
                  <Button onClick={clearAllFilters} variant="outline">
                    Clear all filters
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

export default Resources;
