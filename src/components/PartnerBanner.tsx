import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type PartnerBanner = {
  id: string;
  logo_url: string;
  name: string | null;
};

const PartnerBanner = () => {
  const [partners, setPartners] = useState<PartnerBanner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const { data, error } = await supabase
          .from('banners')
          .select('id, logo_url, name')
          .eq('type', 'partner')
          .eq('is_active', true)
          .order('priority', { ascending: true });

        if (error) {
          console.error("Error fetching partner logos:", error);
          return;
        }

        if (data && data.length > 0) {
          setPartners(data);
        }
      } catch (error) {
        console.error("Failed to fetch partner logos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPartners();
  }, []);

  if (loading || partners.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gradient-subtle">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 bg-gradient-hero bg-clip-text text-transparent">
          Our Partners
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8 items-center justify-items-center">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="group relative w-full max-w-[160px] h-24 flex items-center justify-center p-4 rounded-lg bg-card/50 border border-border/50 transition-all duration-300 hover:scale-105 hover:shadow-glow hover:border-primary/30"
            >
              <img
                src={partner.logo_url}
                alt={partner.name || "Partner logo"}
                className="max-w-full max-h-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnerBanner;
