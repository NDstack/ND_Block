import "./InstitutionDashboard.css";
import { useEffect, useMemo, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../../firebase";
import InstitutionExcelUploader from "../../ExcelUpload/InstitutionExcelUploader";
import {
  IconChevron,
  IconDashboard,
  IconUploadStudents,
  IconUploadAcademicians,
  IconStudents,
  IconAcademicians,
  IconApplications,
  IconAnalytics,
} from "./institutionIcons";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const skillList = (skills) => (Array.isArray(skills) ? skills.join(", ") : skills || "—");

export default function InstitutionDashboard({ institutionData, view: viewProp, onViewChange }) {
  const [internalView, setInternalView] = useState("dashboard");
  const view = viewProp ?? internalView;
  const setView = onViewChange || setInternalView;
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const [students, setStudents] = useState([]);
  const [academicians, setAcademicians] = useState([]);
  const [profilesByAppId, setProfilesByAppId] = useState({});
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [expandedRows, setExpandedRows] = useState({});

  const institutionId = institutionData?.appId;
  const institutionName = institutionData?.name || "Institution";

  useEffect(() => {
    if (!institutionId) return undefined;
    return onValue(ref(db, `institutionStudents/${institutionId}`), (snapshot) => {
      const value = snapshot.val() || {};
      setStudents(Object.entries(value).map(([id, data]) => ({ id, ...data })));
    });
  }, [institutionId]);

  useEffect(() => {
    if (!institutionId) return undefined;
    return onValue(ref(db, `institutionAcademicians/${institutionId}`), (snapshot) => {
      const value = snapshot.val() || {};
      setAcademicians(Object.entries(value).map(([id, data]) => ({ id, ...data })));
    });
  }, [institutionId]);

  // Full account profiles (skills, college, university, photo, resume, etc.)
  // for everyone who registered against this institution's records.
  useEffect(() => {
    if (!institutionId) return undefined;
    return onValue(ref(db, "users"), (snapshot) => {
      const value = snapshot.val() || {};
      const map = {};
      Object.values(value).forEach((user) => {
        if (user?.institutionId === institutionId && user?.appId) map[user.appId] = user;
      });
      setProfilesByAppId(map);
    });
  }, [institutionId]);

  useEffect(() => {
    return onValue(ref(db, "opportunities"), (snapshot) => {
      const value = snapshot.val() || {};
      const list = [];
      Object.entries(value).forEach(([typeId, typeNode]) => {
        Object.entries(typeNode || {}).forEach(([oppId, data]) => {
          list.push({ ...data, id: data.id || oppId, type: data.type || typeId });
        });
      });
      setOpportunities(list);
    });
  }, []);

  useEffect(() => {
    return onValue(ref(db, "applications"), (snapshot) => {
      const value = snapshot.val() || {};
      setApplications(Object.entries(value).map(([id, data]) => ({ id, ...data })));
    });
  }, []);

  const registeredStudents = useMemo(() => students.filter((s) => s.registeredAppId), [students]);
  const registeredAcademicians = useMemo(() => academicians.filter((a) => a.registeredAppId), [academicians]);

  const registeredAppIds = useMemo(() => {
    const ids = new Set();
    registeredStudents.forEach((s) => ids.add(s.registeredAppId));
    registeredAcademicians.forEach((a) => ids.add(a.registeredAppId));
    return ids;
  }, [registeredStudents, registeredAcademicians]);

  const institutionApplications = useMemo(
    () => applications.filter((a) => registeredAppIds.has(a.studentId)),
    [applications, registeredAppIds]
  );

  const opportunityByKey = useMemo(() => {
    const map = {};
    opportunities.forEach((o) => { map[`${o.type}_${o.id}`] = o; });
    return map;
  }, [opportunities]);

  const applicationStats = useMemo(() => {
    const stats = { total: institutionApplications.length, pending: 0, approved: 0, hired: 0, rejected: 0 };
    institutionApplications.forEach((a) => {
      if (stats[a.status] !== undefined) stats[a.status] += 1;
    });
    return stats;
  }, [institutionApplications]);

  const statCards = [
    ["Uploaded Students", students.length],
    ["Registered Students", registeredStudents.length],
    ["Uploaded Academicians", academicians.length],
    ["Registered Academicians", registeredAcademicians.length],
    ["Total Applications", applicationStats.total],
    ["Hired / Placed", applicationStats.hired],
  ];

  const toggleExpand = (id) => setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));

  const renderContent = () => {
    if (view === "uploadStudents") {
      return <InstitutionExcelUploader type="student" institutionId={institutionId} institutionName={institutionName} onUploaded={() => setView("students")} />;
    }
    if (view === "uploadAcademicians") {
      return <InstitutionExcelUploader type="academician" institutionId={institutionId} institutionName={institutionName} onUploaded={() => setView("academicians")} />;
    }
    if (view === "students") {
      return <StudentProfileTable rows={students} profiles={profilesByAppId} />;
    }
    if (view === "academicians") {
      return <AcademicianProfileTable rows={academicians} profiles={profilesByAppId} />;
    }
    if (view === "applications") {
      return (
        <section className="institution-panel">
          <div className="institution-panel-header">
            <div><h2>Student &amp; Academician Applications</h2><p>Opportunities your registered students and academicians have applied to, and their current status.</p></div>
          </div>
          <ApplicationDetailTable applications={institutionApplications} opportunityByKey={opportunityByKey} expandedRows={expandedRows} toggleExpand={toggleExpand} />
        </section>
      );
    }
    if (view === "analytics") {
      return (
        <section className="institution-panel">
          <div className="institution-panel-header"><div><h2>Institutional Monitoring</h2><p>Summary of opportunity applications recorded for your registered students and academicians.</p></div></div>
          <div className="institution-analytics-grid">
            <Metric title="Total Applications" value={applicationStats.total} />
            <Metric title="Pending" value={applicationStats.pending} />
            <Metric title="Approved" value={applicationStats.approved} />
            <Metric title="Hired / Placed" value={applicationStats.hired} />
            <Metric title="Rejected" value={applicationStats.rejected} />
            <Metric title="Registered Accounts" value={registeredStudents.length + registeredAcademicians.length} />
          </div>
        </section>
      );
    }

    return (
      <>
        <section className="institution-banner">
          <div><h1>Good Evening, {institutionName} 👋</h1><p>Manage institutional records and monitor students, academicians and their opportunity applications from one place.</p></div>
          <div className="institution-status">{institutionData?.verificationStatus === "approved" ? "Approved Institution" : "Verification Pending"}</div>
        </section>
        <section className="institution-stat-grid">
          {statCards.map(([label, value]) => <div className="institution-stat-card" key={label}><div className="institution-stat-label">{label}</div><div className="institution-stat-number">{value}</div></div>)}
        </section>
        <section className="institution-panel">
          <div className="institution-panel-header"><div><h2>Recent Applications</h2><p>Latest opportunities your students and academicians have applied to.</p></div><button className="institution-secondary-btn" onClick={() => setView("applications")}>View All</button></div>
          <ApplicationDetailTable applications={institutionApplications.slice(-8).reverse()} opportunityByKey={opportunityByKey} expandedRows={expandedRows} toggleExpand={toggleExpand} compact />
        </section>
      </>
    );
  };

  return (
    <div className={`institution-portal ${sidebarExpanded ? "sidebar-expanded" : "sidebar-collapsed"}`}>
      <aside className="institution-sidebar">
        <button
          className="institution-sidebar-toggle"
          onClick={() => setSidebarExpanded((v) => !v)}
          aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          <IconChevron size={16} className={sidebarExpanded ? "rotate-180" : ""} />
        </button>

        <div className="company-sidebar-logo">
          <span className="sidebar-logo-badge">I</span>
          {sidebarExpanded && (
            <div>
              <div className="sidebar-logo-title">{institutionName}</div>
              <div className="sidebar-logo-subtitle">Institution Portal</div>
            </div>
          )}
        </div>

        <nav className="company-sidebar-nav">
          <div className={`sidebar-link ${view === "dashboard" ? "active" : ""}`} onClick={() => setView("dashboard")}>
            <IconDashboard size={18} />
            {sidebarExpanded && <span>Dashboard</span>}
          </div>
          <div className={`sidebar-link ${view === "uploadStudents" ? "active" : ""}`} onClick={() => setView("uploadStudents")}>
            <IconUploadStudents size={18} />
            {sidebarExpanded && <span>Upload Students</span>}
          </div>
          <div className={`sidebar-link ${view === "uploadAcademicians" ? "active" : ""}`} onClick={() => setView("uploadAcademicians")}>
            <IconUploadAcademicians size={18} />
            {sidebarExpanded && <span>Upload Academicians</span>}
          </div>
          <div className={`sidebar-link ${view === "students" ? "active" : ""}`} onClick={() => setView("students")}>
            <IconStudents size={18} />
            {sidebarExpanded && <span>Students</span>}
          </div>
          <div className={`sidebar-link ${view === "academicians" ? "active" : ""}`} onClick={() => setView("academicians")}>
            <IconAcademicians size={18} />
            {sidebarExpanded && <span>Academicians</span>}
          </div>
          <div className={`sidebar-link ${view === "applications" ? "active" : ""}`} onClick={() => setView("applications")}>
            <IconApplications size={18} />
            {sidebarExpanded && <span>Applications</span>}
          </div>
          <div className={`sidebar-link ${view === "analytics" ? "active" : ""}`} onClick={() => setView("analytics")}>
            <IconAnalytics size={18} />
            {sidebarExpanded && <span>Monitoring &amp; Analytics</span>}
          </div>
        </nav>
      </aside>
      <main className="institution-main">{renderContent()}</main>
    </div>
  );
}

function Metric({ title, value }) {
  return <div className="institution-metric"><span>{title}</span><strong>{value}</strong></div>;
}

function StudentProfileTable({ rows, profiles }) {
  return (
    <section className="institution-panel">
      <div className="institution-panel-header"><div><h2>Students</h2><p>{rows.length} uploaded record(s).</p></div></div>
      <div className="institution-table-wrap">
        <table className="institution-table">
          <thead>
            <tr><th>Student ID</th><th>Roll</th><th>Name</th><th>Session</th><th>Department</th><th>College</th><th>Skills</th><th>Email</th><th>Registration</th></tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((row) => {
              const profile = row.registeredAppId ? profiles[row.registeredAppId] : null;
              return (
                <tr key={row.id}>
                  <td>{row.studentId || "—"}</td>
                  <td>{row.rollNumber || "—"}</td>
                  <td>{profile?.name || row.name || "—"}</td>
                  <td>{profile?.session || row.session || "—"}</td>
                  <td>{profile?.department || row.department || "—"}</td>
                  <td>{profile?.college || "—"}</td>
                  <td>{skillList(profile?.skills)}</td>
                  <td>{profile?.email || row.email || "—"}</td>
                  <td><span className={`status-pill ${row.registeredAppId ? "status-approved" : "status-pending"}`}>{row.registeredAppId ? "Registered" : "Not Registered"}</span></td>
                </tr>
              );
            }) : <tr><td colSpan="9" className="table-empty">No student records uploaded.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AcademicianProfileTable({ rows, profiles }) {
  return (
    <section className="institution-panel">
      <div className="institution-panel-header"><div><h2>Academicians</h2><p>{rows.length} uploaded record(s).</p></div></div>
      <div className="institution-table-wrap">
        <table className="institution-table">
          <thead>
            <tr><th>Faculty ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Skills</th><th>Email</th><th>Registration</th></tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((row) => {
              const profile = row.registeredAppId ? profiles[row.registeredAppId] : null;
              return (
                <tr key={row.id}>
                  <td>{row.facultyId || "—"}</td>
                  <td>{profile?.name || row.name || "—"}</td>
                  <td>{profile?.department || row.department || "—"}</td>
                  <td>{row.designation || "—"}</td>
                  <td>{skillList(profile?.skills)}</td>
                  <td>{profile?.email || row.email || "—"}</td>
                  <td><span className={`status-pill ${row.registeredAppId ? "status-approved" : "status-pending"}`}>{row.registeredAppId ? "Registered" : "Not Registered"}</span></td>
                </tr>
              );
            }) : <tr><td colSpan="7" className="table-empty">No academician records uploaded.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ApplicationDetailTable({ applications, opportunityByKey, expandedRows, toggleExpand, compact }) {
  const columnCount = compact ? 6 : 7;

  return (
    <div className="institution-table-wrap">
      <table className="institution-table">
        <thead>
          <tr>
            <th>Applicant</th><th>Role</th><th>Opportunity</th><th>Company</th><th>Applied On</th><th>Status</th>{!compact && <th>Details</th>}
          </tr>
        </thead>
        <tbody>
          {applications.length === 0 && (
            <tr><td colSpan={columnCount} className="table-empty">No applications found.</td></tr>
          )}

          {applications.flatMap((app) => {
            const opportunity = opportunityByKey[`${app.opportunityType}_${app.opportunityId}`];
            const expanded = !!expandedRows[app.id];
            const rows = [
              <tr key={app.id}>
                <td>{app.applicantName || "—"}</td>
                <td>{app.applicantType === "academician" ? "Academician" : "Student"}</td>
                <td>{app.oppTitle || "—"} <span className="status-pill">{app.opportunityType || "—"}</span></td>
                <td>{app.companyName || "—"}</td>
                <td>{formatDate(app.appliedAt)}</td>
                <td><span className={`status-pill status-${app.status || "pending"}`}>{app.status || "pending"}</span></td>
                {!compact && (
                  <td><button className="institution-secondary-btn" onClick={() => toggleExpand(app.id)}>{expanded ? "Hide" : "View"}</button></td>
                )}
              </tr>,
            ];

            if (!compact && expanded) {
              rows.push(
                <tr className="institution-detail-row" key={`${app.id}-detail`}>
                  <td colSpan={columnCount}>
                    <div className="institution-detail-box">
                      <div><strong>Opportunity Description:</strong> {opportunity?.description || "No description available."}</div>
                      <div><strong>Skills Required:</strong> {skillList(opportunity?.skills)}</div>
                      <div><strong>Deadline:</strong> {formatDate(opportunity?.deadline)}</div>
                      <div><strong>Applicant Skills:</strong> {app.applicantSkills || "—"}</div>
                      <div><strong>Contact:</strong> {app.applicantEmail || "—"}{app.applicantPhone ? ` · ${app.applicantPhone}` : ""}</div>
                    </div>
                  </td>
                </tr>
              );
            }

            return rows;
          })}
        </tbody>
      </table>
    </div>
  );
}
