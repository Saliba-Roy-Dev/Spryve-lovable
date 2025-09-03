import { useState, useMemo, useEffect } from "react";
import ProgramFilters from "./program-filters";
import ProgramCard, { Program } from "./program-card";
import { getUserFavorites, toggleFavorite } from "@/lib/unified-favorites";
import { useAuth } from "@/contexts/AuthContext";

// Mock data for demonstration
const mockPrograms: Program[] = [
  {
    id: "1",
    name: "Y Combinator",
    description: "The world's most successful startup accelerator. We've funded over 3,000 startups including Airbnb, Dropbox, Stripe, and Reddit.",
    type: "Accelerator",
    country: "United States",
    industry: ["SaaS", "FinTech", "E-commerce"],
    deadline: "Oct 15, 2024",
    duration: "3 months",
    funding: "$500K",
    website: "https://ycombinator.com",
    participants: 200
  },
  {
    id: "2",
    name: "Techstars",
    description: "A worldwide network that helps entrepreneurs succeed. Access to mentors, investors, and a lifelong network of entrepreneurs.",
    type: "Accelerator",
    country: "United States",
    industry: ["AI/ML", "HealthTech", "CleanTech"],
    deadline: "Nov 30, 2024",
    duration: "3 months",
    funding: "$120K",
    website: "https://techstars.com",
    participants: 150
  },
  {
    id: "3",
    name: "SLUSH Startup Competition",
    description: "Europe's leading startup competition bringing together the most promising startups, investors, and tech talent.",
    type: "Competition",
    country: "Finland",
    industry: ["SaaS", "AI/ML", "EdTech"],
    deadline: "Sep 20, 2024",
    duration: "2 days",
    funding: "€100K",
    website: "https://slush.org",
    participants: 300
  },
  {
    id: "4",
    name: "Station F",
    description: "The world's biggest startup campus located in Paris. Home to 1,000+ startups and 30+ startup programs.",
    type: "Incubator",
    country: "France",
    industry: ["FinTech", "HealthTech", "PropTech"],
    deadline: "Dec 15, 2024",
    duration: "12 months",
    funding: "€50K",
    website: "https://stationf.co",
    participants: 1000
  },
  {
    id: "5",
    name: "Rocket Internet",
    description: "Berlin-based startup incubator and venture capital firm. Focus on building and scaling internet companies globally.",
    type: "Incubator",
    country: "Germany",
    industry: ["E-commerce", "FinTech", "PropTech"],
    deadline: "Jan 31, 2025",
    duration: "18 months",
    funding: "€200K",
    website: "https://rocket-internet.com",
    participants: 80
  },
  {
    id: "6",
    name: "TechCrunch Disrupt Startup Battlefield",
    description: "The world's preeminent startup competition where early-stage companies compete for glory, funding, and the Disrupt Cup.",
    type: "Competition",
    country: "United States",
    industry: ["AI/ML", "Biotech", "CleanTech"],
    deadline: "Aug 30, 2024",
    duration: "3 days",
    funding: "$100K",
    website: "https://techcrunch.com",
    participants: 500
  }
];

interface FilterState {
  search: string;
  country: string;
  industry: string;
  type: string;
}

const ProgramsSection = () => {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    country: "",
    industry: "",
    type: ""
  });

  // Load user favorites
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
        setFavoriteIds([]);
      }
    };

    loadFavorites();
  }, [user]);

  const handleToggleFavorite = async (program: Program) => {
    await toggleFavorite(program.id, 'program', program.name, favoriteIds, setFavoriteIds);
  };

  const filteredPrograms = useMemo(() => {
    return mockPrograms.filter((program) => {
      const matchesSearch = !filters.search || 
        program.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        program.description.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesCountry = !filters.country || program.country === filters.country;
      const matchesIndustry = !filters.industry || program.industry.includes(filters.industry);
      const matchesType = !filters.type || program.type === filters.type;

      return matchesSearch && matchesCountry && matchesIndustry && matchesType;
    });
  }, [filters]);

  return (
    <section className="py-20 bg-gradient-subtle" id="programs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Discover Your Perfect
            <span className="block bg-gradient-primary bg-clip-text text-transparent">
              Growth Program
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Browse through hundreds of carefully curated competitions, incubators, and accelerators 
            tailored to your startup's needs and industry focus.
          </p>
        </div>

        <div className="space-y-8">
          <ProgramFilters onFilterChange={setFilters} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((program) => (
              <ProgramCard 
                key={program.id} 
                program={program}
                isFavorite={favoriteIds.includes(program.id)}
                onToggleFavorite={() => handleToggleFavorite(program)}
              />
            ))}
          </div>

          {filteredPrograms.length === 0 && (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">
                No programs found matching your criteria. Try adjusting your filters.
              </p>
            </div>
          )}

          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              Showing {filteredPrograms.length} of {mockPrograms.length} programs
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgramsSection;