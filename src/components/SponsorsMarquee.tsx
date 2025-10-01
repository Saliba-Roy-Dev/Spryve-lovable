import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listSponsors, Sponsor } from '@/lib/sponsors';

export default function SponsorsMarquee() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);

  useEffect(() => {
    listSponsors().then(setSponsors);
  }, []);

  // Duplicate for seamless loop
  const loop = [...sponsors, ...sponsors];

  return (
    <div className="relative mt-12 mb-8">
      <div className="overflow-hidden border rounded-2xl bg-card/40 backdrop-blur-sm h-20">
        <div
          className="flex items-center gap-8 animate-ticker will-change-transform h-full"
          style={{
            animationDuration: '45s',
          }}
        >
          {loop.map((sponsor, idx) => {
            const content = (
              <div 
                className="flex items-center gap-3 px-6 py-3 hover:bg-accent/30 rounded-xl transition-colors h-14"
                tabIndex={0}
              >
                {sponsor.logo_url ? (
                  <img
                    src={sponsor.logo_url}
                    alt={sponsor.name}
                    className="h-8 w-auto object-contain opacity-90"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-base font-medium opacity-80 whitespace-nowrap">
                    {sponsor.name}
                  </span>
                )}
              </div>
            );

            return sponsor.url ? (
              <Link 
                key={`${sponsor.id}-${idx}`} 
                to={sponsor.url} 
                className="shrink-0 focus:outline-none focus:ring-2 focus:ring-primary rounded-xl"
              >
                {content}
              </Link>
            ) : (
              <div key={`${sponsor.id}-${idx}`} className="shrink-0">
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
