import { motion, Variants } from 'framer-motion';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

type AnimationType = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'scale' | 'blur';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  animation?: AnimationType;
  staggerChildren?: number;
  once?: boolean;
}

const getVariants = (animation: AnimationType): Variants => {
  const variants: Record<AnimationType, Variants> = {
    'fade-up': {
      hidden: { opacity: 0, y: 30 },
      visible: { opacity: 1, y: 0 },
    },
    'fade-down': {
      hidden: { opacity: 0, y: -30 },
      visible: { opacity: 1, y: 0 },
    },
    'fade-left': {
      hidden: { opacity: 0, x: -30 },
      visible: { opacity: 1, x: 0 },
    },
    'fade-right': {
      hidden: { opacity: 0, x: 30 },
      visible: { opacity: 1, x: 0 },
    },
    'scale': {
      hidden: { opacity: 0, scale: 0.95 },
      visible: { opacity: 1, scale: 1 },
    },
    'blur': {
      hidden: { opacity: 0, filter: 'blur(8px)' },
      visible: { opacity: 1, filter: 'blur(0px)' },
    },
  };
  return variants[animation];
};

export function AnimatedSection({ 
  children, 
  className = '', 
  delay = 0,
  duration = 0.6,
  animation = 'fade-up',
  staggerChildren = 0,
  once = true,
}: AnimatedSectionProps) {
  const { ref, isVisible } = useIntersectionObserver({
    threshold: 0.1,
    triggerOnce: once,
  });

  const variants = getVariants(animation);
  
  const containerVariants: Variants = {
    hidden: variants.hidden,
    visible: {
      ...variants.visible,
      transition: {
        duration,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
        staggerChildren: staggerChildren > 0 ? staggerChildren : undefined,
      },
    },
  };

  // Always animate to visible - the intersection observer now checks initial visibility
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      variants={containerVariants}
    >
      {children}
    </motion.div>
  );
}

// Child component for staggered animations
interface AnimatedChildProps {
  children: React.ReactNode;
  className?: string;
  animation?: AnimationType;
}

export function AnimatedChild({ 
  children, 
  className = '',
  animation = 'fade-up',
}: AnimatedChildProps) {
  const variants = getVariants(animation);
  
  return (
    <motion.div
      className={className}
      variants={{
        hidden: variants.hidden,
        visible: {
          ...variants.visible,
          transition: {
            duration: 0.4,
            ease: [0.25, 0.46, 0.45, 0.94],
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}