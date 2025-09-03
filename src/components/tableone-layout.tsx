import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users2, Heart, Lightbulb, Shield, Award, Rocket, Globe, Mail, Phone, MapPin, Plug, TrendingUp, Zap, Trophy, Sprout, Brain, Mic, Database, BarChart3, ShieldCheck, Filter } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserFavoritesWithDetails, toggleFavorite, UnifiedFavorite } from "@/lib/unified-favorites";
import FavoriteCard from "./FavoriteCard";

interface TableOneLayoutProps {
  signupInfo?: any;
}

const TableOneLayout: React.FC<TableOneLayoutProps> = ({ signupInfo }) => {
  const [favorites, setFavorites] = useState<UnifiedFavorite[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load user favorites
  useEffect(() => {
    const loadFavorites = async () => {
      if (user) {
        setLoading(true);
        try {
          const userFavorites = await getUserFavoritesWithDetails();
          setFavorites(userFavorites);
          setFavoriteIds(userFavorites.map(f => f.id));
        } catch (error) {
          console.error('Failed to load favorites:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Clear favorites when user signs out
        setFavorites([]);
        setFavoriteIds([]);
        setLoading(false);
      }
    };

    loadFavorites();
  }, [user]);

  const handleToggleFavorite = async (favorite: UnifiedFavorite) => {
    await toggleFavorite(favorite.id, favorite.type, favorite.title, favoriteIds, setFavoriteIds);
    
    // Remove from local state immediately for optimistic UI
    setFavorites(prev => prev.filter(f => f.id !== favorite.id));
  };

  return <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center px-6 py-3 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="h-5 w-5 mr-2 text-primary" />
            <span className="text-base font-medium text-primary">
              {signupInfo ? `Welcome back, ${signupInfo.full_name}!` : 'Welcome to Ignitia'}
            </span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent">
            Your Startup
            <br />
            Journey Starts Here
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Connect with the perfect opportunities, programs, and resources to accelerate your entrepreneurial success.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button size="lg" className="h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
              <Link to="/startup-programs">
                Explore Programs
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg" onClick={() => {
            document.getElementById('what-we-offer')?.scrollIntoView({
              behavior: 'smooth'
            });
          }}>
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      


      {/* Short Description | Values Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Your Startup Journey Ignites Here</h2>
              <p className="text-lg text-muted-foreground leading-relaxed text-justify">
                Ignitia bridges the gap between ambitious entrepreneurs and transformative opportunities. 
                We believe every great idea deserves the right platform to flourish and grow into something extraordinary.
              </p>
            </div>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Plug className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Connectivity</h3>
                  <p className="text-muted-foreground">Linking ideas with tailored services that matter</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Up-Skilling</h3>
                  <p className="text-muted-foreground">Sharpening entrepreneurial talent for lasting growth</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-accent" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Empowering</h3>
                  <p className="text-muted-foreground">Converting access and skills into thriving ventures</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Watch Our Story</h2>
            <p className="text-lg text-muted-foreground">
              Discover how we're transforming the startup ecosystem
            </p>
          </div>
          <div className="aspect-video w-full rounded-lg shadow-lg overflow-hidden bg-muted/20">
            <video 
              controls 
              className="w-full h-full object-cover"
              poster="/placeholder.svg"
              aria-label="Company introduction video"
            >
              <source src="/videos/intro.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>

      {/* How We Help | Our Mission Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">How We Ignite</h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <Award className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Tailored Opportunities</h3>
                    <p className="text-muted-foreground">Hand-picked programs that match your startup's stage and industry.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Rocket className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Aggregated Growth</h3>
                    <p className="text-muted-foreground">Streamline your journey with proven resources and strategic insights.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Globe className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Impactful Library</h3>
                    <p className="text-muted-foreground">Knowledge hub driving innovation and entrepreneurial growth.</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6 text-justify">
                To democratize access to entrepreneurial opportunities and create a world where every innovative 
                idea has the chance to make a meaningful impact.
              </p>
              <p className="text-muted-foreground leading-relaxed text-justify">
                We envision a future where geographical boundaries don't limit potential, where diversity drives 
                innovation, and where the next breakthrough solution can come from anywhere, supported by the 
                right ecosystem of resources and relationships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Resources Hub Section */}
      <section id="what-we-offer" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">What We Offer</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Igniting Every Stage of Your Entrepreneurial Journey Through Our Resources Hub
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Trophy className="h-8 w-8 text-primary mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold mb-3">Entrepreneurship Competitions</h3>
              <p className="text-muted-foreground text-justify">Bootcamp programs transforming raw ideas into startup readiness</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Sprout className="h-8 w-8 text-primary mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold mb-3">Startup Incubators</h3>
              <p className="text-muted-foreground text-justify">Nurturing early stage startups with mentorship and small pre-seed grants</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Rocket className="h-8 w-8 text-primary mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold mb-3">Accelerators</h3>
              <p className="text-muted-foreground text-justify">Fueling founders with equity investment and strategic mentorship</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Brain className="h-8 w-8 text-primary mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold mb-3">Business Resources</h3>
              <p className="text-muted-foreground text-justify">Smart and AI-Driven tools designed to accelerate startup building</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Mic className="h-8 w-8 text-primary mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold mb-3">Trailblazer Podcasts</h3>
              <p className="text-muted-foreground text-justify">Conversations with visionary disruptors sparking entrepreneurial impact</p>
            </div>
          </div>
        </div>
      </section>

      {/* Saved Items Section - Show for authenticated users */}
      {user && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Your Saved Items</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Quick access to all your favorite resources and programs
              </p>
            </div>
            
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading your saved items...</p>
              </div>
            ) : favorites.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map((favorite) => (
                  <FavoriteCard
                    key={favorite.id}
                    favorite={favorite}
                    onToggleFavorite={() => handleToggleFavorite(favorite)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold mb-4">No saved items yet</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Start saving resources and programs you're interested in to see them here.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild className="bg-gradient-primary hover:shadow-glow">
                    <Link to="/resources">Browse Resources</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/startup-programs">Explore Programs</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Call to Action for Non-Authenticated Users */}
      {!user && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Save Your Favorites?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Sign up to save programs and resources you're interested in and access them from your dashboard.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="bg-gradient-primary hover:shadow-glow h-12 px-8 text-lg">
                <Link to="/auth">Sign Up Free</Link>
              </Button>
              <Button variant="outline" asChild className="h-12 px-8 text-lg">
                <Link to="/startup-programs">Explore Programs</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

    </div>;
};
export default TableOneLayout;
