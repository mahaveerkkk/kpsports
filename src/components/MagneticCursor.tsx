'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function MagneticCursor() {
  const [label, setLabel] = useState<string>('');
  const [visible, setVisible] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const x = useSpring(cursorX, { stiffness: 420, damping: 32 });
  const y = useSpring(cursorY, { stiffness: 420, damping: 32 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) {
      return;
    }

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);

      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      setLabel(target?.getAttribute('data-cursor') || '');
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [cursorX, cursorY]);

  if (!visible) return null;

  return (
    <motion.div
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      className="no-print hidden lg:flex fixed top-0 left-0 z-[60] pointer-events-none items-center justify-center"
    >
      <motion.div
        animate={{
          width: label ? 88 : 16,
          height: label ? 32 : 16,
          backgroundColor: label ? '#ff3b1d' : 'rgba(255,255,255,0.85)',
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className="rounded-full flex items-center justify-center shadow-xl"
      >
        {label && (
          <span className="text-[10px] font-black uppercase tracking-widest text-white">
            {label}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
