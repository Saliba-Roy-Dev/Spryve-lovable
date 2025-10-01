import React from 'react';

const HoneycombBackground = () => {
  // Generate random positions for hexagon clusters
  const clusters = [
    { x: 5, y: 10, count: 8, rotation: 0 },
    { x: 85, y: 15, count: 6, rotation: 30 },
    { x: 15, y: 40, count: 7, rotation: 15 },
    { x: 75, y: 45, count: 9, rotation: -20 },
    { x: 10, y: 70, count: 6, rotation: 25 },
    { x: 80, y: 75, count: 8, rotation: -15 },
    { x: 40, y: 85, count: 7, rotation: 10 },
    { x: 92, y: 55, count: 5, rotation: 40 },
    { x: 3, y: 90, count: 6, rotation: -25 },
  ];

  // Hexagon path for SVG
  const hexagonPath = "M30 0 L60 15 L60 45 L30 60 L0 45 L0 15 Z";

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Gradient for hexagons */}
          <linearGradient id="hexGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(231 98% 65%)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="hsl(234 89% 74%)" stopOpacity="0.15" />
          </linearGradient>
          
          <linearGradient id="hexGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(234 89% 74%)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="hsl(231 98% 65%)" stopOpacity="0.1" />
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
              animationDelay: `${clusterIndex * 1.2}s`,
            }}
          >
            {Array.from({ length: cluster.count }).map((_, hexIndex) => {
              const angle = (hexIndex / cluster.count) * 360;
              const radius = 40 + (hexIndex % 3) * 25;
              const offsetX = Math.cos((angle * Math.PI) / 180) * radius;
              const offsetY = Math.sin((angle * Math.PI) / 180) * radius;
              const isAccent = hexIndex % 4 === 0;
              
              return (
                <path
                  key={hexIndex}
                  d={hexagonPath}
                  transform={`translate(${cluster.x}%, ${cluster.y}%) 
                             translate(${offsetX}, ${offsetY}) 
                             rotate(${cluster.rotation}) 
                             scale(0.${5 + (hexIndex % 4)})`}
                  fill={isAccent ? "url(#hexGradient1)" : "url(#hexGradient2)"}
                  stroke="hsl(231 98% 65%)"
                  strokeWidth="1"
                  strokeOpacity="0.2"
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
