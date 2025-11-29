import { useLocation } from 'react-router-dom';

export function PageTransition({ children }: { children: React.ReactNode }) {
  // Keep this component as a simple, non-animating wrapper so it
  // cannot interfere with navigation in any way.
  // We still consume useLocation to allow future visual-only hooks
  // without affecting routing behavior.
  useLocation();

  return <>{children}</>;
}
