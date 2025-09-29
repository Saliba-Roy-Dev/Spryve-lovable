import React from "react";

type Props = {
  variant?: "grid" | "corner";
  className?: string;
  opacity?: number;
  color?: string;
};

export default function HoneycombLayer({
  variant = "grid",
  className = "",
  opacity = 0.25,
  color = "#8b5cf6",
}: Props) {
  const common = `pointer-events-none absolute inset-0 -z-10`;
  
  if (variant === "corner") {
    return (
      <svg
        className={`${common} ${className} hx-pulse`}
        aria-hidden="true"
        viewBox="0 0 420 360"
        preserveAspectRatio="xMinYMin slice"
        style={{ opacity, color }}
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.9">
          <polygon points="60,10 110,38 110,94 60,122 10,94 10,38" />
          <polygon points="165,10 215,38 215,94 165,122 115,94 115,38" />
          <polygon points="270,10 320,38 320,94 270,122 220,94 220,38" />
          <polygon points="112,94 162,122 162,178 112,206 62,178 62,122" />
          <polygon points="217,94 267,122 267,178 217,206 167,178 167,122" />
          <polygon points="322,94 372,122 372,178 322,206 272,178 272,122" />
          <polygon points="165,178 215,206 215,262 165,290 115,262 115,206" />
        </g>
        <g fill="currentColor" fillOpacity="0.85">
          <circle cx="112" cy="94" r="3" />
          <circle cx="165" cy="10" r="3" />
          <circle cx="270" cy="10" r="3" />
          <circle cx="322" cy="94" r="3" />
          <circle cx="165" cy="178" r="3" />
        </g>
      </svg>
    );
  }

  // Grid (tiled) variant using a <pattern> that covers the section
  return (
    <svg
      className={`${common} ${className} hx-pulse`}
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ opacity, color }}
    >
      <defs>
        <pattern id="hx-tiles" width="24" height="20.8" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.9">
            <polygon points="8,0 16,4.6 16,13.8 8,18.4 0,13.8 0,4.6" />
            <polygon transform="translate(12,10.4)" points="8,0 16,4.6 16,13.8 8,18.4 0,13.8 0,4.6" />
          </g>
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="100%" fill="url(#hx-tiles)" />
    </svg>
  );
}
