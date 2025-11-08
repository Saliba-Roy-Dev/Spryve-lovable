import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

type Program = {
  id: string;
  name: string | null;
  logo_url: string;
};

const ProgramsFreeBanner = () => {
  const [programs, setPrograms] = useState<Program[]>([]);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const { data, error } = await supabase
          .from('banners')
          .select('id, name, logo_url')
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

  // Duplicate twice for seamless infinite scroll
  const duplicatedPrograms = [...programs, ...programs];

  return (
    <section className="w-full py-10 md:py-14 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl md:text-4xl font-semibold tracking-tight mb-8">
          Programs Available for Free
        </h2>
        
        <div className="marquee-wrap">
          <ul className="marquee-track flex gap-12 md:gap-12 gap-8 items-center">
            {duplicatedPrograms.map((program, index) => (
              <li
                key={`${program.id}-${index}`}
                className="flex-shrink-0 flex items-center justify-center"
              >
                <img
                  src={program.logo_url}
                  alt={program.name || "Program logo"}
                  className="h-10 md:h-12 lg:h-14 xl:h-16 object-contain opacity-80 hover:opacity-100 hover:scale-110 transition-all duration-300"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ProgramsFreeBanner;
