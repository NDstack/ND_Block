import { isExpired } from "./opportunityTypes";

const ICONS = "/assets/company-icons";

export default function CompanyDashboardSide({ opportunities, openWizard, setView, formatDate, onOpenAssessments }) {
  return (
    <div className="company-content-side">
      <section className="panel">
        <div className="panel-title">
          <img src={`${ICONS}/icon-quick-actions.png`} alt="" />
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions-grid">
          <button className="quick-action-btn" onClick={() => openWizard()}>
            <img src={`${ICONS}/stat-active-jobs.png`} alt="" />
            <span>Post Opportunity</span>
          </button>
          <button className="quick-action-btn">
            <img src={`${ICONS}/stat-collaborations.png`} alt="" />
            <span>Manage Collaboration</span>
          </button>
          <button className="quick-action-btn">
            <img src={`${ICONS}/stat-applications.png`} alt="" />
            <span>View Applicants</span>
          </button>
          <button className="quick-action-btn">
            <img src={`${ICONS}/icon-reports.png`} alt="" />
            <span>View Reports</span>
          </button>
          <button className="quick-action-btn" onClick={onOpenAssessments}>
            <img src={`${ICONS}/stat-shortlisted.png`} alt="" />
            <span>Skill Assessments</span>
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <img src={`${ICONS}/icon-deadlines.png`} alt="" />
            <h2>Upcoming Deadlines</h2>
          </div>
          <span className="view-all-link" onClick={() => setView("myOpportunities")}>
            View All
          </span>
        </div>

        {opportunities.filter((o) => !isExpired(o.deadline)).length === 0 ? (
          <p className="panel-empty-text">No upcoming deadlines.</p>
        ) : (
          <ul className="deadline-list">
            {opportunities
              .filter((o) => !isExpired(o.deadline))
              .slice(0, 5)
              .map((o) => (
                <li key={o.id}>
                  <span>{o.title}</span>
                  <span className="deadline-date">{formatDate(o.deadline)}</span>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}
