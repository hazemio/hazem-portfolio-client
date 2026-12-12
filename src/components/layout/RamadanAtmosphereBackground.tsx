import { useRef, useEffect } from 'react';
import { useRamadan } from '../../context/RamadanContext';
import { useThemeStore } from '../../store';

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  alphaSpeed: number;
  isSparkle: boolean;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  alpha: number;
}

interface Lantern {
  x: number;
  y: number;
  width: number;
  height: number;
  swaySpeed: number;
  swayAngle: number;
  glowIntensity: number;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  isFirefly: boolean;
  phase: number;
}

export default function RamadanAtmosphereBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isRamadanActive, settings, shouldAnimate } = useRamadan();
  const { theme } = useThemeStore();

  useEffect(() => {
    if (!isRamadanActive || !settings?.backgroundEnabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isDark = theme === 'dark';

    let width = window.innerWidth;
    let height = window.innerHeight;

    let patternCanvas: HTMLCanvasElement | null = null;
    let mosqueCanvas: HTMLCanvasElement | null = null;

    const buildGeometricPattern = (w: number, h: number) => {
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return off;

      const opacity = Math.min(0.45, Math.max(0.02, settings.geometricPatternOpacity ?? 0.12));
      octx.strokeStyle = isDark
        ? `rgba(245, 158, 11, ${opacity})`
        : `rgba(180, 83, 9, ${opacity * 0.7})`;
      octx.lineWidth = 0.8;

      const cell = 90;
      const drawOctagram = (cx: number, cy: number, r: number) => {
        octx.save();
        octx.translate(cx, cy);
        for (let s = 0; s < 2; s++) {
          octx.beginPath();
          for (let i = 0; i < 4; i++) {
            const a = (Math.PI / 2) * i + (s * Math.PI) / 4;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) octx.moveTo(px, py);
            else octx.lineTo(px, py);
          }
          octx.closePath();
          octx.stroke();
        }
        octx.restore();
      };

      for (let y = 0; y < h + cell; y += cell) {
        for (let x = 0; x < w + cell; x += cell) {
          drawOctagram(x, y, 22);
        }
      }
      return off;
    };

    const buildMosqueSilhouette = (w: number, h: number) => {
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return off;

      const baseY = h;
      const silHeight = Math.min(130, h * 0.16);
      octx.fillStyle = isDark ? 'rgba(4, 15, 22, 0.72)' : 'rgba(6, 78, 59, 0.08)';
      octx.fillRect(0, baseY - silHeight * 0.25, w, silHeight * 0.25);

      const unitW = Math.max(320, w / 3);
      for (let startX = -40; startX < w + unitW; startX += unitW) {
        const cx = startX + unitW * 0.5;
        octx.beginPath();
        octx.arc(cx, baseY - silHeight * 0.25, silHeight * 0.45, Math.PI, 0, false);
        octx.lineTo(cx + silHeight * 0.45, baseY);
        octx.lineTo(cx - silHeight * 0.45, baseY);
        octx.closePath();
        octx.fill();

        octx.fillRect(cx - 1.5, baseY - silHeight * 0.85, 3, silHeight * 0.18);

        [-0.55, 0.55].forEach((offset) => {
          const sx = cx + offset * silHeight * 1.1;
          octx.beginPath();
          octx.arc(sx, baseY - silHeight * 0.25, silHeight * 0.24, Math.PI, 0, false);
          octx.fill();
        });

        const mx = cx + unitW * 0.34;
        const mw = 10;
        const mh = silHeight * 0.95;
        octx.fillRect(mx - mw / 2, baseY - mh, mw, mh);
        octx.beginPath();
        octx.moveTo(mx - mw * 0.8, baseY - mh);
        octx.lineTo(mx + mw * 0.8, baseY - mh);
        octx.lineTo(mx, baseY - mh - 18);
        octx.closePath();
        octx.fill();
      }
      return off;
    };

    const rebuildOffscreen = () => {
      patternCanvas = settings.geometricPatternEnabled ? buildGeometricPattern(width, height) : null;
      mosqueCanvas = settings.mosqueSilhouetteEnabled ? buildMosqueSilhouette(width, height) : null;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildOffscreen();
    };

    resize();
    window.addEventListener('resize', resize);

    const starCount = width < 768 ? 42 : 85;
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.78,
      size: Math.random() * 1.9 + 0.7,
      alpha: Math.random(),
      alphaSpeed: (Math.random() * 0.018 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
      isSparkle: Math.random() > 0.78,
    }));

    const cloudCount = width < 768 ? 3 : 5;
    const clouds: Cloud[] = Array.from({ length: cloudCount }, (_, i) => ({
      x: (width / cloudCount) * i + Math.random() * 80,
      y: height * (0.1 + Math.random() * 0.25),
      width: 140 + Math.random() * 120,
      height: 36 + Math.random() * 20,
      speed: 0.12 + Math.random() * 0.15,
      alpha: isDark ? 0.06 : 0.12,
    }));

    const speedMult =
      settings.lanternSpeed === 'slow' ? 0.55 : settings.lanternSpeed === 'normal' ? 1.3 : 0.85;
    const desiredLanterns = Math.max(0, Math.min(12, settings.lanternCount ?? 6));
    const lanternCount = width < 768 ? Math.min(3, desiredLanterns) : desiredLanterns;
    const lanterns: Lantern[] = Array.from({ length: lanternCount }, (_, i) => ({
      x: (width / (lanternCount + 1)) * (i + 1) + (Math.random() - 0.5) * 40,
      y: Math.random() * (height * 0.28) + 65,
      width: Math.random() * 6 + 18,
      height: Math.random() * 10 + 28,
      swaySpeed: (Math.random() * 0.012 + 0.007) * speedMult,
      swayAngle: Math.random() * Math.PI * 2,
      glowIntensity: (Math.random() * 0.3 + 0.7) * (settings.lanternGlowIntensity ?? 0.85),
    }));

    const densityMult =
      settings.particleDensity === 'low' ? 0.5 : settings.particleDensity === 'high' ? 1.6 : 1;
    const baseParticles = width < 768 ? 22 : 46;
    const totalParticles = Math.round(baseParticles * densityMult);
    const particles: Particle[] = Array.from({ length: totalParticles }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.28,
      vy: Math.random() * -0.35 - 0.08,
      alpha: Math.random() * 0.6 + 0.2,
      isFirefly: i % 3 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const mouse = { x: -1000, y: -1000 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const drawMoon = () => {
      if (!settings.moonEnabled) return;
      const mx = width < 768 ? width - 64 : width - 120;
      const my = width < 768 ? 96 : 115;
      const r =
        settings.moonSize === 'sm' ? 28 : settings.moonSize === 'md' ? 40 : 54;
      const glow = settings.moonGlowIntensity ?? 0.8;

      ctx.save();
      if (settings.moonAmbientLight) {
        const halo = ctx.createRadialGradient(mx, my, r * 0.3, mx, my, r * 4.2);
        halo.addColorStop(0, `rgba(254, 240, 138, ${0.28 * glow})`);
        halo.addColorStop(0.45, `rgba(245, 158, 11, ${0.09 * glow})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, r * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.translate(mx, my);
      ctx.rotate(-0.22);
      ctx.fillStyle = isDark ? 'rgba(254, 243, 199, 0.94)' : 'rgba(217, 119, 6, 0.45)';
      ctx.shadowColor = isDark ? 'rgba(251, 191, 36, 0.7)' : 'rgba(217, 119, 6, 0.3)';
      ctx.shadowBlur = 24 * glow;

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2, false);
      ctx.arc(r * 0.38, -r * 0.16, r * 0.82, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawLantern = (l: Lantern, animate: boolean) => {
      if (animate) l.swayAngle += l.swaySpeed;
      const currentSway = Math.sin(l.swayAngle) * 7;
      const lx = l.x + currentSway;
      const ly = l.y;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(l.x, 0);
      ctx.lineTo(lx, ly - l.height / 2);
      ctx.strokeStyle = isDark ? 'rgba(245, 158, 11, 0.32)' : 'rgba(180, 83, 9, 0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const glowRadius = l.width * 2.6;
      const glowGrad = ctx.createRadialGradient(lx, ly, 2, lx, ly, glowRadius);
      glowGrad.addColorStop(0, `rgba(251, 191, 36, ${0.38 * l.glowIntensity})`);
      glowGrad.addColorStop(0.5, `rgba(234, 88, 12, ${0.14 * l.glowIntensity})`);
      glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      const w = l.width / 2;
      const h = l.height / 2;
      const stroke = isDark ? 'rgba(251, 191, 36, 0.85)' : 'rgba(180, 83, 9, 0.7)';

      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(lx - w * 0.7, ly - h * 0.45);
      ctx.lineTo(lx + w * 0.7, ly - h * 0.45);
      ctx.lineTo(lx, ly - h);
      ctx.closePath();
      ctx.fill();

      const bodyGrad = ctx.createLinearGradient(lx, ly - h * 0.5, lx, ly + h * 0.65);
      bodyGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      bodyGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.9)');
      bodyGrad.addColorStop(1, 'rgba(234, 88, 12, 0.85)');

      ctx.beginPath();
      ctx.moveTo(lx - w * 0.7, ly - h * 0.45);
      ctx.lineTo(lx + w * 0.7, ly - h * 0.45);
      ctx.lineTo(lx + w * 0.55, ly + h * 0.65);
      ctx.lineTo(lx - w * 0.55, ly + h * 0.65);
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.shadowColor = 'rgba(245, 158, 11, 0.85)';
      ctx.shadowBlur = 12;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lx, ly, w * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();

      ctx.restore();
    };

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (patternCanvas) ctx.drawImage(patternCanvas, 0, 0, width, height);

      if (settings.starsEnabled) {
        for (const s of stars) {
          if (animate) {
            s.alpha += s.alphaSpeed;
            if (s.alpha >= 1 || s.alpha <= 0.15) s.alphaSpeed *= -1;
          }
          const op = Math.max(0.12, Math.min(1, s.alpha));
          ctx.fillStyle = isDark
            ? `rgba(254, 240, 138, ${op * 0.85})`
            : `rgba(180, 83, 9, ${op * 0.32})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawMoon();

      if (settings.cloudsEnabled) {
        for (const c of clouds) {
          if (animate) {
            c.x += c.speed;
            if (c.x - c.width > width) c.x = -c.width;
          }
          ctx.save();
          ctx.fillStyle = isDark
            ? `rgba(226, 232, 240, ${c.alpha})`
            : `rgba(148, 163, 184, ${c.alpha})`;
          ctx.beginPath();
          ctx.ellipse(c.x, c.y, c.width * 0.5, c.height * 0.5, 0, 0, Math.PI * 2);
          ctx.ellipse(c.x + c.width * 0.22, c.y - 6, c.width * 0.35, c.height * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (mosqueCanvas) ctx.drawImage(mosqueCanvas, 0, 0, width, height);

      if (settings.lanternsEnabled) {
        for (const l of lanterns) drawLantern(l, animate);
      }

      if (settings.particlesEnabled || settings.firefliesEnabled) {
        for (const p of particles) {
          if (p.isFirefly && !settings.firefliesEnabled) continue;
          if (!p.isFirefly && !settings.particlesEnabled) continue;

          if (animate) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0 && dist < 110) {
              const force = (110 - dist) / 110;
              p.x -= (dx / dist) * force * 1.3;
              p.y -= (dy / dist) * force * 1.3;
            }
            p.x += p.vx;
            p.y += p.vy;
            p.phase += 0.04;
            if (p.y < -10) {
              p.y = height + 10;
              p.x = Math.random() * width;
            }
            if (p.x < 0 || p.x > width) p.vx *= -1;
          }

          const fireflyAlpha = p.isFirefly
            ? 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase))
            : p.alpha * 0.7;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.isFirefly ? p.radius * 1.35 : p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.isFirefly
            ? `rgba(251, 146, 60, ${isDark ? fireflyAlpha : fireflyAlpha * 0.45})`
            : `rgba(251, 191, 36, ${isDark ? fireflyAlpha : fireflyAlpha * 0.4})`;
          ctx.fill();
        }
      }
    };

    if (!shouldAnimate) {
      drawFrame(false);
    } else {
      const loop = () => {
        drawFrame(true);
        animationFrameId = requestAnimationFrame(loop);
      };
      loop();
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isRamadanActive, settings, shouldAnimate, theme]);

  if (!isRamadanActive || !settings?.backgroundEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -9 }}
    />
  );
}
