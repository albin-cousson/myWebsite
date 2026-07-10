import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import styles from '@/styles/footer.module.scss'

const MAGNETIC_RADIUS = 70;
const MAGNETIC_MAX_PULL = 18;
const MAGNETIC_SPRING = { stiffness: 300, damping: 20, mass: 0.5 };

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
}

// bouton "attiré" par le curseur dans un rayon donné, façon aimant — utilisé pour
// le mail/tél/réseaux du footer, le point d'arrivée de l'expédition ("X marque l'endroit")
function MagneticLink({ className, href, target, rel, ariaLabel, hoverScale, children }: {
    className: string;
    href: string;
    target?: string;
    rel?: string;
    ariaLabel?: string;
    hoverScale?: number;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLAnchorElement>(null);
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        setEnabled(
            window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }, []);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, MAGNETIC_SPRING);
    const springY = useSpring(y, MAGNETIC_SPRING);

    const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (!enabled) return;
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distX = e.clientX - centerX;
        const distY = e.clientY - centerY;
        const distance = Math.hypot(distX, distY);

        if (distance < MAGNETIC_RADIUS) {
            const pull = clamp((MAGNETIC_RADIUS - distance) / MAGNETIC_RADIUS, 0, 1);
            x.set(clamp(distX * 0.4, -MAGNETIC_MAX_PULL, MAGNETIC_MAX_PULL) * pull);
            y.set(clamp(distY * 0.4, -MAGNETIC_MAX_PULL, MAGNETIC_MAX_PULL) * pull);
        } else {
            x.set(0);
            y.set(0);
        }
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.a
            ref={ref}
            className={className}
            href={href}
            target={target}
            rel={rel}
            aria-label={ariaLabel}
            whileHover={hoverScale ? { scale: hoverScale } : undefined}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ x: springX, y: springY }}
        >
            {children}
        </motion.a>
    );
}

export default function Footer({ refForNavigate, isScrollMiddle }: { refForNavigate: any, isScrollMiddle: any }) {
    return (
        <>
            <div ref={refForNavigate} className={styles.sectionFooterSpacer}></div>
            <div className={styles.footer} style={{ zIndex: isScrollMiddle ? "0" : "-10" }}>
                <div className={styles.footerContent}>
                    <h2 className={styles.footerHeading}>✺ Let&apos;s <br />collaborate</h2>
                    <div className={styles.footerContact}>
                        <MagneticLink className={styles.footerContactMail} href="mailto:albincousson7@gmail.com">
                            albincousson7@gmail.com
                        </MagneticLink>
                        <MagneticLink className={styles.footerContactTel} href="tel:0615069837">
                            06.15.06.98.37
                        </MagneticLink>
                    </div>
                    <div className={styles.footerSocials}>
                        <MagneticLink className={styles.socialLink} href="https://www.linkedin.com/in/albin-cousson-b80926382/" target="_blank" rel="noopener noreferrer" ariaLabel="LinkedIn" hoverScale={1.1}>
                            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45C23.2 24 24 23.23 24 22.27V1.73C24 .77 23.2 0 22.22 0z"/>
                            </svg>
                        </MagneticLink>
                        <MagneticLink className={styles.socialLink} href="https://github.com/albin-cousson" target="_blank" rel="noopener noreferrer" ariaLabel="GitHub" hoverScale={1.1}>
                            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.05.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.19.69.8.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
                            </svg>
                        </MagneticLink>
                    </div>
                </div>
            </div>
        </>
    );
}
