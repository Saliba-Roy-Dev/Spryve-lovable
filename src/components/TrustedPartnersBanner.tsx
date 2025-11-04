import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

type Partner = {
  id: string;
  name: string | null;
  logo_url: string;
  link?: string | null;
};

const TrustedPartnersBanner = () => {
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const { data, error } = await supabase
          .from('banners')
          .select('id, name, logo_url, link')
          .eq('type', 'partner')
          .eq('is_active', true)
          .order('priority', { ascending: true });

        if (error) {
          console.error('Error fetching partners:', error);
          return;
        }

        if (data && data.length > 0) {
          setPartners(data);
        }
      } catch (error) {
        console.error('Failed to fetch partners:', error);
      }
    };

    fetchPartners();
  }, []);

  if (!partners.length) return null;

  // Duplicate items for seamless loop
  const duplicatedPartners = [...partners, ...partners];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-background to-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl bg-card/50 backdrop-blur-sm border border-border shadow-elegant p-8 sm:p-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 bg-gradient-primary bg-clip-text text-transparent">
            Our Trusted Partners
          </h2>
          
          <div className="relative overflow-hidden">
            <div className="flex items-center">
              <div className="sponsors-scroll flex items-center gap-8 whitespace-nowrap">
                {duplicatedPartners.map((partner, index) => (
                  <div
                    key={`${partner.id}-${index}`}
                    className="inline-flex flex-col items-center justify-center gap-3 p-4 rounded-lg bg-card/50 border border-border transition-all duration-200 hover:scale-105 hover:shadow-glow hover:border-primary/30 flex-shrink-0"
                  >
                    <img
                      src={partner.logo_url || ''}
                      alt={partner.name || "Partner logo"}
                      className="h-16 w-auto object-contain"
                    />
                    {partner.name && (
                      <span className="text-sm font-medium text-center text-muted-foreground">
                        {partner.name}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
