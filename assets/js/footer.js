import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './footer.css';

gsap.registerPlugin(ScrollTrigger);

const footer = document.querySelector('.signature-footer');
footer.querySelector('#footer-year').textContent = String(new Date().getFullYear());

// Leave the floating shortcut available until the footer takes its place.
const observer = new IntersectionObserver(([entry]) => {
  footer.classList.toggle('in-view', entry.isIntersecting);
});
observer.observe(footer.querySelector('.footer-colophon'));

const motion = gsap.matchMedia();
motion.add('(prefers-reduced-motion: no-preference)', () => {
  if (document.documentElement.hasAttribute('data-recruiter')) return;
  for (const [selector, distance] of [['.footer-columns', 12], ['.footer-name', 20]]) {
    const block = footer.querySelector(selector);
    gsap.from(selector === '.footer-name' ? block : block.children, {
      y: distance, opacity: .45, stagger: .06, ease: 'power2.out', duration: .65,
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: block, start: 'clamp(top 92%)', once: true },
    });
  }
});

import.meta.hot?.dispose(() => {
  observer.disconnect();
  motion.revert();
});

