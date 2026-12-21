const root = document.documentElement;
const button = document.querySelector('#recruit');
export const compact = () => root.hasAttribute('data-recruiter');
function apply(value) {
  root.toggleAttribute('data-recruiter', value);
  button.setAttribute('aria-pressed', String(value));
  document.dispatchEvent(new Event('portfolio:mode'));
  window.ScrollTrigger?.refresh();
}
try { apply(localStorage.getItem('recruiter') === 'true'); } catch { apply(false); }
button.onclick = () => {
  apply(!compact());
  try { localStorage.setItem('recruiter', String(compact())); } catch {}
};
const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function update() { document.querySelector('#ist').textContent = clock.format(new Date()) + ' IST'; }
update();
const timer = setInterval(update, 15000);
import.meta.hot?.dispose(() => clearInterval(timer));
