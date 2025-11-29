import { motion } from "framer-motion";
import { LucideIcon, ArrowRight } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import SparkleEffect from "./SparkleEffect";
import { Button } from "@/components/ui/button";

interface FeatureCardProps {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  detailedDescription?: string;
  isExpanded: boolean;
  isHovered: boolean;
  isFocused: boolean;
  hasExpandedSibling: boolean;
  onClick: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  className?: string;
  linkTo?: string;
  // Interactive behavior toggle
  interactive?: boolean;
  // Parallax & mouse-follow config (only used when interactive is true)
  maxTiltDegrees?: number;
  highlightIntensity?: number;
  parallaxEnabled?: boolean;
}

export default function FeatureCard({
  id,
  icon: Icon,
  title,
  description,
  detailedDescription,
  isExpanded,
  isHovered,
  isFocused,
  hasExpandedSibling,
  onClick,
  onHoverStart,
  onHoverEnd,
  className = "",
  linkTo,
  interactive = true,
  maxTiltDegrees = 4,
  highlightIntensity = 0.15,
  parallaxEnabled = true,
}: FeatureCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current || isExpanded || hasExpandedSibling || prefersReducedMotion || !parallaxEnabled) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0.5, y: 0.5 });
  };

  // Calculate tilt based on mouse position
  const getTiltStyle = () => {
    if (!interactive || isExpanded || hasExpandedSibling || prefersReducedMotion || !parallaxEnabled || !isHovered) {
      return {
        transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
        transition: 'transform 0.3s ease-out',
      };
    }

    const tiltX = (mousePosition.y - 0.5) * maxTiltDegrees * -1;
    const tiltY = (mousePosition.x - 0.5) * maxTiltDegrees;

    return {
      transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
      transition: 'transform 0.1s ease-out',
    };
  };

  // Calculate highlight position
  const getHighlightStyle = () => {
    if (!interactive) return { opacity: 0 };
    if (!isHovered && !isFocused) return { opacity: 0 };

    // For keyboard focus, show centered static highlight
    if (isFocused && !isHovered) {
      return {
        background: `radial-gradient(circle at 50% 50%, hsl(var(--primary) / ${highlightIntensity}) 0%, transparent 50%)`,
        opacity: 1,
      };
    }

    // For mouse hover, follow cursor
    const x = mousePosition.x * 100;
    const y = mousePosition.y * 100;

    return {
      background: `radial-gradient(circle at ${x}% ${y}%, hsl(var(--primary) / ${highlightIntensity}) 0%, transparent 50%)`,
      opacity: 1,
    };
  };

  return (
    <motion.div
      ref={cardRef}
      className={`${
        isExpanded 
          ? 'absolute inset-0 z-20' 
          : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'
      } p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary overflow-hidden ${className}`}
      onClick={onClick}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      tabIndex={0}
      role="button"
      aria-expanded={isExpanded}
      aria-label={`${title} card. Press Enter to expand`}
      whileHover={!hasExpandedSibling ? (interactive ? {
        scale: 1.03,
        boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
      } : {
        scale: 1.01,
        boxShadow: '0 4px 12px -4px hsl(var(--primary) / 0.15)',
      }) : {}}
      animate={{
        scale: isExpanded ? 1 : hasExpandedSibling ? 0.96 : 1,
        opacity: hasExpandedSibling && !isExpanded ? 0 : 1,
      }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      style={{
        boxShadow: isExpanded ? '0 20px 40px -10px hsl(var(--primary) / 0.4)' : undefined,
        borderColor: isFocused && !hasExpandedSibling 
          ? 'hsl(var(--primary) / 0.5)' 
          : isExpanded 
            ? 'hsl(var(--primary) / 0.6)' 
            : 'hsl(var(--border))',
        pointerEvents: hasExpandedSibling && !isExpanded ? 'none' : 'auto',
        ...getTiltStyle(),
      }}
    >
      {/* Mouse-follow highlight overlay */}
      <div 
        className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300"
        style={getHighlightStyle()}
      />
      
      <SparkleEffect active={interactive && isHovered && !hasExpandedSibling} />
      
      {/* Content wrapper with relative positioning to appear above highlight */}
      <div className="relative z-10">
        {interactive && isExpanded && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
        
        <div className="flex items-center gap-4 mb-3">
          <motion.div
            whileHover={!hasExpandedSibling ? {
              scale: [1, 1.1, 1],
              rotate: [0, -5, 5, 0],
            } : {}}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          >
            <Icon className="h-8 w-8 text-primary flex-shrink-0" aria-hidden="true" />
          </motion.div>
          <h3 className="text-xl font-semibold">{title}</h3>
        </div>
        
        <p className="text-muted-foreground text-center">{description}</p>
        
        {interactive && isExpanded && detailedDescription && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
          >
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              {detailedDescription}
            </p>
            {linkTo && (
              <Button asChild className="w-full sm:w-auto">
                <Link to={linkTo} className="flex items-center gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
