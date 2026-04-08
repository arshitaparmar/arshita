import React, { useState } from 'react';
import { motion } from 'framer-motion';

const CAT_COLORS = {
  Transport:     '#6b7f6b',  // sage
  Food:          '#b8963e',  // gold
  Entertainment: '#c4796b',  // coral
  Accommodation: '#5a5a5a',  // charcoal
  Utilities:     '#8fa68f',  // sage light
  Other:         '#8a8278',  // taupe
};
const MotionCircle = motion.circle;
const MotionDiv = motion.div;

export default function AnimatedDonutChart({ data, total }) {
  const [hovered, setHovered] = useState(null);

  const SIZE = 200;
  const SW   = 28;
  const R    = (SIZE - SW) / 2;
  const CX   = SIZE / 2;
  const C    = 2 * Math.PI * R;

  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;

  const { segments } = entries.reduce(
    (acc, [cat, amt]) => {
      const pct = amt / total;
      return {
        offset: acc.offset + pct,
        segments: [...acc.segments, { cat, amt, pct, offset: acc.offset }],
      };
    },
    { offset: 0, segments: [] }
  );

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
      {/* Donut */}
      <div style={{ position: 'relative', width: SIZE, height: SIZE, flexShrink: 0 }}>
        <svg width={SIZE} height={SIZE} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={CX} cy={CX} r={R} fill="none" stroke="rgba(199,191,178,0.2)" strokeWidth={SW} />
          {segments.map(({ cat, pct, offset }, i) => {
            const dash = pct * C;
            const gap  = C - dash;
            const off  = -(offset * C);
            const isH  = hovered === cat;
            return (
              <MotionCircle
                key={cat} cx={CX} cy={CX} r={R}
                fill="none" stroke={CAT_COLORS[cat] ?? CAT_COLORS.Other}
                strokeLinecap="butt"
                strokeWidth={isH ? SW + 6 : SW}
                strokeDasharray={`${dash} ${gap}`}
                initial={{ strokeDashoffset: C }}
                animate={{ strokeDashoffset: off }}
                transition={{ duration: 1.2, ease: 'easeOut', delay: i * 0.1 }}
                style={{ cursor: 'pointer', transition: 'stroke-width 0.25s ease' }}
                onMouseEnter={() => setHovered(cat)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>

        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          {hovered ? (
            <MotionDiv key={hovered} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: CAT_COLORS[hovered], textTransform: 'uppercase', letterSpacing: '0.06em' }}>{hovered}</div>
              <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '1.4rem', color: '#3a3a3a', marginTop: 2 }}>{'\u20B9'}{data[hovered]?.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '0.68rem', color: '#8a8278', marginTop: 2 }}>{((data[hovered] / total) * 100).toFixed(1)}%</div>
            </MotionDiv>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: '#8a8278', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>Total</div>
              <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '1.5rem', color: '#3a3a3a', marginTop: 2 }}>{'\u20B9'}{total.toLocaleString('en-IN')}</div>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 160 }}>
        {segments.map(({ cat, amt, pct }) => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, cursor: 'pointer', transition: 'background 0.2s', background: hovered === cat ? (CAT_COLORS[cat] + '0D') : 'transparent', border: `1px solid ${hovered === cat ? CAT_COLORS[cat] + '30' : 'transparent'}` }} onMouseEnter={() => setHovered(cat)} onMouseLeave={() => setHovered(null)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: CAT_COLORS[cat] ?? CAT_COLORS.Other, flexShrink: 0 }} />
              <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#3a3a3a' }}>{cat}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.82rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: '#b8963e' }}>{'\u20B9'}{amt.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '0.62rem', color: '#8a8278' }}>{(pct * 100).toFixed(0)}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
