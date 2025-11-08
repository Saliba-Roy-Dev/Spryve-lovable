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

  return (
    <section className="w-full py-10 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-center text-3xl md:text-4xl font-semibold tracking-tight mb-8">
          Our Trusted Partners
        </h2>
        
        {/* Desktop grid */}
        <ul className="hidden md:grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-10 gap-y-8 items-center justify-items-center">
          {partners.map((partner) => (
            <li key={partner.id} className="flex items-center justify-center">
              {partner.link ? (
                <a href={partner.link} aria-label={partner.name || 'Partner logo'} target="_blank" rel="noopener noreferrer">
                  <img
                    src={partner.logo_url}
                    alt={partner.name || "Partner logo"}
                    className="h-10 md:h-12 lg:h-14 object-contain opacity-80 hover:opacity-100 transition-opacity duration-200"
                    loading="lazy"
                  />
                </a>
              ) : (
                <img
                  src={partner.logo_url}
                  alt={partner.name || "Partner logo"}
                  className="h-10 md:h-12 lg:h-14 object-contain opacity-80 hover:opacity-100 transition-opacity duration-200"
                  loading="lazy"
                />
              )}
            </li>
          ))}
        </ul>

        {/* Mobile horizontal rail */}
        <div className="md:hidden overflow-x-auto px-2 -mx-2">
          <ul className="flex gap-8 items-center snap-x snap-mandatory pb-2">
            {partners.map((partner) => (
              <li key={partner.id} className="snap-center flex items-center justify-center flex-shrink-0">
                {partner.link ? (
                  <a href={partner.link} aria-label={partner.name || 'Partner logo'} target="_blank" rel="noopener noreferrer">
                    <img
                      src={partner.logo_url}
                      alt={partner.name || "Partner logo"}
                      className="h-10 object-contain opacity-80 hover:opacity-100 transition-opacity duration-200"
                      loading="lazy"
                    />
                  </a>
                ) : (
                  <img
                    src={partner.logo_url}
                    alt={partner.name || "Partner logo"}
                    className="h-10 object-contain opacity-80 hover:opacity-100 transition-opacity duration-200"
                    loading="lazy"
                  />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
