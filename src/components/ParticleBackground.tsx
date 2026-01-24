import { useEffect, useRef, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  color: string;
}

interface ParticleBackgroundProps {
  particleCount?: number;
  maxDistance?: number;
  mouseInfluence?: number;
}

export default function ParticleBackground({
  particleCount = 50,
  maxDistance = 150,
  mouseInfluence = 80,
}: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number>();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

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

  // Defer visibility to after initial render
  useEffect(() => {
    if (prefersReducedMotion) return;
    
    // Use requestIdleCallback for non-critical animation start
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => setIsVisible(true), { timeout: 1500 });
      return () => cancelIdleCallback(id);
    } else {
      const timer = setTimeout(() => setIsVisible(true), 500);
      return () => clearTimeout(timer);
    }
  }, [prefersReducedMotion]);

  // Memoized animation with reduced calculations
  const animate = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const particles = particlesRef.current;
    const mouse = mouseRef.current;
    const now = Date.now();

    for (let i = 0; i < particles.length; i++) {
      const particle = particles[i];
      
      // Calculate distance from mouse
      const dx = mouse.x - particle.x;
      const dy = mouse.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Mouse influence on particles
      if (distance < mouseInfluence) {
        const force = (mouseInfluence - distance) / mouseInfluence;
        const angle = Math.atan2(dy, dx);
        particle.vx -= Math.cos(angle) * force * 0.2;
        particle.vy -= Math.sin(angle) * force * 0.2;
      }

      // Return to base position with spring effect
      const returnForceX = (particle.baseX - particle.x) * 0.01;
      const returnForceY = (particle.baseY - particle.y) * 0.01;
      particle.vx += returnForceX;
      particle.vy += returnForceY;

      // Apply velocity with damping
      particle.vx *= 0.95;
      particle.vy *= 0.95;
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Slow drift - simplified calculation
      const drift = now * 0.0001;
      particle.baseX += Math.sin(drift + particle.y * 0.01) * 0.1;
      particle.baseY += Math.cos(drift + particle.x * 0.01) * 0.1;

      // Wrap around edges
      if (particle.baseX < 0) particle.baseX = canvas.width;
      if (particle.baseX > canvas.width) particle.baseX = 0;
      if (particle.baseY < 0) particle.baseY = canvas.height;
      if (particle.baseY > canvas.height) particle.baseY = 0;

      // Draw particle
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fillStyle = particle.color.replace(')', ` / ${particle.opacity})`);
      ctx.fill();

      // Draw connections - only check particles ahead to avoid duplicates
      for (let j = i + 1; j < particles.length; j++) {
        const other = particles[j];
        const cdx = particle.x - other.x;
        const cdy = particle.y - other.y;
        const dist = Math.sqrt(cdx * cdx + cdy * cdy);

        if (dist < maxDistance) {
          const opacity = (1 - dist / maxDistance) * 0.3;
          ctx.beginPath();
          ctx.strokeStyle = particle.color.replace(')', ` / ${opacity})`);
          ctx.lineWidth = 1;
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(() => animate(ctx, canvas));
  }, [maxDistance, mouseInfluence]);

  useEffect(() => {
    if (prefersReducedMotion || !isVisible) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    // Initialize particles
    const initParticles = () => {
      particlesRef.current = [];
      
      // Get CSS variable for primary color
      const primaryColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim();

      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        
        particlesRef.current.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 2 + 1,
          opacity: Math.random() * 0.4 + 0.3,
          color: `hsl(${primaryColor})`,
        });
      }
    };

    // Handle mouse movement with passive listener
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    
    // Start animation
    animate(ctx, canvas);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [particleCount, prefersReducedMotion, isVisible, animate]);

  if (prefersReducedMotion || !isVisible) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
      aria-hidden="true"
    />
  );
}