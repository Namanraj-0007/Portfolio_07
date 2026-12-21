import { compact } from './mode.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './githubActivity.css';

gsap.registerPlugin(ScrollTrigger);
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const svgNS = 'http://www.w3.org/2000/svg';
const count = n => n.toLocaleString('en');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function svg(tag, attrs) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

export function renderRepositories(repos) {
  const list = document.getElementById('repo-list');
  const stars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  document.getElementById('repo-summary').replaceChildren(
    element('strong', count(repos.length) + ' repositories'),
    element('span', '★ ' + count(stars) + ' stars · forks excluded')
  );
  const featured = repos.slice(0, 3);
  list.replaceChildren(...featured.map(repo => {
    const link = element('a', null, 'repo-tile');
    link.href = repo.html_url;
    link.target = '_blank';
    link.rel = 'noopener';
    const icon = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': true });
    icon.append(svg('path', { d: 'M5 19V5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1 0-4h12M9 3v7l2-1.5 2 1.5V3' }));
    const top = element('div');
    top.append(icon, element('span', '★ ' + count(repo.stargazers_count)));
    const meta = element('small', repo.language || 'Mixed');
    if (Number.isInteger(repo.commits)) {
      meta.append(element('span', ` · ${count(repo.commits)} ${repo.commits === 1 ? 'commit' : 'commits'}`));
      meta.title = `Commits on ${repo.default_branch}`;
    }
    link.append(top, element('strong', repo.name), element('p', repo.description || 'Public repository'), meta);
    link.addEventListener('pointermove', event => {
      if (!(motion.matches && !compact()) || !fine.matches) return;
      const rect = link.getBoundingClientRect();
      gsap.to(link, {
        rotationY: ((event.clientX - rect.left) / rect.width - .5) * 12,
        rotationX: (.5 - (event.clientY - rect.top) / rect.height) * 12,
        y: -5, duration: .3, ease: 'power2.out', overwrite: 'auto',
      });
    });
    const reset = () => gsap.to(link, {
      rotationX: 0, rotationY: 0, y: 0, duration: .45, overwrite: 'auto', clearProps: 'transform',
    });
    link.addEventListener('pointerleave', reset);
    link.addEventListener('pointercancel', reset);
    return link;
  }));
  if (!featured.length) list.textContent = 'No public repositories to display.';
}

// An elliptical annulus with a small gap at each end. Repeated faces form its side wall.
function sector(start, angle) {
  const gap = Math.min(.019, angle * .14);
  const a = start + gap;
  const b = start + angle - gap;
  const large = b - a > Math.PI ? 1 : 0;
  const point = (r, t) => `${r * Math.cos(t)} ${r * .61 * Math.sin(t)}`;
  const path = `M${point(160, a)} A160 97.6 0 ${large} 1 ${point(160, b)}
    L${point(94, b)} A94 57.34 0 ${large} 0 ${point(94, a)}Z`;
  const slice = svg('g', { class: 'code-slice' });
  for (let depth = 24; depth >= 0; depth -= 2) {
    const face = svg('path', { d: path, transform: `translate(0 ${depth})` });
    if (depth) face.style.fill = `color-mix(in srgb, currentColor ${70 - depth * 1.5}%, var(--night))`;
    slice.append(face);
  }
  return slice;
}

let entrance;
export function renderLanguages(snapshots, repos) {
  entrance?.scrollTrigger?.kill();
  entrance?.kill();
  const host = document.getElementById('language-list');
  const totals = new Map();
  const add = (name, size) => totals.set(name, (totals.get(name) || 0) + size);
  snapshots.forEach(snapshot => Object.entries(snapshot).forEach(([name, bytes]) => {
    if (bytes > 0) add(name, bytes);
  }));
  const byBytes = totals.size > 0;
  if (!byBytes) repos.forEach(repo => { if (repo.language) add(repo.language, 1); });
  if (!totals.size) {
    host.replaceChildren();
    return;
  }
  const data = [...totals].sort((a, b) => b[1] - a[1]);
  const total = data.reduce((sum, [, n]) => sum + n, 0);
  if (data.length > 7) data.push(['Other', data.splice(6).reduce((sum, [, n]) => sum + n, 0)]);
  const figure = element('div', null, 'code-figure');
  const chart = svg('svg', { viewBox: '-205 -148 410 296', 'aria-hidden': true });
  const center = element('div', null, 'code-readout');
  const percent = element('strong');
  const label = element('span');
  center.append(percent, label);
  figure.append(chart, center);
  const legend = element('div', null, 'code-legend');
  const note = byBytes
    ? `Share of code by bytes across ${snapshots.length} public ${snapshots.length === 1 ? 'repository' : 'repositories'}.`
    : 'Share of repositories by primary language.';
  legend.append(element('h3', 'Language mix'), element('p', note));
  const controls = element('div', null, 'code-options');
  legend.append(controls);
  const items = [];
  function select(index) {
    items.forEach(({ button, slice }, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      slice.classList.toggle('selected', i === index);
    });
    percent.textContent = items[index].share;
    label.textContent = items[index].name;
    center.style.color = `var(--lang-${index})`;
  }
  let start = -Math.PI * .86;
  data.forEach(([name, value], index) => {
    const angle = Math.PI * 2 * value / total;
    const share = Math.round(value / total * 1000) / 10;
    const slice = sector(start, angle);
    const button = element('button');
    button.type = 'button';
    const shown = share === 0 ? '<0.1%' : share === 100 && value < total ? '>99.9%' : share + '%';
    button.append(element('span', name), element('b', shown));
    button.style.setProperty('--swatch', `var(--lang-${index})`);
    slice.style.color = `var(--lang-${index})`;
    slice.style.setProperty('--lift-x', `${Math.cos(start + angle / 2) * 10}px`);
    const activate = () => select(index);
    for (const target of [button, slice]) {
      target.addEventListener('click', activate);
      target.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') activate();
      });
    }
    button.addEventListener('focus', activate);
    items.push({ button, slice, name, share: shown, depth: Math.sin(start + angle / 2) });
    controls.append(button);
    start += angle;
  });
  [...items].sort((a, b) => a.depth - b.depth).forEach(item => chart.append(item.slice));
  host.replaceChildren(figure, legend);
  select(0);
  if ((motion.matches && !compact())) {
    entrance = gsap.from(chart, { rotationX: 38, rotationZ: -12, scale: .82, opacity: 0,
      transformOrigin: '50% 50%', duration: 1, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: host, start: 'top 88%', once: true } });
  }
  ScrollTrigger.refresh();
}
