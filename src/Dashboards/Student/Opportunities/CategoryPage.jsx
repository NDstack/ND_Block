import OpportunityCard from "./OpportunityCard";
import { sortNewestFirst } from "./opportunityService";

export default function CategoryPage({ type, label, opportunities, appliedIds, onViewMore }) {
  const list = sortNewestFirst(opportunities.filter((o) => o.type === type));

  return (
    <div className="student-dashboard">
      <section className="scroll-section-header sopp-page-header">
        <h2>{label}</h2>
      </section>

      {list.length === 0 ? (
        <p className="sopp-empty">No {label.toLowerCase()} posted yet. Check back soon.</p>
      ) : (
        <div className="sopp-grid">
          {list.map((o) => (
            <OpportunityCard
              key={o.id}
              opportunity={o}
              alreadyApplied={appliedIds.has(o.id)}
              onViewMore={onViewMore}
            />
          ))}
        </div>
      )}
    </div>
  );
}
