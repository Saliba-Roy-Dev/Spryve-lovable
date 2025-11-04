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

  // Duplicate items for seamless loop
  const duplicatedPrograms = [...programs, ...programs];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-background to-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl bg-card/50 backdrop-blur-sm border border-border shadow-elegant p-8 sm:p-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 bg-gradient-primary bg-clip-text text-transparent">
            Programs Available for Free
          </h2>
          
          <div className="relative overflow-hidden">
            <div className="flex items-center">
              <div className="sponsors-scroll flex items-center gap-8 whitespace-nowrap">
                {duplicatedPrograms.map((program, index) => (
                  <div
                    key={`${program.id}-${index}`}
                    className="inline-flex flex-col items-center justify-center gap-3 p-4 rounded-lg bg-card/50 border border-border transition-all duration-200 hover:scale-105 hover:shadow-glow hover:border-primary/30 flex-shrink-0"
                  >
                    <img
                      src={program.logo_url}
                      alt={program.name || "Program logo"}
                      className="h-16 w-auto object-contain"
                    />
                    {program.name && (
                      <span className="text-sm font-medium text-center text-muted-foreground">
                        {program.name}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgramsFreeBanner;
