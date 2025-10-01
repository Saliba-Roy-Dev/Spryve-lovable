import { useEffect, useState } from 'react';
import { listSponsors, type Sponsor } from '@/lib/sponsors';

const SponsorsMarquee = () => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSponsors = async () => {
      setIsLoading(true);
      const data = await listSponsors();
      setSponsors(data);
      setIsLoading(false);
    };
    loadSponsors();
  }, []);

  if (isLoading || sponsors.length === 0) {
    return null;
  }

  // Duplicate items for seamless loop
  const duplicatedSponsors = [...sponsors, ...sponsors];

  return (
    <section 
      className="w-full py-4"
      aria-label="Our sponsors and partners"
    >
      <div className="flex items-center gap-6">
        <p className="text-sm text-muted-foreground whitespace-nowrap flex-shrink-0">
          Connecting you with our trusted partners
        </p>
        <div className="relative rounded-xl bg-card/40 border border-border/40 overflow-hidden h-20 flex-1 min-w-0">
          <div className="absolute inset-0 flex items-center">
            <div className="sponsors-scroll flex items-center gap-6 px-6 whitespace-nowrap">
            {duplicatedSponsors.map((sponsor, index) => {
              const content = (
                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-background/60 border border-border/60 hover:bg-background/80 hover:border-primary/40 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  {sponsor.logo_url && (
                    <img 
                      src={sponsor.logo_url} 
                      alt="" 
                      className="h-6 w-6 object-contain"
                      loading="lazy"
                    />
                  )}
                  <span className="text-sm font-medium">{sponsor.name}</span>
                </div>
              );

              if (sponsor.url) {
                return (
                  <a
                    key={`${sponsor.id}-${index}`}
                    href={sponsor.url}
                    className="inline-block focus-visible:outline-none"
                    aria-label={`Visit ${sponsor.name}`}
                  >
                    {content}
                  </a>
                );
              }

              return (
                <div key={`${sponsor.id}-${index}`} className="inline-block">
                  {content}
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
};

export default SponsorsMarquee;
