import { useState, useRef, useEffect } from 'react';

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
  const [parallaxX, setParallaxX] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!wrapperRef.current) return;
      
      const rect = wrapperRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const centerX = rect.width / 2;
      
      // Subtle parallax: max 2px shift based on mouse position
      const shift = ((x - centerX) / centerX) * 2;
      setParallaxX(shift);
    };

    const handleMouseLeave = () => {
      setParallaxX(0);
    };

    const wrapper = wrapperRef.current;
    if (wrapper) {
      wrapper.addEventListener('mousemove', handleMouseMove);
      wrapper.addEventListener('mouseleave', handleMouseLeave);
      
      return () => {
        wrapper.removeEventListener('mousemove', handleMouseMove);
        wrapper.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, []);

  if (!logos.length) return null;

  // Duplicate logos twice for extra seamless coverage
  const track = [...logos, ...logos, ...logos];

  return (
    <div ref={wrapperRef} className="marquee-wrap">
      <ul className="marquee-track" aria-label="scrolling logos">
        {track.map((logo, index) => {
          // Use logo_url in key to force re-render when image changes
          const key = `${logo.id}-${logo.logo_url}-${index}`;
          const img = (
            <img
              src={logo.logo_url}
              alt={logo.name || 'logo'}
              className="h-12 md:h-14 lg:h-16 object-contain opacity-80 hover:opacity-100 transition-opacity duration-300"
              style={{
                transform: `translateX(${parallaxX}px)`,
                transition: 'transform 0.3s ease-out'
              }}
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
