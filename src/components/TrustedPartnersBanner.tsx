import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import InfiniteLogoMarquee from './InfiniteLogoMarquee';

type Partner = {
  id: string;
  name: string | null;
  logo_url: string;
  logo_url_light?: string | null;
  logo_url_dark?: string | null;
  link?: string | null;
};

const TrustedPartnersBanner = () => {
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const { data, error } = await supabase
          .from('banners')
          .select('id, name, logo_url, logo_url_light, logo_url_dark, link')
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
    <section className="w-full py-6 md:py-8 relative">
      {/* Ultra-subtle radial glow behind content */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(37,99,235,0.08), transparent 60%)'
        }}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        {/* Top divider */}
        <div 
          className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.08)] mb-6 md:mb-8"
          aria-hidden="true"
        />
        
        <h2 className="text-center text-2xl md:text-3xl font-semibold tracking-tight mb-6 md:mb-8 text-foreground">
          Our Trusted Partners
        </h2>
        
        <InfiniteLogoMarquee logos={partners} clickBehavior="newtab" />
        
        {/* Bottom divider */}
        <div 
          className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.08)] mt-6 md:mt-8"
          aria-hidden="true"
        />
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
