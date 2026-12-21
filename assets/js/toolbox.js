import { compact } from './mode.js';
import { projects } from '../../src/data/projects';
import { gsap } from 'gsap';
import './toolbox.css';

const tau = Math.PI * 2;
const pad = n => String(n).padStart(2, '0');
const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z" fill="currentColor"/></svg>';

// Project the globe's latitude rings and points onto the canvas in local coordinates.
function globeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const points = Array.from({ length: 420 }, (_, i) => {
    const y = (i + .5) / 210 - 1;
    return { y, radius: Math.sqrt(1 - y * y), angle: i * 2.399963 };
  });
  const light = getComputedStyle(canvas).getPropertyValue('--cyan').trim();
  function draw(turn) {
    const unit = canvas.width / 2;
    ctx.setTransform(unit, 0, 0, unit, unit, unit);
    ctx.clearRect(-1, -1, 2, 2);
    ctx.rotate(-.35);
    ctx.lineWidth = .006;
    ctx.strokeStyle = light;
    ctx.fillStyle = light;
    ctx.globalAlpha = .25;
    for (let i = -3; i <= 3; i++) {
      const y = i / 4;
      const r = .96 * Math.sqrt(1 - y * y);
      ctx.beginPath();
      ctx.ellipse(0, y * .93, r, r * .22, 0, 0, tau);
      ctx.stroke();
    }
    for (const point of points) {
      const angle = point.angle + turn;
      const z = point.radius * Math.cos(angle);
      const x = point.radius * Math.sin(angle);
      const y = point.y * .976 + z * .22;
      ctx.globalAlpha = .5 + z * .47;
      ctx.beginPath();
      ctx.arc(x * .96, y * .96, .011 + z * .006, 0, tau);
      ctx.fill();
    }
  }
  return draw;
}

export function mountToolbox(root, groups) {
  if (!root || !groups.length) return;
  const titles = groups.map(group => group.title.toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase()).replace(/\bAi\b/, 'AI'));
  const labels = titles.map(title => title.split(' & ')[0]);
  root.innerHTML = `
    <div class="tool-stage" role="group" aria-label="Technology categories">
      <div class="tool-core" aria-hidden="true"><canvas width="420" height="420"></canvas><b>NR</b></div>
      <div class="tool-plane">
        <div class="tool-ring"></div>
        ${labels.map((label, i) => `<button type="button" class="tool-star" style="--angle:${i * 360 / groups.length}deg" aria-controls="tool-detail">${star}${label}</button>`).join('')}
      </div>
    </div>
    <div class="tool-panel">
      <div class="tool-controls">
        <span class="tool-index"></span>
        <button type="button" aria-label="Previous category">←</button>
        <button type="button" class="tool-play"></button>
        <button type="button" aria-label="Next category">→</button>
      </div>
      <div id="tool-detail" aria-live="polite" aria-atomic="true">
        <h3></h3><p></p><ul></ul><div class="proof"></div>
      </div>
    </div>`;
  const stage = root.querySelector('.tool-stage');
  const plane = root.querySelector('.tool-plane');
  const stars = Array.from(root.querySelectorAll('.tool-star'));
  const [prev, play, next] = root.querySelectorAll('.tool-controls button');
  const detail = root.querySelector('#tool-detail');
  const draw = globeRenderer(root.querySelector('canvas'));
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const position = { step: 0 };
  const count = groups.length;
  const wrap = gsap.utils.wrap(0, count);
  let active = -1;
  let playing = !media.matches && !compact();
  let inView = false;
  let time = 0;
  let drag;
  let suppressClick = false;
  let reveal;

  function paint() {
    plane.style.setProperty('--spin', `${-position.step * 360 / count}deg`);
    draw(time + position.step * tau / count);
  }
  function tick(_, delta) {
    time += Math.min(delta, 50) * .00034;
    draw(time + position.step * tau / count);
    plane.style.setProperty('--drift', `${Math.sin(time) * 5}deg`);
  }
  function syncPlayback() {
    gsap.ticker.remove(tick);
    if (inView && playing && !document.hidden) gsap.ticker.add(tick);
    play.textContent = playing ? 'Ⅱ' : '▶';
    play.title = playing ? 'Pause globe' : 'Play globe';
    play.setAttribute('aria-label', play.title);
  }
  function select(step) {
    const index = wrap(step);
    const motion = playing || !media.matches && !compact();
    gsap.killTweensOf(position);
    if (motion) {
      gsap.to(position, { step, duration: .72, ease: 'power3.out', onUpdate: paint });
    } else {
      position.step = step;
      paint();
    }
    if (active === index) return;
    active = index;
    stars.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const group = groups[index];
    root.querySelector('.tool-index').textContent = `${pad(index + 1)} / ${pad(count)}`;
    detail.querySelector('h3').textContent = titles[index];
    detail.querySelector('p').textContent = group.caption;
    reveal?.kill();
    const tags = group.values.map(value => {
      const item = document.createElement('li');
      item.textContent = value;
      return item;
    });
    detail.querySelector('ul').replaceChildren(...tags);
    const examples = [['namai','designify'], ['designify','routeguard'], ['routeguard','namai','designify'], ['designify','namai'], ['routeguard']][index];
    detail.querySelector('.proof').replaceChildren(...examples.map(id => {
      const project = projects.find(item => item.art === id);
      const link = document.createElement('a');
      link.href = '#case/' + id;
      link.textContent = project.name + ' ↗';
      return link;
    }));
    if (motion) {
      reveal = gsap.fromTo(tags, { opacity: 0, rotationX: -55, y: 12 }, {
        opacity: 1, rotationX: 0, y: 0, duration: .4, stagger: .035, ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }
  }
  function choose(index) {
    select(index + count * Math.round((position.step - index) / count));
  }
  stars.forEach((button, index) => button.addEventListener('click', event => {
    if (!suppressClick || !event.detail) choose(index);
  }));
  prev.addEventListener('click', () => choose(wrap(active - 1)));
  next.addEventListener('click', () => choose(wrap(active + 1)));
  play.addEventListener('click', () => { playing = !playing; syncPlayback(); });
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    choose(wrap(active + (event.key === 'ArrowRight' ? 1 : -1)));
    stars[active].focus({ preventScroll: true });
  });

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    gsap.killTweensOf(position);
    drag = { id: event.pointerId, x: event.clientX, start: position.step, pitch: stage.clientWidth * .28 };
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !event.buttons) return;
    const dx = drag.x - event.clientX;
    if (!suppressClick && Math.abs(dx) < 6) return;
    if (!suppressClick) {
      stage.setPointerCapture(event.pointerId);
      gsap.killTweensOf(position);
      suppressClick = true;
    }
    position.step = drag.start + dx / drag.pitch;
    paint();
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (suppressClick) select(Math.round(position.step));
    else choose(active);
  }
  stage.addEventListener('pointerleave', event => {
    if (!stage.hasPointerCapture(event.pointerId)) release(event);
  });
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncPlayback();
  });
  observer.observe(stage);
  document.addEventListener('visibilitychange', syncPlayback);
  function resetMotion() {
    playing = !media.matches && !compact();
    syncPlayback();
  }
  media.addEventListener('change', resetMotion);
  document.addEventListener('portfolio:mode', resetMotion);
  import.meta.hot?.dispose(() => {
    document.removeEventListener('portfolio:mode', resetMotion);
    observer.disconnect();
    gsap.ticker.remove(tick);
    gsap.killTweensOf(position);
    reveal?.kill();
    document.removeEventListener('visibilitychange', syncPlayback);
    media.removeEventListener('change', resetMotion);
  });
  paint();
  select(0);
  syncPlayback();
}
