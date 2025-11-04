import { useEffect, useState } from 'react';
import { listSponsors, Sponsor } from '@/lib/sponsors';

const ProgramsFreeBanner = () => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);

  useEffect(() => {
    listSponsors().then(setSponsors);
  }, []);

  if (!sponsors.length) return null;

  // Duplicate sponsors for seamless loop
  const allSponsors = [...sponsors, ...sponsors];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 shadow-elegant p-8 sm:p-12 overflow-visible">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 bg-gradient-primary bg-clip-text text-transparent leading-[1.2] pb-4">
            Programs Available for Free
          </h2>
          
          <div className="relative w-full overflow-hidden">
            <div className="flex sponsors-scroll hover:pause-animation gap-12 py-4">
              {allSponsors.map((sponsor, idx) => (
                <div
                  key={`${sponsor.id}-${idx}`}
                  className="flex-shrink-0 flex items-center justify-center transition-transform duration-200 hover:scale-105"
                >
                  {sponsor.url ? (
                    <a
                      href={sponsor.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary transition-colors font-medium text-lg whitespace-nowrap"
                      aria-label={`Visit ${sponsor.name}`}
                    >
                      {sponsor.logo_url ? (
                        <img
                          src={sponsor.logo_url}
                          alt={sponsor.name}
                          className="h-12 w-auto object-contain"
                        />
                      ) : (
                        sponsor.name
                      )}
                    </a>
                  ) : (
                    <span className="text-muted-foreground font-medium text-lg whitespace-nowrap">
                      {sponsor.logo_url ? (
                        <img
                          src={sponsor.logo_url}
                          alt={sponsor.name}
                          className="h-12 w-auto object-contain"
                        />
                      ) : (
                        sponsor.name
                      )}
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
