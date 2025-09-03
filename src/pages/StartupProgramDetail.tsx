import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, MapPin, Calendar, Clock, Building, Layers } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Mock data - in a real app, this would come from an API or database
const programData = {
  "techstars-accelerator": {
    id: "1",
    slug: "techstars-accelerator",
    title: "TechStars Accelerator",
    category: "Accelerator",
    shortDesc: "13-week mentorship-driven accelerator program",
    longDesc: "TechStars is a global ecosystem that empowers entrepreneurs to bring new technologies to market wherever they choose to live. Through our accelerator programs, we provide access to capital, one-on-one mentorship, and customized programming designed to help entrepreneurs succeed. The 13-week program includes intensive mentorship, demo day preparation, and access to our vast network of alumni and investors.\n\nOur program is designed for early-stage startups that have a working prototype and are ready to scale. You'll receive $120,000 in funding, access to over 10,000 mentors and alumni, and the opportunity to pitch to hundreds of investors at Demo Day. The program culminates in a demo day where companies present to an audience of investors, potential customers, and press.",
    logoUrl: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=200&h=200&fit=crop&crop=center",
    location: "Multiple Cities",
    industry: "Technology",
    subIndustry: "SaaS",
    deadline: new Date("2024-12-15"),
    externalUrl: "https://techstars.com/apply"
  },
  "startup-world-cup": {
    id: "2",
    slug: "startup-world-cup",
    title: "Startup World Cup",
    category: "Competition",
    shortDesc: "Global startup competition with $1M grand prize",
    longDesc: "Startup World Cup is a global conference and competition that brings together the top startups, VCs, and CEOs from around the world. The competition culminates in a grand finale where the winner receives $1,000,000 in investment. Regional events are held across the globe, with winners advancing to the world championship in San Francisco.\n\nThe competition is open to startups at any stage, from idea to scale-up. Participants compete in regional rounds, with winners earning the chance to pitch at the grand finale. Beyond the competition, attendees gain access to exclusive networking opportunities, masterclasses from industry leaders, and potential partnerships with major corporations.",
    logoUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=200&h=200&fit=crop&crop=center",
    location: "San Francisco",
    industry: "Technology",
    subIndustry: "General",
    deadline: new Date("2024-11-30"),
    externalUrl: "https://startupworldcup.io/apply"
  },
  "y-combinator": {
    id: "3",
    slug: "y-combinator",
    title: "Y Combinator",
    category: "Accelerator",
    shortDesc: "The world's most successful startup accelerator",
    longDesc: "Y Combinator has been the top startup accelerator since 2005. We've funded over 3,000 startups including Airbnb, Dropbox, Stripe, and Reddit. Twice a year we invest in a large number of startups. We work intensively with the companies for three months, to get them into the best possible shape and refine their pitch to investors. Each cycle culminates in Demo Day, where the startups present their companies to a carefully selected, invite-only audience of investors.\n\nThe program provides $500,000 in funding for 7% equity, access to our extensive network of partners and alumni, and weekly dinners with successful entrepreneurs. Our alumni network includes some of the most successful startups in the world, and we provide ongoing support even after graduation.",
    logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&h=200&fit=crop&crop=center",
    location: "Silicon Valley",
    industry: "Technology",
    subIndustry: "Multiple",
    deadline: new Date("2024-10-15"),
    externalUrl: "https://ycombinator.com/apply"
  },
  "mit-innovation-challenge": {
    id: "4",
    slug: "mit-innovation-challenge",
    title: "MIT Innovation Challenge",
    category: "Competition",
    shortDesc: "University-led innovation competition",
    longDesc: "The MIT Innovation Challenge is a prestigious competition that encourages MIT students and researchers to develop innovative solutions to real-world problems. The challenge provides funding, mentorship, and resources to help participants bring their ideas from concept to reality. Winners receive significant cash prizes and ongoing support to commercialize their innovations.\n\nParticipants work with MIT faculty and industry experts to develop their ideas over several months. The competition focuses on deep tech innovations that can have significant societal impact. Past winners have gone on to create successful startups and secure additional funding from top-tier investors.",
    logoUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=200&h=200&fit=crop&crop=center",
    location: "Boston",
    industry: "Research",
    subIndustry: "Deep Tech",
    deadline: new Date("2025-01-20"),
    externalUrl: "https://web.mit.edu/innovation/apply"
  }
};

const StartupProgramDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const program = slug ? programData[slug as keyof typeof programData] : null;

  useEffect(() => {
    if (program) {
      document.title = `${program.title} - Startup Programs - Ignitia`;
    }
  }, [program]);

  const calculateDaysRemaining = (deadline: Date) => {
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (!program) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="pt-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <h1 className="text-3xl font-bold mb-4">Program Not Found</h1>
            <p className="text-muted-foreground mb-8">The startup program you're looking for doesn't exist.</p>
            <Button asChild>
              <Link to="/startup-programs">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Programs
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const daysRemaining = calculateDaysRemaining(program.deadline);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-20">
        {/* Back Button */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button variant="ghost" asChild className="mb-6">
            <Link to="/startup-programs">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Programs
            </Link>
          </Button>
        </div>

        {/* Hero Section */}
        <section className="px-4 sm:px-6 lg:px-8 pb-8">
          <div className="max-w-4xl mx-auto">
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-6">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <img 
                      src={program.logoUrl} 
                      alt={`${program.title} logo`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.currentTarget;
                        const fallback = img.nextElementSibling as HTMLElement;
                        img.style.display = 'none';
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <div className="hidden w-full h-full bg-primary/10 items-center justify-center text-primary font-bold text-2xl">
                      {program.title.charAt(0)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">
                      {program.category}
                    </Badge>
                    <CardTitle className="text-3xl md:text-4xl font-bold mb-3">
                      {program.title}
                    </CardTitle>
                    <p className="text-xl text-muted-foreground">
                      {program.shortDesc}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Key Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-secondary/20 rounded-lg">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Deadline</p>
                      <p className="font-semibold">{program.deadline.toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-secondary/20 rounded-lg">
                    <Clock className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Days Remaining</p>
                      <p className={`font-semibold ${daysRemaining <= 7 ? 'text-destructive' : daysRemaining <= 30 ? 'text-amber-500' : 'text-primary'}`}>
                        {daysRemaining} days
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-secondary/20 rounded-lg">
                    <MapPin className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold">{program.location}</p>
                    </div>
                  </div>
                </div>

                {/* Industries */}
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg">Industries</h3>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="text-sm">
                      <Building className="w-3 h-3 mr-2" />
                      {program.industry}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                      <Layers className="w-3 h-3 mr-2" />
                      {program.subIndustry}
                    </Badge>
                  </div>
                </div>

                {/* Long Description */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">About This Program</h3>
                  <div className="prose prose-neutral dark:prose-invert max-w-none">
                    {program.longDesc.split('\n\n').map((paragraph, index) => (
                      <p key={index} className="text-muted-foreground leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-6 border-t">
                  <Button 
                    className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300"
                    onClick={() => window.open(program.externalUrl, '_blank')}
                  >
                    Apply Now
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                  <Button variant="outline" className="flex-1" asChild>
                    <Link to="/auth?tab=signup">
                      Save Program
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default StartupProgramDetail;