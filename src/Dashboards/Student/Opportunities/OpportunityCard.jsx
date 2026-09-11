import { getOpportunityType } from "../../Company/opportunityTypes";

// Each opportunity type stores its "location" and "pay" info under
// different field names (from opportunityTypes.js), so this just picks the
// right ones to show on the card.
function getCardMeta(opportunity) {
  if (opportunity.type === "job") {
    return {
      location: opportunity.location,
      line: `${opportunity.salary || "Salary N/A"} · ${opportunity.employmentType || "—"}`,
    };
  }

  if (opportunity.type === "internship") {
    return {
      location: opportunity.location,
      line: `${opportunity.stipend || "Unpaid"} · ${opportunity.duration || "—"}`,
    };
  }

  // course
  return {
    location: opportunity.duration ? `Duration: ${opportunity.duration}` : "Self-paced",
    line: opportunity.price ? `₹${opportunity.price}` : "Free",
  };
}

export default function OpportunityCard({ opportunity, alreadyApplied, onViewMore }) {
  const typeConfig = getOpportunityType(opportunity.type);
  const meta = getCardMeta(opportunity);

  return (
    <div className="opportunity-card">
      <span className={`badge badge-${opportunity.type}`}>
        {typeConfig ? typeConfig.label : opportunity.type}
      </span>
      <h3>{opportunity.title}</h3>
      <p className="opportunity-company">{opportunity.companyName || "—"}</p>
      {meta.location && <p className="opportunity-meta">📍 {meta.location}</p>}
      <p className="opportunity-meta">{meta.line}</p>
      <button className="view-more-btn" onClick={() => onViewMore(opportunity)}>
        {alreadyApplied ? "Applied · View More →" : "View More →"}
      </button>
    </div>
  );
}
