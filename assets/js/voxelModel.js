import { compact } from './mode.js';
import { gsap } from 'gsap';

const shapes = {
  robot: [
    '......3......',
    '......1......',
    '...1111111...',
    '..111111111..',
    '.21444444412.',
    '.21411411412.',
    '.21444444412.',
    '..111111111..',
    '.....22......',
    '..2.11311.2..',
    '..2.11111.2..',
    '....2...2....',
  ],
  heart: [
    '..222...222..',
    '.23322.22222.',
    '2332222222222',
    '2322222222222',
    '2222222222222',
    '.22222222222.',
    '..222222222..',
    '...2222222...',
    '....22222....',
    '.....222.....',
    '......2......',
  ],
  bolt: [
    '......1111.',
    '.....1111..',
    '....1111...',
    '...1111....',
    '..1111.....',
    '.111333333.',
    '....33333..',
    '....3333...',
    '...3333....',
    '...333.....',
    '..33.......',
    '..3........',
  ],
  code: [
    '........3......',
    '.......33......',
    '...1...3...2...',
    '..11...3...22..',
    '.11...33....22.',
    '11....3......22',
    '.11...3.....22.',
    '..11.33....22..',
    '...1.3.....2...',
    '.....3.........',
  ],
};

// Eight corners in binary xyz order, with one visible face per axis.
const corners = Array.from({ length: 8 }, (_, i) =>
  [1, 2, 4].map(bit => i & bit ? .475 : -.475));
const faces = [[0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 5, 4], [2, 3, 7, 6], [0, 1, 3, 2], [4, 5, 7, 6]];

function build(name) {
  const rows = shapes[name];
  const blocks = [];
  rows.forEach((row, j) => [...row].forEach((color, i) => {
    if (color === '.') return;
    const depth = name === 'robot' && j >= 2 && j < 8 ? 3 : 2;
    for (let k = 0; k < depth; k++) {
      blocks.push({ x: i - (row.length - 1) / 2, y: j - (rows.length - 1) / 2,
        z: k - (depth - 1) / 2, color: +color });
    }
  }));
  return blocks;
}

export function createVoxelModel(canvas) {
  const ctx = canvas.getContext('2d');
  const style = getComputedStyle(canvas);
  const palette = ['', '--cyan', '--violet', '--voxel-light', '--night'].map(key => style.getPropertyValue(key).trim());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pose = { yaw: -.34, pitch: .18, spread: 0 };
  const names = Object.keys(shapes);
  let name = names[0];
  let blocks = build(name);
  let drag;
  let visible = false;
  let spinning = !reduced.matches && !compact();
  let clock = 0;
  let burstTime = 0;
  let nextBurst = 5;
  let transition;

  function draw() {
    const cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw);
    const cx = Math.cos(pose.pitch), sx = Math.sin(pose.pitch);
    function rotate(x, y, z) {
      const depth = z * cy - x * sy;
      return [x * cy + z * sy, y * cx - depth * sx, y * sx + depth * cx];
    }
    const offsets = corners.map(corner => rotate(...corner));
    const sides = [sy > 0 ? 0 : 1, sx > 0 ? 3 : 2, cy > 0 ? 5 : 4];
    const pulse = Math.sin(Math.PI * burstTime / 2.4) ** 2;
    const sorted = blocks.map(({ x, y, z, color }, i) => {
      if (pulse) {
        // Keep each block on a stable spiral so it returns to its original position.
        const angle = i * 2.39996 + burstTime * 3 + y * .26;
        const radius = 4 + (i % 13) * .28;
        x += (radius * Math.cos(angle) - x) * pulse;
        y += (4.1 * Math.sin(i * 7.31 + burstTime) - y) * pulse;
        z += (radius * Math.sin(angle) - z) * pulse;
      }
      const spread = 1 + pose.spread;
      return { center: rotate(x * spread, y * spread, z * spread), color };
    }).sort((a, b) => a.center[2] - b.center[2]);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const { center: [x,y,z], color } of sorted) {
      const points = offsets.map(([dx,dy,dz]) => {
        const scale = 39 / (1 - (z + dz) / 38);
        return [420 + (x + dx) * scale, 284 + Math.sin(clock * 2) * 12 + (y + dy) * scale];
      });
      for (const side of sides) {
        ctx.beginPath();
        for (const vertex of faces[side]) ctx.lineTo(...points[vertex]);
        ctx.closePath();
        ctx.fillStyle = palette[color];
        ctx.fill();
        ctx.fillStyle = side === 2 ? 'rgba(255,255,255,.28)' :
          side === 3 ? 'rgba(0,0,0,.46)' : side < 2 ? 'rgba(0,0,0,.27)' : 'rgba(255,255,255,.04)';
        ctx.fill();
      }
    }
  }
  function tick(_, delta) {
    const dt = Math.min(delta, 50) / 1000;
    if (spinning && !transition?.isActive()) {
      clock += dt;
      pose.yaw += dt * (.72 + .24 * Math.sin(clock * 1.6));
      pose.pitch = .16 + Math.sin(clock * 1.25) * .17;
      if (clock >= nextBurst && !burstTime) {
        burstTime = .001;
        nextBurst = clock + 14;
      }
    }
    if (burstTime && (burstTime += dt) >= 2.4) {
      burstTime = 0;
      sync();
    }
    draw();
  }
  function sync() {
    gsap.ticker.remove(tick);
    if (visible && (spinning || burstTime) && !document.hidden) gsap.ticker.add(tick);
  }
  function spin(enabled = !spinning) {
    spinning = enabled;
    if (!enabled) {
      burstTime = 0;
      transition?.progress(1);
      draw();
    }
    sync();
  }
  function burst() {
    transition?.progress(1);
    burstTime = .001;
    nextBurst = clock + 14;
    sync();
  }
  function change(next = names[(names.indexOf(name) + 1) % names.length]) {
    burstTime = 0;
    nextBurst = clock + 10;
    sync();
    transition?.progress(1);
    name = next;
    const swap = () => {
      blocks = build(name);
      pose.yaw = -.34;
      pose.pitch = .18;
      canvas.setAttribute('aria-label', `3D pixel ${name}. Drag or use arrow keys to rotate. Enter changes shape.`);
      draw();
    };
    if (compact() || reduced.matches) return swap();
    transition = gsap.timeline({ onUpdate: draw })
      .to(pose, { spread: .16, yaw: '+=1.25', duration: .23, ease: 'power2.in' })
      .call(swap)
      .fromTo(pose, { yaw: -1.55 }, { yaw: -.34, spread: 0, duration: .52, ease: 'back.out(1.35)', immediateRender: false });
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  const onMotionChange = () => spin(!reduced.matches && !compact());
  reduced.addEventListener('change', onMotionChange);
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    transition?.progress(1);
    spin(false);
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ...pose };
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    pose.yaw = drag.yaw + (event.clientX - drag.x) * .016;
    pose.pitch = gsap.utils.clamp(-.85, .85, drag.pitch - (event.clientY - drag.y) * .012);
    draw();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      change();
    } else if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      spin(false);
      if (event.key === 'ArrowLeft') pose.yaw -= .25;
      if (event.key === 'ArrowRight') pose.yaw += .25;
      if (event.key === 'ArrowUp') pose.pitch = Math.min(.85, pose.pitch + .15);
      if (event.key === 'ArrowDown') pose.pitch = Math.max(-.85, pose.pitch - .15);
      draw();
    }
  });
  draw();
  document.addEventListener('portfolio:mode', onMotionChange);
  import.meta.hot?.dispose(() => {
    document.removeEventListener('portfolio:mode', onMotionChange);
    transition?.kill();
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', onMotionChange);
    gsap.ticker.remove(tick);
  });
  return { change, spin, burst, names };
}
