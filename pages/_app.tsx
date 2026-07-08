import '@/styles/globals.css'
import styles from '@/styles/Home.module.css'
import type { AppProps } from 'next/app'
import { useState, useRef, useEffect } from 'react';
import { motion } from "framer-motion";
import { Michroma } from 'next/font/google'
import { Analytics } from "@vercel/analytics/react"
import Lenis from 'lenis';

const inter = Michroma({ subsets: ['latin'], weight: ['400'], })

export default function App({ Component, pageProps }: AppProps) {
  const cursorRef = useRef<any>()

  const [cursorIsClick, setCursorIsClick] = useState(false);

  const cursorPos = (e: any) => {
    if(cursorRef.current != null) {
      cursorRef.current.style.top = (e.pageY - 5) - window.scrollY + "px";
      cursorRef.current.style.left = e.pageX - 25 + "px";
    }
  }

  // scroll fluide et inertiel : Lenis pilote le scroll natif de la fenêtre
  // (pas de wrapper virtuel), donc les 'scroll' events natifs continuent de se
  // déclencher normalement pour useScroll() de Framer Motion et handleScroll()
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <main className={inter.className} onMouseEnter={cursorPos} onMouseDown={()=>setCursorIsClick(true)} onMouseMove={cursorPos} onMouseUp={()=>setCursorIsClick(false)}>
      {!cursorIsClick ? <motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} ref={cursorRef} className={styles.persoCursor} src="/cursors/cursor.png" alt=""/> : <motion.img ref={cursorRef} className={styles.persoCursor} src="/cursors/cursorOnClick.png" alt=""/>}
      <Component {...pageProps} />
      <Analytics />
    </main>
  )
}