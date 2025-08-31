import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Zap, Rocket, MapPin, Calendar, Users } from "lucide-react";

const StartupPrograms = () => {
  useEffect(() => {
    document.title = "Startup Programs - Ignitia";
  }, []);

  const programs = [
    {
      id: 1,
      title: "TechStars Accelerator",
      type: "Accelerator",
      description: "13-week mentorship-driven accelerator program",
      location: "Multiple Cities",
      duration: "3 months",
      participants: "10-12 startups",
      icon: Rocket,
      tags: ["Tech", "Funding", "Mentorship"]
    },
    {
      id: 2,
      title: "Startup World Cup",
      type: "Competition",
      description: "Global startup competition with $1M grand prize",
      location: "San Francisco",
      duration: "1 day",
      participants: "100+ startups",
      icon: Trophy,
      tags: ["Competition", "Prize", "Global"]
    },
    {
      id: 3,
      title: "Y Combinator",
      type: "Accelerator",
      description: "The world's most successful startup accelerator",
      location: "Silicon Valley",
      duration: "3 months",
      participants: "200+ startups",
      icon: Zap,
      tags: ["Tech", "Series A", "Network"]
    },
    {
      id: 4,
      title: "MIT Innovation Challenge",
      type: "Competition",
      description: "University-led innovation competition",
      location: "Boston",
      duration: "6 months",
      participants: "50+ teams",
      icon: Trophy,
      tags: ["University", "Innovation", "Research"]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-20">
        {/* Header */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              Startup Programs
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Discover competitions, incubators, and accelerators that match your startup's vision
            </p>
            
            {/* Filter Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <Button variant="default" size="sm">All Programs</Button>
              <Button variant="outline" size="sm">Competitions</Button>
              <Button variant="outline" size="sm">Incubators</Button>
              <Button variant="outline" size="sm">Accelerators</Button>
            </div>
          </div>
        </section>

        {/* Programs Grid */}
        <section className="px-4 sm:px-6 lg:px-8 pb-20">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
              {programs.map((program) => {
                const IconComponent = program.icon;
                return (
                  <Card key={program.id} className="bg-card/50 border-border/50 hover:shadow-lg transition-all duration-300 hover:border-primary/30">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <IconComponent className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-xl">{program.title}</CardTitle>
                            <CardDescription className="text-sm text-muted-foreground">
                              {program.type}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <p className="text-muted-foreground">{program.description}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {program.location}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          {program.duration}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Users className="h-4 w-4 mr-2" />
                          {program.participants}
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {program.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      
                      <div className="flex gap-2 pt-4">
                        <Button className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
                          <Link to="/auth?tab=signup">Apply Now</Link>
                        </Button>
                        <Button variant="outline" className="flex-1">
                          Learn More
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default StartupPrograms;