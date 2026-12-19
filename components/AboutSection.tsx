import SectionReveal from './SectionReveal';
import TiltCard from './TiltCard';

const focusAreas = [
  { number: '01', title: 'Generative AI', body: 'LLM workflows with Gemini, Groq, LangChain, prompt design, and structured outputs.' },
  { number: '02', title: 'Software engineering', body: 'React and Next.js interfaces, APIs with FastAPI and Node.js, and MongoDB persistence.' },
  { number: '03', title: 'Reliable engineering', body: 'Authentication, API integrations, retries, tested fallbacks, and CI workflows.' },
  { number: '04', title: 'Real-time systems', body: 'Lua gameplay and HUD systems on QBox, with live state sync and performance debugging.', featured: true },
];

export default function AboutSection() {
  return <SectionReveal className="about-react-content" trigger=".about-section-label">
    <div className="section-label about-section-label gsap-reveal"><span className="section-index">01</span><span className="section-divider">/</span><strong>A LITTLE ABOUT ME</strong></div>
    <div className="about-layout">
      <div className="about-intro">
        <p className="eyebrow gsap-reveal">SOFTWARE ENGINEER | GENERATIVE AI &amp; LLMs</p>
        <h2 className="gsap-reveal">I turn complex ideas into <em>useful software.</em></h2>
        <p className="body-copy gsap-reveal">I’m Namandip, a Computer Science graduate from Vellore Institute of Technology, Bhopal. I build AI-powered products and web experiences, with care for the details that make them dependable: clear interfaces, thoughtful error handling, and useful fallbacks.</p>
        <p className="body-copy gsap-reveal">My work ranges from LLM applications and API integrations to Lua gameplay systems running in a live FiveM community. I enjoy taking a problem from its first sketch through implementation, testing, and release.</p>
        <div className="about-skill-pills gsap-reveal" aria-label="Core technologies"><span>Gemini API</span><span>Groq · Llama</span><span>React</span><span>FastAPI</span><span>Node.js</span><span>Lua · QBox</span></div>
        <div className="about-highlights gsap-reveal" aria-label="Education and experience highlights">
          <div><strong>8.2<span>/10</span></strong><span>Vellore Institute of Technology, Bhopal · B.Tech CSE</span></div>
          <div><strong>100<span>+</span></strong><span>Players on live server systems</span></div>
        </div>
        <a className="inline-link resume-download gsap-reveal" href="https://drive.google.com/file/d/1fT095484JV0h7wrvq1rx4Y7AM6ynxfrC/view?usp=drive_link" target="_blank" rel="noopener">Download my resume <span aria-hidden="true">↗</span></a>
      </div>
      <div className="about-facts">
        {focusAreas.map((item) => <TiltCard as="article" key={item.number} className={`fact-card gsap-reveal${item.featured ? ' fact-location' : ''}`}>
          <div className="translate-z-20"><span className="fact-icon">{item.number}</span><h3>{item.title}</h3><p>{item.body}</p></div>
        </TiltCard>)}
      </div>
    </div>
  </SectionReveal>;
}
