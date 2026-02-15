import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * Resolve a Lucide icon by string name.
 * Handles: PascalCase ("ArrowRight"), kebab-case ("arrow-right"),
 * camelCase ("arrowRight"), lowercase ("arrowright"), underscores ("arrow_right").
 * Falls back to Sparkles if not found.
 */
export function getLucideIcon(iconName: string): LucideIcon {
  const icons = LucideIcons as Record<string, unknown>;

  if (!iconName || typeof iconName !== "string") return LucideIcons.Sparkles;

  const trimmed = iconName.trim();
  if (!trimmed) return LucideIcons.Sparkles;

  // 1. Direct match (PascalCase)
  if (icons[trimmed] && isValidIcon(icons[trimmed])) {
    return icons[trimmed] as LucideIcon;
  }

  // 2. Convert to PascalCase from kebab/snake/camel/lowercase
  const pascal = toPascalCase(trimmed);
  if (icons[pascal] && isValidIcon(icons[pascal])) {
    return icons[pascal] as LucideIcon;
  }

  // 3. Case-insensitive search (slower, last resort)
  const lowerTarget = pascal.toLowerCase();
  for (const key of Object.keys(icons)) {
    if (key.toLowerCase() === lowerTarget && isValidIcon(icons[key])) {
      return icons[key] as LucideIcon;
    }
  }

  return LucideIcons.Sparkles;
}

function toPascalCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
    .replace(/^(.)/, (_, c) => c.toUpperCase());
}

function isValidIcon(value: unknown): boolean {
  return typeof value === "object" && value !== null && "$$typeof" in (value as any);
}
