import React from 'react';

const HoneycombBackground = () => {
  // Fewer hexagon clusters positioned around edges only
  const clusters = [
    // Left edge
    { x: 5, y: 15, count: 6, rotation: 0, side: 'left' },
    { x: 8, y: 45, count: 7, rotation: 15, side: 'left' },
    { x: 6, y: 75, count: 6, rotation: -20, side: 'left' },
    { x: 10, y: 30, count: 5, rotation: 25, side: 'left' },
    { x: 7, y: 60, count: 6, rotation: -10, side: 'left' },
    
    // Right edge
    { x: 92, y: 20, count: 7, rotation: 30, side: 'right' },
    { x: 88, y: 50, count: 8, rotation: -15, side: 'right' },
    { x: 94, y: 80, count: 6, rotation: 20, side: 'right' },
    { x: 90, y: 35, count: 7, rotation: -25, side: 'right' },
    { x: 91, y: 65, count: 6, rotation: 10, side: 'right' },
    
    // Top edge
    { x: 30, y: 5, count: 5, rotation: 15, side: 'right' },
    { x: 60, y: 7, count: 6, rotation: -10, side: 'right' },
    
    // Bottom edge
    { x: 40, y: 93, count: 5, rotation: 20, side: 'left' },
    { x: 70, y: 95, count: 6, rotation: -15, side: 'right' },
  ];

  // Hexagon path for SVG
  const hexagonPath = "M30 0 L60 15 L60 45 L30 60 L0 45 L0 15 Z";

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Gradient for hexagons */}
          <linearGradient id="hexGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(231 98% 65%)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="hsl(234 89% 74%)" stopOpacity="0.05" />
          </linearGradient>
          
          <linearGradient id="hexGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(234 89% 74%)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="hsl(231 98% 65%)" stopOpacity="0.04" />
          </linearGradient>

          {/* Glow filter for accent hexagons */}
          <filter id="hexGlow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Render hexagon clusters */}
        {clusters.map((cluster, clusterIndex) => {
          // Calculate delay: right side animates first (0s), left side animates later
          const baseDelay = cluster.side === 'right' ? 0 : 5;
          const staggerDelay = clusterIndex * 0.3;
          
          return (
            <g
              key={clusterIndex}
              className="honeycomb-cluster"
              style={{
                animationDelay: `${baseDelay + staggerDelay}s`,
              }}
            >
              {Array.from({ length: cluster.count }).map((_, hexIndex) => {
                const angle = (hexIndex / cluster.count) * 360;
                const radius = 0.4 + (hexIndex % 3) * 0.25;
                const offsetX = Math.cos((angle * Math.PI) / 180) * radius;
                const offsetY = Math.sin((angle * Math.PI) / 180) * radius;
                const isAccent = hexIndex % 4 === 0;
                const scale = 0.05 + (hexIndex % 4) * 0.01;
                
                return (
                  <path
                    key={hexIndex}
                    d={hexagonPath}
                    transform={`translate(${cluster.x + offsetX}, ${cluster.y + offsetY}) 
                               rotate(${cluster.rotation}) 
                               scale(${scale})`}
                    fill={isAccent ? "url(#hexGradient1)" : "url(#hexGradient2)"}
                    stroke="hsl(231 98% 65%)"
                    strokeWidth="0.05"
                    strokeOpacity="0.08"
                    filter={isAccent ? "url(#hexGlow)" : undefined}
                    className="honeycomb-hex"
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default HoneycombBackground;
