import React from "react";
import "../styles/honeycomb-section.css";

/**
 * Section-scoped honeycomb background.
 * Place <HoneycombSection variant="grid" /> or "corner" inside any section
 * that has position:relative (we'll ensure the wrapper does).
 */
export default function HoneycombSection({
  variant = "corner",
  className = "",
  style,
}: {
  variant?: "grid" | "corner";
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`hx-wrap ${className}`} aria-hidden="true" style={style}>
      <div className={`hx-layer ${variant === "grid" ? "hx-grid" : "hx-corner"}`} />
    </div>
  );
}
