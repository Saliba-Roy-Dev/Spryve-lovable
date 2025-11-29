import { NavigateFunction } from "react-router-dom";
import { smoothScrollTo } from "./smooth-scroll";

export const LEARN_MORE_TARGET_ID = "what-we-offer";

export function goLearnMore(navigate: NavigateFunction) {
  const onHome = window.location.pathname === "/";
  const scrollToTarget = () => {
    smoothScrollTo(LEARN_MORE_TARGET_ID);
  };

  if (onHome) {
    // Scroll immediately on home
    scrollToTarget();
  } else {
    // Navigate to home with hash and scroll after mount
    navigate(`/#${LEARN_MORE_TARGET_ID}`, { replace: false });
    // Fallback: attempt scrolling shortly after navigation in case router doesn't auto-scroll
    setTimeout(scrollToTarget, 350);
  }
}

