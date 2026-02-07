'use client';

import { useEffect, useRef } from 'react';
import { useMousePosition } from '@/lib/hooks/useMousePosition';

export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const mouse = useMousePosition();

  useEffect(() => {
    if (glowRef.current) {
      glowRef.current.style.left = `${mouse.x}px`;
      glowRef.current.style.top = `${mouse.y}px`;
    }
  }, [mouse.x, mouse.y]);

  return (
    <div
      ref={glowRef}
      className="cursor-glow"
      style={{
        left: mouse.x,
        top: mouse.y,
      }}
    />
  );
}


