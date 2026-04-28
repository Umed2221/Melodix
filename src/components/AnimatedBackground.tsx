import { useEffect, useRef } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

export function AnimatedBackground() {
  const isMobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let particles: Particle[] = [];
    let platforms: Platform[] = [];
    let notes: MusicalNote[] = [];

    class Particle {
      x: number;
      y: number;
      radius: number;
      speedX: number;
      speedY: number;
      opacity: number;
      hue: number;
      drift: number;

      constructor(width: number, height: number) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.radius = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = -Math.random() * 0.25 - 0.05;
        this.opacity = Math.random() * 0.3 + 0.06;
        this.hue = [145, 182, 338][Math.floor(Math.random() * 3)] + Math.random() * 12;
        this.drift = Math.random() * Math.PI * 2;
      }

      update(time: number, width: number, height: number) {
        this.x += this.speedX + Math.sin(time * 0.0005 + this.drift) * 0.08;
        this.y += this.speedY;

        if (this.y < -20) {
          this.y = height + 20;
          this.x = Math.random() * width;
        }

        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
      }

      draw(time: number) {
        ctx.save();
        ctx.globalAlpha = this.opacity;

        const pulse = 1 + Math.sin(time * 0.0015 + this.drift) * 0.2;
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 6 * pulse);
        gradient.addColorStop(0, `hsla(${this.hue}, 90%, 65%, 0.85)`);
        gradient.addColorStop(1, `hsla(${this.hue}, 90%, 65%, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 6 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    class Platform {
      x: number;
      y: number;
      width: number;
      height: number;

      constructor(width: number, height: number, index: number) {
        this.x = width * (0.15 + index * 0.18);
        this.y = height * (0.65 + (index % 3) * 0.08);
        this.width = 160 + Math.random() * 150;
        this.height = 24 + Math.random() * 14;
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);

        const plate = ctx.createLinearGradient(-this.width / 2, 0, this.width / 2, 0);
        plate.addColorStop(0, 'rgba(52, 211, 153, 0.03)');
        plate.addColorStop(0.5, 'rgba(56, 189, 248, 0.19)');
        plate.addColorStop(1, 'rgba(190, 24, 93, 0.08)');

        ctx.fillStyle = plate;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width * 0.55);
        glow.addColorStop(0, 'rgba(251, 113, 133, 0.08)');
        glow.addColorStop(1, 'rgba(251, 113, 133, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width * 0.55, this.height * 2.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    class MusicalNote {
      x: number;
      y: number;
      size: number;
      phase: number;
      speed: number;
      glyph: string;

      constructor(width: number, height: number) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = 18 + Math.random() * 18;
        this.phase = Math.random() * Math.PI * 2;
        this.speed = 0.04 + Math.random() * 0.08;
        this.glyph = ['♪', '♫', '♬'][Math.floor(Math.random() * 3)];
      }

      update(time: number, width: number, height: number) {
        this.y -= this.speed;
        this.x += Math.sin(time * 0.00035 + this.phase) * 0.2;

        if (this.y < -40) {
          this.y = height + 40;
          this.x = Math.random() * width;
        }
      }

      draw(time: number) {
        ctx.save();
        ctx.globalAlpha = 0.08 + Math.sin(time * 0.001 + this.phase) * 0.03;
        ctx.fillStyle = 'rgba(167, 243, 208, 1)';
        ctx.font = `${this.size}px Inter, sans-serif`;
        ctx.fillText(this.glyph, this.x, this.y);
        ctx.restore();
      }
    }

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const init = () => {
      resize();
        particles = Array.from({ length: isMobile ? 34 : 52 }, () => new Particle(canvas.width, canvas.height));
        platforms = isMobile ? [] : Array.from({ length: 4 }, (_, index) => new Platform(canvas.width, canvas.height, index));
        notes = Array.from({ length: isMobile ? 4 : 10 }, () => new MusicalNote(canvas.width, canvas.height));
      };

    const drawGradientWash = (time: number) => {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, 'rgba(11, 16, 31, 0.72)');
      gradient.addColorStop(0.4, 'rgba(18, 31, 52, 0.48)');
      gradient.addColorStop(1, 'rgba(6, 10, 22, 0.86)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const orb = ctx.createRadialGradient(
        canvas.width * 0.75,
        canvas.height * 0.22 + Math.sin(time * 0.0003) * 30,
        0,
        canvas.width * 0.75,
        canvas.height * 0.22 + Math.sin(time * 0.0003) * 30,
        canvas.width * 0.28,
      );
      orb.addColorStop(0, 'rgba(45, 212, 191, 0.12)');
      orb.addColorStop(0.55, 'rgba(34, 211, 238, 0.08)');
      orb.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const warmOrb = ctx.createRadialGradient(
        canvas.width * 0.24,
        canvas.height * 0.72 + Math.cos(time * 0.00024) * 26,
        0,
        canvas.width * 0.24,
        canvas.height * 0.72 + Math.cos(time * 0.00024) * 26,
        canvas.width * 0.24,
      );
      warmOrb.addColorStop(0, 'rgba(190, 24, 93, 0.11)');
      warmOrb.addColorStop(0.5, 'rgba(244, 63, 94, 0.06)');
      warmOrb.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = warmOrb;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const lightBeam = ctx.createLinearGradient(0, 0, canvas.width * 0.6, canvas.height);
      lightBeam.addColorStop(0, 'rgba(255,255,255,0.03)');
      lightBeam.addColorStop(0.5, 'rgba(255,255,255,0.01)');
      lightBeam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lightBeam;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const animate = (time: number) => {
      drawGradientWash(time);
      platforms.forEach((platform) => platform.draw());
      notes.forEach((note) => {
        note.update(time, canvas.width, canvas.height);
        note.draw(time);
      });
      particles.forEach((particle) => {
        particle.update(time, canvas.width, canvas.height);
        particle.draw(time);
      });
      animationId = requestAnimationFrame(animate);
    };

    init();
    animationId = requestAnimationFrame(animate);
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', init);
    };
  }, [isMobile]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.08),_transparent_45%),radial-gradient(circle_at_20%_80%,_rgba(59,130,246,0.08),_transparent_35%),radial-gradient(circle_at_80%_12%,_rgba(190,24,93,0.09),_transparent_28%)]" />
      <div className="absolute -top-20 left-[-10%] w-[32rem] h-[32rem] rounded-full bg-primary/12 blur-[140px] animate-pulse" />
      <div className="absolute bottom-[-12rem] right-[-8%] w-[30rem] h-[30rem] rounded-full bg-cyan-400/12 blur-[150px] animate-pulse" />
      <div className="absolute top-[28%] right-[12%] w-[24rem] h-[24rem] rounded-full bg-rose-500/10 blur-[150px]" />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ opacity: isMobile ? 0.72 : 0.9 }}
      />
    </div>
  );
}
