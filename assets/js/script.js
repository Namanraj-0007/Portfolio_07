import { showStudy } from './studies.js';
import { compact } from './mode.js';
import { gsap } from 'gsap';
import { mountToolbox } from './toolbox.js';
import { watchGithub } from './githubSync.js';
import { projects, projectLogos } from '../../src/data/projects';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { Flip } from 'gsap/Flip';
import { Observer } from 'gsap/Observer';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { mountConsole } from './portfolioConsole.js';
import { mountContact } from './contact.js';

window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Flip, Observer, MotionPathPlugin);

(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = () => compact() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const githubName = 'Namanraj-0007';

  function settleMotion() {
    if (reducedMotion()) {
      gsap.killTweensOf(window);
      ScrollTrigger.getAll().forEach(trigger => trigger.animation?.progress(1).kill());
      setOrbitOpen(false);
    }
  }
  document.addEventListener('portfolio:mode', settleMotion);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', settleMotion);

  // Expanding case studies use native dialog behavior for keyboard and screen-reader support.
  const dialog = $('#project-dialog');
  const projectCard = () => $(`.project-card[data-project="${dialog.dataset.project}"]`);
  let projectTrigger;
  let projectTransition;
  let closing = false;
  function openProject(project) {
    if (dialog.open) return;
    projectTrigger = document.activeElement;
    const artwork = $('#dialog-art');
    artwork.dataset.logo = project.art;
    if (!project.screen) {
      artwork.classList.add('logo-stage');
      const logo = new Image();
      logo.alt = '';
      logo.src = projectLogos[project.art];
      artwork.replaceChildren(logo);
    }
    $('#dialog-kicker').textContent = `${project.number} / ${project.category}`;
    $('#dialog-title').textContent = project.name;
    $('#dialog-description').textContent = project.description;
    $('#dialog-stack').replaceChildren(...project.stack.map((item) => { const tag = document.createElement('span'); tag.textContent = item; return tag; }));
    const actions = $('#dialog-actions'); actions.replaceChildren();
    if (project.live) { const link = document.createElement('a'); link.href = project.live; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Open live demo ↗'; actions.append(link); }
    if (project.code) { const link = document.createElement('a'); link.href = project.code; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'View source ↗'; actions.append(link); }
    if (!project.live && !project.code) { const text = document.createElement('span'); text.className = 'no-link'; text.textContent = 'Public links not listed'; actions.append(text); }
    showStudy(project, artwork, $('#dialog-architecture'), actions);
    dialog.showModal();
    dialog.scrollTop = 0;
    const card = projectCard();
    if (!reducedMotion() && card && card.getBoundingClientRect().top < innerHeight && card.getBoundingClientRect().bottom > 0 && !projectTrigger?.closest('#console')) {
      const origin = Flip.fit(dialog, card, { scale: true, getVars: true });
      projectTransition = gsap.timeline()
        .from(dialog, { ...origin, opacity: .35, duration: .54, ease: 'power3.inOut', clearProps: 'transform,opacity' })
        .from($$('.dialog-content > *', dialog), {
          opacity: 0, y: 12, duration: .28, stagger: .035, ease: 'power2.out', clearProps: 'transform,opacity',
        }, .25);
    }
  }
  function closeProject() {
    if (closing || !dialog.open) return;
    closing = true;
    projectTransition?.progress(1);
    const card = projectCard();
    const bounds = card?.getBoundingClientRect();
    if (reducedMotion() || !bounds || bounds.bottom < 0 || bounds.top > innerHeight) {
      dialog.close();
      return;
    }
    const destination = Flip.fit(dialog, card, { scale: true, getVars: true });
    projectTransition = gsap.to(dialog, {
      ...destination, opacity: 0, duration: .34, ease: 'power2.inOut',
      onComplete: () => dialog.close(),
    });
  }
  $('.dialog-close').addEventListener('click', closeProject);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) closeProject(); });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeProject(); });
  dialog.addEventListener('close', () => {
    projectTransition?.kill();
    projectTransition = null;
    closing = false;
    gsap.set(dialog, { clearProps: 'transform,opacity' });
    $('#dialog-art video')?.pause();
    if (location.hash.startsWith('#case/')) {
      if (history.state?.caseStudy) history.back();
      else history.replaceState(null, '', '#projects');
    }
    const target = projectTrigger === document.body ? projectCard() : projectTrigger;
    target?.focus({ preventScroll: true });
    projectTrigger = null;
  });
  function route() {
    const project = projects.find(p => location.hash === '#case/' + p.art);
    if (!project) {
      if (dialog.open) dialog.close();
      return;
    }
    dialog.dataset.project = project.number;
    openProject(project);
  }
  document.addEventListener('portfolio:open-project', ({detail}) => {
    history.pushState({ caseStudy: true }, '', '#case/' + detail.art);
    route();
  });
  window.addEventListener('hashchange', route);
  if (location.hash.startsWith('#case/')) {
    window.addEventListener('load', () => {
      $('#projects').scrollIntoView({behavior:'instant'});
      route();
    }, {once:true});
  }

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
    if (open && !reducedMotion()) {
      heroGestureObserver = Observer.create({ target: hero, type: 'wheel,touch', tolerance: 35, preventDefault: false, onDown: () => setOrbitOpen(false), onUp: () => setOrbitOpen(false) });
      if (orbitSpark) {
        gsap.set(orbitSpark, { autoAlpha: 1 });
        orbitSparkTween = gsap.to(orbitSpark, { duration: 2.4, repeat: -1, ease: 'none', motionPath: { path: $('.orbit-lines > path'), align: $('.orbit-lines > path'), alignOrigin: [.5, .5] } });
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
    if (anchor?.hash.startsWith('#case/') && !event.metaKey && !event.ctrlKey) {
      const detail = projects.find(p => anchor.hash === '#case/' + p.art);
      if (!detail) return;
      event.preventDefault();
      document.dispatchEvent(new CustomEvent('portfolio:open-project', { detail }));
      return;
    }
    if (!anchor || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(anchor.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', `#${target.id}`);
    if (hero.classList.contains('nav-open')) setOrbitOpen(false);
    target.tabIndex = -1;
    target.focus({preventScroll: true});
    if (reducedMotion()) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else gsap.to(window, { duration: .85, ease: 'power3.inOut', overwrite: 'auto', scrollTo: { y: target, autoKill: true } });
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

  themeToggle.addEventListener('click', () => {

    const nextTheme = document.documentElement.dataset.theme === 'day' ? 'night' : 'day';
    applyTheme(nextTheme);
    if (!reducedMotion()) gsap.fromTo(themeToggle, {scale:.75}, {scale:1,duration:.45,overwrite:true,clearProps:'scale'});
  });

  if (!reducedMotion()) {
    gsap.fromTo($$('.intro > :not(h1)'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .75, stagger: .09, delay: .18, ease: 'power3.out', clearProps: 'opacity,transform' });
    const heroTitle = $('.hero-title');
    gsap.fromTo(heroTitle, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: 1.1, delay: .12, ease: 'power2.out', clearProps: 'opacity,transform' });
    $$('.section:not(#about) > .section-label').forEach((label) => gsap.fromTo(label,
      { autoAlpha: 0, x: -20, scale: .97 },
      { autoAlpha: 1, x: 0, scale: 1, duration: .68, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: label, start: 'top 90%', once: true } }
    ));
    $$('.section:not(#about) .section-heading,.journey-card,.github-board,.terminal,.contact-copy,.contact-form').forEach((block) => gsap.fromTo(block,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: .55, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: block, start: 'top 86%', once: true } }
    ));
  }

  // Let the portrait lean toward the pointer without changing its click target or orbit action.
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    gsap.set(portrait, { '--portrait-shift-x': '0px' });
    const shiftPortrait = gsap.quickTo(portrait, '--portrait-shift-x', { duration: .32, ease: 'power3.out' });
    hero.addEventListener('pointermove', (event) => {
      if (reducedMotion()) return;
      const rect = hero.getBoundingClientRect();
      const x = Math.max(-.5, Math.min(.5, (event.clientX - rect.left) / rect.width - .5));
      shiftPortrait(x * 14);
      portrait.style.setProperty('--portrait-tilt-y', `${x * 5}deg`);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      shiftPortrait(0);
      portrait.style.removeProperty('--portrait-tilt-y');
    });
  }

  // Scroll progress and top button.
  const progress = $('.scroll-progress'), backTop = $('.back-top');
  let scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    const range = document.documentElement.scrollHeight - innerHeight;
    const fraction = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
    backTop.classList.toggle('visible', scrollY > 500);
  }
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', scheduleScroll);
  new ResizeObserver(scheduleScroll).observe(document.body);
  updateScroll();
  backTop.addEventListener('click', () => reducedMotion() ? scrollTo({ top: 0, behavior: 'instant' }) : gsap.to(window, { duration: .9, ease: 'power3.inOut', overwrite: 'auto', scrollTo: { y: 0, autoKill: true } }));

  // Skill constellation.
  const skills = {
    ai: { title: 'APPLIED AI', values: ['Gemini API', 'Groq API · Llama 3.3', 'LangChain', 'Prompt Engineering', 'Structured LLM Output'], caption: 'Language models made dependable and useful in real workflows.' },
    frontend: { title: 'FRONTEND', values: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML5', 'CSS3', 'Responsive Design'], caption: 'Interfaces built for clarity, speed, and a range of screens.' },
    backend: { title: 'BACKEND', values: ['Python', 'FastAPI', 'Node.js', 'Express.js', 'REST APIs', 'JWT Authentication', 'Google OAuth'], caption: 'Practical APIs and application logic from prototype to production.' },
    data: { title: 'DATA', values: ['MongoDB', 'MongoDB Atlas', 'pdf-parse', 'Structured JSON'], caption: 'Document parsing, data persistence, and dependable data shapes.' },
    tools: { title: 'TOOLS & FUNDAMENTALS', values: ['Git', 'GitHub', 'GitHub Actions', 'Postman', 'Vercel', 'DSA', 'OOP', 'DBMS', 'Computer Networks'], caption: 'The everyday tools and computer-science foundations behind the builds.' }
  };
  mountToolbox($('#toolbox'), Object.values(skills));
  watchGithub(githubName);

  mountConsole({ projects, skills, githubName });

  // Command palette + recruiter view.
  const backdrop = $('#command-backdrop'), commandInput = $('#command-input'), commandResults = $('#command-results');
  const actions = [['About', '#about', 'Section'], ['Projects', '#projects', 'Section'], ['Skills', '#skills', 'Section'], ['Experience & education', '#journey', 'Section'], ['GitHub activity', '#activity', 'Section'], ['Developer console', '#console', 'Section'], ['Contact', '#contact', 'Section'], ['Resume download', 'resume', 'PDF'], ['GitHub', 'https://github.com/' + githubName, 'External'],
    ['Recruiter mode', 'recruit', 'Toggle'], ['Day / night', 'theme-toggle', 'Toggle'], ['Ask Naman','ask','FAQ'],
    ...projects.map(p => [p.name,p.art,'Case study',p.stack.join(' ')])];
  let selected = 0;
  function drawActions() {
    const term = commandInput.value.toLowerCase().trim();
    const matches = actions.filter(row => row.join(' ').toLowerCase().includes(term));
    commandResults.replaceChildren(...matches.map(([name,target,kind],index) => {
      const button = document.createElement('button');
      button.className = 'command-option' + (index === selected ? ' selected' : '');
      const label = document.createElement('span');
      label.textContent = name;
      const type = document.createElement('span');
      type.textContent = kind;
      button.append(label,type);
      button.onclick = () => {
        backdrop.close();
        if (target.startsWith('http')) window.open(target,'_blank','noopener');
        else if (target.startsWith('#')) {
          history.pushState(null,'',target);
          $(target).scrollIntoView({behavior:reducedMotion() ? 'instant' : 'smooth'});
        } else if (kind === 'Case study') {
          document.dispatchEvent(new CustomEvent('portfolio:open-project',{detail:projects.find(p => p.art === target)}));
        } else if (target === 'ask') openFaq();
        else document.getElementById(target).click();
      };
      return button;
    }));
    if (!matches.length) commandResults.textContent = 'No matches';
    $('.selected',commandResults)?.scrollIntoView({block:'nearest'});
  }
  function openPalette() {
    if (dialog.open) return;
    setOrbitOpen(false);
    backdrop.showModal();
    selected = 0;
    commandInput.value = '';
    drawActions();
    commandInput.focus();
  }
  $('.palette-open').onclick = openPalette;
  backdrop.onclick = event => { if (event.target === backdrop) backdrop.close(); };
  commandInput.oninput = () => { selected = 0; drawActions(); };
  commandInput.onkeydown = event => {
    const options = $$('.command-option');
    if (!options.length) return;
    if (event.key === 'Enter') { event.preventDefault(); options[selected].click(); }
    if (['ArrowDown','ArrowUp'].includes(event.key)) {
      event.preventDefault();
      selected = (selected + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      drawActions();
    }
  };
  addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      backdrop.open ? backdrop.close() : openPalette();
    }
    if (event.key === 'Escape' && !faqPanel.hidden && !document.querySelector('dialog[open]')) closeFaq();
  });

  // Deterministic FAQ grounded in resume and existing project data.
  const faqPanel = $('#ask-panel');
  function openFaq() { faqPanel.hidden = false; $('.ask-button').setAttribute('aria-expanded', 'true'); $('#ask-input').focus(); }
  function closeFaq() { faqPanel.hidden = true; $('.ask-button').setAttribute('aria-expanded', 'false'); $('.ask-button').focus(); }
  $('.ask-button').addEventListener('click', () => faqPanel.hidden ? openFaq() : closeFaq()); $('.ask-close').addEventListener('click', closeFaq);
  const faqAnswers = [
    ...projects.map(p => [new RegExp(p.art, 'i'), p.description + ' Stack — ' + p.stack.join(', ')]),
    [/project|built/i, `Projects include ${new Intl.ListFormat('en').format(projects.map(project => project.name))}. The cards open into detailed case studies.`],
    [/skill|stack|technology|tech/i, 'The resume lists Python, React, Next.js, TypeScript, FastAPI, Node.js, Express, MongoDB Atlas, Gemini API, Groq API, LangChain, and GitHub Actions.'],
    [/education|degree|college|university/i, 'Namandip completed a B.Tech in Computer Science & Engineering at VIT Bhopal in 2026, with a CGPA of 8.2/10.'],
    [/experience|job|freelance|work/i, 'Namandip worked as a Freelance Software Developer from March to September 2026 and develops and administers systems for The Spirit FiveM roleplay server.'],
    [/available|opportunity|hire|contact/i, 'Namandip is open to opportunities. Use the contact form or email namandraj0007@gmail.com.'],
    [/resume|cv/i, 'The resume link is available in the hero section and profile.'],
    [/who|name|about/i, 'Namandip Raj is a Generative AI Developer specializing in Python and full-stack development, based in Noida, India.']
  ];
  $('#ask-form').addEventListener('submit', event => {
    event.preventDefault();
    const field = $('#ask-input');
    const question = field.value.trim();
    if (!question) return;
    const log = $('#ask-messages');
    const prompt = document.createElement('p');
    prompt.className = 'question';
    prompt.textContent = question;
    field.value = '';
    const match = faqAnswers.find(([pattern]) => pattern.test(question));
    const answer = document.createElement('p');
    answer.className = 'answer';
    answer.textContent = match?.[1] || 'Try asking about NamAI, Designify, RouteGuard, education or work experience.';
    const project = projects.find(p => question.toLowerCase().includes(p.art));
    if (project || /resume|cv/i.test(question)) {
      const link = document.createElement('a');
      link.href = project ? '#case/' + project.art : $('#resume').href;
      if (!project) link.download = '';
      link.textContent = project ? 'Read case study ↗' : 'Download resume ↓';
      answer.append(link);
    }
    log.append(prompt, answer);
    log.scrollTop = log.scrollHeight;
  });

  mountContact();
})();
