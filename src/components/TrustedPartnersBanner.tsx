import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

type Partner = {
  id: string;
  name: string | null;
  logo_url: string;
  link?: string | null;
};

const TrustedPartnersBanner = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isPaused, setIsPaused] = useState(false);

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

  // Duplicate twice for seamless infinite scroll
  const duplicatedPartners = [...partners, ...partners];

  return (
    <section className="w-full py-10 md:py-14 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl md:text-4xl font-semibold tracking-tight mb-8">
          Our Trusted Partners
        </h2>
        
        {/* Desktop auto-scroll */}
        <div 
          className="hidden md:block relative overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
        >
          <motion.div
            className="flex gap-12 items-center will-change-transform"
            animate={isPaused ? {} : { x: ['0%', '-50%'] }}
            transition={{
              duration: 18,
              ease: 'linear',
              repeat: Infinity,
            }}
          >
            {duplicatedPartners.map((partner, index) => {
              const content = (
                <img
                  src={partner.logo_url}
                  alt={partner.name || "Partner logo"}
                  className="h-12 md:h-14 lg:h-16 object-contain opacity-80 hover:opacity-100 hover:scale-110 transition-all duration-300"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              );

              return (
                <div
                  key={`${partner.id}-${index}`}
                  className="flex-shrink-0 flex items-center justify-center"
                >
                  {partner.link ? (
                    <a 
                      href={partner.link} 
                      aria-label={partner.name || 'Partner logo'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Mobile auto-scroll (faster) */}
        <div 
          className="md:hidden overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
        >
          <motion.div
            className="flex gap-8 items-center will-change-transform"
            animate={{ x: ['0%', '-50%'] }}
            transition={{
              duration: 14,
              ease: 'linear',
              repeat: Infinity,
            }}
          >
            {duplicatedPartners.map((partner, index) => {
              const content = (
                <img
                  src={partner.logo_url}
                  alt={partner.name || "Partner logo"}
                  className="h-10 object-contain opacity-80 hover:opacity-100 hover:scale-110 transition-all duration-300"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              );

              return (
                <div
                  key={`${partner.id}-${index}`}
                  className="flex-shrink-0 flex items-center justify-center"
                >
                  {partner.link ? (
                    <a 
                      href={partner.link} 
                      aria-label={partner.name || 'Partner logo'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
