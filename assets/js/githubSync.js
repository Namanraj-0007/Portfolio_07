import { renderRepositories, renderLanguages } from './githubActivity.js';

const minutes = 60_000;
const memory = new Map();
function read(key) {
  if (memory.has(key)) return memory.get(key);
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function write(key, data) {
  memory.set(key, data);
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* Use memory instead. */ }
}

async function request(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    cache: 'no-cache', headers: { Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  return { data: await response.json(), links: response.headers.get('link') || '' };
}

async function listRepos(user) {
  const results = [];
  for (let page = 1; ; page++) {
    const { data, links } = await request(`/users/${user}/repos?sort=pushed&per_page=100&page=${page}`);
    results.push(...data.filter(repo => !repo.fork));
    if (!links.includes('rel="next"')) return results;
  }
}

async function metric(repo, kind, force) {
  const key = `github-${kind}:${repo.id}`;
  const saved = read(key);
  const version = repo.pushed_at + '/' + repo.default_branch;
  if (!force && saved?.version === version && Date.now() - saved.at < 360 * minutes) return saved.value;
  try {
    const base = `/repos/${repo.full_name}`;
    let value;
    if (kind === 'commits') {
      // One commit per page makes the final page number the default branch total.
      const { data, links } = await request(base + '/commits?per_page=1');
      const last = links.match(/<([^>]+)>;\s*rel="last"/);
      const page = last && new URL(last[1]).searchParams.get('page');
      if (!page && links.includes('rel="next"')) return null;
      value = page ? Number(page) : data.length;
    } else {
      value = (await request(base + '/languages')).data;
    }
    write(key, { version, value, at: Date.now() });
    return value;
  } catch {
    return saved?.version === version ? saved.value : null;
  }
}

export function watchGithub(user) {
  const refresh = document.getElementById('github-refresh');
  const key = 'github-activity:' + user;
  let current = read(key);
  let busy = false;
  let lastCheck = read(key + ':updated') || 0;
  const status = document.getElementById('github-status');
  function display(result) {
    renderRepositories(result.repos);
    renderLanguages(result.snapshots, result.repos);
  }
  if (current) {
    display(current);
    status.textContent = 'Saved activity · ' + new Date(lastCheck || Date.now()).toLocaleTimeString();
  } else lastCheck = 0;

  async function update(force = false) {
    if (busy || (!force && (document.hidden || Date.now() - lastCheck < 10 * minutes))) return;
    status.textContent = current ? 'Refreshing GitHub activity…' : 'Loading repositories…';
    busy = true;
    refresh.disabled = true;
    lastCheck = Date.now();
    refresh.setAttribute('aria-busy', 'true');
    try {
      const repos = await listRepos(user);
      const commits = await Promise.all(repos.slice(0, 3).map(repo => metric(repo, 'commits', force)));
      commits.forEach((value, i) => { repos[i].commits = value; });
      const languages = await Promise.all(repos.slice(0, 6).map(repo => metric(repo, 'languages', false)));
      const result = { repos, snapshots: languages.filter(Boolean) };
      if (JSON.stringify(current) !== JSON.stringify(result)) display(result);
      current = result;
      write(key, result);
      write(key + ':updated', Date.now());
      status.textContent = repos.length ? 'Updated ' + new Date().toLocaleTimeString() : 'No public repositories found.';
    } catch {
      status.textContent = current ? 'GitHub unavailable. Showing saved activity.' : 'GitHub unavailable. Try Refresh or open the profile.';
    } finally {
      refresh.removeAttribute('aria-busy');
      busy = false;
      refresh.disabled = false;
    }
  }
  // Fetch only when the activity section is close to the viewport.
  let nearby = false;
  const check = () => { if (nearby) update(); };
  const observer = new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    check();
  }, { rootMargin: '600px 0px' });
  observer.observe(document.getElementById('activity'));
  const manual = () => update(true);
  refresh.addEventListener('click', manual);
  document.addEventListener('visibilitychange', check);
  const timer = setInterval(check, 10 * minutes);
  import.meta.hot?.dispose(() => {
    observer.disconnect();
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
    refresh.removeEventListener('click', manual);
  });
}
