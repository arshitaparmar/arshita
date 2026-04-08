import React from 'react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div;

export default function AntigravityWrapper({ children, className = '', delay = 0 }) {
  const yOffset = 2.6 + (delay % 1) * 1.4;
  const duration = 4.8 + (delay % 1) * 1.8;

  return (
    <MotionDiv
      className={`min-h-0 ${className}`.trim()}
      animate={{ y: [0, -yOffset, 0] }}
      transition={{
        duration,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay,
      }}
    >
      {children}
    </MotionDiv>
  );
}
