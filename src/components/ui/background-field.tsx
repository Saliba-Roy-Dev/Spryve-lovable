import { useEffect, useRef } from 'react';
import { createNoise2D } from '@/lib/noise';

type Zone = { xPct: number; yPct: number; wPct: number; hPct: number };

type Props = {
  variant?: 'hero' | 'section';
  colorPrimary?: string;
  colorSecondary?: string;
  pulseIntervalMs?: number;
  parallaxStrength?: number;
  safeZones?: Zone[];
};

export default function BackgroundField({
  variant = 'hero',
  colorPrimary,
  colorSecondary,
  pulseIntervalMs = 10000,
  parallaxStrength = 0.03,
  safeZones = [],
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const scrollYRef = useRef(0);

  useEffect(() => {
    const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    
    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
      return { w: canvas.offsetWidth, h: canvas.offsetHeight, dpr };
    };
    
    let { w, h, dpr } = updateSize();

    // Responsive density
    const getDensity = (width: number) => {
      if (width >= 1280) return 9500;
      if (width >= 768) return 5200;
      return 2000;
    };

    const noise = createNoise2D();
    const bg = '#071A2C';
    const primary = colorPrimary ?? 'rgba(0, 209, 199, 0.75)';
    const secondary = colorSecondary ?? 'rgba(127, 246, 229, 0.55)';

    let dots: { x: number; y: number; r: number; seed: number }[] = [];

    const initDots = () => {
      dots = [];
      const density = getDensity(w);
      
      // Build mask rectangles from safe zones
      const masks = safeZones.map(z => ({
        x: (z.xPct / 100) * w,
        y: (z.yPct / 100) * h,
        w: (z.wPct / 100) * w,
        h: (z.hPct / 100) * h,
      }));

      const rnd = (n = 1) => Math.random() * n;
      let attempts = 0;
      const maxAttempts = density * 10;

      while (dots.length < density && attempts < maxAttempts) {
        attempts++;
        const t = Math.random();
        const angle = t * Math.PI * 2;
        const radius = (Math.sin(t * 3) * 0.35 + 0.5) * 0.9;
        const x = (0.5 + Math.cos(angle) * radius * (0.45 + rnd(0.05))) * w;
        const y = (0.5 + Math.sin(angle) * radius * (0.35 + rnd(0.05))) * h;
        
        // Check if dot is in any safe zone
        const inSafeZone = masks.some(
          m => x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h
        );
        
        if (inSafeZone) continue;
        
        dots.push({ 
          x, 
          y, 
          r: 1 + rnd(1.2), 
          seed: Math.random() * 1000 
        });
      }
    };

    initDots();

    let t0 = performance.now();
    let lastPulse = t0;
    let pulse = 1;
    let frameCount = 0;

    const onScroll = () => {
      scrollYRef.current = window.scrollY;
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });

    const draw = (now: number) => {
      if (pausedRef.current) return;
      
      frameCount++;
      // Cap at ~30 FPS for performance
      if (frameCount % 2 !== 0) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      const dt = (now - t0) / 1000;
      t0 = now;

      // Pulse envelope (0.92 to 1.0)
      if (now - lastPulse > pulseIntervalMs) {
        lastPulse = now;
      }
      const phi = ((now - lastPulse) % pulseIntervalMs) / pulseIntervalMs;
      pulse = 0.92 + 0.08 * Math.sin(phi * Math.PI * 2);

      // Calculate parallax offset
      const parallaxY = scrollYRef.current * parallaxStrength;
      const parallaxX = scrollYRef.current * parallaxStrength * 0.5;

      // Background
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Radial vignette
      const grd = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.7
      );
      grd.addColorStop(0, 'rgba(0,0,0,0)');
      grd.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);

      // Draw dots with noise-based undulation
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const n = noise(d.x * 0.002, d.y * 0.002 + now * 0.00005 + d.seed);
        const ox = n * 6 - parallaxX;
        const oy = n * 4 - parallaxY;
        const r = d.r * pulse;

        // Every 17th dot uses secondary color for sparkle
        const useSecondary = (i % 17) === 0;
        
        ctx.beginPath();
        ctx.arc(d.x + ox, d.y + oy, r, 0, Math.PI * 2);
        ctx.fillStyle = useSecondary ? secondary : primary;
        ctx.shadowBlur = 6;
        ctx.shadowColor = useSecondary 
          ? 'rgba(127, 246, 229, 0.35)' 
          : 'rgba(0, 209, 199, 0.28)';
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animRef.current = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(() => {
      const newSize = updateSize();
      w = newSize.w;
      h = newSize.h;
      dpr = newSize.dpr;
      initDots();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      pausedRef.current = !entry.isIntersecting;
      if (!pausedRef.current && !prefersReduce && !animRef.current) {
        t0 = performance.now();
        animRef.current = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);

    if (!prefersReduce) {
      animRef.current = requestAnimationFrame(draw);
    } else {
      // Render one static frame
      draw(performance.now());
    }

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [colorPrimary, colorSecondary, pulseIntervalMs, parallaxStrength, safeZones, variant]);

  return (
    <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
