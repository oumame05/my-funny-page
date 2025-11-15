"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";

export default function Home() {
  const faces = ["😜","😂","🤡","🤯","😍","🫠","🤣","😅"];
  const [face, setFace] = useState(faces[0]);

  // Audio context ref (كما فعلنا سابقاً)
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Canvas ref for confetti
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  // Ensure canvas sized to viewport
  useEffect(() => {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor((window.innerHeight / 2) * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight / 2}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // launch confetti; creates short animation, self-stops
  function launchConfetti() {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);

    const colors = ["#FF6B6B","#FFD93D","#6BCB77","#4D96FF","#C77DFF"];
    let particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rot: number;
      vr: number;
    }[] = [];

    for (let i = 0; i < 70; i++) {
      particles.push({
        x: Math.random() * w,
        y: -10 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 5 + 2,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10
      });
    }

    let t = 0;
    function frame() {
      t++;
      if (!ctx) return; 

      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12; // gravity
        p.rot += p.vr;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.4);
        ctx.restore();
      }
      // remove fallen
      particles = particles.filter(p => p.y < h + 50);
      if (particles.length > 0 && t < 300) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }
    frame();
  }

  // surprise: change face + play beep + launch confetti
  function surprise() {
    const next = faces[Math.floor(Math.random() * faces.length)];
    setFace(next);

    // audio
    try {
      let ctx = audioCtxRef.current;
      if (!ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AudioCtx();
        audioCtxRef.current = ctx;
      }

      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = 600 + Math.random() * 600;
      g.gain.value = 0.001;
      o.connect(g);
      g.connect(ctx.destination);
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
      o.start(now);
      o.stop(now + 0.22);
    } catch (e) {
      console.warn("Audio failed:", e);
    }

    // confetti
    launchConfetti();
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.face} aria-hidden="true">{face}</div>
        <h1 className={styles.title}>   page t87k 🔥</h1>
        <p className={styles.subtitle}>9mz</p>
        <button className={styles.btn} onClick={surprise}>surprise!!!</button>
      </div>

      {/* Canvas فوق كل شيء، pointerEvents none حتى لا يعطل الأزرار */}
      <canvas ref={confettiRef} className={styles.confettiCanvas} />
    </div>
  );
}
