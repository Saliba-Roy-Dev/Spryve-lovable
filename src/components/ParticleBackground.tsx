import { useEffect, useRef, useState } from 'react';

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
  pulseOffset: number;
  baseRadius: number;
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

  // Get color for particle based on Y position
  const getColorForPosition = (y: number, canvasHeight: number): string => {
    const position = y / canvasHeight;
    
    // Define color zones (using HSL for smooth transitions)
    if (position < 0.25) {
      // Top section - primary color
      return 'hsl(var(--primary))';
    } else if (position < 0.5) {
      // Upper-middle - accent color
      return 'hsl(var(--accent))';
    } else if (position < 0.75) {
      // Lower-middle - primary glow
      return 'hsl(var(--primary-glow))';
    } else {
      // Bottom section - blend back to primary
      return 'hsl(var(--primary))';
    }
  };

  useEffect(() => {
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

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

      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const baseRadius = Math.random() * 2 + 1;
        
        particlesRef.current.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: baseRadius,
          baseRadius,
          opacity: Math.random() * 0.4 + 0.3,
          color: getColorForPosition(y, canvas.height),
          pulseOffset: Math.random() * Math.PI * 2,
        });
      }
    };

    // Handle mouse movement
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: e.clientX,
        y: e.clientY,
      };
    };

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const time = Date.now() * 0.001; // Time in seconds

      particlesRef.current.forEach((particle) => {
        // Calculate distance from mouse
        const dx = mouseRef.current.x - particle.x;
        const dy = mouseRef.current.y - particle.y;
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

        // Slow drift
        particle.baseX += Math.sin(Date.now() * 0.0001 + particle.y * 0.01) * 0.1;
        particle.baseY += Math.cos(Date.now() * 0.0001 + particle.x * 0.01) * 0.1;

        // Wrap around edges
        if (particle.baseX < 0) particle.baseX = canvas.width;
        if (particle.baseX > canvas.width) particle.baseX = 0;
        if (particle.baseY < 0) particle.baseY = canvas.height;
        if (particle.baseY > canvas.height) particle.baseY = 0;

        // Update color based on position
        particle.color = getColorForPosition(particle.y, canvas.height);

        // Pulse animation
        const pulseScale = 1 + Math.sin(time * 2 + particle.pulseOffset) * 0.15;
        particle.radius = particle.baseRadius * pulseScale;

        // Calculate glow based on mouse proximity
        const glowIntensity = distance < mouseInfluence * 1.5 
          ? Math.max(0, 1 - distance / (mouseInfluence * 1.5)) 
          : 0;

        // Draw particle with glow
        if (glowIntensity > 0.1) {
          const gradient = ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, particle.radius * (2 + glowIntensity * 3)
          );
          gradient.addColorStop(0, particle.color.replace(')', ` / ${particle.opacity})`));
          gradient.addColorStop(0.4, particle.color.replace(')', ` / ${particle.opacity * 0.5})`));
          gradient.addColorStop(1, particle.color.replace(')', ` / 0)`));
          
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.radius * (2 + glowIntensity * 3), 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }

        // Draw main particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = particle.color.replace(')', ` / ${particle.opacity})`);
        ctx.fill();

        // Draw connections to nearby particles
        particlesRef.current.forEach((otherParticle) => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const opacity = (1 - dist / maxDistance) * 0.3;
            ctx.beginPath();
            ctx.strokeStyle = particle.color.replace(')', ` / ${opacity})`);
            ctx.lineWidth = 1;
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.stroke();
          }
        });
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [particleCount, maxDistance, mouseInfluence, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  );
}
