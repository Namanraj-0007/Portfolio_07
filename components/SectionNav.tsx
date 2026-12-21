import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './SectionNav.css';

const format = (value: number) => String(value).padStart(2, '0');

export default function SectionNav() {
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('section[id][data-nav-title]'));
    if (!targets.length) return;
    setSections(targets);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    let frame = 0;
    let timer = 0;
    let current = 0;
    let previousY = window.scrollY;
    function reveal() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (previousY === window.scrollY) return;
        previousY = window.scrollY;
        if (!reduced.matches && !document.documentElement.hasAttribute('data-recruiter')) {
          const rect = targets[current].getBoundingClientRect();
          const progress = (innerHeight / 2 - rect.top) / Math.max(rect.height, 1);
          const tilt = Math.max(-1, Math.min(1, progress * 2 - 1)) * 8;
          nav.current?.style.setProperty('--tilt', `${tilt}deg`);
        }
        setVisible(window.scrollY > targets[0].offsetHeight * .65);
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          setVisible(false);
          nav.current?.style.removeProperty('--tilt');
        }, 1500);
      });
    }
    window.addEventListener('scroll', reveal, options);

    // Observe a narrow band at the viewport midpoint, even for very tall sections.
    const update = () => {
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const next = targets.findIndex(section => section.getBoundingClientRect().bottom > innerHeight / 2);
      current = bottom || next < 0 ? targets.length - 1 : next;
      setActive(current);
    };
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      const inset = Math.max(0, Math.floor(innerHeight / 2) - 1);
      observer = new IntersectionObserver(update, { rootMargin: `-${inset}px 0px` });
      targets.forEach(target => observer.observe(target));
      update();
    }
    observe();
    window.addEventListener('resize', observe, options);
    window.addEventListener('scrollend', update, options);
    return () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  if (!sections.length) return null;
  const last = sections.length - 1;
  const style = { '--active': active, '--last': last } as CSSProperties;

  function go(index: number) {
    history.pushState(null, '', '#' + sections[index].id);
    sections[index].scrollIntoView({
      behavior: document.documentElement.hasAttribute('data-recruiter') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }

  return (
    <nav ref={nav} className="section-wheel" aria-label="Section navigation"
      data-visible={visible} style={style}
      onKeyDown={event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        const buttons = nav.current!.querySelectorAll('button');
        const index = Array.from(buttons).indexOf(event.target as HTMLButtonElement);
        const next = Math.max(0, Math.min(last, index + (event.key === 'ArrowDown' ? 1 : -1)));
        buttons[next].focus({ preventScroll: true });
        go(next);
      }}>
      <div className="wheel-card" aria-live="polite" aria-atomic="true">
        <div key={sections[active].id}>
          <span>{format(active + 1)} / {format(sections.length)}</span>
          <strong>{sections[active].dataset.navTitle}</strong>
        </div>
      </div>
      <div className="wheel-track">
        <div className="wheel-hub">
          <div className="wheel-cylinder">
            {sections.map((section, index) => {
              const distance = Math.abs(index - active);
              return (
                <button type="button" key={section.id} tabIndex={distance ? -1 : 0}
                  aria-label={`Go to section ${index + 1}: ${section.dataset.navTitle}`}
                  aria-current={distance ? undefined : 'location'}
                  data-far={distance > 1}
                  data-outside={distance > 2}
                  style={{ '--index': index, '--distance': distance } as CSSProperties}
                  onClick={() => go(index)}>
                  {format(index + 1)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
