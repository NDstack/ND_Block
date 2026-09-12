import {
  IconStudents,
  IconAcademicians,
  IconCompanies,
  IconApplications,
  IconShield,
  IconBan,
  IconGlobe,
} from "./adminIcons";

const ROLE_META = {
  student: { label: "Student", icon: IconStudents, className: "role-student" },
  academician: { label: "Academician", icon: IconAcademicians, className: "role-academician" },
  company: { label: "Company", icon: IconCompanies, className: "role-company" },
};

export function AdminDashboardHeader({ adminName, connected, statCards }) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="dashboard-header-row">
      <section className="admin-banner">
        <div>
          <div className="admin-live-chip" title="Live database connection status">
            {/* <span className={`live-dot ${connected ? "live-on" : "live-off"}`} /> */}
            {connected ? "All systems operational" : "Reconnecting…"}
          </div>
          <h1>
            {greeting}, {adminName} <span aria-hidden>🛡️</span>
          </h1>
          <p>
            Monitor students, academicians, companies and institutions, and
            keep the whole platform running smoothly from one place.
          </p>
        </div>
        <div className="admin-banner-illustration">
          <IconGlobe size={54} />
        </div>
      </section>

      <section className="stat-cards-row">
        {statCards.map((card) => (
          <div className="stat-card" key={card.key}>
            <span className="stat-icon-circle" style={{ background: card.bg, color: card.fg }}>
              <card.icon size={20} />
            </span>
            <div>
              <div className="stat-card-label">{card.label}</div>
              <div className="stat-card-number">{card.value}</div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function AdminDashboardMain({
  pendingInstitutions,
  recentUsers,
  setView,
  formatDate,
  onApproveInstitution,
}) {
  return (
    <div className="company-dashboard-main">
      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <IconShield size={20} />
            <h2>Institution Verification Queue</h2>
          </div>
          <span className="view-all-link" onClick={() => setView("institutions")}>
            View All
          </span>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Institution</th>
              <th>Official ID</th>
              <th>Email</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pendingInstitutions.length === 0 ? (
              <tr>
                <td colSpan={5} className="table-empty">
                  No institutions waiting for approval. 🎉
                </td>
              </tr>
            ) : (
              pendingInstitutions.slice(0, 5).map((item) => (
                <tr key={item.id}>
                  <td>{item.name || "—"}</td>
                  <td>{item.institutionCode || "—"}</td>
                  <td>{item.email || "—"}</td>
                  <td>
                    <span className="status-pill status-pending">pending</span>
                  </td>
                  <td>
                    <button
                      className="action-btn approve-btn"
                      onClick={() => onApproveInstitution(item.id)}
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <IconApplications size={20} />
            <h2>Recent Registrations</h2>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Institution</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="table-empty">
                  No registrations yet.
                </td>
              </tr>
            ) : (
              recentUsers.slice(0, 6).map((u) => {
                const meta = ROLE_META[u.role] || {
                  label: u.role || "—",
                  icon: IconBan,
                  className: "role-other",
                };
                const suspended = u.accountStatus === "suspended";
                return (
                  <tr key={u.appId || u.id}>
                    <td>{u.appId || u.id}</td>
                    <td>{u.name || "—"}</td>
                    <td>
                      <span className={`role-badge ${meta.className}`}>
                        <meta.icon size={13} />
                        {meta.label}
                      </span>
                    </td>
                    <td>{u.institutionName || "—"}</td>
                    <td>
                      <span
                        className={`status-pill ${suspended ? "status-rejected" : "status-active"}`}
                      >
                        {suspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
