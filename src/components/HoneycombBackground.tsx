import React from "react";
import "../styles/honeycomb.css";

/**
 * Fixed, page-wide animated honeycomb background.
 * Renders once at the root and sits behind all content.
 */
export default function HoneycombBackground() {
  return <div className="honeycomb-bg" aria-hidden="true" />;
}
