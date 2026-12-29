import { projects } from '../data/projects';

function ProjectsPage() {
  return (
    <section className="projects-page">
      <div className="projects-section">
        <h3 className="section-title">Some Things I&apos;ve Built</h3>
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-image-container">
                <img src={project.image} alt={`Screenshot of ${project.title}`} />
              </div>

              <div className="project-info">
                <h4>{project.title}</h4>
                <p>{project.desc}</p>
                <div className="project-links">
                  <a href={project.link} target="_blank" rel="noopener noreferrer">
                    {project.linkLabel}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsPage;
