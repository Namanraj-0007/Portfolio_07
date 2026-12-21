import { createRoot } from 'react-dom/client';
import AboutSection from '../components/AboutSection';
import FeaturedProjects from '../components/FeaturedProjects';
import SectionNav from '../components/SectionNav';

const aboutMount = document.getElementById('about-root');
const projectsMount = document.getElementById('projects-root');
const navMount = document.getElementById('section-nav-root');
if (navMount) createRoot(navMount).render(<SectionNav />);
if (aboutMount) createRoot(aboutMount).render(<AboutSection />);
if (projectsMount) createRoot(projectsMount).render(<FeaturedProjects />);
void import('../assets/js/sound-controller-react.js');
