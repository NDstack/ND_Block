import {
  IconGrid,
  IconStudents,
  IconAcademicians,
  IconCompanies,
  IconInstitutions,
  IconOpportunities,
  IconApplications,
  IconReports,
  IconBell,
  IconProfile,
  IconChevron,
} from "./adminIcons";

export default function AdminSidebar({
  view,
  setView,
  sidebarExpanded,
  setSidebarExpanded,
  pendingInstitutions,
}) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: IconGrid },
    { key: "students", label: "Students", icon: IconStudents },
    { key: "academicians", label: "Academicians", icon: IconAcademicians },
    { key: "companies", label: "Companies", icon: IconCompanies },
    {
      key: "institutions",
      label: "Institutions",
      icon: IconInstitutions,
      badge: pendingInstitutions > 0 ? pendingInstitutions : null,
    },
    { key: "opportunities", label: "Opportunities", icon: IconOpportunities },
    { key: "applications", label: "Applications", icon: IconApplications },
  ];

  return (
    <aside className="admin-sidebar">
      <button
        className="admin-sidebar-toggle"
        onClick={() => setSidebarExpanded((prev) => !prev)}
        aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
      >
        <IconChevron
          size={16}
          className={sidebarExpanded ? "rotate-180" : ""}
        />
      </button>

      <div className="company-sidebar-logo">
        <span className="sidebar-logo-badge">A</span>
        {sidebarExpanded && (
          <div>
            <div className="sidebar-logo-title">Academia</div>
            <div className="sidebar-logo-subtitle">Admin Control Center</div>
          </div>
        )}
      </div>

      <nav className="company-sidebar-nav">
        {navItems.map(({ key, label, icon: Icon, badge }) => (
          <div
            key={key}
            className={`sidebar-link ${view === key ? "active" : ""}`}
            onClick={() => setView(key)}
          >
            <Icon size={18} />
            {sidebarExpanded && <span>{label}</span>}
            {badge ? (
              <span className="sidebar-badge">{badge}</span>
            ) : null}
          </div>
        ))}

        <div
          className={`sidebar-link ${view === "reports" ? "active" : ""}`}
          onClick={() => setView("reports")}
        >
          <IconReports size={18} />
          {sidebarExpanded && <span>Platform Reports</span>}
        </div>

        <div className="sidebar-link sidebar-link-disabled">
          <IconBell size={18} />
          {sidebarExpanded && <span>Notifications</span>}
        </div>
      </nav>

      <div
        className={`sidebar-footer-link ${view === "profile" ? "active" : ""}`}
        onClick={() => setView("profile")}
      >
        <IconProfile size={18} />
        {sidebarExpanded && <span>Admin Profile</span>}
      </div>
    </aside>
  );
}
