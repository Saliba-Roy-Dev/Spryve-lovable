import React from 'react';

const HoneycombBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Purple to white gradient */}
          <linearGradient id="honeycombGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#8e44ad', stopOpacity: 0.15 }} />
            <stop offset="100%" style={{ stopColor: '#ffffff', stopOpacity: 0.05 }} />
          </linearGradient>
          
          {/* Honeycomb pattern */}
          <pattern id="honeycomb" x="0" y="0" width="56" height="100" patternUnits="userSpaceOnUse">
            {/* Single hexagon */}
            <polygon 
              points="28,7 42,16 42,34 28,43 14,34 14,16" 
              fill="url(#honeycombGradient)" 
              stroke="hsl(var(--primary))"
              strokeWidth="0.5"
              strokeOpacity="0.1"
            />
            {/* Offset hexagon for seamless tiling */}
            <polygon 
              points="0,50 14,59 14,77 0,86 -14,77 -14,59" 
              fill="url(#honeycombGradient)" 
              stroke="hsl(var(--primary))"
              strokeWidth="0.5"
              strokeOpacity="0.1"
            />
            <polygon 
              points="56,50 70,59 70,77 56,86 42,77 42,59" 
              fill="url(#honeycombGradient)" 
              stroke="hsl(var(--primary))"
              strokeWidth="0.5"
              strokeOpacity="0.1"
            />
          </pattern>
        </defs>
        
        {/* Apply pattern to full background */}
        <rect width="100%" height="100%" fill="url(#honeycomb)" />
      </svg>
    </div>
  );
};

export default HoneycombBackground;
