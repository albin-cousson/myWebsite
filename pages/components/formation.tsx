import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import styles from '@/styles/formation.module.scss';

const RAY_COUNT = 16;
const RAYS = Array.from({ length: RAY_COUNT }, (_, i) => i);
const DUST_COUNT = 14;

type DustMote = { left: number; delay: number; duration: number; drift: number };

const DIPLOMA_LINES = [
  { key: 'degree', text: 'Licence' },
  { key: 'field', text: 'Développement web, technique et numérique' },
  { key: 'school', text: 'Université de Haute-Alsace' },
  { key: 'years', text: '2020 — 2022' },
];

export default function Formation({ refForNavigate }: { refForNavigate: any }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const medallionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.35 });

  const [dust, setDust] = useState<DustMote[] | null>(null);
  const [glow, setGlow] = useState({ x: 50, y: 50 });
  const [isDesktop, setIsDesktop] = useState(false);

  // pièce qui s'incline légèrement vers le curseur, comme suspendue à un fil
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 16, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 16, mass: 0.4 });
  const tiltRotateX = useTransform(springY, [0, 1], [9, -9]);
  const tiltRotateY = useTransform(springX, [0, 1], [-9, 9]);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    setDust(
      Array.from({ length: DUST_COUNT }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 7 + Math.random() * 6,
        drift: (Math.random() - 0.5) * 60,
      }))
    );
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    if (!isDesktop || reduceMotion || !section) return;

    const handleMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      mouseX.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
      mouseY.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
    };
    const handleLeave = () => {
      mouseX.set(0.5);
      mouseY.set(0.5);
    };

    section.addEventListener('mousemove', handleMove);
    section.addEventListener('mouseleave', handleLeave);
    return () => {
      section.removeEventListener('mousemove', handleMove);
      section.removeEventListener('mouseleave', handleLeave);
    };
  }, [isDesktop, mouseX, mouseY]);

  const handleMedallionMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = medallionRef.current?.getBoundingClientRect();
    if (!rect) return;
    setGlow({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div ref={refForNavigate} className={styles.formationContainer}>
      <div className={styles.ambience} aria-hidden="true" />

      <div ref={sectionRef} className={styles.formationInner}>
        <motion.h1
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          Ma formation
        </motion.h1>

        <div className={styles.content}>
          {dust && (
            <div className={styles.dustField} aria-hidden="true">
              {dust.map((mote, i) => (
                <motion.span
                  key={i}
                  className={styles.dustMote}
                  style={{ left: `${mote.left}%` }}
                  initial={{ opacity: 0, y: 0, x: 0 }}
                  animate={{ opacity: [0, 0.85, 0], y: -260, x: mote.drift }}
                  transition={{
                    duration: mote.duration,
                    delay: mote.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </div>
          )}

          <motion.div
            ref={medallionRef}
            className={styles.medallionWrap}
            onMouseMove={handleMedallionMove}
            style={{
              ['--mx' as any]: `${glow.x}%`,
              ['--my' as any]: `${glow.y}%`,
              rotateX: isDesktop ? tiltRotateX : 0,
              rotateY: isDesktop ? tiltRotateY : 0,
              transformPerspective: 900,
            }}
            initial={{ opacity: 0, scale: 0.5, rotate: -120 }}
            animate={isInView ? { opacity: 1, scale: 1, rotate: 0 } : {}}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <svg className={styles.medallionSvg} viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path
                  id="formationRimPath"
                  d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
                />
                <radialGradient id="formationFaceGradient" cx="35%" cy="30%" r="75%">
                  <stop offset="0%" stopColor="#f3d27a" />
                  <stop offset="55%" stopColor="#d4af37" />
                  <stop offset="100%" stopColor="#6b4e16" />
                </radialGradient>
              </defs>

              <g className={styles.rays}>
                {RAYS.map((i) => (
                  <polygon
                    key={i}
                    className={styles.ray}
                    points="100,4 105,34 95,34"
                    transform={`rotate(${(360 / RAY_COUNT) * i} 100 100)`}
                  />
                ))}
              </g>

              <circle className={styles.medallionRing} cx="100" cy="100" r="86" />
              <circle cx="100" cy="100" r="70" fill="url(#formationFaceGradient)" />
              <circle className={styles.medallionInnerRing} cx="100" cy="100" r="70" />

              <text className={styles.rimText}>
                <textPath href="#formationRimPath" startOffset="50%" textAnchor="middle">
                  UNIVERSITÉ DE HAUTE-ALSACE • LICENCE •
                </textPath>
              </text>
            </svg>

            <div className={styles.medallionFace}>
              <span className={styles.medallionMonogram}>UHA 4.0</span>
              <span className={styles.medallionYears}>2020 – 2022</span>
            </div>

            <div className={styles.medallionGlow} aria-hidden="true" />
          </motion.div>

          <div className={styles.tablet}>
            <motion.span
              className={styles.eyebrow}
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              Relique retrouvée dans les ruines
            </motion.span>

            <div className={styles.chiselLines}>
              {DIPLOMA_LINES.map((line, i) => (
                <motion.div
                  key={line.key}
                  className={`${styles.chiselLine} ${styles[line.key]}`}
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={isInView ? { clipPath: 'inset(0 0% 0 0)' } : {}}
                  transition={{ duration: 0.8, delay: 0.35 + i * 0.18, ease: [0.65, 0, 0.35, 1] }}
                >
                  {line.text}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
