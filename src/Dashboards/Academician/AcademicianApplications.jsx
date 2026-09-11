import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../../firebase";
import { getOpportunityType } from "../Company/opportunityTypes";

export default function AcademicianApplications({ academicianData }) {
  const [applications, setApplications] = useState([]);
  const academicianId = academicianData?.appId || null;

  useEffect(() => {
    if (!academicianId) return;

    const unsubscribe = onValue(ref(db, "applications"), (snapshot) => {
      const val = snapshot.val() || {};
      const list = Object.entries(val)
        .map(([id, data]) => ({ id, ...data }))
        .filter((a) => a.applicantId === academicianId)
        .sort((a, b) => (b.appliedAt || 0) - (a.appliedAt || 0));
      setApplications(list);
    });

    return () => unsubscribe();
  }, [academicianId]);

  if (applications.length === 0) {
    return (
      <div className="academic-empty-card">
        <h3>No applications yet</h3>
        <p>Opportunities you apply to will show up here with their status.</p>
      </div>
    );
  }

  return (
    <div className="academic-empty-card" style={{ textAlign: "left", padding: 0, overflow: "hidden" }}>
      <table className="academic-applications-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Company</th>
            <th>Applied On</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => {
            const typeConfig = getOpportunityType(a.oppType || a.type);
            return (
              <tr key={a.id}>
                <td>{a.oppTitle}</td>
                <td>{typeConfig ? `${typeConfig.icon} ${typeConfig.label}` : a.oppType}</td>
                <td>{a.companyName}</td>
                <td>{a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : "—"}</td>
                <td>
                  <span className={`academic-status-pill academic-status-${a.status}`}>{a.status}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
