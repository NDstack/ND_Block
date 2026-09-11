import { useEffect, useState } from "react";
import { onValue, ref, update } from "firebase/database";
import { db } from "../../firebase";
import "./AdminDashStyle.css";

export default function AdminDashboard() {
  const [institutions, setInstitutions] = useState([]);

  useEffect(() => {
    return onValue(ref(db, "institutions"), (snapshot) => {
      const value = snapshot.val() || {};
      setInstitutions(Object.entries(value).map(([id, data]) => ({ id, ...data })));
    });
  }, []);

  const setVerificationStatus = async (institutionId, status) => {
    try {
      await update(ref(db, `institutions/${institutionId}`), { verificationStatus: status, verifiedAt: status === "approved" ? Date.now() : null });
      await update(ref(db, `users/${institutionId}`), { verificationStatus: status, verifiedAt: status === "approved" ? Date.now() : null });
    } catch (error) {
      console.error("Institution verification error:", error);
      alert(`Could not update institution status: ${error.message}`);
    }
  };

  const pending = institutions.filter((item) => item.verificationStatus !== "approved");

  return (
    <div className="admin-dashboard">
      <section className="admin-welcome">
        <div><h1>Admin Dashboard</h1><p>Manage users, organizations, applications and portal activities.</p></div>
      </section>

      <section className="admin-cards">
        <div className="admin-card"><h2>User Management</h2><p>Manage students, academicians and company accounts.</p><button>Manage Users</button></div>
        <div className="admin-card"><h2>Applications</h2><p>Monitor and manage applications across the portal.</p><button>View Applications</button></div>
        <div className="admin-card"><h2>Organizations</h2><p>Manage academicians, companies and institutional information.</p><button>Manage Organizations</button></div>
        <div className="admin-card"><h2>Portal Activity</h2><p>Monitor important activities and operations of the portal.</p><button>View Activity</button></div>
      </section>

      <section className="admin-institution-panel">
        <div className="admin-institution-heading"><div><h2>Institution Verification</h2><p>Approve institutions before their uploaded records can authorize Student or Academician registration.</p></div><strong>{pending.length} pending</strong></div>
        <div className="admin-institution-table-wrap">
          <table className="admin-institution-table">
            <thead><tr><th>Institution ID</th><th>Institution</th><th>Official ID</th><th>Email</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {institutions.length === 0 ? <tr><td colSpan="6">No institution registrations yet.</td></tr> : institutions.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td><td>{item.name}</td><td>{item.institutionCode}</td><td>{item.email}</td>
                  <td>{item.verificationStatus || "pending"}</td>
                  <td>{item.verificationStatus === "approved" ? <button className="admin-reject-btn" onClick={() => setVerificationStatus(item.id, "pending")}>Revoke</button> : <button className="admin-approve-btn" onClick={() => setVerificationStatus(item.id, "approved")}>Approve</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
