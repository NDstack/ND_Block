import { getOpportunityType, isExpired } from "./opportunityTypes";

const ICONS = "/assets/company-icons";

export function CompanyDashboardHeader({ companyName, statCards, openWizard }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="dashboard-header-row">
      <section className="company-banner">
        <div>
          <h1>{greeting}, {companyName} 👋</h1>
          <p>Manage your opportunities, applicants and university collaborations from one place.</p>
        </div>  
        <button className="post-opportunity-btn" onClick={() => openWizard()}>
          + Post Opportunity
        </button>
        <div className="company-banner-illustration" />
      </section>
      <br />
      <section className="stat-cards-row">
        {statCards.map((card) => (
          <div className="stat-card" key={card.key}>
            <span className="stat-icon-circle" style={{ background: card.bg }}>
              <img src={`${ICONS}/${card.icon}`} alt="" />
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

export default function CompanyDashboardMain({
  opportunities,
  applications,
  openWizard,
  setView,
  formatDate,
  onRowClick,
}) {
  return (
    <div className="company-dashboard-main">
      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <img src={`${ICONS}/stat-active-jobs.png`} alt="" />
            <h2>Your Posted Opportunities</h2>
          </div>
          <div className="panel-header-actions">
            <span className="view-all-link" onClick={() => setView("myOpportunities")}>View All</span>
            <button className="post-opportunity-btn small" onClick={() => openWizard()}>
              + Post Opportunity
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Title</th><th>Type</th><th>Deadline</th><th>Status</th></tr>
          </thead>
          <tbody>
            {opportunities.length === 0 ? (
              <tr><td colSpan={5} className="table-empty">No opportunities posted yet.</td></tr>
            ) : (
              opportunities.slice(0, 5).map((o) => {
                const typeConfig = getOpportunityType(o.type);
                const expired = isExpired(o.deadline);
                return (
                  <tr
                    key={o.id}
                    className="clickable-row"
                    onClick={() => onRowClick && onRowClick(o)}
                  >
                    <td>{o.id}</td>
                    <td>{o.title}</td>
                    <td>{typeConfig ? `${typeConfig.icon} ${typeConfig.label}` : o.type}</td>
                    <td>{formatDate(o.deadline)}</td>
                    <td>
                      <span className={`status-pill status-${expired ? "expired" : "active"}`}>
                        {expired ? "Expired" : "Active"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <img src={`${ICONS}/stat-applications.png`} alt="" />
            <h2>Recent Applications</h2>
          </div>
          <span className="view-all-link" onClick={() => setView("studentApplications")}>View All</span>
        </div>

        <table className="data-table">
          <thead>
            <tr><th>Applicant</th><th>Position</th><th>Applied On</th><th>Status</th></tr>
          </thead>
          <tbody>
            {applications.length === 0 ? (
              <tr><td colSpan={4} className="table-empty">No applications received yet.</td></tr>
            ) : (
              applications.slice(0, 5).map((a) => (
                <tr key={a.id}>
                  <td>{a.applicantName || "—"}</td>
                  <td>{a.oppTitle || "—"}</td>
                  <td>{formatDate(a.appliedAt)}</td>
                  <td><span className={`status-pill status-${a.status}`}>{a.status}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}