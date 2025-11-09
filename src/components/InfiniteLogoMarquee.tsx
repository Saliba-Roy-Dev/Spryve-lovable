interface Logo {
  id: string;
  name?: string | null;
  logo_url: string;
  link?: string | null;
}

interface InfiniteLogoMarqueeProps {
  logos: Logo[];
  clickBehavior?: 'none' | 'newtab' | 'same';
}

const InfiniteLogoMarquee = ({ logos, clickBehavior = 'none' }: InfiniteLogoMarqueeProps) => {
  if (!logos.length) return null;

  // Duplicate logos once for seamless loop
  const track = [...logos, ...logos];

  return (
    <div className="marquee-wrap">
      <ul className="marquee-track" aria-label="scrolling logos">
        {track.map((logo, index) => {
          const key = `${logo.id}-${index}`;
          const img = (
            <img
              src={logo.logo_url}
              alt={logo.name || 'logo'}
              className="h-12 md:h-14 lg:h-16 object-contain opacity-80 hover:opacity-100 transition-opacity duration-300"
              loading="eager"
              decoding="async"
              draggable={false}
            />
          );

          if (!logo.link || clickBehavior === 'none') {
            return (
              <li key={key} className="flex items-center justify-center flex-shrink-0">
                {img}
              </li>
            );
          }

          const target = clickBehavior === 'newtab' ? '_blank' : undefined;
          return (
            <li key={key} className="flex items-center justify-center flex-shrink-0">
              <a
                href={logo.link}
                target={target}
                rel={target ? 'noopener noreferrer' : undefined}
                aria-label={logo.name || 'logo'}
              >
                {img}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default InfiniteLogoMarquee;
