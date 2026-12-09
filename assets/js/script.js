(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const githubName = 'Namanraj-0007';

  // Project artwork is composed from lightweight CSS geometry, not the retired screenshots.
  const projects = [
    { name: 'NamAI Career Copilot', category: 'CAREER TOOLS · LLM APPLICATION', number: '01', art: 'namai', description: 'A resume analysis and job-matching app. It turns parsed resumes into structured skills and ATS feedback, finds weighted role matches, and offers context-aware chat with a rule-based fallback.', stack: ['React', 'Tailwind CSS', 'Node.js', 'Express.js', 'Groq API · Llama 3.3', 'pdf-parse'], architecture: 'Resume PDF → pdf-parse → structured LLM analysis → weighted job matching → context-aware chat. Local analysis and rule-based replies keep core paths useful when model calls fail.', challenge: 'Model responses and resume text can be inconsistent. The backend extracts structured JSON, falls back to local analysis when parsing or API calls fail, and applies a tested 85/15 required-versus-optional skill weighting.', code: 'https://github.com/Namanraj-0007/NamAI-Carrer-CoPilot' },
    { name: 'Designify AI', category: 'GENERATIVE UI · FIGMA TO REACT', number: '02', art: 'designify', description: 'A Figma-to-React generator that parses design files, creates React and TypeScript code, and supports previews, version history, and ZIP export.', stack: ['React', 'TypeScript', 'Tailwind CSS', 'FastAPI', 'MongoDB Atlas', 'Gemini API', 'Google OAuth'], architecture: 'Figma REST API → recursive node-tree parser → Gemini prompt construction → generated React/TypeScript → code preview and ZIP export. MongoDB Atlas persists generation history.', challenge: 'Nested design nodes require reliable traversal, while model calls can fail transiently. A recursive parser extracts layout and visual tokens; exponential backoff and template-based output provide a fallback.', code: 'https://github.com/Namanraj-0007/Desinify_AI' },
    { name: 'Intervo AI', category: 'VOICE · INTERVIEW PREPARATION', number: '03', art: 'intervo', description: 'An AI interview platform using voice and conversational AI to assess responses and provide interview feedback.', stack: ['Conversational AI', 'Voice', 'Full stack'], architecture: 'Voice-led interview experience with conversational evaluation and feedback. Detailed public architecture and repository links are not available in the supplied portfolio data.', challenge: 'A voice interview needs to feel like a conversation while producing useful feedback. The existing project description centers on response assessment and performance reports.', code: '', live: '' },
    { name: 'ChatNova', category: 'CONVERSATIONAL ASSISTANT', number: '04', art: 'chatnova', description: 'A conversational customer-support chatbot built with Node.js, Express, and Dialogflow.', stack: ['Node.js', 'Express', 'Dialogflow API'], architecture: 'Node.js and Express provide the application layer, with Dialogflow handling conversational intent.', challenge: 'The project description emphasizes an approachable support flow backed by natural-language processing.', code: 'https://github.com/NamanRaj0007/ai-chatbot', live: 'https://ai-chatbot-demo.netlify.app/' },
    { name: 'Crop Yield Prediction', category: 'APPLIED MACHINE LEARNING', number: '05', art: 'crop', description: 'A machine-learning web application that estimates crop yields from soil data, weather conditions, and historical trends.', stack: ['Python', 'Flask', 'Machine Learning'], architecture: 'A Flask web application accepts crop-related inputs and uses machine-learning models to return a yield prediction.', challenge: 'Agricultural predictions depend on several input signals; the project brings soil, weather, and historical trends into one workflow.', code: 'https://github.com/namandip-raj/crop-yield-prediction', live: 'https://crop-yield-prediction-demo.herokuapp.com/' },
    { name: 'Smart Finance Dashboard', category: 'PERSONAL FINANCE', number: '06', art: 'finance', description: 'A personal finance dashboard for tracking expenses, investments, and budgets with data visualizations.', stack: ['React', 'Node.js', 'MongoDB'], architecture: 'A React frontend connects to a Node.js backend and MongoDB data store for finance tracking and dashboard views.', challenge: 'The dashboard organizes multiple personal-finance views—expenses, investments, and budgets—into one application.', code: 'https://github.com/namandip-raj/smart-finance-dashboard', live: 'https://smart-finance-dashboard.herokuapp.com/' },
    { name: 'Income Tax Calculator', category: 'WEB TOOL · PERSONAL FINANCE', number: '07', art: 'tax', description: 'A web calculator that estimates income tax from user-provided income, deductions, and tax slabs.', stack: ['HTML', 'CSS', 'JavaScript'], architecture: 'A browser-based form applies tax rules to the supplied income and deduction values and presents an estimate.', challenge: 'The interface keeps the calculation direct, with user inputs mapped to the applicable slabs.', code: 'https://github.com/Namanraj-0007/incometax-calculator', live: 'https://incometax-calculator-demo.netlify.app/' }
  ];

  const artMarkup = (project) => `<div class="project-art art-${project.art}" aria-hidden="true">
    <span class="art-kicker">${project.number} / ${project.category}</span><span class="art-lines"></span><span class="art-lines two"></span><span class="art-shape"></span><span class="art-bubble"></span><span class="art-bubble two"></span>
    <div class="art-window"><div class="window-bar"><i></i><i></i><i></i></div><span class="ui-line mid"></span><span class="ui-line"></span><span class="ui-line short"></span><span class="ui-panel"></span></div>
    <span class="art-prompt">${project.name}</span><span class="art-word">OPEN WORLD ↗</span></div>`;
  function renderProjects() {
    const grid = $('#project-grid');
    grid.replaceChildren(...projects.map((project) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'project-card'; button.dataset.project = project.number; button.setAttribute('aria-label', `Open case study: ${project.name}`);
      button.innerHTML = `${artMarkup(project)}<span class="project-hint" aria-hidden="true">↗</span><div class="project-meta"><span class="project-category">${project.category}</span><span class="project-number">${project.number}</span></div><div class="project-info"><h3>${project.name}</h3><p>${project.description}</p><div class="project-tags">${project.stack.slice(0, 4).map((tag) => `<span>${tag}</span>`).join('')}</div></div>`;
      button.addEventListener('click', () => openProject(project)); return button;
    }));
  }
  renderProjects();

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
  }
  $('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { const card = $(`[data-project="${dialog.dataset.project || ''}"]`); card?.focus(); });
  $$('.project-card').forEach((card) => card.addEventListener('click', () => { dialog.dataset.project = card.dataset.project; }));

  // The portrait opens the radial section map; motion is kept gentle and pointer driven.
  const hero = $('.hero'); const portrait = $('.hero-portrait');
  const portraitButton = $('#portrait-wrap'); const orbitNav = $('#orbit-nav');
  function setOrbitOpen(open) {
    hero.classList.toggle('nav-open', open);
    portraitButton.setAttribute('aria-expanded', String(open));
    orbitNav.setAttribute('aria-hidden', String(!open));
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
  themeToggle.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'day' ? 'night' : 'day'));

  // Gentle portrait parallax: subtle on desktop, disabled for reduced-motion preferences.
  if (!reducedMotion && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width - .5; const y = (event.clientY - rect.top) / rect.height - .5;
      portrait.style.translate = `${x * 18}px ${y * 10}px`;
      portrait.style.setProperty('--portrait-tilt-x', `${-y * 5}deg`);
      portrait.style.setProperty('--portrait-tilt-y', `${x * 7}deg`);
      const name = $('.hero-title');
      name.style.setProperty('--name-tilt-x', `${-y * 3.5}deg`);
      name.style.setProperty('--name-tilt-y', `${x * 4.5}deg`);
      name.classList.add('is-hovered');
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      portrait.style.translate = '';
      portrait.style.removeProperty('--portrait-tilt-x');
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
  backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' }));

  // Skill constellation.
  const skills = {
    ai: { title: 'APPLIED AI', values: ['Gemini API', 'Groq API · Llama 3.3', 'LangChain', 'Prompt Engineering', 'Structured LLM Output'], caption: 'Language models made dependable and useful in real workflows.' },
    frontend: { title: 'FRONTEND', values: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML5', 'CSS3', 'Responsive Design'], caption: 'Interfaces built for clarity, speed, and a range of screens.' },
    backend: { title: 'BACKEND', values: ['Python', 'FastAPI', 'Node.js', 'Express.js', 'REST APIs', 'JWT Authentication', 'Google OAuth'], caption: 'Practical APIs and application logic from prototype to production.' },
    data: { title: 'DATA', values: ['MongoDB', 'MongoDB Atlas', 'pdf-parse', 'Structured JSON'], caption: 'Document parsing, data persistence, and dependable data shapes.' },
    tools: { title: 'TOOLS & FUNDAMENTALS', values: ['Git', 'GitHub', 'GitHub Actions', 'Postman', 'Vercel', 'DSA', 'OOP', 'DBMS', 'Computer Networks'], caption: 'The everyday tools and computer-science foundations behind the builds.' }
  };
  function showSkill(key) { const data = skills[key]; if (!data) return; $$('.skill-node').forEach((node) => { const active = node.dataset.skill === key; node.classList.toggle('active', active); node.setAttribute('aria-pressed', String(active)); }); $('#skill-category').textContent = data.title; $('#skill-caption').textContent = data.caption; $('#skill-list').replaceChildren(...data.values.map((value) => { const tag = document.createElement('span'); tag.textContent = value; return tag; })); }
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
  function addOutput(content, className = '') { const line = document.createElement('p'); line.className = className; line.textContent = content; output.append(line); output.scrollTop = output.scrollHeight; }
  terminal.addEventListener('submit', (event) => { event.preventDefault(); const command = terminalInput.value.trim().toLowerCase(); if (!command) return; history.push(command); historyIndex = history.length; addOutput(`naman@portfolio $ ${command}`, 'terminal-echo'); terminalInput.value = ''; if (command === 'clear') { output.replaceChildren(); return; } const answer = commands[command]; if (!answer) { addOutput(`No command called “${command}”. Try help.`, 'terminal-error'); return; } addOutput(answer); if (command === 'github') window.open(`https://github.com/${githubName}`, '_blank', 'noopener'); if (command === 'resume') window.open('https://drive.google.com/file/d/1fT095484JV0h7wrvq1rx4Y7AM6ynxfrC/view?usp=drive_link', '_blank', 'noopener'); if (command === 'contact') location.hash = 'contact'; });
  terminalInput.addEventListener('keydown', (event) => { if (event.key === 'ArrowUp') { event.preventDefault(); if (historyIndex > 0) terminalInput.value = history[--historyIndex]; } if (event.key === 'ArrowDown') { event.preventDefault(); terminalInput.value = history[++historyIndex] || ''; } });
  $('#clear-console').addEventListener('click', () => output.replaceChildren());

  // Command palette + recruiter view.
  const backdrop = $('#command-backdrop'), commandInput = $('#command-input'), commandResults = $('#command-results');
  const actions = [['About', '#about', 'Section'], ['Projects', '#projects', 'Section'], ['Skills', '#skills', 'Section'], ['Experience & education', '#journey', 'Section'], ['GitHub activity', '#activity', 'Section'], ['Developer console', '#console', 'Section'], ['Contact', '#contact', 'Section'], ['Recruiter view', 'recruiter', 'Toggle'], ['Portfolio FAQ', 'faq', 'Open'], ['Resume', 'https://drive.google.com/file/d/1fT095484JV0h7wrvq1rx4Y7AM6ynxfrC/view?usp=drive_link', 'External'], ['GitHub', `https://github.com/${githubName}`, 'External']];
  let selectedAction = 0;
  function drawActions(filter = '') { const filtered = actions.filter(([name, , kind]) => `${name} ${kind}`.toLowerCase().includes(filter.toLowerCase())); commandResults.replaceChildren(...filtered.map(([name, target, kind], index) => { const button = document.createElement('button'); button.className = `command-option${index === selectedAction ? ' selected' : ''}`; const label = document.createElement('span'); label.textContent = name; const type = document.createElement('span'); type.textContent = kind; button.append(label, type); button.addEventListener('click', () => chooseAction(target)); return button; })); }
  function openPalette() { backdrop.hidden = false; commandInput.value = ''; selectedAction = 0; drawActions(); commandInput.focus(); }
  function closePalette() { backdrop.hidden = true; $('.palette-open').focus(); }
  function toggleRecruiter() { document.body.classList.toggle('recruiter-mode'); const on = document.body.classList.contains('recruiter-mode'); $('.recruiter-toggle').setAttribute('aria-pressed', String(on)); showToast(on ? 'Recruiter view enabled' : 'Recruiter view disabled'); }
  function chooseAction(target) { closePalette(); if (target === 'recruiter') toggleRecruiter(); else if (target === 'faq') openFaq(); else if (target.startsWith('http')) window.open(target, '_blank', 'noopener'); else location.hash = target; }
  $('.palette-open').addEventListener('click', openPalette); $('.recruiter-toggle').addEventListener('click', toggleRecruiter);
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closePalette(); });
  commandInput.addEventListener('input', () => { selectedAction = 0; drawActions(commandInput.value); });
  commandInput.addEventListener('keydown', (event) => { const options = $$('.command-option'); if (event.key === 'Escape') closePalette(); if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); selectedAction = (selectedAction + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length; drawActions(commandInput.value); } if (event.key === 'Enter') options[selectedAction]?.click(); });
  addEventListener('keydown', (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openPalette(); } if (event.key === 'Escape' && !backdrop.hidden) closePalette(); });

  // Deterministic FAQ grounded in resume and existing project data.
  const faqPanel = $('#ask-panel');
  function openFaq() { faqPanel.hidden = false; $('#ask-input').focus(); }
  function closeFaq() { faqPanel.hidden = true; $('.ask-button').focus(); }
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
