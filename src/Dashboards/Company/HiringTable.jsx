export default function HiringTable({
  rows,
  emptyText,
  mode,
  revealedRows,
  toggleReveal,
  setApplicationStatus,
}) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Applicant</th>
          <th>Applied For</th>
          <th>Skills</th>
          <th>Verified Skill Scores</th>
          <th>Contact Details</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={7} className="table-empty">
              {emptyText}
            </td>
          </tr>
        ) : (
          rows.map((app) => {
            const revealed = !!revealedRows[app.id];

            return (
              <tr key={app.id}>
                <td>{app.applicantName || "—"}</td>
                <td>{app.oppTitle || "—"}</td>
                <td>{app.applicantSkills || "—"}</td>
                <td>
                  {app.applicantSkillScores && Object.keys(app.applicantSkillScores).length > 0 ? (
                    <div className="skill-score-chip-list">
                      {Object.entries(app.applicantSkillScores).map(([skill, score]) => (
                        <span
                          key={skill}
                          className={`skill-score-chip ${score.passed ? "skill-score-chip-pass" : "skill-score-chip-fail"}`}
                        >
                          {skill}: {score.percent}%
                        </span>
                      ))}
                    </div>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  {revealed ? (
                    <div className="revealed-fields">
                      <div><strong>Phone:</strong> {app.applicantPhone || "—"}</div>
                      <div><strong>Email:</strong> {app.applicantEmail || "—"}</div>
                      <div><strong>Resume:</strong> {app.applicantResume || "—"}</div>
                    </div>
                  ) : (
                    <button className="reveal-btn" onClick={() => toggleReveal(app.id)}>
                      Reveal details
                    </button>
                  )}
                </td>
                <td>
                  <span className={`status-pill status-${app.status}`}>
                    {app.status}
                  </span>
                </td>
                <td className="table-actions">
                  {mode === "hiring" && (
                    <>
                      <button
                        className="action-btn hire-btn"
                        onClick={() => setApplicationStatus(app.id, "hired")}
                      >
                        Hire
                      </button>
                      <button
                        className="action-btn reject-btn"
                        onClick={() => setApplicationStatus(app.id, "rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {mode === "hired" && (
                    <button
                      className="action-btn fire-btn"
                      onClick={() => setApplicationStatus(app.id, "fired")}
                    >
                      Fired
                    </button>
                  )}

                  {mode === "fired" && (
                    <button
                      className="action-btn hire-btn"
                      onClick={() => setApplicationStatus(app.id, "hired")}
                    >
                      Reinstate
                    </button>
                  )}
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}
