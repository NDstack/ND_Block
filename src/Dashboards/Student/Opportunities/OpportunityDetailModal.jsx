import { getOpportunityType, isExpired } from "../../Company/opportunityTypes";

export default function OpportunityDetailModal({ opportunity, alreadyApplied, onClose, onApply }) {
  if (!opportunity) return null;

  const typeConfig = getOpportunityType(opportunity.type);
  const expired = isExpired(opportunity.deadline);

  return (
    <div className="sopp-overlay" onClick={onClose}>
      <div className="sopp-card" onClick={(e) => e.stopPropagation()}>
        <button className="sopp-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="sopp-header">
          <span className={`badge badge-${opportunity.type}`}>
            {typeConfig ? typeConfig.label : opportunity.type}
          </span>
          <span className={expired ? "sopp-status-closed" : "sopp-status-open"}>
            {expired ? "Closed" : "Open"}
          </span>
        </div>

        <h2 className="sopp-title">{opportunity.title}</h2>
        <p className="sopp-company">{opportunity.companyName || "—"}</p>

        <div className="sopp-detail-list">
          {(typeConfig?.fields || [])
            .filter((f) => f.key !== "title")
            .map((f) => (
              <div className="sopp-detail-row" key={f.key}>
                <span className="sopp-detail-label">{f.label}</span>
                <span className="sopp-detail-value">
                  {Array.isArray(opportunity[f.key])
                    ? opportunity[f.key].join(", ") || "—"
                    : opportunity[f.key] || "—"}
                </span>
              </div>
            ))}
        </div>

        <div className="sopp-actions">
          <button className="sopp-btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            className="sopp-btn-primary"
            disabled={expired || alreadyApplied}
            onClick={() => onApply(opportunity)}
          >
            {alreadyApplied ? "Already Applied" : expired ? "Applications Closed" : "Apply"}
          </button>
        </div>
      </div>
    </div>
  );
}
