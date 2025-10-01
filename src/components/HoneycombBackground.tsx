import React from "react";
import clsx from "clsx";

type Props = { className?: string };

export default function HoneycombBackground({ className }: Props) {
  return (
    <div className={clsx("absolute inset-0 -z-10 pointer-events-none", className)}>
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* subtle purple gradient */}
          <linearGradient id="hc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8e44ad" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>

          {/* tile math for seamless hex grid */}
          <pattern id="hc-pattern" width="48" height="41.568" patternUnits="userSpaceOnUse">
            {/* top hex */}
            <polygon
              points="24,0 44,12 44,30 24,41.568 4,30 4,12"
              fill="url(#hc-grad)"
              stroke="currentColor"
              strokeWidth="0.5"
              opacity="0.55"
            />
            {/* offset hex to tile */}
            <polygon
              points="0,20.784 20,32.784 20,50.784 0,62.352 -20,50.784 -20,32.784"
              transform="translate(24,-20.784)"
              fill="url(#hc-grad)"
              stroke="currentColor"
              strokeWidth="0.5"
              opacity="0.55"
            />
          </pattern>

          <filter id="hc-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.15" />
          </filter>
        </defs>

        {/* slow, gentle pulse */}
        <g style={{ transformOrigin: "50% 50%" }} filter="url(#hc-blur)">
          <rect width="100%" height="100%" fill="url(#hc-pattern)">
            <animateTransform
              attributeName="transform"
              type="scale"
              values="1;1.02;1"
              dur="16s"
              repeatCount="indefinite"
            />
          </rect>
        </g>
      </svg>
    </div>
  );
}
