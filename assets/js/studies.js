const flows = {
  namai: [
    ['PDF', 'pdf-parse extracts the resume text before any model call.'],
    ['Analysis', 'Llama 3.3 returns skills as JSON. Invalid output triggers local analysis.'],
    ['Ranking', 'Required skills account for 85% of the match score and optional skills for 15%.'],
    ['Chat', 'The assistant uses resume context and can switch to rule-based replies.']
  ],
  designify: [
    ['Figma', 'The Figma REST API returns a tree of design nodes.'],
    ['Parser', 'Recursive traversal collects layout and visual tokens from nested frames.'],
    ['Gemini', 'The generator builds a prompt from those tokens and retries transient errors with backoff.'],
    ['React', 'Preview or export TypeScript components. MongoDB Atlas stores generation history.']
  ],
  routeguard: [
    ['Routing', 'Django requests truck routes from OpenRouteService or HERE.'],
    ['Forecast', 'Checkpoint arrival times determine which hourly Open-Meteo forecasts to use.'],
    ['Risk', 'Missing forecasts and No Travel checkpoints exclude a route from recommendations.'],
    ['Map', 'React and MapLibre display the route and weather in 2D or on a globe.']
  ]
};

export function showStudy(project, artwork, overview, actions) {
  overview.textContent = project.architecture;
  const panel = overview.parentElement;
  panel.querySelectorAll('.flow,.step,.decision').forEach(node => node.remove());
  if (project.screen) {
    artwork.classList.remove('logo-stage');
    const video = document.createElement('video');
    video.controls = video.playsInline = true;
    video.preload = 'metadata';
    video.poster = project.screen;
    video.src = '/work/' + project.art + '.mp4';
    video.setAttribute('aria-label', project.name + ' walkthrough');
    artwork.replaceChildren(video);
    const flow = document.createElement('div');
    flow.className = 'flow';
    const step = document.createElement('p');
    step.className = 'step';
    step.setAttribute('aria-live','polite');
    for (const [name, detail] of flows[project.art]) {
      const button = document.createElement('button');
      button.textContent = name;
      button.onclick = () => {
        for (const item of flow.children) item.setAttribute('aria-pressed', String(item === button));
        step.textContent = detail;
      };
      flow.append(button);
    }
    panel.append(flow, step);
    flow.firstChild.click();
  }
  const decision = document.createElement('p');
  decision.className = 'decision';
  decision.textContent = project.challenge;
  panel.append(decision);
  const copy = document.createElement('button');
  copy.textContent = 'Copy link';
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copy.textContent = 'Link copied';
    } catch { copy.textContent = location.href; }
  };
  actions.append(copy);
}
