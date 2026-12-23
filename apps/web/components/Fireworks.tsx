"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#f2c14e", "#fff6e0", "#ff5d8f", "#7f8cff", "#ffd27a", "#9bf6ff"];

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; }
interface Star { x: number; y: number; r: number; t: number; }

/** Lightweight full-screen canvas: twinkling stars + occasional firework bursts. */
export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles: Particle[] = [];
    let stars: Star[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round((w * h) / 9000) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.2, t: Math.random() * 6,
      }));
    };

    const burst = () => {
      const x = w * (0.15 + Math.random() * 0.7);
      const y = h * (0.1 + Math.random() * 0.35);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]!;
      const n = 60 + Math.floor(Math.random() * 40);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        const s = 1.5 + Math.random() * 2.5;
        particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
      }
    };

    const frame = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.t += 0.02;
        ctx.globalAlpha = 0.35 + Math.sin(s.t) * 0.3;
        ctx.fillStyle = "#fff6e0";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) {
        if (time - last > 1400 + Math.random() * 1600) { burst(); last = time; }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]!;
          p.vy += 0.03; p.vx *= 0.985; p.vy *= 0.985;
          p.x += p.vx; p.y += p.vy; p.life -= 0.012;
          if (p.life <= 0) { particles.splice(i, 1); continue; }
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
