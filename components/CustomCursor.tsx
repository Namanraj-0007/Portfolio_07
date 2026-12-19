import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const INTERACTIVE = 'a,button,[role="button"],summary,[data-cursor="interactive"]';
const TEXT_ENTRY = 'input:not([type="range"]),textarea,[contenteditable="true"]';
const NATIVE_CURSOR = `${TEXT_ENTRY},select,input[type="range"]`;

export default function CustomCursor() {
  const pointerRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<SVGSVGElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const tapRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const pointer = pointerRef.current;
    const glyph = glyphRef.current;
    const ring = ringRef.current;
    const tap = tapRef.current;
    if (!pointer || !glyph || !ring || !tap) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const body = document.body;
    let xTo: ((value: number) => void) | undefined;
    let yTo: ((value: number) => void) | undefined;
    let ringXTo: ((value: number) => void) | undefined;
    let ringYTo: ((value: number) => void) | undefined;
    let hideTimer = 0;
    let cursorEnabled = false;
    let lastX = 0;
    let lastY = 0;

    const setDesktopCursor = (enabled: boolean) => {
      const nextEnabled = finePointer && enabled;
      if (cursorEnabled === nextEnabled) return;
      cursorEnabled = nextEnabled;
      body.classList.toggle('custom-cursor-active', nextEnabled);
      gsap.to(pointer, { autoAlpha: nextEnabled ? 1 : 0, duration: prefersReducedMotion ? 0 : .12, overwrite: true });
    };

    if (finePointer) {
      xTo = gsap.quickTo(pointer, 'x', { duration: prefersReducedMotion ? 0 : .055, ease: 'power2.out' });
      yTo = gsap.quickTo(pointer, 'y', { duration: prefersReducedMotion ? 0 : .055, ease: 'power2.out' });
      ringXTo = gsap.quickTo(ring, 'x', { duration: prefersReducedMotion ? 0 : .16, ease: 'power3.out' });
      ringYTo = gsap.quickTo(ring, 'y', { duration: prefersReducedMotion ? 0 : .16, ease: 'power3.out' });
    }

    const showTap = (x: number, y: number, showPointer: boolean) => {
      gsap.killTweensOf(tap);
      gsap.set(tap, { x, y, xPercent: -50, yPercent: -50, scale: .2, autoAlpha: .85 });
      gsap.to(tap, { scale: 1.7, autoAlpha: 0, duration: prefersReducedMotion ? .2 : .52, ease: 'power2.out', overwrite: true });

      if (showPointer && finePointer) {
        window.clearTimeout(hideTimer);
        gsap.killTweensOf(pointer);
        gsap.set(pointer, { x, y, scale: .88, autoAlpha: 1 });
        body.classList.add('custom-cursor-active');
        gsap.to(pointer, { scale: 1, duration: prefersReducedMotion ? 0 : .18, ease: 'back.out(2)', overwrite: true });
        hideTimer = window.setTimeout(() => setDesktopCursor(false), 520);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !finePointer) return;
      window.clearTimeout(hideTimer);
      const nativeCursor = event.target instanceof Element && event.target.closest(NATIVE_CURSOR);
      setDesktopCursor(!nativeCursor);
      xTo?.(event.clientX);
      yTo?.(event.clientY);
      ringXTo?.(event.clientX);
      ringYTo?.(event.clientY);
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (dx || dy) gsap.to(glyph, { rotateY: Math.max(-16, Math.min(16, dx * .7)), rotateX: Math.max(-16, Math.min(16, -dy * .7)), duration: prefersReducedMotion ? 0 : .12, overwrite: true });
      lastX = event.clientX;
      lastY = event.clientY;
    };

    const onPointerOver = (event: PointerEvent) => {
      if (!finePointer || event.pointerType === 'touch' || !(event.target instanceof Element)) return;
      const target = event.target.closest(INTERACTIVE);
      const nativeCursor = event.target.closest(NATIVE_CURSOR);
      setDesktopCursor(!nativeCursor);
      gsap.to(glyph, { scale: target ? .82 : 1, rotate: target ? -8 : 0, rotateX: 0, rotateY: 0, duration: prefersReducedMotion ? 0 : .18, ease: 'power2.out', overwrite: true });
      gsap.to(ring, { scale: target ? 1.35 : 1, autoAlpha: target ? .9 : .55, duration: prefersReducedMotion ? 0 : .18, ease: 'power2.out', overwrite: true });
    };

    const onPointerDown = (event: PointerEvent) => showTap(event.clientX, event.clientY, false);

    const onClick = (event: MouseEvent) => {
      if (event.detail !== 0 || !(event.target instanceof Element) || !event.target.closest(INTERACTIVE)) return;
      const rect = event.target.getBoundingClientRect();
      showTap(rect.left + rect.width / 2, rect.top + rect.height / 2, false);
    };

    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !finePointer) return;
      setDesktopCursor(false);
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onClick);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.clearTimeout(hideTimer);
      body.classList.remove('custom-cursor-active');
      gsap.killTweensOf([pointer, glyph, ring, tap]);
    };
  }, []);

  return <div className="custom-cursor-layer" aria-hidden="true">
    <div className="custom-cursor" ref={pointerRef}>
      <svg ref={glyphRef} className="custom-cursor-glyph" viewBox="0 0 40 54" focusable="false">
        <path d="M2 2 3 48 14 35 22 52 30 48 22 31 38 30Z" />
      </svg>
    </div>
    <span className="custom-cursor-ring" ref={ringRef} />
    <span className="custom-cursor-tap" ref={tapRef} />
  </div>;
}
