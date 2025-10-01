import React from 'react';

const HoneycombBackground = () => {
  // Generate more hexagon clusters - denser on right side for encasing effect
  const clusters = [
    { x: 8, y: 12, count: 8, rotation: 0 },
    { x: 88, y: 18, count: 9, rotation: 30 },
    { x: 15, y: 35, count: 7, rotation: 15 },
    { x: 78, y: 48, count: 10, rotation: -20 },
    { x: 25, y: 65, count: 6, rotation: 25 },
    { x: 85, y: 78, count: 9, rotation: -15 },
    { x: 45, y: 88, count: 7, rotation: 10 },
    { x: 92, y: 58, count: 8, rotation: 40 },
    { x: 5, y: 92, count: 6, rotation: -25 },
    { x: 55, y: 25, count: 7, rotation: -10 },
    { x: 35, y: 55, count: 6, rotation: 20 },
    { x: 65, y: 8, count: 8, rotation: -30 },
    { x: 50, y: 5, count: 7, rotation: 15 },
    { x: 20, y: 20, count: 6, rotation: -15 },
    { x: 70, y: 30, count: 8, rotation: 25 },
    { x: 10, y: 50, count: 7, rotation: -5 },
    { x: 90, y: 40, count: 8, rotation: 35 },
    { x: 40, y: 70, count: 8, rotation: -20 },
    { x: 60, y: 85, count: 7, rotation: 10 },
    { x: 30, y: 10, count: 6, rotation: -25 },
    { x: 75, y: 65, count: 9, rotation: 5 },
    { x: 12, y: 80, count: 6, rotation: 30 },
    // Additional right-side clusters for encasing effect
    { x: 82, y: 25, count: 10, rotation: 20 },
    { x: 93, y: 35, count: 8, rotation: -15 },
    { x: 87, y: 52, count: 9, rotation: 10 },
    { x: 94, y: 68, count: 8, rotation: -25 },
    { x: 80, y: 85, count: 9, rotation: 30 },
    { x: 89, y: 12, count: 7, rotation: 15 },
    { x: 95, y: 45, count: 8, rotation: -10 },
    { x: 84, y: 60, count: 9, rotation: 25 },
    { x: 91, y: 75, count: 8, rotation: -20 },
    { x: 86, y: 90, count: 7, rotation: 5 },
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
            <stop offset="0%" stopColor="hsl(231 98% 65%)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="hsl(234 89% 74%)" stopOpacity="0.08" />
          </linearGradient>
          
          <linearGradient id="hexGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(234 89% 74%)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="hsl(231 98% 65%)" stopOpacity="0.06" />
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
        {clusters.map((cluster, clusterIndex) => (
          <g
            key={clusterIndex}
            className="honeycomb-cluster"
            style={{
              animationDelay: `${clusterIndex * 0.8}s`,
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
                  strokeOpacity="0.1"
                  filter={isAccent ? "url(#hexGlow)" : undefined}
                  className="honeycomb-hex"
                />
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
};

export default HoneycombBackground;
