import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import parallaxImage from '../../public/background/parallaxImage.png';
import parallaxImageForMobile from '../../public/background/parallaxImageForMobile.png';
import styles from '@/styles/parallaxImage.module.scss';

export default function ParallaxImage({ refForNavigate }: { refForNavigate: any }) {
  const [isMobile, setIsMobile] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const zoomSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMobile(window.matchMedia('(max-width: 767px)').matches);
    const verifyIsMobile = () => {
      setIsMobile(window.matchMedia('(max-width: 767px)').matches);
    };
    window.addEventListener('resize', verifyIsMobile);
    return () => window.removeEventListener('resize', verifyIsMobile);
  }, []);

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  // la photo démarre en gros plan et se dézoome au fil du scroll de la section,
  // comme si on reculait pour révéler toute la scène (photo d'expédition qu'on développe).
  // Le ref est posé sur le conteneur NON sticky (auto-height = celle de son enfant sticky) :
  // sa propre position défile normalement, contrairement à l'enfant .imageWrapper qui reste
  // pinné à l'écran — c'est ce mouvement "normal" qu'on lit pour obtenir une progression
  // continue pendant toute la durée où la photo reste visible à l'écran
  const { scrollYProgress } = useScroll({
    target: zoomSectionRef,
    offset: ['start end', 'end start'],
  });
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.45, 1]);

  const getImageSource = () => {
    if (isMobile) {
      return parallaxImageForMobile;
    } else {
      return parallaxImage;
    }
  };

  return (
    <>
      <div ref={refForNavigate}></div>
      <div ref={zoomSectionRef} className={styles.zoomSection}>
        <div className={styles.imageWrapper}>
          <motion.div
            className={styles.zoomLayer}
            style={{ scale: reduceMotion ? 1 : imageScale }}
          >
            <Image
              src={getImageSource()}
              alt="Photo de profil"
              placeholder="blur"
              quality={100}
              fill
              sizes="100vw"
              style={{
                objectFit: 'cover',
              }}
            />
          </motion.div>

          <div className={styles.grainOverlay} aria-hidden="true" />
          <div className={styles.tint} aria-hidden="true" />
          <div className={styles.vignette} aria-hidden="true" />

          <span className={`${styles.corner} ${styles.cornerTL}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerTR}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBL}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBR}`} aria-hidden="true" />

          <div className={styles.heroContent}>
            <p className={styles.role}>Développeur Full-Stack - Typescript | Node.js</p>
            {/* 👇 remplace par ton nom et ton titre */}
            <h1 className={styles.name}>Albin Cousson</h1>
          </div>
        </div>
      </div>

      {/* filtre de grain "vieux papier" : réutilisé par .grainOverlay via filter: url(#oldPaperGrain) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="oldPaperGrain" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="3"
            stitchTiles="stitch"
            seed="7"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 0"
          />
        </filter>
      </svg>
    </>
  );
}
