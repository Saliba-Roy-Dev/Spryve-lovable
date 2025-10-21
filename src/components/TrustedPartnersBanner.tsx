import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

type Partner = {
  id: string;
  name: string;
  url?: string | null;
  logo_url?: string | null;
};

const TrustedPartnersBanner = () => {
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const { data, error } = await supabase
          .from('sponsors')
          .select('id, name, url, logo_url')
          .eq('is_active', true)
          .eq('kind', 'partner')
          .order('priority', { ascending: true })
          .order('name', { ascending: true });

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

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-background to-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl bg-card/50 backdrop-blur-sm border border-border shadow-elegant p-8 sm:p-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 bg-gradient-primary bg-clip-text text-transparent">
            Our Trusted Partners
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 items-center justify-items-center">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="flex items-center justify-center w-full h-24 transition-transform duration-200 hover:scale-105"
              >
                {partner.url ? (
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full h-full group"
                    aria-label={`Visit ${partner.name}`}
                  >
                    {partner.logo_url ? (
                      <img
                        src={partner.logo_url}
                        alt={partner.name}
                        className="max-w-full max-h-full object-contain grayscale group-hover:grayscale-0 opacity-70 group-hover:opacity-100 transition-all duration-200"
                      />
                    ) : (
                      <span className="text-muted-foreground group-hover:text-primary font-medium text-center transition-colors px-2">
                        {partner.name}
                      </span>
                    )}
                  </a>
                ) : (
                  <div className="flex items-center justify-center w-full h-full">
                    {partner.logo_url ? (
                      <img
                        src={partner.logo_url}
                        alt={partner.name}
                        className="max-w-full max-h-full object-contain grayscale opacity-70"
                      />
                    ) : (
                      <span className="text-muted-foreground font-medium text-center px-2">
                        {partner.name}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
