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

  // Duplicate programs for seamless loop
  const allPrograms = [...programs, ...programs];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 shadow-elegant p-8 sm:p-12 overflow-visible">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 bg-gradient-primary bg-clip-text text-transparent leading-[1.2] pb-4">
            Programs Available for Free
          </h2>
          
          <div className="relative w-full overflow-hidden">
            <div className="flex sponsors-scroll hover:pause-animation gap-12 py-4">
              {allPrograms.map((program, idx) => (
                <div
                  key={`${program.id}-${idx}`}
                  className="flex-shrink-0 flex items-center gap-3 transition-transform duration-200 hover:scale-105"
                >
                  <img
                    src={program.logo_url}
                    alt={program.name || "Program logo"}
                    className="h-12 w-12 object-contain flex-shrink-0"
                  />
                  {program.name && (
                    <span className="text-muted-foreground font-medium text-lg whitespace-nowrap">
                      {program.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgramsFreeBanner;
