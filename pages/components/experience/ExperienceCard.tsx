import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { Experience as ExperienceType } from '@/data/experiences';
import styles from '@/styles/experience/experience.module.scss';

// tilt plus discret qu'un médaillon : la carte est grande, un angle trop marqué
// nuirait à la lisibilité du texte
const TILT_RANGE = 7;

export default function ExperienceCard({
  exp,
  className,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  exp: ExperienceType;
  className: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [glow, setGlow] = useState({ x: 50, y: 50 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springX = useSpring(mouseX, { stiffness: 150, damping: 18, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 18, mass: 0.4 });
  const rotateX = useTransform(springY, [0, 1], [TILT_RANGE, -TILT_RANGE]);
  const rotateY = useTransform(springX, [0, 1], [-TILT_RANGE, TILT_RANGE]);

  // ce fichier vit sous pages/ (convention du projet : un composant par section dans
  // pages/components/), donc le Pages Router de Next.js le traite aussi comme une route
  // et l'invoque sans props au build (prerendering) — sans ce garde-fou, "exp.company"
  // plante le build
  if (!exp) return null;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
    setGlow({ x: x * 100, y: y * 100 });
  };

  const handleLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    onMouseLeave();
  };

  return (
    <motion.div
      ref={cardRef}
      className={className}
      style={{
        ['--mx' as any]: `${glow.x}%`,
        ['--my' as any]: `${glow.y}%`,
        rotateX: enabled ? rotateX : 0,
        rotateY: enabled ? rotateY : 0,
        transformPerspective: 1000,
      }}
      whileHover={{ scale: 1.015 }}
      onMouseEnter={onMouseEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
    >
      <div className={styles.cardGlow} aria-hidden="true" />
      <header>
        <div>
          <h3>{exp.company}, {exp.location}</h3>
        </div>
      </header>
      <section>
        <ul>
          <li>
            <div>
              {exp.periodStart} <br />-<br /> {exp.periodEnd}
            </div>
            <h4>{exp.shortDescription}</h4>
          </li>
        </ul>
      </section>
    </motion.div>
  );
}
