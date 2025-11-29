import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import SparkleEffect from "./SparkleEffect";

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
}: FeatureCardProps) {
  return (
    <motion.div
      className={`${
        isExpanded 
          ? 'absolute inset-0 z-20' 
          : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'
      } p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary ${className}`}
      onClick={onClick}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      tabIndex={0}
      role="button"
      aria-expanded={isExpanded}
      aria-label={`${title} card. Press Enter to expand`}
      whileHover={!hasExpandedSibling ? {
        scale: 1.03,
        boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
      } : {}}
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
      }}
    >
      <SparkleEffect active={isHovered && !hasExpandedSibling} />
      
      {isExpanded && (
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
      
      {isExpanded && detailedDescription && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
        >
          <p className="text-muted-foreground text-sm leading-relaxed">
            {detailedDescription}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
