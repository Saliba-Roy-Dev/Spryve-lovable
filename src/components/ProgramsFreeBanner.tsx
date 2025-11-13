import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import InfiniteLogoMarquee from './InfiniteLogoMarquee';

type Program = {
  id: string;
  name: string | null;
  logo_url: string;
  logo_url_light?: string | null;
  logo_url_dark?: string | null;
  link?: string | null;
};

const ProgramsFreeBanner = () => {
  const [programs, setPrograms] = useState<Program[]>([]);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const { data, error } = await supabase
          .from('banners')
          .select('id, name, logo_url, logo_url_light, logo_url_dark, link')
          .eq('type', 'program')
          .eq('is_active', true)
          .order('priority', { ascending: true });

        if (error) {
          console.error('Error fetching programs:', error);
          return;
        }

        if (data && data.length > 0) {
          setPrograms(data);
        }
      } catch (error) {
        console.error('Failed to fetch programs:', error);
      }
    };

    fetchPrograms();
  }, []);

  if (!programs.length) return null;

  return (
    <section className="w-full py-10 md:py-14 border-y border-border/30 bg-gradient-to-b from-muted/40 via-muted/20 to-muted/40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl md:text-4xl font-semibold tracking-tight mb-8">
          Programs Available for Free
        </h2>
        <InfiniteLogoMarquee logos={programs} clickBehavior="none" />
      </div>
    </section>
  );
};

export default ProgramsFreeBanner;
