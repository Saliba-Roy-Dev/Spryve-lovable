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
    <section className="w-full py-10 md:py-14 relative bg-slate-50/90 dark:bg-white/5 backdrop-blur-sm border-y border-border/30 shadow-sm transition-colors duration-500">
      <div className="absolute inset-0 bg-gradient-radial from-slate-100/60 via-transparent to-slate-100/60 dark:from-white/10 dark:via-transparent dark:to-white/10 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="text-center text-3xl md:text-4xl font-semibold tracking-tight mb-8">
          Our Trusted Partners
        </h2>
        <InfiniteLogoMarquee logos={partners} clickBehavior="newtab" />
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
