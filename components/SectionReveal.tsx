import { useRef, type ElementType, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type SectionRevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  trigger?: string;
};

export default function SectionReveal({ as: Tag = 'div', children, className = '', id, trigger }: SectionRevealProps) {
  const containerRef = useRef<HTMLElement>(null);
  useGSAP(() => {
    const container = containerRef.current;
    if (!container || document.documentElement.hasAttribute('data-recruiter')) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const targets = gsap.utils.toArray<HTMLElement>('.gsap-reveal', container);
      if (!targets.length) return;
      gsap.fromTo(targets,
        { y: 18, opacity: 0, rotationX: 0, transformPerspective: 1000, transformOrigin: 'center bottom' },
        { y: 0, opacity: 1, rotationX: 0, stagger: .05, duration: .55, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: trigger ? (container.matches(trigger) ? container : container.querySelector(trigger)) : container, start: 'top 76%', once: true } }
      );
    });
    return () => media.revert();
  }, { scope: containerRef });

  return <Tag ref={containerRef as never} id={id} className={className}>{children}</Tag>;
}
