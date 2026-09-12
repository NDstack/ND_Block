import { isExpired } from "./opportunityTypes";
import {
  IconQuickActions,
  IconPostOpportunity,
  IconCollaborations,
  IconViewApplicants,
  IconReports,
  IconSkillAssessments,
  IconDeadlines,
} from "./companyIcons";

export default function CompanyDashboardSide({ opportunities, openWizard, setView, formatDate, onOpenAssessments }) {
  return (
    <div className="company-content-side">
      <section className="panel">
        <div className="panel-title">
          <IconQuickActions size={18} />
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions-grid">
          <button className="quick-action-btn" onClick={() => openWizard()}>
            <IconPostOpportunity size={18} />
            <span>Post Opportunity</span>
          </button>
          <button className="quick-action-btn">
            <IconCollaborations size={18} />
            <span>Manage Collaboration</span>
          </button>
          <button className="quick-action-btn">
            <IconViewApplicants size={18} />
            <span>View Applicants</span>
          </button>
          <button className="quick-action-btn">
            <IconReports size={18} />
            <span>View Reports</span>
          </button>
          <button className="quick-action-btn" onClick={onOpenAssessments}>
            <IconSkillAssessments size={18} />
            <span>Skill Assessments</span>
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <IconDeadlines size={18} />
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
