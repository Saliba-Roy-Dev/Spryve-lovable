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
    const ctx = canvas.getContext('2d', { alpha: true })!;
    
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
    const primary = colorPrimary ?? 'rgba(0, 209, 199, 0.8)';
    const secondary = colorSecondary ?? 'rgba(127, 246, 229, 0.6)';
    
    // Padding to keep dots near edges
    const PADDING = { top: 10, right: 8, bottom: 12, left: 8 }; // percentages
    
    // Bezier curve helper
    const bezier = (p0: {x: number, y: number}, p1: {x: number, y: number}, p2: {x: number, y: number}, p3: {x: number, y: number}, t: number) => {
      const u = 1 - t;
      return {
        x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x,
        y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y,
      };
    };

    let dots: { x: number; y: number; r: number; seed: number }[] = [];

    const initDots = () => {
      dots = [];
      const density = getDensity(w);
      const W = w;
      const H = h;
      
      // Convert padding % to pixels
      const pad = {
        t: (PADDING.top / 100) * H,
        r: (PADDING.right / 100) * W,
        b: (PADDING.bottom / 100) * H,
        l: (PADDING.left / 100) * W,
      };
      
      // Build mask rectangles from safe zones
      const masks = safeZones.map(z => ({
        x: (z.xPct / 100) * W,
        y: (z.yPct / 100) * H,
        w: (z.wPct / 100) * W,
        h: (z.hPct / 100) * H,
      }));

      const rnd = (n = 1) => Math.random() * n;
      
      // Define edge ribbon paths using Bezier curves
      const paths = [
        // Top ribbon
        [
          { x: pad.l, y: pad.t + 20 },
          { x: W * 0.33, y: pad.t + 10 },
          { x: W * 0.66, y: pad.t + 30 },
          { x: W - pad.r, y: pad.t + 18 }
        ],
        // Bottom ribbon
        [
          { x: pad.l, y: H - pad.b - 22 },
          { x: W * 0.33, y: H - pad.b - 34 },
          { x: W * 0.66, y: H - pad.b - 18 },
          { x: W - pad.r, y: H - pad.b - 26 }
        ],
        // Left side ribbon (desktop only)
        ...(W >= 768 ? [[
          { x: pad.l + 15, y: pad.t + 60 },
          { x: pad.l + 25, y: H * 0.33 },
          { x: pad.l + 18, y: H * 0.66 },
          { x: pad.l + 22, y: H - pad.b - 60 }
        ]] : []),
        // Right side ribbon (desktop only)
        ...(W >= 768 ? [[
          { x: W - pad.r - 15, y: pad.t + 70 },
          { x: W - pad.r - 22, y: H * 0.33 },
          { x: W - pad.r - 28, y: H * 0.66 },
          { x: W - pad.r - 18, y: H - pad.b - 70 }
        ]] : []),
      ];
      
      const dotsPerPath = Math.floor(density / paths.length);
      
      // Generate dots along each path
      paths.forEach(pathPoints => {
        if (pathPoints.length < 4) return;
        
        const [p0, p1, p2, p3] = pathPoints;
        
        for (let i = 0; i < dotsPerPath; i++) {
          const t = i / dotsPerPath + rnd(0.02);
          const point = bezier(p0, p1, p2, p3, t);
          
          // Add noise-based jitter
          const jitterAmount = W >= 1280 ? 10 : W >= 768 ? 8 : 6;
          const x = point.x + (rnd(1) - 0.5) * jitterAmount;
          const y = point.y + (rnd(1) - 0.5) * jitterAmount;
          
          // Check if dot is in any safe zone
          const inSafeZone = masks.some(
            m => x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h
          );
          
          if (inSafeZone) continue;
          
          dots.push({
            x,
            y,
            r: 1 + rnd(1),
            seed: Math.random() * 1000
          });
        }
      });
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

      // Pulse envelope (0.94 to 1.0) - reduced amplitude
      if (now - lastPulse > pulseIntervalMs) {
        lastPulse = now;
      }
      const phi = ((now - lastPulse) % pulseIntervalMs) / pulseIntervalMs;
      pulse = 0.94 + 0.06 * Math.sin(phi * Math.PI * 2);

      // Calculate parallax offset (device-responsive)
      const parallaxFactor = w >= 1280 ? parallaxStrength : w >= 768 ? parallaxStrength * 0.75 : parallaxStrength * 0.5;
      const parallaxY = scrollYRef.current * parallaxFactor;
      const parallaxX = scrollYRef.current * parallaxFactor * 0.5;

      // Clear canvas (transparent)
      ctx.clearRect(0, 0, w, h);

      // Draw dots with gentle noise-based undulation
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const n = noise(d.x * 0.002, d.y * 0.002 + now * 0.00005 + d.seed);
        
        // Reduced motion intensity
        const motionIntensity = w >= 1280 ? 4 : w >= 768 ? 3 : 2;
        const ox = n * motionIntensity - parallaxX;
        const oy = n * motionIntensity - parallaxY;
        const r = d.r * pulse;

        // 10-15% of dots use secondary color for sparkle
        const useSecondary = (i % 13) === 0;
        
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
      <canvas ref={canvasRef} className="w-full h-full block bg-transparent" />
    </div>
  );
}
