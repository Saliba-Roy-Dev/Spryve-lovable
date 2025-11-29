import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { smoothScrollTo } from "@/lib/smooth-scroll";

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // If navigating to an anchor/hash, try to scroll to it
    if (hash) {
      // Allow DOM to paint first
      requestAnimationFrame(() => {
        const targetId = hash.substring(1); // Remove '#'
        smoothScrollTo(targetId);
      });
      return;
    }

    // No hash → always go to top
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}
