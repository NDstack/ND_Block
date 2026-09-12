import "./AppBodyStyle.css";
import heroBannerImg from "./assets/studentBanner.avif";

const SECTORS = [
  { icon: "💻", name: "Information Technology", desc: "Software, data science, cloud & cybersecurity", stat: "1,200+ openings" },
  { icon: "⚙️", name: "Core Engineering", desc: "Mechanical, civil, electrical & manufacturing", stat: "640+ openings" },
  { icon: "💰", name: "Finance & Banking", desc: "FinTech, analytics & corporate finance", stat: "410+ openings" },
  { icon: "🏥", name: "Healthcare & BioTech", desc: "Research, clinical, pharma & biotech", stat: "290+ openings" },
  { icon: "📈", name: "Marketing & Sales", desc: "Digital marketing & business development", stat: "530+ openings" },
  { icon: "🎨", name: "Design & Media", desc: "UI/UX, content, animation & production", stat: "380+ openings" },
  { icon: "🏭", name: "Manufacturing & Operations", desc: "Production, supply chain & quality", stat: "260+ openings" },
  { icon: "🔬", name: "Research & Academia", desc: "FDPs, assistantships & collaborations", stat: "150+ openings" },
];

const UNIVERSITIES = [
  { badge: "IIT", accent: "it", name: "Indian Institute of Technology", field: "Engineering & Technology", tags: ["Engineering", "Research"], since: "Partner since 2019" },
  { badge: "NIT", accent: "core", name: "National Institute of Technology", field: "Engineering & Applied Sciences", tags: ["Engineering", "Applied Sciences"], since: "Partner since 2020" },
  { badge: "JU", accent: "design", name: "Jadavpur University", field: "Engineering, Arts & Sciences", tags: ["Arts", "Sciences"], since: "Partner since 2018" },
  { badge: "CU", accent: "finance", name: "University of Calcutta", field: "Multidisciplinary Programs", tags: ["Multidisciplinary"], since: "Partner since 2017" },
  { badge: "MAKAUT", accent: "marketing", name: "MAKAUT West Bengal", field: "Technical & Management Education", tags: ["Technical", "Management"], since: "Partner since 2021" },
  { badge: "VIT", accent: "health", name: "Vellore Institute of Technology", field: "Engineering & Research", tags: ["Engineering", "Research"], since: "Partner since 2020" },
];

// Placeholder login gateway — swap this for real navigation (router push,
// modal open, etc.) once the login flow is wired up.
function goToLogin(context) {
  window.alert(`Please log in as ${context} to continue.`);
}

function requireLogin(action) {
  window.alert(`Please log in to ${action}.`);
}

function handlePanelKeyDown(event, context) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    goToLogin(context);
  }
}

export default function AppBodyContents() {
  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-inner">
          <img
            className="hero-banner-img"
            src={heroBannerImg}
            alt=""
            aria-hidden="true"
          />
          <div className="hero-overlay" aria-hidden="true" />

          <div className="hero-copy">
            <div className="hero-badges">
              <span className="hero-badge">Skill Development</span>
              <span className="hero-badge">Internships</span>
              <span className="hero-badge">Placements</span>
            </div>

            <h1>
              One portal connecting
              <span className="hl hl-student">Students</span>,
              <span className="hl hl-academic">Academicians</span>
              &amp;
              <span className="hl hl-industry">Industry</span>
            </h1>

            <p>
              The Academia&ndash;Industry Portal brings skill assessment, personalized
              learning, internship matching, and placement opportunities together
              in a single platform &mdash; helping students build verified digital
              portfolios and connect directly with the right opportunities.
            </p>
          </div>

          <div className="hero-panels">
            <div
              className="hero-panel"
              role="button"
              tabIndex={0}
              onClick={() => goToLogin("a Student")}
              onKeyDown={(e) => handlePanelKeyDown(e, "a Student")}
            >
              <span className="panel-icon">🎓</span>
              <h3>Students</h3>
              <p>Assessments, learning paths, internships &amp; placements.</p>
            </div>

            <div
              className="hero-panel"
              role="button"
              tabIndex={0}
              onClick={() => goToLogin("an Academician")}
              onKeyDown={(e) => handlePanelKeyDown(e, "an Academician")}
            >
              <span className="panel-icon">🧑&zwj;🏫</span>
              <h3>Academicians</h3>
              <p>Mentorship, FDPs &amp; industrial training programs.</p>
            </div>

            <div
              className="hero-panel"
              role="button"
              tabIndex={0}
              onClick={() => goToLogin("an Industry Partner")}
              onKeyDown={(e) => handlePanelKeyDown(e, "an Industry Partner")}
            >
              <span className="panel-icon">🏢</span>
              <h3>Industry</h3>
              <p>Post internships, hire talent &amp; track recruitment.</p>
            </div>
          </div>
        </div>
      </section>

      {/* JOB SECTORS SECTION */}
      <section className="sectors-section">
        <div className="section-heading">
          <div>
            <h2>Explore opportunities across sectors</h2>
            <p>Internships and placements spanning today&rsquo;s most in-demand industries.</p>
          </div>
          <a href="#sectors" className="section-link">All sectors <span aria-hidden="true">&rarr;</span></a>
        </div>

        <div className="sectors-grid">
          {SECTORS.map((s) => (
            <div className="sector-card" key={s.name}>
              <span className="sector-icon">{s.icon}</span>
              <h3>{s.name}</h3>
              <p>{s.desc}</p>
              <div className="sector-foot">
                <span className="sector-stat">{s.stat}</span>
                <a
                  href="#explore"
                  className="sector-link"
                  onClick={(e) => {
                    e.preventDefault();
                    requireLogin(`explore ${s.name}`);
                  }}
                >
                  Explore <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UNIVERSITY PARTNERS SECTION */}
      <section className="universities-section">
        <div className="section-heading">
          <div>
            <h2>Our collaborating institutions</h2>
            <p>Working with leading universities and colleges to bridge academia and industry.</p>
          </div>
          <a href="#universities" className="section-link">All institutions <span aria-hidden="true">&rarr;</span></a>
        </div>

        <div className="universities-grid">
          {UNIVERSITIES.map((u) => (
            <div className="university-card" key={u.name}>
              <div className="university-top">
                <div className={`university-badge accent-${u.accent}`}>{u.badge}</div>
                <div className="university-heading">
                  <h3>{u.name}</h3>
                  <p>{u.field}</p>
                </div>
              </div>

              <div className="university-tags">
                {u.tags.map((t) => (
                  <span className="university-tag" key={t}>{t}</span>
                ))}
              </div>

              <div className="university-foot">
                <span className="university-since">{u.since}</span>
                <a
                  href="#partner"
                  className="university-link"
                  onClick={(e) => {
                    e.preventDefault();
                    requireLogin(`view the ${u.name} partnership`);
                  }}
                >
                  View partnership <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="universities-more">
          <button
            type="button"
            className="btn-outline"
            onClick={() => requireLogin("view all institutions")}
          >
            See all institutions <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </section>
    </>
  );
}
