import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Clock, ExternalLink } from "lucide-react";
const StartupPrograms = () => {
  useEffect(() => {
    document.title = "Startup Programs - Ignitia";
  }, []);

  const calculateDaysRemaining = (deadline: Date) => {
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };
  const programs = [{
    id: "1",
    slug: "techstars-accelerator",
    title: "TechStars Accelerator",
    category: "Accelerator",
    shortDesc: "13-week mentorship-driven accelerator program",
    longDesc: "TechStars is a global ecosystem that empowers entrepreneurs to bring new technologies to market wherever they choose to live. Through our accelerator programs, we provide access to capital, one-on-one mentorship, and customized programming designed to help entrepreneurs succeed. The 13-week program includes intensive mentorship, demo day preparation, and access to our vast network of alumni and investors.",
    logoUrl: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=100&h=100&fit=crop&crop=center",
    location: "Multiple Cities",
    industry: "Technology",
    subIndustry: "SaaS",
    deadline: new Date("2024-12-15"),
    externalUrl: "https://techstars.com/apply"
  }, {
    id: "2",
    slug: "startup-world-cup",
    title: "Startup World Cup",
    category: "Competition",
    shortDesc: "Global startup competition with $1M grand prize",
    longDesc: "Startup World Cup is a global conference and competition that brings together the top startups, VCs, and CEOs from around the world. The competition culminates in a grand finale where the winner receives $1,000,000 in investment. Regional events are held across the globe, with winners advancing to the world championship in San Francisco.",
    logoUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=100&h=100&fit=crop&crop=center",
    location: "San Francisco",
    industry: "Technology",
    subIndustry: "General",
    deadline: new Date("2024-11-30"),
    externalUrl: "https://startupworldcup.io/apply"
  }, {
    id: "3",
    slug: "y-combinator",
    title: "Y Combinator",
    category: "Accelerator", 
    shortDesc: "The world's most successful startup accelerator",
    longDesc: "Y Combinator has been the top startup accelerator since 2005. We've funded over 3,000 startups including Airbnb, Dropbox, Stripe, and Reddit. Twice a year we invest in a large number of startups. We work intensively with the companies for three months, to get them into the best possible shape and refine their pitch to investors. Each cycle culminates in Demo Day, where the startups present their companies to a carefully selected, invite-only audience of investors.",
    logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&h=100&fit=crop&crop=center",
    location: "Silicon Valley",
    industry: "Technology",
    subIndustry: "Multiple",
    deadline: new Date("2024-10-15"),
    externalUrl: "https://ycombinator.com/apply"
  }, {
    id: "4",
    slug: "mit-innovation-challenge",
    title: "MIT Innovation Challenge",
    category: "Competition",
    shortDesc: "University-led innovation competition",
    longDesc: "The MIT Innovation Challenge is a prestigious competition that encourages MIT students and researchers to develop innovative solutions to real-world problems. The challenge provides funding, mentorship, and resources to help participants bring their ideas from concept to reality. Winners receive significant cash prizes and ongoing support to commercialize their innovations.",
    logoUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=100&h=100&fit=crop&crop=center",
    location: "Boston",
    industry: "Research",
    subIndustry: "Deep Tech",
    deadline: new Date("2025-01-20"),
    externalUrl: "https://web.mit.edu/innovation/apply"
  }];
  return <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-20">
        {/* Header */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl mb-6 bg-gradient-primary bg-clip-text text-transparent font-bold md:text-6xl text-center my-0 py-[2px]">
              Startup Programs
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto my-0 py-0">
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
              {programs.map(program => {
              const daysRemaining = calculateDaysRemaining(program.deadline);
              return <Card key={program.id} className="bg-card/50 border-border/50 hover:shadow-lg transition-all duration-300 hover:border-primary/30">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center">
                            <img 
                              src={program.logoUrl} 
                              alt={`${program.title} logo`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const img = e.currentTarget;
                                const fallback = img.nextElementSibling as HTMLElement;
                                img.style.display = 'none';
                                if (fallback) fallback.style.display = 'block';
                              }}
                            />
                            <div className="hidden w-full h-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-lg">
                              {program.title.charAt(0)}
                            </div>
                          </div>
                          <div>
                            <CardTitle className="text-xl">{program.title}</CardTitle>
                            <CardDescription className="text-sm text-muted-foreground">
                              {program.category}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <p className="text-muted-foreground">{program.shortDesc}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span className="font-medium">Deadline:</span>
                          <span className="ml-1">{program.deadline.toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-muted-foreground font-medium">Days remaining:</span>
                          <span className={`ml-1 font-semibold ${daysRemaining <= 7 ? 'text-destructive' : daysRemaining <= 30 ? 'text-amber-500' : 'text-primary'}`}>
                            {daysRemaining} days
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="text-xs">
                          <MapPin className="h-3 w-3 mr-1" />
                          {program.location}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {program.industry}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {program.subIndustry}
                        </Badge>
                      </div>
                      
                      <div className="flex gap-2 pt-4">
                        <Button className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
                          <Link to="/auth?tab=signup">Apply Now</Link>
                        </Button>
                        <Button variant="outline" className="flex-1" asChild>
                          <Link to={`/startup-programs/${program.slug}`}>
                            Learn More
                            <ExternalLink className="h-4 w-4 ml-2" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>;
            })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>;
};
export default StartupPrograms;