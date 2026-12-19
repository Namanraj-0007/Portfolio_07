import { createRoot } from 'react-dom/client';
import AboutSection from '../components/AboutSection';
import FeaturedProjects from '../components/FeaturedProjects';

const aboutMount = document.getElementById('about-root');
const projectsMount = document.getElementById('projects-root');
if (aboutMount) createRoot(aboutMount).render(<AboutSection />);
if (projectsMount) createRoot(projectsMount).render(<FeaturedProjects />);
void import('../assets/js/sound-controller-react.js');
