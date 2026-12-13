import { PROFILE_DATA } from '../../content/profile';

interface SystemsProfileProps {
  unavailable: boolean;
}

/** Semantic reading alternative; content shares the portfolio's verified data source. */
export function SystemsProfile({ unavailable }: SystemsProfileProps) {
  const { identity, education, projects, credentials } = PROFILE_DATA;

  return (
    <article className="systems-profile" aria-label="Satyam Kumar Singh's portfolio">
      {unavailable && (
        <p className="profile-renderer-notice" role="status">
          The 3D experience is unavailable on this device. All portfolio information is available here.
        </p>
      )}

      <header className="profile-introduction">
        <div>
          <p className="profile-kicker">ENGINEER. ATHLETE. MENTOR.</p>
          <h1>Satyam<br />Kumar Singh.</h1>
          <p className="profile-lede">Building intelligent systems. Driven by discipline.</p>
          <p>{identity.bio}</p>
          <div className="profile-links">
            <a href={identity.github} target="_blank" rel="noreferrer">GitHub profile</a>
            <a href={identity.linkedin} target="_blank" rel="noreferrer">LinkedIn profile</a>
          </div>
        </div>
      </header>

      <nav className="profile-section-links" aria-label="Portfolio sections">
        <a href="#profile-engineering">Engineering</a>
        <a href="#profile-athletics">Championships</a>
        <a href="#profile-mathematics">Mathematics</a>
        <a href="#profile-learning">Learning</a>
        <a href="#profile-contact">Contact</a>
      </nav>

      <section className="profile-section" id="profile-engineering" aria-labelledby="profile-engineering-title">
        <div className="profile-section-heading">
          <p className="profile-kicker">01 / ENGINEERING</p>
          <h2 id="profile-engineering-title">Systems with a purpose.</h2>
          <p>Python, machine learning, analytics, and cloud projects. Open a project to explore its work and source.</p>
        </div>
        <div className="profile-project-list">
          {projects.map((project) => (
            <details key={project.id}>
              <summary>
                <span className="profile-project-title">{project.title}</span>
                <span className="profile-project-category">{project.category}</span>
              </summary>
              <div className="profile-project-description">
                <p>{project.summary}</p>
                <p className="profile-project-stack">{project.stack.join(' · ')}</p>
                {project.cautionNotice && <p>{project.cautionNotice}</p>}
                {project.isCollaborativeCredit && <p>Created for Ankit Kumar Yadav.</p>}
                <div className="profile-links">
                  <a href={project.repoUrl} target="_blank" rel="noreferrer">View {project.title} on GitHub</a>
                  {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Visit Ankit’s portfolio</a>}
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      <div className="profile-columns">
        <section className="profile-section" id="profile-athletics" aria-labelledby="profile-athletics-title">
          <p className="profile-kicker">02 / DISCIPLINE</p>
          <h2 id="profile-athletics-title">Championship mentality.</h2>
          <ul className="profile-facts">
            <li><strong>2×</strong><span>National Football Champion</span></li>
            <li><strong>2×</strong><span>National Table Tennis Champion</span></li>
          </ul>
          <p>Four national titles, self-reported by Satyam.</p>
        </section>

        <section className="profile-section" id="profile-mathematics" aria-labelledby="profile-mathematics-title">
          <p className="profile-kicker">03 / MATHEMATICS</p>
          <h2 id="profile-mathematics-title">Make the complex clear.</h2>
          <p>Independent mathematics mentor.</p>
          <p>Currently teaching Classes 8–10.<br />Previously taught Classes 11–12.</p>
          <div className="profile-education">
            <h3>Education</h3>
            <p>{education.degree}</p>
          </div>
        </section>
      </div>

      <section className="profile-section" id="profile-learning" aria-labelledby="profile-learning-title">
        <p className="profile-kicker">04 / CONTINUOUS LEARNING</p>
        <h2 id="profile-learning-title">Credentials & practice.</h2>
        <div className="profile-credential-list">
          {credentials.map((credential) => (
            <div className="profile-credential" key={credential.id}>
              <p className="profile-credential-type">
                {credential.tier === 'PRO_CERTIFICATION'
                  ? 'Professional certification'
                  : credential.tier === 'ENTERPRISE_SIMULATION'
                    ? 'Job simulation'
                    : 'Course / training'}
              </p>
              <h3>{credential.title}</h3>
              <p>{credential.issuer}</p>
              {credential.cautionNotice && <p>{credential.cautionNotice}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="profile-section profile-contact" id="profile-contact" aria-labelledby="profile-contact-title">
        <p className="profile-kicker">05 / CONNECT</p>
        <h2 id="profile-contact-title">Let’s build something intelligent.</h2>
        <div className="profile-links">
          <a href={identity.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={identity.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </section>
    </article>
  );
}

export default SystemsProfile;
