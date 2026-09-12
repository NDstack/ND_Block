import { useEffect, useMemo, useState } from "react";
import { onValue, ref, remove, update } from "firebase/database";
import { db } from "../../firebase";
import "../Company/CompanyDashboardBody.css";
import "./AdminSidebar.css";
import "./AdminDashStyle.css";
import AdminSidebar from "./AdminSidebar";
import AdminDashboardMain, { AdminDashboardHeader } from "./AdminDashboardMain";
import AdminDashboardSide from "./AdminDashboardSide";
import AdminPeopleTable from "./AdminPeopleTable";
import {
  IconStudents,
  IconAcademicians,
  IconCompanies,
  IconInstitutions,
  IconOpportunities,
  IconApplications,
  IconShield,
  IconReports,
  IconProfile,
  IconCheckCircle,
  IconBan,
  IconTrash,
} from "./adminIcons";
import { getOpportunityType, isExpired } from "../Company/opportunityTypes";

function entries(snapshot) {
  const value = snapshot.val() || {};
  return Object.entries(value).map(([id, data]) => ({ id, ...data }));
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// IDs are allocated sequentially (SID00001, ACD00001, COM00001…) so sorting
// them in reverse gives us a reasonable "most recently registered" ordering
// without needing a dedicated timestamp field on every user record.
function byMostRecent(a, b) {
  return String(b.appId || b.id).localeCompare(String(a.appId || a.id));
}

export default function AdminDashboard({ adminData, view: viewProp, onViewChange }) {
  const [internalView, setInternalView] = useState("dashboard");
  const view = viewProp !== undefined ? viewProp : internalView;
  const setView = onViewChange || setInternalView;

  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [connected, setConnected] = useState(true);

  const [students, setStudents] = useState([]);
  const [academicians, setAcademicians] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);

  const adminName = adminData?.name || "Admin";

  useEffect(
    () => onValue(ref(db, ".info/connected"), (snap) => setConnected(snap.val() === true)),
    [],
  );
  useEffect(() => onValue(ref(db, "students"), (snap) => setStudents(entries(snap))), []);
  useEffect(() => onValue(ref(db, "academicians"), (snap) => setAcademicians(entries(snap))), []);
  useEffect(() => onValue(ref(db, "companies"), (snap) => setCompanies(entries(snap))), []);
  useEffect(() => onValue(ref(db, "institutions"), (snap) => setInstitutions(entries(snap))), []);
  useEffect(() => onValue(ref(db, "applications"), (snap) => setApplications(entries(snap))), []);
  useEffect(() => {
    return onValue(ref(db, "opportunities"), (snapshot) => {
      const val = snapshot.val() || {};
      const list = [];
      Object.entries(val).forEach(([typeId, typeNode]) => {
        Object.entries(typeNode || {}).forEach(([oppId, data]) => {
          list.push({ ...data, id: data.id || oppId, type: data.type || typeId });
        });
      });
      setOpportunities(list);
    });
  }, []);

  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.appId, c.name])),
    [companies],
  );

  const pendingInstitutions = useMemo(
    () => institutions.filter((i) => i.verificationStatus !== "approved"),
    [institutions],
  );

  const recentUsers = useMemo(
    () => [...students, ...academicians, ...companies].sort(byMostRecent),
    [students, academicians, companies],
  );

  const suspendedCount = useMemo(
    () =>
      [...students, ...academicians, ...companies].filter(
        (u) => u.accountStatus === "suspended",
      ).length,
    [students, academicians, companies],
  );

  const activeOpportunitiesCount = useMemo(
    () => opportunities.filter((o) => !isExpired(o.deadline)).length,
    [opportunities],
  );

  const setVerificationStatus = async (institutionId, status) => {
    try {
      await update(ref(db, `institutions/${institutionId}`), {
        verificationStatus: status,
        verifiedAt: status === "approved" ? Date.now() : null,
      });
      await update(ref(db, `users/${institutionId}`), {
        verificationStatus: status,
        verifiedAt: status === "approved" ? Date.now() : null,
      });
    } catch (error) {
      console.error("Institution verification error:", error);
      alert(`Could not update institution status: ${error.message}`);
    }
  };

  const toggleAccountStatus = async (collection, row) => {
    const id = row.appId || row.id;
    const nextStatus = row.accountStatus === "suspended" ? "active" : "suspended";
    const confirmed = window.confirm(
      nextStatus === "suspended"
        ? `Suspend ${row.name || id}'s account? They won't be able to use the platform until reactivated.`
        : `Reactivate ${row.name || id}'s account?`,
    );
    if (!confirmed) return;
    try {
      await update(ref(db, `users/${id}`), { accountStatus: nextStatus });
      await update(ref(db, `${collection}/${id}`), { accountStatus: nextStatus });
    } catch (error) {
      console.error("Account status update error:", error);
      alert(`Could not update account status: ${error.message}`);
    }
  };

  const handleDeleteOpportunity = async (o) => {
    const confirmed = window.confirm(
      `Remove "${o.title}" (${o.id}) from the platform? This can't be undone.`,
    );
    if (!confirmed) return;
    try {
      await remove(ref(db, `opportunities/${o.type}/${o.id}`));
    } catch (error) {
      console.error("Delete opportunity error:", error);
      alert(`Could not remove this posting: ${error.message}`);
    }
  };

  const statCards = [
    { key: "students", label: "Students", icon: IconStudents, value: students.length, bg: "#e0e7ff", fg: "#4338ca" },
    { key: "academicians", label: "Academicians", icon: IconAcademicians, value: academicians.length, bg: "#ccfbf1", fg: "#0f766e" },
    { key: "companies", label: "Companies", icon: IconCompanies, value: companies.length, bg: "#fef3c7", fg: "#92400e" },
    { key: "institutions", label: "Institutions", icon: IconInstitutions, value: institutions.length, bg: "#dbeafe", fg: "#1d4ed8" },
    { key: "pending", label: "Pending Verifications", icon: IconShield, value: pendingInstitutions.length, bg: "#fee2e2", fg: "#b91c1c" },
    { key: "opportunities", label: "Opportunities", icon: IconOpportunities, value: opportunities.length, bg: "#ede9fe", fg: "#6d28d9" },
    { key: "applications", label: "Applications", icon: IconApplications, value: applications.length, bg: "#dcfce7", fg: "#15803d" },
    { key: "suspended", label: "Suspended", icon: IconBan, value: suspendedCount, bg: "#fee2e2", fg: "#b91c1c" },
  ];

  function renderView() {
    if (view === "students") {
      return (
        <AdminPeopleTable
          icon={IconStudents}
          title="Students"
          subtitle="All students registered on the platform, verified through their institution."
          rows={students}
          emptyText="No students registered yet."
          columns={[
            { header: "Institution", render: (r) => r.institutionName || "—" },
            { header: "Roll No.", render: (r) => r.rollNumber || r.studentId || "—" },
          ]}
          onToggleStatus={(row) => toggleAccountStatus("students", row)}
        />
      );
    }

    if (view === "academicians") {
      return (
        <AdminPeopleTable
          icon={IconAcademicians}
          title="Academicians"
          subtitle="Faculty members registered on the platform, verified through their institution."
          rows={academicians}
          emptyText="No academicians registered yet."
          columns={[
            { header: "Institution", render: (r) => r.institutionName || "—" },
            { header: "Faculty ID", render: (r) => r.facultyId || "—" },
          ]}
          onToggleStatus={(row) => toggleAccountStatus("academicians", row)}
        />
      );
    }

    if (view === "companies") {
      return (
        <AdminPeopleTable
          icon={IconCompanies}
          title="Companies"
          subtitle="Companies hiring, posting opportunities and collaborating on the platform."
          rows={companies}
          emptyText="No companies registered yet."
          columns={[
            {
              header: "Postings",
              render: (r) => opportunities.filter((o) => o.companyId === r.appId).length,
            },
          ]}
          onToggleStatus={(row) => toggleAccountStatus("companies", row)}
        />
      );
    }

    if (view === "institutions") {
      return (
        <section className="panel">
          <div className="admin-institution-heading">
            <div>
              <h2>Institution Verification</h2>
              <p>
                Approve institutions before their uploaded records can authorize
                Student or Academician registration.
              </p>
            </div>
            <strong>{pendingInstitutions.length} pending</strong>
          </div>
          <div className="admin-institution-table-wrap">
            <table className="admin-institution-table">
              <thead>
                <tr>
                  <th>Institution ID</th>
                  <th>Institution</th>
                  <th>Official ID</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {institutions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="table-empty">
                      No institution registrations yet.
                    </td>
                  </tr>
                ) : (
                  institutions.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.name}</td>
                      <td>{item.institutionCode}</td>
                      <td>{item.email}</td>
                      <td>
                        <span
                          className={`status-pill ${item.verificationStatus === "approved" ? "status-active" : "status-pending"}`}
                        >
                          {item.verificationStatus || "pending"}
                        </span>
                      </td>
                      <td>
                        {item.verificationStatus === "approved" ? (
                          <button
                            className="action-btn reject-btn"
                            onClick={() => setVerificationStatus(item.id, "pending")}
                          >
                            <IconBan size={12} /> Revoke
                          </button>
                        ) : (
                          <button
                            className="action-btn approve-btn"
                            onClick={() => setVerificationStatus(item.id, "approved")}
                          >
                            <IconCheckCircle size={12} /> Approve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (view === "opportunities") {
      return (
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <IconOpportunities size={20} />
              <h2>All Opportunities</h2>
            </div>
            <span className="admin-count-chip">{opportunities.length} total</span>
          </div>
          <p className="panel-subtext">
            Every job, internship, workshop and other posting across all
            companies. Remove anything that violates platform guidelines.
          </p>
          <div className="admin-institution-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Company</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="table-empty">
                      No opportunities posted yet.
                    </td>
                  </tr>
                ) : (
                  opportunities.map((o) => {
                    const typeConfig = getOpportunityType(o.type);
                    const expired = isExpired(o.deadline);
                    return (
                      <tr key={`${o.type}-${o.id}`}>
                        <td>{o.id}</td>
                        <td>{o.title}</td>
                        <td>{typeConfig ? `${typeConfig.icon} ${typeConfig.label}` : o.type}</td>
                        <td>{companyMap[o.companyId] || o.companyId || "—"}</td>
                        <td>{formatDate(o.deadline)}</td>
                        <td>
                          <span className={`status-pill status-${expired ? "expired" : "active"}`}>
                            {expired ? "Expired" : "Active"}
                          </span>
                        </td>
                        <td>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDeleteOpportunity(o)}
                          >
                            <IconTrash size={12} /> Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (view === "applications") {
      return (
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <IconApplications size={20} />
              <h2>All Applications</h2>
            </div>
            <span className="admin-count-chip">{applications.length} total</span>
          </div>
          <p className="panel-subtext">
            Read-only view across every company — hiring decisions remain with
            the company, admin oversight is for monitoring platform health.
          </p>
          <div className="admin-institution-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Type</th>
                  <th>Position</th>
                  <th>Company</th>
                  <th>Applied On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="table-empty">
                      No applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  applications.map((a) => (
                    <tr key={a.id}>
                      <td>{a.applicantName || "—"}</td>
                      <td style={{ textTransform: "capitalize" }}>{a.applicantType || "—"}</td>
                      <td>{a.oppTitle || "—"}</td>
                      <td>{companyMap[a.companyId] || a.companyId || "—"}</td>
                      <td>{formatDate(a.appliedAt)}</td>
                      <td>
                        <span className={`status-pill status-${a.status}`}>{a.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (view === "reports") {
      const rows = [
        { label: "Total registered users", value: students.length + academicians.length + companies.length },
        { label: "Students", value: students.length },
        { label: "Academicians", value: academicians.length },
        { label: "Companies", value: companies.length },
        { label: "Institutions", value: institutions.length },
        { label: "Institutions pending approval", value: pendingInstitutions.length },
        { label: "Total opportunities posted", value: opportunities.length },
        { label: "Active opportunities", value: activeOpportunitiesCount },
        { label: "Total applications", value: applications.length },
        { label: "Suspended accounts", value: suspendedCount },
      ];
      return (
        <section className="panel">
          <div className="panel-title">
            <IconReports size={20} />
            <h2>Platform Reports</h2>
          </div>
          <p className="panel-subtext">A quick snapshot of platform-wide activity, updated live.</p>
          <ul className="admin-report-list">
            {rows.map((r) => (
              <li key={r.label}>
                <span>{r.label}</span>
                <strong>{r.value}</strong>
              </li>
            ))}
          </ul>
        </section>
      );
    }

    if (view === "profile") {
      return (
        <section className="panel admin-profile-panel">
          <div className="panel-title">
            <IconProfile size={20} />
            <h2>Admin Profile</h2>
          </div>
          <div className="admin-profile-grid">
            <div>
              <span className="admin-profile-label">Name</span>
              <span className="admin-profile-value">{adminName}</span>
            </div>
            <div>
              <span className="admin-profile-label">Role</span>
              <span className="admin-profile-value">Platform Administrator</span>
            </div>
            <div>
              <span className="admin-profile-label">Access level</span>
              <span className="admin-profile-value">Full platform control — users, institutions, postings</span>
            </div>
            <div>
              <span className="admin-profile-label">Database connection</span>
              <span className="admin-profile-value">{connected ? "Connected" : "Reconnecting…"}</span>
            </div>
          </div>
        </section>
      );
    }

    return (
      <>
        <AdminDashboardHeader adminName={adminName} connected={connected} statCards={statCards} />
        <div className="company-content-grid">
          <AdminDashboardMain
            pendingInstitutions={pendingInstitutions}
            recentUsers={recentUsers}
            setView={setView}
            formatDate={formatDate}
            onApproveInstitution={(id) => setVerificationStatus(id, "approved")}
          />
          <AdminDashboardSide
            connected={connected}
            counts={{
              students: students.length,
              academicians: academicians.length,
              companies: companies.length,
              activeOpportunities: activeOpportunitiesCount,
            }}
            setView={setView}
            suspendedCount={suspendedCount}
            pendingCount={pendingInstitutions.length}
          />
        </div>
      </>
    );
  }

  return (
    <div className={`company-portal ${sidebarExpanded ? "sidebar-expanded" : "sidebar-collapsed"}`}>
      <AdminSidebar
        view={view}
        setView={setView}
        sidebarExpanded={sidebarExpanded}
        setSidebarExpanded={setSidebarExpanded}
        pendingInstitutions={pendingInstitutions.length}
      />
      <div className="company-main">
        <div className="company-main-content">{renderView()}</div>
      </div>
    </div>
  );
}
