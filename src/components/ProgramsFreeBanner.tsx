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
        const {
          data,
          error
        } = await supabase.from('banners').select('id, name, logo_url, logo_url_light, logo_url_dark, link').eq('type', 'program').eq('is_active', true).order('priority', {
          ascending: true
        });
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
          Programs Presented for Free
        </h2>
        
        <InfiniteLogoMarquee logos={programs} clickBehavior="none" />
        
        {/* Bottom divider */}
        <div 
          className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.08)] mt-6 md:mt-8"
          aria-hidden="true"
        />
      </div>
    </section>
  );
};
export default ProgramsFreeBanner;