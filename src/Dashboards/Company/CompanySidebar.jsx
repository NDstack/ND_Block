import {
  IconDashboard,
  IconOpportunities,
  IconPostedOpportunities,
  IconApplicants,
  IconAcademicians,
  IconHandshake,
  IconHiredCandidates,
  IconFired,
  IconUniversityCollab,
  IconReports,
  IconNotifications,
  IconCompanyProfile,
} from "./companyIcons";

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
        <span className="sidebar-logo-badge">A</span>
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
          <IconDashboard size={18} />
          {sidebarExpanded && <span>Dashboard</span>}
        </div>

        <div
          className="sidebar-link"
          onClick={() => setOpportunitiesOpen((prev) => !prev)}
        >
          <IconOpportunities size={18} />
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
          <IconPostedOpportunities size={18} />
          {sidebarExpanded && <span>Your Posted Opportunities</span>}
        </div>

        <div
          className={`sidebar-link ${view === "studentApplications" ? "active" : ""}`}
          onClick={() => setView("studentApplications")}
        >
          <IconApplicants size={18} />
          {sidebarExpanded && <span>Student Applications</span>}
        </div>

        <div
          className={`sidebar-link ${view === "academicianApplications" ? "active" : ""}`}
          onClick={() => setView("academicianApplications")}
        >
          <IconAcademicians size={18} />
          {sidebarExpanded && <span>Academician Applications</span>}
        </div>

        <div
          className={`sidebar-link ${view === "hiring" ? "active" : ""}`}
          onClick={() => setView("hiring")}
        >
          <IconHandshake size={18} />
          {sidebarExpanded && <span>Hiring</span>}
        </div>

        <div
          className={`sidebar-link ${view === "hiredCandidates" ? "active" : ""}`}
          onClick={() => setView("hiredCandidates")}
        >
          <IconHiredCandidates size={18} />
          {sidebarExpanded && <span>Hired Candidates</span>}
        </div>

        <div
          className={`sidebar-link ${view === "fired" ? "active" : ""}`}
          onClick={() => setView("fired")}
        >
          <IconFired size={18} />
          {sidebarExpanded && <span>Fired</span>}
        </div>

        <div className="sidebar-link sidebar-link-disabled">
          <IconUniversityCollab size={18} />
          {sidebarExpanded && <span>University Collaboration</span>}
        </div>
        <div className="sidebar-link sidebar-link-disabled">
          <IconReports size={18} />
          {sidebarExpanded && <span>Reports</span>}
        </div>
        <div className="sidebar-link sidebar-link-disabled">
          <IconNotifications size={18} />
          {sidebarExpanded && <span>Notifications</span>}
        </div>
      </nav>

      <div
        className={`sidebar-footer-link ${view === "profile" ? "active" : ""}`}
        onClick={() => setView("profile")}
      >
        <IconCompanyProfile size={18} />
        {sidebarExpanded && <span>Company Profile</span>}
      </div>
    </aside>
  );
}
