import { motion, Variants } from 'framer-motion';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { useState, useEffect } from 'react';

type AnimationType = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'scale' | 'blur';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  animation?: AnimationType;
  staggerChildren?: number;
  once?: boolean;
  /** Defer animation until after initial render for performance */
  deferAnimation?: boolean;
}

const getVariants = (animation: AnimationType): Variants => {
  const variants: Record<AnimationType, Variants> = {
    'fade-up': {
      hidden: { opacity: 0, y: 40 },
      visible: { opacity: 1, y: 0 },
    },
    'fade-down': {
      hidden: { opacity: 0, y: -40 },
      visible: { opacity: 1, y: 0 },
    },
    'fade-left': {
      hidden: { opacity: 0, x: -40 },
      visible: { opacity: 1, x: 0 },
    },
    'fade-right': {
      hidden: { opacity: 0, x: 40 },
      visible: { opacity: 1, x: 0 },
    },
    'scale': {
      hidden: { opacity: 0, scale: 0.9 },
      visible: { opacity: 1, scale: 1 },
    },
    'blur': {
      hidden: { opacity: 0, filter: 'blur(10px)' },
      visible: { opacity: 1, filter: 'blur(0px)' },
    },
  };
  return variants[animation];
};

export function AnimatedSection({ 
  children, 
  className = '', 
  delay = 0,
  duration = 0.7,
  animation = 'fade-up',
  staggerChildren = 0,
  once = true,
  deferAnimation = false,
}: AnimatedSectionProps) {
  const { ref, isVisible } = useIntersectionObserver({
    threshold: 0.1,
    triggerOnce: once,
  });
  
  // Defer animations until after initial paint for performance
  const [canAnimate, setCanAnimate] = useState(!deferAnimation);
  
  useEffect(() => {
    if (deferAnimation && !canAnimate) {
      // Use requestIdleCallback for deferred animations
      if ('requestIdleCallback' in window) {
        const id = requestIdleCallback(() => setCanAnimate(true), { timeout: 500 });
        return () => cancelIdleCallback(id);
      } else {
        const timer = setTimeout(() => setCanAnimate(true), 100);
        return () => clearTimeout(timer);
      }
    }
  }, [deferAnimation, canAnimate]);

  const variants = getVariants(animation);
  
  const containerVariants: Variants = {
    hidden: variants.hidden,
    visible: {
      ...variants.visible,
      transition: {
        duration,
        delay,
        ease: [0.22, 0.61, 0.36, 1],
        staggerChildren: staggerChildren > 0 ? staggerChildren : undefined,
      },
    },
  };

  // If animations are deferred and not ready, render without animation
  if (!canAnimate) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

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
            duration: 0.5,
            ease: [0.22, 0.61, 0.36, 1],
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}