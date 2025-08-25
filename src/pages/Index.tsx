import { useEffect } from "react";
import Navigation from "@/components/ui/navigation";
import TableOneLayout from "@/components/tableone-layout";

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
      <TableOneLayout />
    </div>
  );
};

export default Index;
