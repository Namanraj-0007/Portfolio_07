import SectionReveal from './SectionReveal';
import TiltCard from './TiltCard';
import { projects, type PortfolioProject } from '../src/data/projects';

function ProjectArt({ project }: { project: PortfolioProject }) {
  return <div className={`project-art art-${project.art}`} aria-hidden="true">
    <span className="art-kicker">{project.number} / {project.category}</span><span className="art-lines" /><span className="art-lines two" /><span className="art-shape" /><span className="art-bubble" /><span className="art-bubble two" />
    <div className="art-window"><div className="window-bar"><i /><i /><i /></div><span className="ui-line mid" /><span className="ui-line" /><span className="ui-line short" /><span className="ui-panel" /></div>
    <span className="art-prompt">{project.name}</span><span className="art-word">OPEN WORLD ↗</span>
  </div>;
}

export default function FeaturedProjects() {
  const openProject = (project: PortfolioProject) => document.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: project }));
  return <SectionReveal as="div" id="project-grid" className="project-grid" trigger="#project-grid">
    {projects.map((project) => <TiltCard as="button" type="button" key={project.number} projectId={project.number} className="project-card gsap-reveal" aria-label={`Open case study: ${project.name}`} onClick={() => openProject(project)}>
      <ProjectArt project={project} />
      <span className="project-hint translate-z-40" aria-hidden="true">↗</span>
      <div className="project-meta translate-z-20"><span className="project-category">{project.category}</span><span className="project-number">{project.number}</span></div>
      <div className="project-info translate-z-20"><h3>{project.name}</h3><p>{project.description}</p><div className="project-tags">{project.stack.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}</div></div>
    </TiltCard>)}
  </SectionReveal>;
}
