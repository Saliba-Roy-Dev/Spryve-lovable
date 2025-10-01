import React from 'react';

const HoneycombBackground = () => {
  // Honeycomb tessellation parameters
  const hexSize = 30; // Size of each hexagon
  const hexWidth = hexSize * 2;
  const hexHeight = Math.sqrt(3) * hexSize;
  
  // Create honeycomb pattern for left edge
  const createEdgePattern = (startX: number, startY: number, rows: number, cols: number, side: 'left' | 'right') => {
    const hexagons = [];
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = startX + col * hexWidth * 0.75;
        const y = startY + row * hexHeight + (col % 2 ? hexHeight / 2 : 0);
        hexagons.push({ x, y, side, row, col });
      }
    }
    
    return hexagons;
  };

  // Create honeycomb clusters around edges
  const leftEdgeHexagons = [
    ...createEdgePattern(-20, 50, 10, 3, 'left'),
    ...createEdgePattern(-20, 600, 7, 3, 'left'),
  ];
  
  const rightEdgeHexagons = [
    ...createEdgePattern(92, 50, 10, 3, 'right'),
    ...createEdgePattern(92, 600, 7, 3, 'right'),
  ];
  
  const topEdgeHexagons = createEdgePattern(30, -30, 3, 7, 'right');
  const bottomEdgeHexagons = createEdgePattern(30, 95, 3, 7, 'left');
  
  const allHexagons = [
    ...leftEdgeHexagons,
    ...rightEdgeHexagons,
    ...topEdgeHexagons,
    ...bottomEdgeHexagons,
  ];

  // Create hexagon path
  const createHexagonPath = (cx: number, cy: number, size: number) => {
    const points = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const x = cx + size * Math.cos(angle);
      const y = cy + size * Math.sin(angle);
      points.push(`${x},${y}`);
    }
    return `M ${points.join(' L ')} Z`;
  };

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
            <stop offset="0%" stopColor="hsl(231 98% 65%)" stopOpacity="0.084" />
            <stop offset="100%" stopColor="hsl(234 89% 74%)" stopOpacity="0.053" />
          </linearGradient>
          
          <linearGradient id="hexGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(234 89% 74%)" stopOpacity="0.063" />
            <stop offset="100%" stopColor="hsl(231 98% 65%)" stopOpacity="0.042" />
          </linearGradient>

          {/* Glow filter for accent hexagons */}
          <filter id="hexGlow">
            <feGaussianBlur stdDeviation="0.1" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Render connected honeycomb hexagons */}
        {allHexagons.map((hex, index) => {
          const baseDelay = hex.side === 'right' ? 0 : 5;
          const staggerDelay = index * 0.05;
          const isAccent = (hex.row + hex.col) % 3 === 0;
          
          return (
            <path
              key={index}
              d={createHexagonPath(hex.x, hex.y, 1.2)}
              fill={isAccent ? "url(#hexGradient1)" : "url(#hexGradient2)"}
              stroke="hsl(231 98% 65%)"
              strokeWidth="0.03"
              strokeOpacity="0.084"
              filter={isAccent ? "url(#hexGlow)" : undefined}
              className="honeycomb-hex"
              style={{
                animationDelay: `${baseDelay + staggerDelay}s`,
              }}
            />
          );
        })}
      </svg>
    </div>
  );
};

export default HoneycombBackground;
