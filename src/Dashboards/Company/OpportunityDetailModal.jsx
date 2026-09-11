import { getOpportunityType, isExpired } from "./opportunityTypes";

// Shown when a company clicks an opportunity's ID/row. Reuses the wizard's
// overlay/card/review-list styling so it looks like part of the same flow.
export default function OpportunityDetailModal({ opportunity, onClose, onEdit, onDelete }) {
  if (!opportunity) return null;

  const typeConfig = getOpportunityType(opportunity.type);
  const expired = isExpired(opportunity.deadline);
    
  return (
    <div className="wizard-overlay" onClick={onClose}>
      <div className="wizard-card" onClick={(e) => e.stopPropagation()}>
        <button className="wizard-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="wizard-heading">
          <h2>
            <span className="detail-id-badge">{opportunity.id}</span>
            {opportunity.title}
          </h2>
          <p>
            {typeConfig ? `${typeConfig.icon} ${typeConfig.label}` : opportunity.type}
            {" · "}
            <span className={`status-pill status-${expired ? "expired" : "active"}`}>
              {expired ? "Expired" : "Active"}
            </span>
          </p>
        </div>

        <div className="wizard-review-list">
          {(typeConfig?.fields || [])
            .filter((f) => f.key !== "title")
            .map((f) => (
              <div className="wizard-review-row" key={f.key}>
                <span className="wizard-review-label">{f.label}</span>
                <span className="wizard-review-value">
                  {Array.isArray(opportunity[f.key])
                    ? opportunity[f.key].join(", ") || "—"
                    : opportunity[f.key] || "—"}
                </span>
              </div>
            ))}
          <div className="wizard-review-row">
            <span className="wizard-review-label">Posted By</span>
            <span className="wizard-review-value">{opportunity.companyName || "—"}</span>
          </div>
        </div>

        <div className="wizard-actions">
          <button className="wizard-btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="action-btn edit-btn" onClick={() => onEdit(opportunity)}>
            Edit
          </button>
          <button className="action-btn delete-btn" onClick={() => onDelete(opportunity)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}