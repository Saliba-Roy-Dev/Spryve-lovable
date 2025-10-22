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
    const noise2D = createNoise2D(); // For ribbon sampling
    const primary = colorPrimary ?? 'rgba(0, 209, 199, 0.8)';
    const secondary = colorSecondary ?? 'rgba(127, 246, 229, 0.6)';
    
    // Helper functions
    const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
    
    // Bezier with tangent and normal calculation
    const bezierWithNormal = (
      p0: {x: number, y: number}, 
      p1: {x: number, y: number}, 
      p2: {x: number, y: number}, 
      p3: {x: number, y: number}, 
      t: number
    ) => {
      const u = 1 - t;
      const x = u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x;
      const y = u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y;
      
      // Derivative for tangent
      const dx = 3*u*u*(p1.x-p0.x) + 6*u*t*(p2.x-p1.x) + 3*t*t*(p3.x-p2.x);
      const dy = 3*u*u*(p1.y-p0.y) + 6*u*t*(p2.y-p1.y) + 3*t*t*(p3.y-p2.y);
      
      // Normal (perpendicular)
      const len = Math.max(Math.hypot(dx, dy), 1e-6);
      const nx = -dy / len;
      const ny = dx / len;
      
      return { x, y, nx, ny };
    };
    
    // Sample ribbon with organic scatter
    const sampleRibbon = (
      path: [{x:number,y:number},{x:number,y:number},{x:number,y:number},{x:number,y:number}],
      count: number,
      widthPx: number,
      masks: {x:number, y:number, w:number, h:number}[]
    ) => {
      const [p0, p1, p2, p3] = path;
      const pts: {x:number; y:number; r:number; seed:number}[] = [];
      
      for (let i = 0; i < count; i++) {
        // Stratified + jittered parameter (prevents grid artifacts)
        const base = (i + Math.random()) / count;
        const t = Math.min(1, Math.max(0, base + rand(-0.02, 0.02)));
        
        const { x, y, nx, ny } = bezierWithNormal(p0, p1, p2, p3, t);
        
        // Perpendicular jitter (random) + noise wiggle
        const jitter = rand(-widthPx, widthPx);
        const n = noise2D(x * 0.01, y * 0.01);
        const nJitter = n * widthPx * 0.6;
        
        // Optional tiny tangent jitter
        const tx = -ny, ty = nx;
        const tJitter = rand(-1.5, 1.5);
        
        const px = x + (jitter + nJitter) * nx + tJitter * tx;
        const py = y + (jitter + nJitter) * ny + tJitter * ty;
        
        // Small chance to skip a dot to avoid uniform density
        if (Math.random() < 0.06) continue;
        
        // Check if dot is in any safe zone
        const inSafeZone = masks.some(
          m => px >= m.x && px <= m.x + m.w && py >= m.y && py <= m.y + m.h
        );
        
        if (inSafeZone) continue;
        
        pts.push({ 
          x: px, 
          y: py, 
          r: rand(0.9, 2.2), 
          seed: Math.random() * 1000 
        });
      }
      
      return pts;
    };

    let dots: { x: number; y: number; r: number; seed: number }[] = [];

    const initDots = () => {
      const W = w;
      const H = h;
      
      // Build mask rectangles from safe zones (lighter masking)
      const masks = safeZones.map(z => ({
        x: (z.xPct / 100) * W,
        y: (z.yPct / 100) * H,
        w: (z.wPct / 100) * W,
        h: (z.hPct / 100) * H,
      }));

      // Density based on screen size
      const density = W >= 1280 ? 8000 : W >= 768 ? 5000 : 2500;
      
      // Grid spacing for sampling
      const gridSize = W >= 1280 ? 25 : W >= 768 ? 30 : 35;
      const cols = Math.ceil(W / gridSize);
      const rows = Math.ceil(H / gridSize);
      
      dots = [];
      
      // Create flowing 3D wave surfaces using layered noise
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          // Base position with jitter
          const baseX = col * gridSize + rand(-gridSize * 0.4, gridSize * 0.4);
          const baseY = row * gridSize + rand(-gridSize * 0.4, gridSize * 0.4);
          
          // Multi-octave noise for 3D wave effect
          const n1 = noise2D(baseX * 0.003, baseY * 0.003);
          const n2 = noise2D(baseX * 0.006 + 100, baseY * 0.006 + 100) * 0.5;
          const n3 = noise2D(baseX * 0.012 + 200, baseY * 0.012 + 200) * 0.25;
          const noiseValue = n1 + n2 + n3;
          
          // Create wave contours - sample based on noise threshold
          // Multiple "layers" at different heights create the 3D effect
          const waveThresholds = [
            { min: -0.8, max: -0.4, density: 0.85 },
            { min: -0.4, max: 0.0, density: 0.95 },
            { min: 0.0, max: 0.4, density: 0.90 },
            { min: 0.4, max: 0.8, density: 0.75 },
          ];
          
          for (const wave of waveThresholds) {
            if (noiseValue >= wave.min && noiseValue <= wave.max) {
              // Skip some dots based on wave density
              if (Math.random() > wave.density) continue;
              
              // Add flowing offset based on position (creates curves)
              const flowAngle = Math.atan2(baseY - H * 0.5, baseX - W * 0.5);
              const flowStrength = (noiseValue + 1) * 15;
              const flowX = Math.cos(flowAngle + noiseValue) * flowStrength;
              const flowY = Math.sin(flowAngle + noiseValue) * flowStrength;
              
              const x = baseX + flowX;
              const y = baseY + flowY;
              
              // Skip if out of bounds
              if (x < 0 || x > W || y < 0 || y > H) continue;
              
              // Check safe zones (but with probability, not absolute)
              const inSafeZone = masks.some(
                m => x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h
              );
              
              // Only 50% rejection in safe zones (not complete block)
              if (inSafeZone && Math.random() < 0.5) continue;
              
              // Vary dot size based on wave layer and noise
              const sizeVariation = (noiseValue + 1) * 0.5; // 0 to 1
              const r = rand(0.8, 2.0) * (0.7 + sizeVariation * 0.6);
              
              dots.push({
                x,
                y,
                r,
                seed: Math.random() * 1000
              });
              
              // Only one wave layer per position
              break;
            }
          }
        }
      }
      
      // Add extra scattered dots for depth
      const extraDots = Math.floor(density * 0.15);
      for (let i = 0; i < extraDots; i++) {
        const x = rand(0, W);
        const y = rand(0, H);
        
        const inSafeZone = masks.some(
          m => x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h
        );
        
        if (inSafeZone && Math.random() < 0.7) continue;
        
        dots.push({
          x,
          y,
          r: rand(0.6, 1.4),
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
