const ICONS = "/assets/company-icons";

export default function CompanySidebar({
  view,
  sidebarExpanded,
  setSidebarExpanded,
  opportunitiesOpen,
  setOpportunitiesOpen,
  openWizard,
  setView,
}) {
  return (
    <aside className="company-sidebar">
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarExpanded((prev) => !prev)}
        aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          style={{ transform: sidebarExpanded ? "rotate(180deg)" : "none" }}
        >
          <path
            d="M9 6l6 6-6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="company-sidebar-logo">
        <img
          src={`${ICONS}/logo-building.png`}
          alt=""
          className="sidebar-logo-icon"
        />
        {sidebarExpanded && (
          <div>
            <div className="sidebar-logo-title">Academia</div>
            <div className="sidebar-logo-subtitle">Company Portal</div>
          </div>
        )}
      </div>

      <nav className="company-sidebar-nav">
        <div
          className={`sidebar-link ${view === "dashboard" ? "active" : ""}`}
          onClick={() => setView("dashboard")}
        >
          <img src={`${ICONS}/nav-dashboard.png`} alt="" />
          {sidebarExpanded && <span>Dashboard</span>}
        </div>

        <div
          className="sidebar-link"
          onClick={() => setOpportunitiesOpen((prev) => !prev)}
        >
          <img src={`${ICONS}/nav-opportunities.png`} alt="" />
          {sidebarExpanded && <span>Opportunities</span>}
          {sidebarExpanded && (
            <svg
              className={`sidebar-chevron ${opportunitiesOpen ? "open" : ""}`}
              viewBox="0 0 24 24"
              width="14"
              height="14"
            >
              <path
                d="M6 9l6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {opportunitiesOpen && sidebarExpanded && (
          <div className="sidebar-sublinks">
            <div className="sidebar-sublink" onClick={() => openWizard("workshop")}>
              Workshop
            </div>
            <div className="sidebar-sublink" onClick={() => openWizard("training")}>
              Industrial Training
            </div>
            <div className="sidebar-sublink" onClick={() => openWizard("research")}>
              Collaborative Research
            </div>
            <div className="sidebar-sublink" onClick={() => openWizard("facultyInternship")}>
              Faculty Internship
            </div>
            <div className="sidebar-sublink" onClick={() => openWizard("fdp")}>
              FDP
            </div>
            <div className="sidebar-sublink" onClick={() => openWizard("consultancy")}>
              Consultancy
            </div>
          </div>
        )}

        <div
          className={`sidebar-link ${view === "myOpportunities" ? "active" : ""}`}
          onClick={() => setView("myOpportunities")}
        >
          <img src={`${ICONS}/nav-research.png`} alt="" />
          {sidebarExpanded && <span>Your Posted Opportunities</span>}
        </div>

        <div
          className={`sidebar-link ${view === "studentApplications" ? "active" : ""}`}
          onClick={() => setView("studentApplications")}
        >
          <img src={`${ICONS}/nav-applicants.png`} alt="" />
          {sidebarExpanded && <span>Student Applications</span>}
        </div>

        <div
          className={`sidebar-link ${view === "academicianApplications" ? "active" : ""}`}
          onClick={() => setView("academicianApplications")}
        >
          <img src={`${ICONS}/nav-academicians.png`} alt="" />
          {sidebarExpanded && <span>Academician Applications</span>}
        </div>

        <div
          className={`sidebar-link ${view === "hiring" ? "active" : ""}`}
          onClick={() => setView("hiring")}
        >
          <img src={`${ICONS}/nav-applicants.png`} alt="" />
          {sidebarExpanded && <span>Hiring</span>}
        </div>

        <div
          className={`sidebar-link ${view === "hiredCandidates" ? "active" : ""}`}
          onClick={() => setView("hiredCandidates")}
        >
          <img src={`${ICONS}/nav-hired-candidates.png`} alt="" />
          {sidebarExpanded && <span>Hired Candidates</span>}
        </div>

        <div
          className={`sidebar-link ${view === "fired" ? "active" : ""}`}
          onClick={() => setView("fired")}
        >
          <img src={`${ICONS}/nav-hired-candidates.png`} alt="" />
          {sidebarExpanded && <span>Fired</span>}
        </div>

        <div className="sidebar-link sidebar-link-disabled">
          <img src={`${ICONS}/nav-university-collaboration.png`} alt="" />
          {sidebarExpanded && <span>University Collaboration</span>}
        </div>
        <div className="sidebar-link sidebar-link-disabled">
          <img src={`${ICONS}/nav-reports.png`} alt="" />
          {sidebarExpanded && <span>Reports</span>}
        </div>
        <div className="sidebar-link sidebar-link-disabled">
          <img src={`${ICONS}/nav-notifications.png`} alt="" />
          {sidebarExpanded && <span>Notifications</span>}
        </div>
      </nav>

      <div
        className={`sidebar-footer-link ${view === "profile" ? "active" : ""}`}
        onClick={() => setView("profile")}
      >
        <img src={`${ICONS}/nav-company-profile.png`} alt="" />
        {sidebarExpanded && <span>Company Profile</span>}
      </div>
    </aside>
  );
}
