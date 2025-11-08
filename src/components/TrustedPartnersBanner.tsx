import { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

type Partner = {
  id: string;
  name: string | null;
  logo_url: string;
  link?: string | null;
};

const TrustedPartnersBanner = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [tilt, setTilt] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const controls = useAnimation();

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

  useEffect(() => {
    if (!isPaused && partners.length > 0) {
      controls.start({
        x: [0, -50],
        transition: {
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: 35,
            ease: "linear",
          },
        },
      });
    } else {
      controls.stop();
    }
  }, [isPaused, partners.length, controls]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const tiltValue = ((x / width) - 0.5) * 10;
    
    // Throttle updates to prevent performance issues
    if (Math.abs(tiltValue - tilt) > 0.5) {
      setTilt(tiltValue);
    }
  };

  const handleMouseLeave = () => {
    setTilt(0);
  };

  if (!partners.length) return null;

  // Duplicate for seamless infinite scroll (limit to prevent performance issues)
  const duplicatedPartners = partners.length > 10 
    ? [...partners, ...partners]
    : [...partners, ...partners, ...partners];

  return (
    <section className="w-full py-10 md:py-14 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl md:text-4xl font-semibold tracking-tight mb-8">
          Our Trusted Partners
        </h2>
        
        {/* Desktop auto-scroll */}
        <div 
          className="hidden md:block relative"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            handleMouseLeave();
          }}
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
        >
          <motion.div
            animate={controls}
            className="flex gap-12 items-center"
            style={{ x: `${tilt}px` }}
          >
            {duplicatedPartners.map((partner, index) => {
              const content = (
                <img
                  src={partner.logo_url}
                  alt={partner.name || "Partner logo"}
                  className="h-12 md:h-14 lg:h-16 object-contain opacity-80 hover:opacity-100 transition-opacity duration-300"
                  loading="lazy"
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

        {/* Mobile swipeable carousel */}
        <div className="md:hidden overflow-x-auto px-2 -mx-2 scrollbar-hide">
          <motion.div
            className="flex gap-8 items-center pb-2"
            drag="x"
            dragConstraints={{ left: -1000, right: 0 }}
            dragElastic={0.1}
          >
            {partners.map((partner) => {
              const content = (
                <img
                  src={partner.logo_url}
                  alt={partner.name || "Partner logo"}
                  className="h-10 object-contain opacity-80 active:opacity-100 transition-opacity duration-300"
                  loading="lazy"
                  draggable={false}
                />
              );

              return (
                <div
                  key={partner.id}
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
