import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './FeaturedProjects.css';
import SectionReveal from './SectionReveal';
import TiltCard from './TiltCard';
import { projects, projectLogos, type PortfolioProject } from '../src/data/projects';

gsap.registerPlugin(Flip, ScrollTrigger);

function ProjectArt({ project }: { project: PortfolioProject }) {
  return <div className="project-art logo-stage" data-logo={project.art} aria-hidden="true">
    <picture>
    <source media="(prefers-reduced-motion: reduce)" srcSet={'/work/' + project.art + '-still.webp'} />
    <img src={projectLogos[project.art]} alt="" loading="lazy" decoding="async" draggable={false} />
    </picture>
  </div>;
}

export default function FeaturedProjects() {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const gallery = useRef<HTMLDivElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => () => { animation.current?.kill(); }, []);

  function switchLayout(next: typeof layout) {
    if (next === layout || !gallery.current) return;
    animation.current?.progress(1);
    // Animate the slots so pointer tilt and scroll reveals retain their own transforms.
    const slots = gallery.current.querySelectorAll('.project-slot');
    const state = document.documentElement.hasAttribute('data-recruiter') || matchMedia('(prefers-reduced-motion: reduce)').matches ? null : Flip.getState(slots);
    flushSync(() => setLayout(next));
    ScrollTrigger.refresh();
    if (state) {
      animation.current = Flip.from(state, {
        scale: true, duration: .52, stagger: .025, ease: 'power3.inOut', prune: true,
      }).from(gallery.current.querySelectorAll('.project-meta, .project-info, .project-art, .project-hint'), {
        opacity: 0, duration: .24, ease: 'power2.out', clearProps: 'opacity',
      }, .38);
    }
  }

  const openProject = (project: PortfolioProject) => document.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: project }));
  return <div ref={gallery} data-layout={layout}>
    <div className="project-toolbar">
      <span>{String(projects.length).padStart(2, '0')} projects</span>
      <div role="group" aria-label="Project layout">
        {(['grid', 'list'] as const).map(view =>
          <button type="button" key={view} aria-pressed={layout === view} aria-controls="project-grid" onClick={() => switchLayout(view)}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={view === 'grid' ? 'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z' : 'M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z'} />
            </svg>
            {view === 'grid' ? 'Stories' : 'List'}
          </button>)}
      </div>
    </div>
    <SectionReveal as="div" id="project-grid" className="project-grid" trigger="#project-grid">
    {projects.map((project, index) => <div className="project-slot" key={project.number}>
      <TiltCard as="button" type="button" projectId={project.number} className="project-card gsap-reveal" aria-haspopup="dialog" aria-label={`Open case study: ${project.name}`} onClick={() => openProject(project)}>
      {index < 3 && <img className="screen" src={project.screen} alt={project.name + ' application'} loading="lazy" />}
      <ProjectArt project={project} />
      <span className="project-hint translate-z-40" aria-hidden="true">↗</span>
      <div className="project-meta translate-z-20"><span className="project-category">{project.category}</span><span className="project-number">{project.number}</span></div>
      <div className="project-info translate-z-20"><h3>{project.name}</h3><p>{project.summary || project.description}</p><div className="project-tags">{project.stack.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}</div></div>
      <span className="study-link">Case study ↗</span>
      </TiltCard>
    </div>)}
    </SectionReveal>
  </div>;
}
