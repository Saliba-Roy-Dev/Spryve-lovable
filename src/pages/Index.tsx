import { useEffect } from "react";
import Navigation from "@/components/ui/navigation";
import HeroSection from "@/components/hero-section";
import ProgramsSection from "@/components/programs-section";

const Index = () => {
  useEffect(() => {
    document.title = "Ignitia - Find Your Perfect Startup Journey";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover competitions, incubators, and accelerators that match your startup\'s vision. Connect with the right opportunities to fuel your entrepreneurial success.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <HeroSection />
        <ProgramsSection />
      </main>
    </div>
  );
};

export default Index;
