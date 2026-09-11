const STATUS_LABEL = {
  pending: "Pending",
  approved: "Shortlisted",
  rejected: "Rejected",
  hired: "Hired",
  fired: "Fired",
};

function formatAppliedDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function ApplicationCard({ application }) {
  const status = application.status || "pending";

  return (
    <div className="opportunity-card">
      <span className={`app-status app-status-${status}`}>{STATUS_LABEL[status] || status}</span>
      <h3>{application.oppTitle || "—"}</h3>
      <p className="opportunity-company">{application.companyName || "—"}</p>
      <p className="opportunity-meta">Applied {formatAppliedDate(application.appliedAt)}</p>
    </div>
  );
}
