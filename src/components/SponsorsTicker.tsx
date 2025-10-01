import { Link } from 'react-router-dom';

type Item = {
  id: string;
  label: string;
  href?: string;
  externalUrl?: string;
  logo?: string;
};

const DEFAULT_ITEMS: Item[] = [
  { id: 'sp_1', label: 'Techstars', href: '/programs' },
  { id: 'sp_2', label: 'Y Combinator', href: '/programs' },
  { id: 'sp_3', label: '500 Global', href: '/programs' },
  { id: 'sp_4', label: 'Antler', href: '/programs' },
  { id: 'sp_5', label: 'Startup World Cup', href: '/programs' },
  { id: 'sp_6', label: 'Dubai Future Accelerators', href: '/programs' },
  { id: 'sp_7', label: 'Endeavor', href: '/programs' },
  { id: 'sp_8', label: 'Plug and Play', href: '/programs' },
];

export default function SponsorsTicker({
  items = DEFAULT_ITEMS,
  speed = 45,
}: {
  items?: Item[];
  speed?: number;
}) {
  const loop = [...items, ...items];

  return (
    <div className="relative mt-8 mb-8">
      <div className="overflow-hidden border rounded-2xl bg-card/40 backdrop-blur-sm">
        <div
          className="flex gap-8 animate-ticker will-change-transform py-4"
          style={{
            animationDuration: `${speed}s`,
          }}
        >
          {loop.map((it, idx) => {
            const content = (
              <div className="flex items-center gap-3 px-6 py-2 hover:bg-accent/30 rounded-xl transition-colors">
                {it.logo ? (
                  <img
                    src={it.logo}
                    alt={it.label}
                    className="h-6 w-auto object-contain opacity-90"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-sm font-medium opacity-80 whitespace-nowrap">{it.label}</span>
                )}
              </div>
            );

            return it.href ? (
              <Link key={`${it.id}-${idx}`} to={it.href} className="shrink-0">
                {content}
              </Link>
            ) : it.externalUrl ? (
              <a key={`${it.id}-${idx}`} href={it.externalUrl} className="shrink-0" target="_blank" rel="noopener noreferrer">
                {content}
              </a>
            ) : (
              <div key={`${it.id}-${idx}`} className="shrink-0">
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
