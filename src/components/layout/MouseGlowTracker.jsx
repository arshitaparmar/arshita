import React, { useEffect, useState } from 'react';

export default function MouseGlowTracker() {
  const [pos, setPos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    const onMove = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: -9,
        width: 720,
        height: 720,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(118, 194, 190, 0.18) 0%, rgba(132, 184, 232, 0.12) 34%, rgba(255,255,255,0.06) 58%, transparent 74%)',
        filter: 'blur(10px)',
        transform: `translate(${pos.x - 360}px, ${pos.y - 360}px)`,
        transition: 'transform 0.22s ease-out',
      }}
    />
  );
}
