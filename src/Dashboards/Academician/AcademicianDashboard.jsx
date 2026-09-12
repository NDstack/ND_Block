import "./AcademicianDashStyle.css";
import AcademicianProfile from "./AcademicianProfile";
import AcademicianOpportunities from "./AcademicianOpportunities";
import AcademicianApplications from "./AcademicianApplications";

// Each card maps 1:1 onto an opportunity `type` defined in
// Dashboards/Company/opportunityTypes.js. Add a new academician-facing
// type there, then add a matching card here.
const CATEGORY_CARDS = [
  {
    section: "facultyInternship",
    title: "Faculty Internships",
    icon: "🎓",
    desc: "Explore internship placements designed for teaching faculty.",
    types: ["facultyInternship"],
    tint: "purple",
  },
  {
    section: "training",
    title: "Industrial Training",
    icon: "🏭",
    desc: "Hands-on industrial exposure programs for faculty.",
    types: ["training"],
    tint: "teal",
  },
  {
    section: "fdp",
    title: "FDPs",
    icon: "📈",
    desc: "Faculty Development Programs to upskill and grow.",
    types: ["fdp"],
    tint: "blue",
  },
  {
    section: "consultancy",
    title: "Consultancy",
    icon: "🧭",
    desc: "Paid consultancy assignments for domain experts.",
    types: ["consultancy"],
    tint: "orange",
  },
  {
    section: "research",
    title: "Collaborative Research",
    icon: "🔬",
    desc: "Joint research projects with industry partners.",
    types: ["research"],
    tint: "purple",
  },
  {
    section: "workshop",
    title: "Workshops",
    icon: "🧑‍🏫",
    desc: "Workshops and academic events to attend or host.",
    types: ["workshop"],
    tint: "teal",
  },
];

export default function AcademicianDashboard({ academicianData, view, onViewChange }) {
  if (view === "profile") {
    return (
      <AcademicianProfile
        academicianData={academicianData}
        onBack={() => onViewChange("dashboard")}
      />
    );
  }

  const firstName = academicianData?.name?.split(" ")[0] || "Academician";
  const activeCard = CATEGORY_CARDS.find((c) => c.section === view);

  return (
    <div className="academician-dashboard">
      {view === "dashboard" && (
        <>
          <section className="academic-home-banner">
            <div className="academic-home-text">
              <h1>
                Welcome, <span>{firstName}!</span>
              </h1>

              <p>
                Explore faculty internships, industrial training, FDPs,
                consultancy opportunities and collaborative research —
                all posted by our industry and institutional partners.
              </p>

              <button onClick={() => onViewChange("profile")} className="academic-cta-btn">
                Go to Profile →
              </button>
            </div>
          </section>

          <section className="academic-quicklinks-row">
            <div className="academic-quicklink-card" onClick={() => onViewChange("profile")}>
              <div className="academic-quicklink-icon quicklink-purple">📄</div>
              <div>
                <h3>My Profile</h3>
                <p>View and update your academic details</p>
              </div>
            </div>

            <div className="academic-quicklink-card" onClick={() => onViewChange("myApplications")}>
              <div className="academic-quicklink-icon quicklink-teal">📋</div>
              <div>
                <h3>My Applications</h3>
                <p>Track opportunities you've applied to</p>
              </div>
            </div>

            <div className="academic-quicklink-card" onClick={() => onViewChange("dashboard")}>
              <div className="academic-quicklink-icon quicklink-blue">⭐</div>
              <div>
                <h3>Recommended</h3>
                <p>Top picks based on your profile</p>
              </div>
            </div>
          </section>

          <h2 className="academic-section-title">Browse Opportunities</h2>

          <section className="academic-feature-row">
            {CATEGORY_CARDS.map((card) => (
              <div
                key={card.section}
                className="academic-feature-card"
                onClick={() => onViewChange(card.section)}
              >
                <div className={`academic-feature-icon tint-${card.tint}`}>{card.icon}</div>
                <div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      {view === "myApplications" && (
        <section className="academic-content-section">
          <div className="academic-section-header">
            <h2>My Applications</h2>
            <button onClick={() => onViewChange("dashboard")}>Back</button>
          </div>

          <AcademicianApplications academicianData={academicianData} />
        </section>
      )}

      {activeCard && (
        <section className="academic-content-section">
          <div className="academic-section-header">
            <h2>
              {activeCard.icon} {activeCard.title}
            </h2>
            <button onClick={() => onViewChange("dashboard")}>Back</button>
          </div>

          <AcademicianOpportunities types={activeCard.types} academicianData={academicianData} />
        </section>
      )}
    </div>
  );
}
