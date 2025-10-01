import React from 'react';

const HoneycombBackground = () => {
  // Generate random positions for hexagon clusters distributed across viewport
  const clusters = [
    { x: '8%', y: '12%', count: 8, rotation: 0 },
    { x: '88%', y: '18%', count: 6, rotation: 30 },
    { x: '15%', y: '35%', count: 7, rotation: 15 },
    { x: '78%', y: '48%', count: 9, rotation: -20 },
    { x: '25%', y: '65%', count: 6, rotation: 25 },
    { x: '85%', y: '78%', count: 8, rotation: -15 },
    { x: '45%', y: '88%', count: 7, rotation: 10 },
    { x: '92%', y: '58%', count: 5, rotation: 40 },
    { x: '5%', y: '92%', count: 6, rotation: -25 },
    { x: '55%', y: '25%', count: 7, rotation: -10 },
    { x: '35%', y: '55%', count: 6, rotation: 20 },
    { x: '65%', y: '8%', count: 8, rotation: -30 },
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
            transform={`translate(${cluster.x}, ${cluster.y})`}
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
                  transform={`translate(${offsetX}, ${offsetY}) 
                             rotate(${cluster.rotation}) 
                             scale(0.${5 + (hexIndex % 4)})`}
                  fill={isAccent ? "url(#hexGradient1)" : "url(#hexGradient2)"}
                  stroke="hsl(231 98% 65%)"
                  strokeWidth="1"
                  strokeOpacity="0.1"
                  filter={isAccent ? "url(#hexGlow)" : undefined}
                  className="honeycomb-hex"
                  style={{
                    transformOrigin: 'center',
                  }}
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
