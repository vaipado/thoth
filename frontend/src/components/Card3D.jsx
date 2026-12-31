import { useEffect, useRef, useState } from 'react';
import '../styles/Card3D.css';

export function Card3D({
  as: Component = 'div',
  children,
  className = '',
  maxTilt = 12,
  lift = 10,
  scale = 1.03,
  perspective = 1000,
  glare = true,
  glareStrength = 0.22,
  invert = false,
  respectReducedMotion = false,
  ...rest
}) {
  const cardRef = useRef(null);
  const frameRef = useRef(null);
  const [isTilting, setIsTilting] = useState(false);
  const [glareStyle, setGlareStyle] = useState({});

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const card = cardRef.current;
    if (!card) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    frameRef.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const y = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

      const direction = invert ? -1 : 1;
      const rotateY = (x - 0.5) * maxTilt * 2 * direction;
      const rotateX = -(y - 0.5) * maxTilt * 2 * direction;

      card.style.transform = `perspective(${perspective}px) translateY(-${lift}px) scale(${scale}) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;

      if (glare) {
        setGlareStyle({
          background: `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255, 255, 255, ${glareStrength}) 0%, rgba(255, 255, 255, 0) 65%)`,
        });
      }

      setIsTilting(true);
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    const card = cardRef.current;
    if (card) {
      card.style.transform = `perspective(${perspective}px) translateY(0px) scale(1) rotateX(0deg) rotateY(0deg)`;
    }
    setIsTilting(false);
  };

  return (
    <Component
      ref={cardRef}
      className={`card-3d${respectReducedMotion ? '' : ' card-3d--motion'}${isTilting ? ' is-tilting' : ''} ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {children}
      {glare && <div className="card-3d-glare" style={glareStyle} aria-hidden="true" />}
    </Component>
  );
}