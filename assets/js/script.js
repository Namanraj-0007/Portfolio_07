import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { Flip } from 'gsap/Flip';
import { Observer } from 'gsap/Observer';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { TextPlugin } from 'gsap/TextPlugin';

window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Flip, Observer, MotionPathPlugin, ScrambleTextPlugin, TextPlugin);

(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const githubName = 'Namanraj-0007';

  // Scroll-driven 3D section navigator.
  const sectionNavigator = $('.section-navigator');
  if (sectionNavigator) {
    const navLinks = $$('.section-rail-link', sectionNavigator);
    const currentIndex = $('.section-nav-index', sectionNavigator);
    const currentTitle = $('.section-nav-title', sectionNavigator);
    let activeSection = 'home';
    function activateSection(id) {
      const link = navLinks.find((item) => item.hash === `#${id}`);
      if (!link || activeSection === id) return;
      activeSection = id;
      navLinks.forEach((item) => {
        const active = item === link;
        item.classList.toggle('is-active', active);
        if (active) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      });
      currentIndex.textContent = `${String(navLinks.indexOf(link) + 1).padStart(2, '0')} / ${String(navLinks.length).padStart(2, '0')}`;
      currentTitle.textContent = link.getAttribute('aria-label');
      if (!reducedMotion) gsap.fromTo(currentTitle, { rotationX: -58, y: 9, autoAlpha: .35, transformPerspective: 700 }, { rotationX: 0, y: 0, autoAlpha: 1, duration: .42, ease: 'back.out(1.45)', overwrite: true, clearProps: 'transform' });
    }
    navLinks.forEach((link) => link.addEventListener('click', () => activateSection(link.hash.slice(1))));
    navLinks.forEach((link) => {
      const section = $(link.hash);
      if (!section) return;
      ScrollTrigger.create({ trigger: section, start: 'top 54%', end: 'bottom 46%', onEnter: () => activateSection(section.id), onEnterBack: () => activateSection(section.id) });
    });
    ScrollTrigger.refresh();
  }

  const artMarkup = (project) => `<div class="project-art art-${project.art}" aria-hidden="true">
    <span class="art-kicker">${project.number} / ${project.category}</span><span class="art-lines"></span><span class="art-lines two"></span><span class="art-shape"></span><span class="art-bubble"></span><span class="art-bubble two"></span>
    <div class="art-window"><div class="window-bar"><i></i><i></i><i></i></div><span class="ui-line mid"></span><span class="ui-line"></span><span class="ui-line short"></span><span class="ui-panel"></span></div>
    <span class="art-prompt">${project.name}</span><span class="art-word">OPEN WORLD ↗</span></div>`;
  // Expanding case studies use native dialog behavior for keyboard and screen-reader support.
  const dialog = $('#project-dialog');
  function openProject(project) {
    $('#dialog-art').innerHTML = artMarkup(project);
    $('#dialog-kicker').textContent = `${project.number} / ${project.category}`;
    $('#dialog-title').textContent = project.name;
    $('#dialog-description').textContent = project.description;
    $('#dialog-stack').replaceChildren(...project.stack.map((item) => { const tag = document.createElement('span'); tag.textContent = item; return tag; }));
    $('#dialog-architecture').textContent = `${project.architecture} ${project.challenge ? `Solution: ${project.challenge}` : ''}`;
    const actions = $('#dialog-actions'); actions.replaceChildren();
    if (project.live) { const link = document.createElement('a'); link.href = project.live; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Open live demo ↗'; actions.append(link); }
    if (project.code) { const link = document.createElement('a'); link.href = project.code; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'View source ↗'; actions.append(link); }
    if (!project.live && !project.code) { const text = document.createElement('span'); text.className = 'no-link'; text.textContent = 'Public links not listed'; actions.append(text); }
    dialog.showModal();
    if (!reducedMotion) {
      gsap.fromTo(dialog, { autoAlpha: 0, y: 22, scale: .97, rotationX: -3, transformPerspective: 1000 }, { autoAlpha: 1, y: 0, scale: 1, rotationX: 0, duration: .42, ease: 'power3.out', clearProps: 'transform' });
      gsap.fromTo($$('.dialog-description,.dialog-stack,.dialog-architecture,.dialog-actions', dialog), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .38, stagger: .07, delay: .12, ease: 'power2.out', clearProps: 'transform' });
    }
  }
  $('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { const card = $(`[data-project="${dialog.dataset.project || ''}"]`); card?.focus(); });
  document.addEventListener('portfolio:open-project', (event) => { const project = event.detail; if (!project) return; dialog.dataset.project = project.number; openProject(project); });

  // The portrait opens the radial section map; motion is kept gentle and pointer driven.
  const hero = $('.hero'); const portrait = $('.hero-portrait');
  const portraitButton = $('#portrait-wrap'); const orbitNav = $('#orbit-nav');
  const orbitSpark = $('.orbit-spark');
  let heroGestureObserver = null;
  let orbitSparkTween = null;
  function setOrbitOpen(open) {
    hero.classList.toggle('nav-open', open);
    portraitButton.setAttribute('aria-expanded', String(open));
    orbitNav.setAttribute('aria-hidden', String(!open));
    heroGestureObserver?.kill(); heroGestureObserver = null;
    orbitSparkTween?.kill(); orbitSparkTween = null;
    if (open && !reducedMotion) {
      heroGestureObserver = Observer.create({ target: hero, type: 'wheel,touch', tolerance: 35, preventDefault: false, onDown: () => setOrbitOpen(false), onUp: () => setOrbitOpen(false) });
      if (orbitSpark) {
        gsap.set(orbitSpark, { autoAlpha: 1 });
        orbitSparkTween = gsap.to(orbitSpark, { duration: 2.4, repeat: -1, ease: 'none', motionPath: { path: $('.orbit-lines path'), align: $('.orbit-lines path'), alignOrigin: [.5, .5] } });
      }
    } else if (orbitSpark) gsap.set(orbitSpark, { autoAlpha: 0 });
  }
  portraitButton.addEventListener('click', () => setOrbitOpen(!hero.classList.contains('nav-open')));
  $$('.orbit-link').forEach((link) => link.addEventListener('click', () => setOrbitOpen(false)));
  document.addEventListener('pointerdown', (event) => {
    if (!hero.classList.contains('nav-open')) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && (portraitButton.contains(target) || target.closest('.orbit-link'))) return;
    setOrbitOpen(false);
  });
  addEventListener('keydown', (event) => { if (event.key === 'Escape' && hero.classList.contains('nav-open')) setOrbitOpen(false); });

  document.addEventListener('click', (event) => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!anchor || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(anchor.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', `#${target.id}`);
    if (hero.classList.contains('nav-open')) setOrbitOpen(false);
    if (reducedMotion) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else gsap.to(window, { duration: .85, ease: 'power3.inOut', overwrite: 'auto', scrollTo: { y: target, offsetY: 78, autoKill: true } });
  });

  // Persistent whole-site day/night switch, defaulting to the cinematic night scene.
  const themeToggle = $('#theme-toggle');
  function applyTheme(theme) {
    const day = theme === 'day';
    document.documentElement.dataset.theme = day ? 'day' : 'night';
    themeToggle.setAttribute('aria-pressed', String(day));
    themeToggle.setAttribute('aria-label', day ? 'Switch to night mode' : 'Switch to day mode');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', day ? '#d9ecf4' : '#071126');
    try { localStorage.setItem('namandip-portfolio-theme', day ? 'day' : 'night'); } catch { /* Theme still works for this visit. */ }
  }
  applyTheme(document.documentElement.dataset.theme || 'night');
  let themeAnimating = false;
  themeToggle.addEventListener('click', () => {
    if (themeAnimating) return;
    const nextTheme = document.documentElement.dataset.theme === 'day' ? 'night' : 'day';
    const heroText = $$('.hero-copy > *').concat($('.hero-title'), $('.moon'));
    if (reducedMotion || !window.gsap) { applyTheme(nextTheme); return; }
    themeAnimating = true;
    const themeTargets = $$('.site-header,.section-label,.section h2,.fact-card,.journey-card,.github-board,.contact-form,.project-card,.about-highlights>div');
    const themeState = Flip.getState(themeTargets);
    gsap.to(heroText, { opacity: 0, y: -9, duration: .18, stagger: .025, ease: 'power2.in', onComplete: () => {
      const switchTl = gsap.timeline({ onComplete: () => { themeAnimating = false; } });
      switchTl.to(themeToggle, { scale: .78, rotationY: 88, rotationZ: -20, duration: .22, ease: 'power2.in' })
        .add(() => {
          applyTheme(nextTheme);
          Flip.from(themeState, { duration: .6, ease: 'power2.inOut', stagger: .008, absolute: false, fade: true });
        })
        .to(themeToggle, { scale: 1, rotationY: 360, rotationZ: 0, duration: .58, ease: 'back.out(1.7)', clearProps: 'transform' });
      gsap.fromTo(heroText, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .52, stagger: .035, ease: 'power3.out', clearProps: 'opacity,transform' });
    }});
  });

  if (!reducedMotion && window.gsap) {
    gsap.fromTo($$('.hero-copy > *'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .75, stagger: .09, delay: .18, ease: 'power3.out', clearProps: 'opacity,transform' });
    const heroTitle = $('.hero-title');
    gsap.fromTo(heroTitle, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: 1.1, delay: .12, ease: 'power2.out', clearProps: 'opacity,transform' });
    gsap.to(heroTitle, { duration: 1.15, delay: .14, ease: 'none', scrambleText: { text: heroTitle.dataset.text, chars: 'upperCase', speed: .42, revealDelay: .12 } });
    $$('.section:not(#about) > .section-label').forEach((label) => gsap.fromTo(label,
      { autoAlpha: 0, x: -20, scale: .97 },
      { autoAlpha: 1, x: 0, scale: 1, duration: .68, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: label, start: 'top 90%', once: true } }
    ));
    $$('.section:not(#about) .section-heading,.skill-constellation,.skill-description,.journey-card,.github-board,.terminal,.contact-copy,.contact-form').forEach((block) => gsap.fromTo(block,
      { autoAlpha: 0, y: 34, rotationX: -5, transformPerspective: 1000, transformOrigin: 'center bottom' },
      { autoAlpha: 1, y: 0, rotationX: 0, duration: .75, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: block, start: 'top 86%', once: true } }
    ));
  }

  // Let the portrait lean toward the pointer without changing its click target or orbit action.
  if (!reducedMotion && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    gsap.set(portrait, { '--portrait-shift-x': '0px' });
    const shiftPortrait = gsap.quickTo(portrait, '--portrait-shift-x', { duration: .32, ease: 'power3.out' });
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = Math.max(-.5, Math.min(.5, (event.clientX - rect.left) / rect.width - .5));
      const y = (event.clientY - rect.top) / rect.height - .5;
      shiftPortrait(x * 30);
      portrait.style.setProperty('--portrait-tilt-y', `${x * 9}deg`);
      const name = $('.hero-title');
      name.style.setProperty('--name-tilt-x', `${-y * 3.5}deg`);
      name.style.setProperty('--name-tilt-y', `${x * 4.5}deg`);
      name.classList.add('is-hovered');
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      shiftPortrait(0);
      portrait.style.removeProperty('--portrait-tilt-y');
      const name = $('.hero-title');
      name.style.removeProperty('--name-tilt-x');
      name.style.removeProperty('--name-tilt-y');
      name.classList.remove('is-hovered');
    });
  }

  // Scroll progress and top button.
  const progress = $('.scroll-progress'), backTop = $('.back-top');
  function updateScroll() { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`; backTop.classList.toggle('visible', scrollY > 500); }
  addEventListener('scroll', updateScroll, { passive: true }); updateScroll();
  backTop.addEventListener('click', () => reducedMotion ? scrollTo({ top: 0, behavior: 'instant' }) : gsap.to(window, { duration: .9, ease: 'power3.inOut', overwrite: 'auto', scrollTo: { y: 0, autoKill: true } }));

  // Skill constellation.
  const skills = {
    ai: { title: 'APPLIED AI', values: ['Gemini API', 'Groq API · Llama 3.3', 'LangChain', 'Prompt Engineering', 'Structured LLM Output'], caption: 'Language models made dependable and useful in real workflows.' },
    frontend: { title: 'FRONTEND', values: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML5', 'CSS3', 'Responsive Design'], caption: 'Interfaces built for clarity, speed, and a range of screens.' },
    backend: { title: 'BACKEND', values: ['Python', 'FastAPI', 'Node.js', 'Express.js', 'REST APIs', 'JWT Authentication', 'Google OAuth'], caption: 'Practical APIs and application logic from prototype to production.' },
    data: { title: 'DATA', values: ['MongoDB', 'MongoDB Atlas', 'pdf-parse', 'Structured JSON'], caption: 'Document parsing, data persistence, and dependable data shapes.' },
    tools: { title: 'TOOLS & FUNDAMENTALS', values: ['Git', 'GitHub', 'GitHub Actions', 'Postman', 'Vercel', 'DSA', 'OOP', 'DBMS', 'Computer Networks'], caption: 'The everyday tools and computer-science foundations behind the builds.' }
  };
  function showSkill(key) {
    const data = skills[key]; if (!data) return;
    $$('.skill-node').forEach((node) => { const active = node.dataset.skill === key; node.classList.toggle('active', active); node.setAttribute('aria-pressed', String(active)); });
    $('#skill-category').textContent = data.title;
    const caption = $('#skill-caption'); caption.textContent = data.caption;
    const tags = data.values.map((value) => { const tag = document.createElement('span'); tag.textContent = value; return tag; });
    $('#skill-list').replaceChildren(...tags);
    if (!reducedMotion) gsap.fromTo(tags, { autoAlpha: 0, y: 12, rotationX: -10, transformPerspective: 700 }, { autoAlpha: 1, y: 0, rotationX: 0, duration: .42, stagger: .045, ease: 'back.out(1.35)', clearProps: 'transform' });
  }
  $$('.skill-node').forEach((node) => node.addEventListener('click', () => showSkill(node.dataset.skill)));
  showSkill('ai');

  // Public GitHub repository data with a six-hour local cache and non-fabricated fallbacks.
  const cacheKey = 'namandip-public-github-v2';
  async function githubGet(path) { const response = await fetch(`https://api.github.com${path}`, { headers: { Accept: 'application/vnd.github+json' } }); if (!response.ok) throw new Error(`GitHub ${response.status}`); return response.json(); }
  async function loadGithub() {
    const status = $('#github-status');
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      let repositories = cached && Date.now() - cached.at < 21600000 ? cached.repos : null;
      if (!repositories) { repositories = await githubGet(`/users/${githubName}/repos?sort=updated&per_page=100`); localStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), repos: repositories })); }
      const featured = repositories.filter((repo) => !repo.fork).sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 3);
      $('#repo-list').replaceChildren(...featured.map((repo) => { const card = document.createElement('article'); card.className = 'repo-card'; const link = document.createElement('a'); link.href = repo.html_url; link.target = '_blank'; link.rel = 'noopener'; link.textContent = repo.name; const desc = document.createElement('p'); desc.textContent = repo.description || 'Public repository'; const meta = document.createElement('small'); meta.textContent = `${repo.language || 'Mixed'} · ★ ${repo.stargazers_count}`; card.append(link, desc, meta); return card; }));
      const languageTotals = {};
      await Promise.all(repositories.filter((repo) => !repo.fork).slice(0, 18).map(async (repo) => { try { const language = await githubGet(`/repos/${githubName}/${repo.name}/languages`); Object.entries(language).forEach(([name, bytes]) => { languageTotals[name] = (languageTotals[name] || 0) + bytes; }); } catch { /* Repository listing remains useful if language data is rate-limited. */ } }));
      const sorted = Object.entries(languageTotals).sort((a, b) => b[1] - a[1]).slice(0, 7); const total = sorted.reduce((sum, [, value]) => sum + value, 0);
      $('#language-list').replaceChildren(...sorted.map(([name, value]) => { const tag = document.createElement('span'); tag.textContent = `${name} · ${Math.round(value / total * 100)}%`; return tag; }));
      status.textContent = cached && repositories === cached.repos ? 'Cached public data' : 'Public data updated';
    } catch {
      status.textContent = 'GitHub data unavailable';
      $('#repo-list').replaceChildren(Object.assign(document.createElement('p'), { className: 'body-copy', textContent: `Could not reach GitHub. Visit github.com/${githubName} for current public repositories.` }));
      $('#language-list').replaceChildren();
    }
  }
  loadGithub();

  // A local command simulator. It never executes operating-system commands.
  const terminal = $('#terminal-form'), terminalInput = $('#terminal-input'), output = $('#terminal-output');
  const history = []; let historyIndex = 0;
  const commands = {
    help: 'Commands: help, whoami, skills, projects, education, github, resume, contact, clear, sudo hire-naman. Try `hello` too.',
    whoami: 'Namandip Raj — Generative AI Developer specializing in Python and full-stack development. Based in Noida, India.',
    skills: 'Python · React · Next.js · TypeScript · FastAPI · Node.js · MongoDB · Gemini · Groq · LangChain · GitHub Actions.',
    projects: 'NamAI Career Copilot · Designify AI · Intervo AI · ChatNova · Crop Yield Prediction · Smart Finance Dashboard · Income Tax Calculator.',
    education: 'B.Tech in Computer Science & Engineering, VIT Bhopal (2022–2026), CGPA 8.2/10. NPTEL Silver Medal in Cloud Computing.',
    github: 'Opening github.com/Namanraj-0007.',
    resume: 'Opening the resume in Google Drive.',
    contact: 'Send a note through the Contact section or email namandraj0007@gmail.com.',
    'sudo hire-naman': '✨ Access granted. I’m open to thoughtful opportunities. Leave a note in the contact form.',
    hello: 'Hello there! You found the little terminal. Type `help` for a few more tricks.',
    '42': 'A fine answer. An even better question: what shall we build next?'
  };
  function addOutput(content, className = '') {
    const line = document.createElement('p'); line.className = className;
    if (!reducedMotion) { line.textContent = ''; output.append(line); gsap.to(line, { duration: Math.min(1.15, Math.max(.28, content.length * .012)), ease: 'none', text: { value: content, delimiter: '' }, onUpdate: () => { output.scrollTop = output.scrollHeight; } }); }
    else { line.textContent = content; output.append(line); }
    output.scrollTop = output.scrollHeight;
  }
  terminal.addEventListener('submit', (event) => { event.preventDefault(); const command = terminalInput.value.trim().toLowerCase(); if (!command) return; history.push(command); historyIndex = history.length; addOutput(`naman@portfolio $ ${command}`, 'terminal-echo'); terminalInput.value = ''; if (command === 'clear') { output.replaceChildren(); return; } const answer = commands[command]; if (!answer) { addOutput(`No command called “${command}”. Try help.`, 'terminal-error'); return; } addOutput(answer); if (command === 'github') window.open(`https://github.com/${githubName}`, '_blank', 'noopener'); if (command === 'resume') window.open('https://drive.google.com/file/d/1fT095484JV0h7wrvq1rx4Y7AM6ynxfrC/view?usp=drive_link', '_blank', 'noopener'); if (command === 'contact') location.hash = 'contact'; });
  terminalInput.addEventListener('keydown', (event) => { if (event.key === 'ArrowUp') { event.preventDefault(); if (historyIndex > 0) terminalInput.value = history[--historyIndex]; } if (event.key === 'ArrowDown') { event.preventDefault(); terminalInput.value = history[++historyIndex] || ''; } });
  $('#clear-console').addEventListener('click', () => output.replaceChildren());

  // Command palette + recruiter view.
  const backdrop = $('#command-backdrop'), commandInput = $('#command-input'), commandResults = $('#command-results');
  const actions = [['About', '#about', 'Section'], ['Projects', '#projects', 'Section'], ['Skills', '#skills', 'Section'], ['Experience & education', '#journey', 'Section'], ['GitHub activity', '#activity', 'Section'], ['Developer console', '#console', 'Section'], ['Contact', '#contact', 'Section'], ['Resume', 'https://drive.google.com/file/d/1fT095484JV0h7wrvq1rx4Y7AM6ynxfrC/view?usp=drive_link', 'External'], ['GitHub', `https://github.com/${githubName}`, 'External']];
  let selectedAction = 0;
  function drawActions(filter = '') { const filtered = actions.filter(([name, , kind]) => `${name} ${kind}`.toLowerCase().includes(filter.toLowerCase())); commandResults.replaceChildren(...filtered.map(([name, target, kind], index) => { const button = document.createElement('button'); button.className = `command-option${index === selectedAction ? ' selected' : ''}`; const label = document.createElement('span'); label.textContent = name; const type = document.createElement('span'); type.textContent = kind; button.append(label, type); button.addEventListener('click', () => chooseAction(target)); return button; })); }
  function openPalette() { backdrop.hidden = false; commandInput.value = ''; selectedAction = 0; drawActions(); commandInput.focus(); }
  function closePalette() { backdrop.hidden = true; $('.palette-open')?.focus(); }
  function chooseAction(target) { closePalette(); if (target.startsWith('http')) window.open(target, '_blank', 'noopener'); else location.hash = target; }
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closePalette(); });
  commandInput.addEventListener('input', () => { selectedAction = 0; drawActions(commandInput.value); });
  commandInput.addEventListener('keydown', (event) => { const options = $$('.command-option'); if (event.key === 'Escape') closePalette(); if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); selectedAction = (selectedAction + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length; drawActions(commandInput.value); } if (event.key === 'Enter') options[selectedAction]?.click(); });
  addEventListener('keydown', (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openPalette(); } if (event.key === 'Escape' && !backdrop.hidden) closePalette(); });

  // Deterministic FAQ grounded in resume and existing project data.
  const faqPanel = $('#ask-panel');
  function openFaq() { faqPanel.hidden = false; $('.ask-button').setAttribute('aria-expanded', 'true'); $('#ask-input').focus(); }
  function closeFaq() { faqPanel.hidden = true; $('.ask-button').setAttribute('aria-expanded', 'false'); $('.ask-button').focus(); }
  $('.ask-button').addEventListener('click', openFaq); $('.ask-close').addEventListener('click', closeFaq);
  const faqAnswers = [
    [/project|built|work/i, 'Projects include NamAI Career Copilot, Designify AI, Intervo AI, ChatNova, Crop Yield Prediction, Smart Finance Dashboard, and Income Tax Calculator. The cards open into detailed case studies.'],
    [/skill|stack|technology|tech/i, 'The resume lists Python, React, Next.js, TypeScript, FastAPI, Node.js, Express, MongoDB Atlas, Gemini API, Groq API, LangChain, and GitHub Actions.'],
    [/education|degree|college|university/i, 'Namandip completed a B.Tech in Computer Science & Engineering at VIT Bhopal in 2026, with a CGPA of 8.2/10.'],
    [/experience|job|freelance/i, 'Namandip worked as a Freelance Software Developer from March to September 2026 and develops and administers systems for The Spirit FiveM roleplay server.'],
    [/available|opportunity|hire|contact/i, 'Namandip is open to opportunities. Use the Send Query form or email namandraj0007@gmail.com.'],
    [/resume|cv/i, 'The resume link is available in the hero section and profile.'],
    [/who|name|about/i, 'Namandip Raj is a Generative AI Developer specializing in Python and full-stack development, based in Noida, India.']
  ];
  $('#ask-form').addEventListener('submit', (event) => { event.preventDefault(); const field = $('#ask-input'); const question = field.value.trim(); if (!question) return; const q = document.createElement('p'); q.className = 'question'; q.textContent = question; $('#ask-messages').append(q); field.value = ''; const match = faqAnswers.find(([pattern]) => pattern.test(question)); const a = document.createElement('p'); a.className = 'answer'; a.textContent = match ? match[1] : 'I can answer questions about my projects, skills, education, experience, resume, and availability.'; $('#ask-messages').append(a); $('#ask-messages').scrollTop = $('#ask-messages').scrollHeight; });

  let toastTimer;
  function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200); }

  // Existing EmailJS credentials and template IDs are deliberately preserved. Both
  // existing sends are awaited; no email is sent until a visitor submits the form.
  const contactForm = $('#contact-form'), submitButton = $('#submit-button'), formStatus = $('#form-status'), message = $('#input-message');
  message.addEventListener('input', () => { $('#char-count').textContent = `${message.value.length} / 1200`; });
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault(); if (!contactForm.reportValidity() || submitButton.disabled) return;
    if (!window.emailjs) { formStatus.textContent = 'The query service is unavailable right now. Try again or email me directly.'; formStatus.className = 'form-status error'; return; }
    submitButton.disabled = true; submitButton.querySelector('span:first-child').textContent = 'Sending…'; formStatus.textContent = 'Sending your note…'; formStatus.className = 'form-status';
    try {
      emailjs.init('Tl-ipH3T8XweKxVLA');
      await Promise.all([
        emailjs.sendForm('service_at3kuip', 'template_y5am5de', '#contact-form'),
        emailjs.sendForm('service_at3kuip', 'template_kj7s16m', '#contact-form')
      ]);
      formStatus.textContent = 'Your note arrived. Thanks for reaching out.'; formStatus.className = 'form-status success'; contactForm.reset(); $('#char-count').textContent = '0 / 1200';
    } catch (error) { console.error('EmailJS submission failed', error); formStatus.textContent = 'That didn’t go through. Please retry or email namandraj0007@gmail.com.'; formStatus.className = 'form-status error'; }
    finally { submitButton.disabled = false; submitButton.querySelector('span:first-child').textContent = 'Send query'; }
  });

  document.addEventListener('visibilitychange', () => { document.title = document.visibilityState === 'visible' ? 'Namandip Raj — Portfolio' : 'Come back soon — Naman'; });
})();
