import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import styles from '@/styles/intro.module.scss'

gsap.registerPlugin(ScrollTrigger, SplitText);

// useLayoutEffect s'applique avant le premier paint : le texte reste caché dès le
// départ au lieu de s'afficher un instant puis disparaître pour laisser place à l'effet
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function Intro({ refForNavigate }: { refForNavigate: any }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const bodyRef = useRef<HTMLHeadingElement>(null);

    useIsomorphicLayoutEffect(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const container = containerRef.current;
        const title = titleRef.current;
        const body = bodyRef.current;
        if (reduceMotion || !container || !title || !body) return;

        let splitTitle: SplitText | undefined;
        let splitBody: SplitText | undefined;

        // titre "gravé" lettre par lettre ; paragraphe gravé ligne par ligne,
        // balayage gauche à droite façon lignes du diplôme dans "Ma formation"
        const ctx = gsap.context(() => {
            splitTitle = new SplitText(title, { type: 'chars' });
            splitBody = new SplitText(body, { type: 'lines' });

            gsap.from(splitTitle.chars, {
                opacity: 0,
                yPercent: 130,
                rotateX: -80,
                stagger: 0.025,
                duration: 0.7,
                ease: 'back.out(1.6)',
                scrollTrigger: { trigger: container, start: 'top 72%', once: true },
            });

            // le soulignement (dessiné via le background du h1) se trace en même
            // temps que le titre se grave, au lieu d'être visible en permanence
            gsap.fromTo(title,
                { backgroundSize: '0% 3px, 0% 3px' },
                {
                    backgroundSize: '100% 3px, 0% 3px',
                    duration: 0.9,
                    ease: 'power2.out',
                    clearProps: 'backgroundSize',
                    scrollTrigger: { trigger: container, start: 'top 72%', once: true },
                }
            );

            gsap.fromTo(splitBody.lines,
                { clipPath: 'inset(0 100% 0 0)' },
                {
                    clipPath: 'inset(0 0% 0 0)',
                    duration: 0.8,
                    stagger: 0.12,
                    ease: 'power3.inOut',
                    scrollTrigger: { trigger: container, start: 'top 62%', once: true },
                }
            );
        }, container);

        return () => {
            ctx.revert();
            splitTitle?.revert();
            splitBody?.revert();
        };
    }, []);

    return (
        <div ref={refForNavigate} className={styles.introContainer}>
            <div>
            <div ref={containerRef} className={styles.intro}>
                <h1 ref={titleRef}>
                    A PROPOS
                </h1>
                <h2 ref={bodyRef}>
                    Fort de <span className={styles.span}>2 ans d&apos;expérience professionnelle</span> et d&apos;une <span className={styles.span}>expertise solide</span> acquise grâce à ma formation, je maîtrise aussi bien le développement <span className={styles.span}>front-end</span> que <span className={styles.span}>back-end</span> pour vous <span className={styles.span}>aider</span> à transformer votre <span className={styles.span}>vision</span> en <span className={styles.span}>réalité</span>. Passionné par la création de solutions <span className={styles.span}>innovantes</span> et <span className={styles.span}>sur mesure</span>, je suis prêt à m&apos;investir à vos côtés pour vous permettre de vous <span className={styles.span}>démarquer</span> dans votre secteur.
                </h2>
            </div>
            </div>
        </div>
    );
}