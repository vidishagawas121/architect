import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

type CursorMode = 'default' | 'pointer' | 'label';

export const ArchitecturalCursor: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState('');
  const [pressed, setPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer || prefersReduced) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const labelEl = target.closest<HTMLElement>('[data-cursor]');
      if (labelEl) {
        const text = labelEl.getAttribute('data-cursor') || 'VIEW';
        setLabel(text);
        setMode('label');
        return;
      }

      const interactiveEl = target.closest(
        'a, button, input, select, textarea, label, [role="button"]'
      );
      if (interactiveEl) {
        setLabel('');
        setMode('pointer');
        return;
      }

      setLabel('');
      setMode('default');
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mouseX, mouseY, prefersReduced]);

  if (!enabled) return null;

  const isLabel = mode === 'label';
  const isPointer = mode === 'pointer';

  return (
    <>
      {/* Outer architectural ring / morphing lens */}
      <motion.div
        aria-hidden="true"
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          width: isLabel ? 78 : isPointer ? 48 : 34,
          height: isLabel ? 78 : isPointer ? 48 : 34,
          scale: pressed ? 0.88 : 1,
          backgroundColor: isLabel
            ? 'rgba(23, 23, 23, 0.9)'
            : isPointer
            ? 'rgba(166, 107, 80, 0.14)'
            : 'rgba(255, 255, 255, 0)',
          borderColor: isLabel
            ? 'rgba(166, 107, 80, 0.9)'
            : isPointer
            ? 'rgba(166, 107, 80, 0.85)'
            : 'rgba(166, 107, 80, 0.65)',
        }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 z-[9999] pointer-events-none rounded-full border flex items-center justify-center backdrop-blur-[1px]"
      >
        {isLabel && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-[10px] font-display font-medium uppercase tracking-[0.22em] text-[#F5F3EE]"
          >
            {label}
          </motion.span>
        )}
      </motion.div>

      {/* Inner precision crosshair dot */}
      <motion.div
        aria-hidden="true"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible && !isLabel ? 1 : 0,
          scale: pressed ? 1.5 : isPointer ? 0.6 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="fixed top-0 left-0 z-[9999] pointer-events-none w-1.5 h-1.5 rounded-full bg-[#A66B50]"
      />
    </>
  );
};
