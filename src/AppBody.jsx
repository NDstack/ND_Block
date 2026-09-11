import "./AppBodyStyle.css";

export default function AppBodyContents() {
  return (
    <>
      <section className="landing-hero">
        <div className="landing-text">
          <span className="landing-tag">Skill Development · Internships · Placements</span>

          <h1>
            One Portal Connecting <span>Students</span>, <span>Academicians</span> &amp; <span>Industry</span>
          </h1>

          <p>
            The Academia–Industry Portal brings skill assessment, personalized
            learning, internship matching, and placement opportunities together
            in a single platform — helping students build verified digital
            portfolios and connect directly with the right opportunities.
          </p>

          <ul className="landing-highlights">
            <li>
              <span className="highlight-icon">🎯</span>
              Skill profiling &amp; personalized learning recommendations
            </li>
            <li>
              <span className="highlight-icon">🤝</span>
              Centralized internship &amp; placement matching
            </li>
            <li>
              <span className="highlight-icon">📊</span>
              Analytics dashboards for institutions &amp; industry
            </li>
            <li>
              <span className="highlight-icon">🗂️</span>
              Verified digital portfolios &amp; secure document management
            </li>
          </ul>

          <p className="landing-cta-hint">
            Choose your role above to sign in or create an account.
          </p>
        </div>

        <div className="landing-panels">
          <div className="landing-panel">
            <h3>Students</h3>
            <p>Assessments, learning paths, internships &amp; placements.</p>
          </div>
          <div className="landing-panel">
            <h3>Academicians</h3>
            <p>Mentorship, FDPs &amp; industrial training programs.</p>
          </div>
          <div className="landing-panel">
            <h3>Industry</h3>
            <p>Post internships, hire talent &amp; track recruitment.</p>
          </div>
        </div>
      </section>

      {/* JOB SECTORS SECTION */}
      <section className="sectors-section">
        <div className="section-heading">
          <h2>Explore Opportunities Across Sectors</h2>
          <p>Internships and placements spanning today's most in-demand industries.</p>
        </div>

        <div className="sectors-grid">
          <div className="sector-card">
            <span className="sector-icon">💻</span>
            <h3>Information Technology</h3>
            <p>Software development, data science, cloud &amp; cybersecurity roles.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">⚙️</span>
            <h3>Core Engineering</h3>
            <p>Mechanical, civil, electrical &amp; manufacturing internships.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">💰</span>
            <h3>Finance &amp; Banking</h3>
            <p>FinTech, analytics, investment &amp; corporate finance roles.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">🏥</span>
            <h3>Healthcare &amp; BioTech</h3>
            <p>Research, clinical, pharma &amp; biotechnology opportunities.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">📈</span>
            <h3>Marketing &amp; Sales</h3>
            <p>Digital marketing, brand management &amp; business development.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">🎨</span>
            <h3>Design &amp; Media</h3>
            <p>UI/UX, content creation, animation &amp; creative production.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">🏭</span>
            <h3>Manufacturing &amp; Operations</h3>
            <p>Production, supply chain &amp; quality management roles.</p>
          </div>

          <div className="sector-card">
            <span className="sector-icon">🔬</span>
            <h3>Research &amp; Academia</h3>
            <p>FDPs, research assistantships &amp; academic collaborations.</p>
          </div>
        </div>
      </section>

      {/* UNIVERSITY PARTNERS SECTION */}
      <section className="universities-section">
        <div className="section-heading">
          <h2>Our Collaborating Institutions</h2>
          <p>Working with leading universities and colleges to bridge academia and industry.</p>
        </div>

        <div className="universities-grid">
          <div className="university-card">
            <div className="university-badge">IIT</div>
            <h3>Indian Institute of Technology</h3>
            <p>Engineering &amp; Technology</p>
          </div>

          <div className="university-card">
            <div className="university-badge">NIT</div>
            <h3>National Institute of Technology</h3>
            <p>Engineering &amp; Applied Sciences</p>
          </div>

          <div className="university-card">
            <div className="university-badge">JU</div>
            <h3>Jadavpur University</h3>
            <p>Engineering, Arts &amp; Sciences</p>
          </div>

          <div className="university-card">
            <div className="university-badge">CU</div>
            <h3>University of Calcutta</h3>
            <p>Multidisciplinary Programs</p>
          </div>

          <div className="university-card">
            <div className="university-badge">MAKAUT</div>
            <h3>MAKAUT West Bengal</h3>
            <p>Technical &amp; Management Education</p>
          </div>

          <div className="university-card">
            <div className="university-badge">VIT</div>
            <h3>Vellore Institute of Technology</h3>
            <p>Engineering &amp; Research</p>
          </div>
        </div>
      </section>
    </>
  );
}