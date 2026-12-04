'use client';

import React, { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  active: boolean;
  accentColor?: 'sky' | 'amber';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: 'rect' | 'circle';
}

const SKY_PALETTE = ['#38BDF8', '#7DD3FC', '#F59E0B', '#F8FAFC', '#0EA5E9'];
const AMBER_PALETTE = ['#F59E0B', '#FBBF24', '#38BDF8', '#F8FAFC', '#D97706'];

export default function ConfettiCanvas({
  active,
  accentColor = 'sky',
}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const palette = accentColor === 'sky' ? SKY_PALETTE : AMBER_PALETTE;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const particles: Particle[] = [];
    const total = 110;

    for (let i = 0; i < total; i++) {
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? width * 0.2 : width * 0.8;
      const startY = height * 0.45;
      const angle = fromLeft
        ? -Math.PI / 3 + (Math.random() - 0.5) * 0.9
        : (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.9;
      const speed = 7 + Math.random() * 10;

      particles.push({
        x: startX + (Math.random() - 0.5) * 40,
        y: startY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 6 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.24,
        opacity: 1,
        shape: Math.random() > 0.25 ? 'rect' : 'circle',
      });
    }

    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let aliveCount = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // gravity
        p.vx *= 0.99; // air drag
        p.rotation += p.rotationSpeed;

        if (frame > 75) {
          p.opacity = Math.max(0, p.opacity - 0.015);
        }

        if (p.opacity > 0.01 && p.y < window.innerHeight + 40) {
          aliveCount++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (aliveCount > 0) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [active, accentColor]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 w-full h-full"
    />
  );
}
