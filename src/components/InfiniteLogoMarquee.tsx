import { useState, useRef, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { resolveBannerLogo } from '@/lib/banner-logo-resolver';

interface Logo {
  id: string;
  name?: string | null;
  logo_url: string;
  logo_url_light?: string | null;
  logo_url_dark?: string | null;
  link?: string | null;
}

interface InfiniteLogoMarqueeProps {
  logos: Logo[];
  clickBehavior?: 'none' | 'newtab' | 'same';
}

const InfiniteLogoMarquee = ({ logos, clickBehavior = 'none' }: InfiniteLogoMarqueeProps) => {
  const [parallaxX, setParallaxX] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { theme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted before accessing theme
  useEffect(() => {
    setMounted(true);
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    if (!mounted) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      // Force re-render when system theme changes
      setMounted(prev => !prev);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [mounted]);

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

  // Determine effective theme
  const effectiveTheme = theme === 'system' ? systemTheme : theme;

  return (
    <div ref={wrapperRef} className="marquee-wrap">
      <ul className="marquee-track" aria-label="scrolling logos">
        {track.map((logo, index) => {
          // Use logo_url in key to force re-render when image changes
          const key = `${logo.id}-${logo.logo_url}-${index}`;
          
          // Resolve the correct logo URL based on theme
          const logoUrl = mounted 
            ? resolveBannerLogo(logo, effectiveTheme as 'light' | 'dark' | undefined)
            : (logo.logo_url_light || logo.logo_url);

          const img = (
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-4 py-3 md:px-5 md:py-4 flex items-center justify-center w-28 h-16 md:w-32 md:h-20 lg:w-36 lg:h-24 transition-all duration-300 hover:bg-white/[0.05] hover:border-white/[0.10] hover:-translate-y-0.5">
              <img
                src={logoUrl}
                alt={logo.name || 'logo'}
                className="max-w-full max-h-full object-contain opacity-80 hover:opacity-100 transition-opacity duration-300"
                style={{
                  transform: `translateX(${parallaxX}px)`,
                  transition: 'transform 0.3s ease-out'
                }}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>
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
