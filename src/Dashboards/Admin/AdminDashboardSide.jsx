import {
  IconStudents,
  IconAcademicians,
  IconCompanies,
  IconOpportunities,
  IconApplications,
  IconShield,
  IconReports,
  IconActivity,
} from "./adminIcons";

export default function AdminDashboardSide({
  connected,
  counts,
  setView,
  suspendedCount,
  pendingCount,
}) {
  const total =
    counts.students + counts.academicians + counts.companies || 1;

  const breakdown = [
    { key: "students", label: "Students", value: counts.students, color: "#4f46e5", icon: IconStudents },
    { key: "academicians", label: "Academicians", value: counts.academicians, color: "#0d9488", icon: IconAcademicians },
    { key: "companies", label: "Companies", value: counts.companies, color: "#d97706", icon: IconCompanies },
  ];

  return (
    <div className="company-content-side">
      <section className="panel">
        <div className="panel-title">
          <IconActivity size={20} />
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions-grid">
          <button className="quick-action-btn" onClick={() => setView("institutions")}>
            <IconShield size={20} />
            <span>Verify Institutions</span>
          </button>
          <button className="quick-action-btn" onClick={() => setView("students")}>
            <IconStudents size={20} />
            <span>Manage Students</span>
          </button>
          <button className="quick-action-btn" onClick={() => setView("academicians")}>
            <IconAcademicians size={20} />
            <span>Manage Academicians</span>
          </button>
          <button className="quick-action-btn" onClick={() => setView("companies")}>
            <IconCompanies size={20} />
            <span>Manage Companies</span>
          </button>
          <button className="quick-action-btn" onClick={() => setView("opportunities")}>
            <IconOpportunities size={20} />
            <span>Moderate Postings</span>
          </button>
          <button className="quick-action-btn" onClick={() => setView("reports")}>
            <IconReports size={20} />
            <span>Platform Reports</span>
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <IconActivity size={20} />
          <h2>Website Status</h2>
        </div>
        <ul className="admin-status-list">
          <li>
            <span>Realtime database</span>
            <span className={`status-pill ${connected ? "status-active" : "status-rejected"}`}>
              {connected ? "Connected" : "Offline"}
            </span>
          </li>
          <li>
            <span>Institutions awaiting approval</span>
            <span className={`status-pill ${pendingCount > 0 ? "status-pending" : "status-active"}`}>
              {pendingCount}
            </span>
          </li>
          <li>
            <span>Suspended accounts</span>
            <span className={`status-pill ${suspendedCount > 0 ? "status-rejected" : "status-active"}`}>
              {suspendedCount}
            </span>
          </li>
          <li>
            <span>Live opportunities</span>
            <span className="status-pill status-active">{counts.activeOpportunities}</span>
          </li>
        </ul>
      </section>

      <section className="panel">
        <div className="panel-title">
          <IconApplications size={20} />
          <h2>User Base Breakdown</h2>
        </div>
        {/* <div className="breakdown-bar">
          {breakdown.map((b) => (
            <span
              key={b.key}
              style={{ width: `${(b.value / total) * 100}%`, background: b.color }}
              title={`${b.label}: ${b.value}`}
            />
          ))}
        </div> */}
        <ul className="breakdown-legend">
          {breakdown.map((b) => (
            <li key={b.key}>
              <span className="legend-dot" style={{ background: b.color }} />
              <b.icon size={14} />
              <span>{b.label}</span>
              <strong>{b.value}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
