import { compact } from './mode.js';
import { gsap } from 'gsap';
import { createVoxelModel } from './voxelModel.js';
import './portfolioConsole.css';

export function mountConsole({ projects, skills, githubName }) {
  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');
  const log = document.getElementById('terminal-output');
  const model = createVoxelModel(document.getElementById('voxel-model'));
  const history = [];
  let cursor = 0;
  let draft = '';

  function print(text, className = '') {
    const line = document.createElement('p');
    line.textContent = text;
    line.className = className;
    log.append(line);
    if (log.childElementCount > 100) log.firstElementChild.remove();
    if (!compact() && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      gsap.from(line, { y: 6, opacity: 0, duration: .2, clearProps: 'transform,opacity' });
    }
    log.scrollTop = log.scrollHeight;
    return line;
  }
  function introduction() {
    print('naman@portfolio ~ $ hello', 'terminal-echo');
    print('Hi, I’m Namandip. I build AI tools and web apps.');
    print('Type burst to scatter the blocks. Try heart, bolt, code or robot to switch shapes.');
    print('stop · spin · help', 'terminal-tip');
  }
  function openProject(project) {
    document.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: project }));
  }
  const actions = new Map([
    ['hello', () => print('Hello! Try spin, then drag the model to take over.')],
    ['help', () => {
      print('Explore   whoami · skills · education · projects · open namai');
      print('Links     github · resume · contact');
      print('3D        ' + model.names.join(' · ') + ' · burst · spin · stop');
      print('Use ↑ ↓ for history. Type clear to start over.', 'terminal-tip');
    }],
    ['whoami', () => print('Namandip Raj · Generative AI and full-stack developer based in Noida, India.')],
    ['education', () => print('B.Tech in Computer Science & Engineering, VIT Bhopal (2022–2026). CGPA 8.2/10. NPTEL Silver Medal in Cloud Computing.')],
    ['skills', () => Object.values(skills).forEach(group => print(group.title + '  /  ' + group.values.join(' · ')))],
    ['projects', () => {
      print('Choose a project or type open namai.', 'terminal-tip');
      projects.forEach((project, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${index + 1}  ${project.name} ↗`;
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => openProject(project));
        print('').append(button);
      });
      log.scrollTop = log.scrollHeight;
    }],
    ['github', () => window.open(`https://github.com/${githubName}`, '_blank', 'noopener')],
    ['resume', () => document.querySelector('#resume').click()],
    ['contact', () => { location.hash = 'contact'; }],
    ['sudo hire-naman', () => { model.change('heart'); print('Access granted. Type contact to get in touch.'); }],
    ['42', () => { model.change('bolt'); print('The answer to life, the universe, and everything.'); }],
    ['spin', () => model.spin(true)],
    ['burst', () => model.burst()],
    ['stop', () => model.spin(false)],
    ['clear', () => log.replaceChildren()],
  ]);
  for (const shape of model.names) actions.set(shape, () => model.change(shape));

  // Commands only dispatch local actions. User input is always rendered as text.
  function run(value) {
    const command = value.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!command) return;
    history.push(command);
    if (history.length > 100) history.shift();
    cursor = history.length;
    draft = '';
    print('~ $ ' + command, 'terminal-echo');
    const open = /^open (.+)$/.exec(command);
    if (open) {
      const project = projects[Number(open[1]) - 1] || projects.find(p => p.art === open[1] || p.name.toLowerCase() === open[1]);
      if (project) openProject(project);
      else print(`Choose a project from 1 to ${projects.length}.`, 'terminal-error');
    } else if (actions.has(command)) actions.get(command)();
    else print('Unknown command. Type help for the list.', 'terminal-error');
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const command = input.value;
    input.value = '';
    run(command);
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (cursor === history.length) draft = input.value;
    cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[cursor] ?? draft;
  });
  document.querySelectorAll('#console .console-keys button').forEach(button => {
    button.addEventListener('click', () => run(button.textContent));
  });
  document.getElementById('clear-console').addEventListener('click', () => {
    log.replaceChildren();
    input.value = '';
    input.focus({ preventScroll: true });
  });
  introduction();
}
