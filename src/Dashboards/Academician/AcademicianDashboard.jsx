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
  },
  {
    section: "training",
    title: "Industrial Training",
    icon: "🏭",
    desc: "Hands-on industrial exposure programs for faculty.",
    types: ["training"],
  },
  {
    section: "fdp",
    title: "FDPs",
    icon: "📈",
    desc: "Faculty Development Programs to upskill and grow.",
    types: ["fdp"],
  },
  {
    section: "consultancy",
    title: "Consultancy",
    icon: "🧭",
    desc: "Paid consultancy assignments for domain experts.",
    types: ["consultancy"],
  },
  {
    section: "research",
    title: "Collaborative Research",
    icon: "🔬",
    desc: "Joint research projects with industry partners.",
    types: ["research"],
  },
  {
    section: "workshop",
    title: "Workshops",
    icon: "🧑‍🏫",
    desc: "Workshops and academic events to attend or host.",
    types: ["workshop"],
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
              <h1>Welcome, {firstName}!</h1>

              <p>
                Explore faculty internships, industrial training, FDPs,
                consultancy opportunities and collaborative research —
                all posted by our industry and institutional partners.
              </p>

              <div className="academic-home-actions">
                <button onClick={() => onViewChange("profile")} className="academic-profile-btn">
                  View Profile
                </button>
                <button
                  onClick={() => onViewChange("myApplications")}
                  className="academic-profile-btn academic-profile-btn-alt"
                >
                  My Applications
                </button>
              </div>
            </div>

            <div className="academic-banner-box">
              <span>Academician</span>
            </div>
          </section>

          <section className="academic-feature-row">
            {CATEGORY_CARDS.map((card) => (
              <div
                key={card.section}
                className="academic-feature-card"
                onClick={() => onViewChange(card.section)}
              >
                <div className="academic-feature-icon">{card.icon}</div>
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
