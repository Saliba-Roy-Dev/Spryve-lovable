import { Button } from "@/components/ui/button";
import { Zap, Trophy, Rocket, Mic, GraduationCap, Users, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CategoryButtons = () => {
  const navigate = useNavigate();
  
  const categories = [
    {
      title: "Startup Programs",
      items: [
        { name: "Competitions", icon: Trophy, href: "/competitions" },
        { name: "Incubators", icon: Zap, href: "/incubators" },
        { name: "Accelerators", icon: Rocket, href: "/accelerators" },
      ]
    },
    {
      title: "Resources",
      items: [
        { name: "Podcasts", icon: Mic, href: "/podcasts" },
        { name: "Education", icon: GraduationCap, href: "/education" },
        { name: "About Us", icon: Users, href: "/about" },
        { name: "Contact Us", icon: Mail, href: "/contact" },
      ]
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
            Explore Opportunities
          </h2>
          <p className="text-xl text-muted-foreground">
            Discover the perfect path for your startup journey
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {categories.map((category, index) => (
            <div key={index} className="space-y-6">
              <h3 className="text-2xl font-semibold text-center mb-8">
                {category.title}
              </h3>
              <div className="grid gap-4">
                {category.items.map((item, itemIndex) => {
                  const IconComponent = item.icon;
                  return (
                    <Button
                      key={itemIndex}
                      variant="outline"
                      size="lg"
                      className="h-16 text-lg justify-start space-x-4 bg-card/50 border-border/50 hover:bg-accent/20 hover:border-primary/30 hover:shadow-glow transition-all duration-300"
                      onClick={() => navigate(item.href)}
                    >
                      <IconComponent className="h-6 w-6" />
                      <span>{item.name}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryButtons;