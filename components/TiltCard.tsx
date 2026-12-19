import { useRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

type TiltCardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children: ReactNode;
  type?: 'button' | 'submit' | 'reset';
  projectId?: string;
};

export default function TiltCard({ as: Tag = 'div', children, className = '', type, projectId, ...props }: TiltCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  useGSAP(() => {
    const card = cardRef.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!card || reduceMotion || !finePointer) return;

    const tilt = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2));
      const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2));
      gsap.to(card, { rotationX: -y * 5, rotationY: x * 7, transformPerspective: 1000, transformOrigin: 'center center', duration: .32, ease: 'power2.out', overwrite: 'auto' });
    };
    const reset = () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: .8, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
    card.addEventListener('pointermove', tilt);
    card.addEventListener('pointerleave', reset);
    return () => {
      card.removeEventListener('pointermove', tilt);
      card.removeEventListener('pointerleave', reset);
    };
  }, { scope: cardRef });

  return <Tag
    ref={cardRef as never}
    className={`tilt-card perspective-1000 preserve-3d will-change-transform ${className}`.trim()}
    type={type}
    data-project={projectId}
    {...props}
  >{children}</Tag>;
}
