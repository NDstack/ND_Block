import { useEffect, useMemo, useState } from "react";
import { ref, onValue, push, set } from "firebase/database";
import { db } from "../../firebase";
import { getOpportunityType, isExpired } from "../Company/opportunityTypes";

export default function AcademicianOpportunities({ types, academicianData }) {
  const [postingsByType, setPostingsByType] = useState({});
  const [myApplications, setMyApplications] = useState([]);
  const [applyingId, setApplyingId] = useState(null);

  const academicianId = academicianData?.appId || null;

  // One listener per type in this category (usually just one).
  useEffect(() => {
    const unsubscribes = types.map((type) =>
      onValue(ref(db, `opportunities/${type}`), (snapshot) => {
        const val = snapshot.val() || {};
        const list = Object.entries(val).map(([key, data]) => ({
          ...data,
          id: data.id || key,
          type: data.type || type,
        }));
        setPostingsByType((prev) => ({ ...prev, [type]: list }));
      }),
    );

    return () => unsubscribes.forEach((unsub) => unsub());
  }, [types]);

  // Know which opportunities this academician has already applied to,
  // so we can disable the Apply button and avoid duplicate applications.
  useEffect(() => {
    if (!academicianId) return;

    const unsubscribe = onValue(ref(db, "applications"), (snapshot) => {
      const val = snapshot.val() || {};
      const list = Object.entries(val)
        .map(([id, data]) => ({ id, ...data }))
        .filter((a) => a.applicantId === academicianId);
      setMyApplications(list);
    });

    return () => unsubscribe();
  }, [academicianId]);

  const postings = useMemo(() => {
    const merged = types.flatMap((type) => postingsByType[type] || []);
    return merged.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [postingsByType, types]);

  const appliedOppIds = useMemo(
    () => new Set(myApplications.map((a) => a.oppId)),
    [myApplications],
  );

  const handleApply = async (opportunity) => {
    if (!academicianId) {
      alert("Please log in again to apply.");
      return;
    }
    if (appliedOppIds.has(opportunity.id)) return;

    setApplyingId(opportunity.id);

    try {
      const newRef = push(ref(db, "applications"));
      await set(newRef, {
        oppId: opportunity.id,
        oppTitle: opportunity.title,
        oppType: opportunity.type,
        type: opportunity.type,
        companyId: opportunity.companyId,
        companyName: opportunity.companyName,
        applicantId: academicianId,
        applicantType: "academician",
        applicantName: academicianData?.name || "",
        applicantEmail: academicianData?.email || "",
        applicantPhone: academicianData?.phone || "",
        status: "pending",
        appliedAt: Date.now(),
      });
    } catch (err) {
      console.error("Apply Error:", err);
      alert(`Could not submit your application.\n${err.message || "Unknown error"}`);
    }

    setApplyingId(null);
  };

  if (postings.length === 0) {
    return (
      <div className="academic-empty-card">
        <h3>No opportunities yet</h3>
        <p>Check back soon — new postings from companies will appear here.</p>
      </div>
    );
  }

  return (
    <div className="academic-opportunity-grid">
      {postings.map((o) => {
        const typeConfig = getOpportunityType(o.type);
        const expired = isExpired(o.deadline);
        const applied = appliedOppIds.has(o.id);

        return (
          <div className="academic-opportunity-card" key={o.id}>
            <div className="academic-opportunity-card-header">
              <span className="academic-opportunity-type">
                {typeConfig ? `${typeConfig.icon} ${typeConfig.label}` : o.type}
              </span>
              <span className={`academic-opportunity-status ${expired ? "expired" : "active"}`}>
                {expired ? "Expired" : "Open"}
              </span>
            </div>

            <h3>{o.title}</h3>
            <p className="academic-opportunity-company">{o.companyName}</p>
            <p className="academic-opportunity-desc">{o.description}</p>

            <div className="academic-opportunity-meta">
              {o.location && <span>📍 {o.location}</span>}
              {o.mode && <span>🖥️ {o.mode}</span>}
              {o.duration && <span>⏳ {o.duration}</span>}
              {o.deadline && <span>📅 {new Date(o.deadline).toLocaleDateString()}</span>}
            </div>

            <button
              className="academic-apply-btn"
              disabled={expired || applied || applyingId === o.id}
              onClick={() => handleApply(o)}
            >
              {applied ? "Applied ✓" : expired ? "Closed" : applyingId === o.id ? "Applying..." : "Apply Now"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
