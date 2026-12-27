"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const COUNT = 80;
const DARK = [255, 255, 255]; // blanc doux
const LIGHT = [150, 112, 66]; // gris ambré

interface Particle {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number; // entre 0.15 et 0.45
}

const random = (min: number, max: number) => min + Math.random() * (max - min);

function createParticle(width: number, height: number): Particle {
  return {
    x: random(0, width),
    y: random(0, height),
    radius: random(1.5, 4.5),
    speed: random(0.15, 0.55),
    drift: random(-0.15, 0.15),
    phase: random(0, Math.PI * 2),
    alpha: random(0.15, 0.45),
  };
}

export function AmbientBackground() {
  const pathname = usePathname();
  const disabled = pathname.startsWith("/read/");
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (disabled || !canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isDark = () => document.documentElement.classList.contains("dark");
    let width = window.innerWidth;
    let height = window.innerHeight;
    const particles = Array.from({ length: COUNT }, () => createParticle(width, height));
    let mix = isDark() ? 0 : 1; // 0 = sombre, 1 = clair
    let frame = 0;
    let last = performance.now();

    // Dessine en pixels physiques pour rester net sur les écrans haute densité
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      particles.forEach((p) => {
        p.x *= nextWidth / width || 1;
        p.y *= nextHeight / height || 1;
      });
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      const elapsed = Math.min(now - last, 50);
      last = now;
      const step = elapsed / (1000 / 60); // même vitesse à 60 et à 144 Hz

      // Fondu de la couleur en 350 ms, au rythme du changement de thème
      const target = isDark() ? 0 : 1;
      mix += Math.sign(target - mix) * Math.min(Math.abs(target - mix), elapsed / 350);
      const color = DARK.map((value, i) => Math.round(value + (LIGHT[i] - value) * mix)).join(", ");
      const strength = 1 - 0.4 * mix; // plus discret en mode clair

      context.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.phase += 0.01 * step;
        p.x += (Math.sin(p.phase) * 0.4 + p.drift) * step;
        p.y += p.speed * step;
        if (p.y - p.radius > height) {
          p.y = -p.radius;
          p.x = random(0, width);
        }
        if (p.x < -p.radius) p.x = width + p.radius;
        if (p.x > width + p.radius) p.x = -p.radius;

        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${color}, ${p.alpha * strength})`;
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    // Animations réduites : pas de particules du tout
    const start = () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
      if (!reduced.matches) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", start);
    };
  }, [disabled]);

  if (disabled) return null;

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 size-full" />;
}