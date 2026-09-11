import ApplicationCard from "./ApplicationCard";

export default function ApplicationsSection({ applications }) {
  const sorted = [...applications].sort((a, b) => (b.appliedAt || 0) - (a.appliedAt || 0));

  return (
    <section id="applications-section" className="scroll-section">
      <div className="scroll-section-header">
        <h2>My Applications</h2>
      </div>

      <div className="scroll-row">
        {sorted.length === 0 ? (
          <p className="sopp-empty">You haven't applied to anything yet.</p>
        ) : (
          sorted.map((application) => (
            <ApplicationCard key={application.id} application={application} />
          ))
        )}
      </div>
    </section>
  );
}
