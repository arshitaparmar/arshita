import React, { useEffect, useRef } from 'react';

export default function DynamicMeshBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    let t = 0;
    let animId;

    const draw = () => {
      t += 0.0018;

      const cx1 = w * 0.18 + Math.sin(t * 0.9) * w * 0.12;
      const cy1 = h * 0.28 + Math.cos(t * 0.6) * h * 0.18;
      const cx2 = w * 0.74 + Math.cos(t * 0.7) * w * 0.14;
      const cy2 = h * 0.36 + Math.sin(t * 0.65) * h * 0.18;
      const cx3 = w * 0.55 + Math.sin(t * 0.45) * w * 0.18;
      const cy3 = h * 0.78 + Math.cos(t * 0.35) * h * 0.12;

      ctx.fillStyle = '#dfeff2';
      ctx.fillRect(0, 0, w, h);

      const r1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, Math.max(w, h) * 0.72);
      r1.addColorStop(0, 'rgba(126, 197, 194, 0.32)');
      r1.addColorStop(0.5, 'rgba(181, 224, 226, 0.18)');
      r1.addColorStop(1, 'rgba(223, 239, 242, 0)');
      ctx.fillStyle = r1;
      ctx.fillRect(0, 0, w, h);

      const r2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, Math.max(w, h) * 0.65);
      r2.addColorStop(0, 'rgba(118, 158, 214, 0.22)');
      r2.addColorStop(0.6, 'rgba(191, 220, 247, 0.12)');
      r2.addColorStop(1, 'rgba(223, 239, 242, 0)');
      ctx.fillStyle = r2;
      ctx.fillRect(0, 0, w, h);

      const r3 = ctx.createRadialGradient(cx3, cy3, 0, cx3, cy3, Math.max(w, h) * 0.55);
      r3.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      r3.addColorStop(0.45, 'rgba(233, 248, 249, 0.16)');
      r3.addColorStop(1, 'rgba(223, 239, 242, 0)');
      ctx.fillStyle = r3;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = 0; i < 3; i += 1) {
        const x = ((t * 90) + i * w * 0.34) % (w + 220) - 110;
        ctx.fillRect(x, 0, 120, h);
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: -12, pointerEvents: 'none' }} />;
}
