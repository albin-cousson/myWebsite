import styles from '@/styles/welcome.module.scss'
import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from 'react';
import { Particles, ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { Engine, ISourceOptions } from '@tsparticles/engine';

// callback stable au niveau module : ParticlesProvider exige la même référence
// tout au long du cycle de vie de l'app
const initGoldDust = async (engine: Engine) => {
  await loadSlim(engine);
};

const goldDustOptions: ISourceOptions = {
  fullScreen: { enable: false },
  detectRetina: true,
  fpsLimit: 60,
  particles: {
    number: { value: 22 },
    color: { value: ['#d4af37', '#ecd08c', '#f3e3b0'] },
    shape: { type: 'circle' },
    opacity: {
      value: { min: 0.15, max: 0.55 },
      animation: { enable: true, speed: 0.6, sync: false },
    },
    size: { value: { min: 1, max: 2.6 } },
    move: {
      enable: true,
      direction: 'top',
      speed: { min: 0.15, max: 0.5 },
      random: true,
      straight: false,
      outModes: { default: 'out' },
    },
  },
  interactivity: {
    events: { onHover: { enable: false }, onClick: { enable: false } },
  },
};

export default function Welcome({refForNavigate}: {refForNavigate: any}) {
  // 1 = fallback valide : au scroll=0 les transforms sortent la bonne valeur initiale
  const [endAnimation, setEndAnimationt] = useState(1)
  const [isMobile, setIsMobile] = useState(false)
  const [showDust, setShowDust] = useState(false)

  const { scrollYProgress } = useScroll()

  const welcomeImgWithBlurOpacity = useTransform(scrollYProgress, [0, endAnimation], [1, 0]);
  const welcomeImgWithoutBlurOpacity = useTransform(scrollYProgress, [0, endAnimation], [0, 1]);
  const welcomeTextScale = useTransform(scrollYProgress, [0, endAnimation], [1, 10]);
  const welcomeTextOpacity = useTransform(scrollYProgress, [0, endAnimation / 2, endAnimation], [1, 1, 0]);

  useEffect(() => {
    const totalPageHeight = document.documentElement.scrollHeight / document.documentElement.clientHeight * 100;
    const remainingPageHeight = +totalPageHeight - 100;
    const percentageOfTotalPage = 100 / remainingPageHeight;
    setEndAnimationt(percentageOfTotalPage)
  }, []);

  useEffect(() => {
    const verifyIsMobile = () => setIsMobile(window.matchMedia('(max-width: 767px)').matches);
    verifyIsMobile();
    window.addEventListener('resize', verifyIsMobile);
    return () => window.removeEventListener('resize', verifyIsMobile);
  }, []);

  useEffect(() => {
    setShowDust(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const treasureMapSrc = isMobile ? '/background/treasureMapMobile.svg' : '/background/treasureMapDesktop.svg';

  return (    
    <>
      <div ref={refForNavigate} className={styles.welcomeContainer}>
        <div className={styles.welcomeMotionWrapper}>
          <motion.img className={styles.welcomeMotionImage} src={treasureMapSrc} alt=""
            initial={{ opacity: 0 }}
            style={{
              zIndex: 1,
              opacity: welcomeImgWithoutBlurOpacity
            }}
          />
          <motion.img className={`${styles.welcomeMotionImage} ${styles.welcomeMotionImageBlur}`} src={treasureMapSrc} alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{
              zIndex: 2,
              opacity: welcomeImgWithBlurOpacity
            }}
          />
          {showDust && (
            <ParticlesProvider init={initGoldDust}>
              <Particles
                id="welcomeGoldDust"
                className={styles.welcomeDust}
                options={goldDustOptions}
              />
            </ParticlesProvider>
          )}
          <motion.h1 className={styles.welcomeMotionText}
            initial={{ opacity: 0, scale: 1}}
            animate={{ opacity: 1, scale: 1}}
            transition={{ duration: 0.6 }}
            style={{
              scale: welcomeTextScale,
              opacity: welcomeTextOpacity,
            }}
          >
            BIENVENUE<br/> SUR MON<br/> CV <span className={styles.highlight}>INTERACTIF</span>
          </motion.h1>
        </div>
      </div>
    </>
  )
}
