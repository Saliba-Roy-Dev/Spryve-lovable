import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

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

  return (
    <Link
      to={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative inline-flex items-center h-10 px-0 text-[15px] font-medium transition-colors",
        isActive 
          ? "text-primary" 
          : "text-muted-foreground hover:text-foreground",
        className
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -bottom-1 left-0 h-[2px] rounded-full bg-primary transition-all duration-200 ease-out",
          "shadow-[0_0_8px_rgba(99,102,241,0.6)]",
          isActive ? "w-full" : "w-0 group-hover:w-3/5"
        )}
      />
    </Link>
  );
}
