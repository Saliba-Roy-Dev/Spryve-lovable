import { useBanners } from '@/hooks/useBanners';
import InfiniteLogoMarquee from './InfiniteLogoMarquee';

const TrustedPartnersBanner = () => {
  const { data: partners, isLoading, isEmpty } = useBanners({
    scope: 'public',
    type: 'partner',
    activeOnly: true,
  });

  if (isLoading || isEmpty) return null;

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
          Our Trusted Partners
        </h2>

        <InfiniteLogoMarquee logos={partners} clickBehavior="newtab" />

        {/* Bottom divider */}
        <div
          className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.08)] mt-6 md:mt-8"
          aria-hidden="true"
        />
      </div>
    </section>
  );
};

export default TrustedPartnersBanner;
