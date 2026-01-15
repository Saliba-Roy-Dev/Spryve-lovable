import { useCallback, useRef } from "react";

const HEADER_OFFSET = 80; // Account for sticky header

/**
 * Hook to scroll to a filter anchor element after state updates
 * Returns a ref to attach to the anchor and a scroll function
 */
export function useScrollToFilters() {
  const anchorRef = useRef<HTMLDivElement>(null);

  const scrollToFilters = useCallback(() => {
    // Use requestAnimationFrame to ensure DOM has updated
    requestAnimationFrame(() => {
      if (anchorRef.current) {
        const anchorTop = anchorRef.current.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: Math.max(0, anchorTop - HEADER_OFFSET),
          behavior: 'smooth'
        });
      }
    });
  }, []);

  return { anchorRef, scrollToFilters };
}

export default useScrollToFilters;
