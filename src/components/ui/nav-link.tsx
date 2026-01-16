import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { handleSmoothScroll } from "@/lib/smooth-scroll";

interface NavLinkProps {
  href: string;
  label: string;
  activeMatch?: RegExp | string[];
  className?: string;
  onClick?: () => void;
}

export function NavLink({
  href,
  label,
  activeMatch,
  className = "",
  onClick,
}: NavLinkProps) {
  const location = useLocation();
  const pathname = location.pathname;
  
  const isDirect = pathname === href;
  const isGroup =
    activeMatch instanceof RegExp
      ? activeMatch.test(pathname)
      : Array.isArray(activeMatch)
      ? activeMatch.some((p) => pathname.startsWith(p))
      : false;

  const isActive = isDirect || isGroup;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Only use smooth scroll for hash links (in-page anchors)
    // Let React Router handle regular route navigation
    if (href.startsWith('/#')) {
      handleSmoothScroll(e, href);
    }
    onClick?.();
  };

  return (
    <Link
      to={href}
      onClick={handleClick}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative inline-flex items-center h-10 px-0 text-[15px] font-medium transition-colors",
        isActive 
          ? "text-primary dark:text-accent font-semibold" 
          : "text-foreground/85 hover:text-foreground dark:text-white/85 dark:hover:text-white",
        className
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -bottom-[6px] left-0 h-[3px] rounded-full bg-[#22D3EE] transition-all duration-250 ease-out will-change-[width]",
          "shadow-[0_0_10px_rgba(34,211,238,0.75),0_0_20px_rgba(34,211,238,0.45)]",
          isActive ? "w-full" : "w-0 group-hover:w-3/5"
        )}
      />
    </Link>
  );
}
