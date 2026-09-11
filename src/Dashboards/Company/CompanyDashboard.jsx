import "./CompanyDashboardBody.css";
import "./CompanySidebar.css";
import "./CompanyDashStyle.css";
import { useState, useEffect, useMemo } from "react";
import { ref, onValue, update, remove } from "firebase/database";
import { db } from "../../firebase";
import PostOpportunityWizard from "./PostOpportunityWizard";
import OpportunityDetailModal from "./OpportunityDetailModal";
import { getOpportunityType, isExpired } from "./opportunityTypes";
import CompanySidebar from "./CompanySidebar";
import ApplicationTable from "./ApplicationTable";
import HiringTable from "./HiringTable";
import CompanyDashboardMain, {
  CompanyDashboardHeader,
} from "./CompanyDashboardMain";
import CompanyDashboardSide from "./CompanyDashboardSide";
import AssessmentBank from "./AssessmentBank";
import CompanyProfile from "./CompanyProfile";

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

export default function CompanyDashboard({ companyData, view: viewProp, onViewChange }) {
  const [opportunitiesOpen, setOpportunitiesOpen] = useState(true);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  // The top navbar (App.jsx) controls this view for logged-in companies,
  // same as it does studentView. Falling back to local state keeps this
  // component usable on its own if it's ever rendered without those props.
  const [internalView, setInternalView] = useState("dashboard");
  const view = viewProp !== undefined ? viewProp : internalView;
  const setView = onViewChange || setInternalView;
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardInitialType, setWizardInitialType] = useState(null);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [detailOpportunity, setDetailOpportunity] = useState(null);
  const [assessmentBankOpen, setAssessmentBankOpen] = useState(false);
  const [postFilter, setPostFilter] = useState("all");
  const [revealedRows, setRevealedRows] = useState({});
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);

  const companyName = companyData?.name || "Company";
  const companyId = companyData?.appId || null;

  useEffect(() => {
    if (!companyId) return;

    // Data lives as opportunities/{typeId}/{structuredId} — e.g.
    // opportunities/job/JOB00001. Flatten that two-level tree into a
    // single list, then keep only this company's postings.
    const unsubscribe = onValue(ref(db, "opportunities"), (snapshot) => {
      const val = snapshot.val() || {};
      const list = [];
      Object.entries(val).forEach(([typeId, typeNode]) => {
        Object.entries(typeNode || {}).forEach(([oppId, data]) => {
          list.push({
            ...data,
            id: data.id || oppId,
            type: data.type || typeId,
          });
        });
      });
      setOpportunities(list.filter((o) => o.companyId === companyId));
    });

    return () => unsubscribe();
  }, [companyId]);

  useEffect(() => {
    if (!companyId) return;

    const unsubscribe = onValue(ref(db, "applications"), (snapshot) => {
      const val = snapshot.val() || {};
      const list = Object.entries(val)
        .map(([id, data]) => ({ id, ...data }))
        .filter((a) => a.companyId === companyId);
      setApplications(list);
    });

    return () => unsubscribe();
  }, [companyId]);

  const activeJobsCount = useMemo(
    () => opportunities.filter((o) => !isExpired(o.deadline)).length,
    [opportunities],
  );
  const applicationsCount = applications.length;
  const shortlistedCount = useMemo(
    () => applications.filter((a) => a.status === "approved").length,
    [applications],
  );
  const hiredCount = useMemo(
    () => applications.filter((a) => a.status === "hired").length,
    [applications],
  );
  const jobsCount = opportunities.filter((o) => o.type === "job").length;
  const internshipsCount = opportunities.filter(
    (o) => o.type === "internship",
  ).length;
  const workshopsCount = opportunities.filter(
    (o) => o.type === "workshop",
  ).length;
  const researchCount = opportunities.filter(
    (o) => o.type === "research",
  ).length;
  const trainingCount = opportunities.filter(
    (o) => o.type === "training",
  ).length;
  const coursesCount = opportunities.filter((o) => o.type === "course").length;
  const facultyInternshipCount = opportunities.filter(
    (o) => o.type === "facultyInternship",
  ).length;
  const fdpCount = opportunities.filter((o) => o.type === "fdp").length;
  const consultancyCount = opportunities.filter(
    (o) => o.type === "consultancy",
  ).length;

  const statCards = [
    {
      key: "activeJobs",
      label: "Active",
      icon: "stat-active-jobs.png",
      bg: "#dbeafe",
      value: activeJobsCount,
    },
    {
      key: "jobs",
      label: "Jobs",
      icon: "stat-active-jobs.png",
      bg: "#dbeafe",
      value: jobsCount,
    },
    {
      key: "internships",
      label: "Internships",
      icon: "stat-applications.png",
      bg: "#ede9fe",
      value: internshipsCount,
    },
    {
      key: "workshops",
      label: "Workshops",
      icon: "stat-shortlisted.png",
      bg: "#fef3c7",
      value: workshopsCount,
    },
    {
      key: "research",
      label: "Research",
      icon: "stat-hired.png",
      bg: "#dcfce7",
      value: researchCount,
    },
    {
      key: "training",
      label: "Training",
      icon: "stat-active-jobs.png",
      bg: "#fee2e2",
      value: trainingCount,
    },
    {
      key: "courses",
      label: "Courses",
      icon: "stat-applications.png",
      bg: "#e0f2fe",
      value: coursesCount,
    },
    {
      key: "facultyInternships",
      label: "Faculty Internships",
      icon: "stat-applications.png",
      bg: "#ede9fe",
      value: facultyInternshipCount,
    },
    {
      key: "fdp",
      label: "FDPs",
      icon: "stat-shortlisted.png",
      bg: "#fef3c7",
      value: fdpCount,
    },
    {
      key: "consultancy",
      label: "Consultancy",
      icon: "stat-collaborations.png",
      bg: "#dbeafe",
      value: consultancyCount,
    },
    {
      key: "applications",
      label: "Applications",
      icon: "stat-applications.png",
      bg: "#ede9fe",
      value: applicationsCount,
    },
    {
      key: "shortlisted",
      label: "Shortlisted",
      icon: "stat-shortlisted.png",
      bg: "#fef3c7",
      value: shortlistedCount,
    },
    {
      key: "hired",
      label: "Hired",
      icon: "stat-hired.png",
      bg: "#dcfce7",
      value: hiredCount,
    },
    {
      key: "collaborations",
      label: "Collaborations",
      icon: "stat-collaborations.png",
      bg: "#dbeafe",
      value: "—",
    },
  ];

  const openWizard = (initialType = null, existingOpportunity = null) => {
    setWizardInitialType(initialType);
    setEditingOpportunity(existingOpportunity);
    setWizardOpen(true);
  };

  const closeWizard = () => {
    setWizardOpen(false);
    setWizardInitialType(null);
    setEditingOpportunity(null);
  };

  const handleViewOpportunity = (o) => setDetailOpportunity(o);

  const handleEditOpportunity = (o) => {
    setDetailOpportunity(null);
    openWizard(null, o);
  };

  const handleDeleteOpportunity = async (o) => {
    const confirmed = window.confirm(
      `Delete "${o.title}" (${o.id})? This can't be undone! Are you sure?`,
    );
    if (!confirmed) return;
    try {
      await remove(ref(db, `opportunities/${o.type}/${o.id}`));
      setDetailOpportunity(null);
    } catch (err) {
      console.error("Delete Opportunity Error:", err);
      alert(
        `Could not delete this opportunity.\nCode: ${err.code || "Database Error"}\nMessage: ${err.message || "Unknown error"}`,
      );
    }
  };

  const setApplicationStatus = async (applicationId, status) => {
    try {
      await update(ref(db, `applications/${applicationId}`), { status });
    } catch (err) {
      console.error("Update Application Error:", err);
      alert(
        `Could not update this application.\nCode: ${err.code || "Database Error"}\nMessage: ${err.message || "Unknown error"}`,
      );
    }
  };

  const toggleReveal = (applicationId) => {
    setRevealedRows((prev) => ({
      ...prev,
      [applicationId]: !prev[applicationId],
    }));
  };

  // "job" / "internship" / "course" (from the top navbar) narrow the list
  // to that one type on top of the usual active/expired filter.
  const navTypeFilter = ["job", "internship", "course"].includes(view) ? view : null;

  const filteredPostings = useMemo(() => {
    let list = opportunities;
    if (navTypeFilter) list = list.filter((o) => o.type === navTypeFilter);
    if (postFilter === "active") return list.filter((o) => !isExpired(o.deadline));
    if (postFilter === "expired") return list.filter((o) => isExpired(o.deadline));
    return list;
  }, [opportunities, postFilter, navTypeFilter]);

  const studentApplications = useMemo(
    () =>
      applications.filter(
        (a) => a.applicantType === "student" && a.status === "pending",
      ),
    [applications],
  );
  const academicianApplications = useMemo(
    () =>
      applications.filter(
        (a) => a.applicantType === "academician" && a.status === "pending",
      ),
    [applications],
  );
  const hiringPipeline = useMemo(
    () => applications.filter((a) => a.status === "approved"),
    [applications],
  );
  const hiredCandidates = useMemo(
    () => applications.filter((a) => a.status === "hired"),
    [applications],
  );
  const firedCandidates = useMemo(
    () => applications.filter((a) => a.status === "fired"),
    [applications],
  );

  function renderView() {
    if (view === "profile") {
      return <CompanyProfile companyData={companyData} onBack={() => setView("dashboard")} />;
    }

    if (view === "myOpportunities" || navTypeFilter) {
      const typeLabel = getOpportunityType(navTypeFilter)?.label;
      return (
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <h2>{typeLabel ? `Your Posted ${typeLabel}s` : "Your Posted Opportunities"}</h2>
            </div>
            <div className="panel-header-actions">
              <select
                value={postFilter}
                onChange={(e) => setPostFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
              </select>
              <button
                className="post-opportunity-btn small"
                onClick={() => openWizard()}
              >
                + Post Opportunity
              </button>
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Type</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPostings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    No opportunities posted yet.
                  </td>
                </tr>
              ) : (
                filteredPostings.map((o) => {
                  const typeConfig = getOpportunityType(o.type);
                  const expired = isExpired(o.deadline);
                  return (
                    <tr
                      key={o.id}
                      className="clickable-row"
                      onClick={() => handleViewOpportunity(o)}
                    >
                      <td>{o.id}</td>
                      <td>{o.title}</td>
                      <td>
                        {typeConfig
                          ? `${typeConfig.icon} ${typeConfig.label}`
                          : o.type}
                      </td>
                      <td>{formatDate(o.deadline)}</td>
                      <td>
                        <span
                          className={`status-pill status-${expired ? "expired" : "active"}`}
                        >
                          {expired ? "Expired" : "Active"}
                        </span>
                      </td>
                      <td
                        className="table-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          className="action-btn edit-btn"
                          onClick={() => handleEditOpportunity(o)}
                        >
                          Edit
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDeleteOpportunity(o)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      );
    }

    if (view === "studentApplications") {
      return (
        <section className="panel">
          <div className="panel-title">
            <h2>Student Applications</h2>
          </div>
          <ApplicationTable
            rows={studentApplications}
            emptyText="No student applications yet."
            revealedRows={revealedRows}
            toggleReveal={toggleReveal}
            renderActions={(app) => (
              <>
                <button
                  className="action-btn approve-btn"
                  onClick={() => setApplicationStatus(app.id, "approved")}
                >
                  Approve
                </button>
                <button
                  className="action-btn reject-btn"
                  onClick={() => setApplicationStatus(app.id, "rejected")}
                >
                  Reject
                </button>
              </>
            )}
          />
        </section>
      );
    }

    if (view === "academicianApplications") {
      return (
        <section className="panel">
          <div className="panel-title">
            <h2>Academician Applications</h2>
          </div>
          <ApplicationTable
            rows={academicianApplications}
            emptyText="No academician applications yet."
            revealedRows={revealedRows}
            toggleReveal={toggleReveal}
            renderActions={(app) => (
              <>
                <button
                  className="action-btn approve-btn"
                  onClick={() => setApplicationStatus(app.id, "approved")}
                >
                  Approve
                </button>
                <button
                  className="action-btn reject-btn"
                  onClick={() => setApplicationStatus(app.id, "rejected")}
                >
                  Reject
                </button>
              </>
            )}
          />
        </section>
      );
    }

    if (view === "hiring") {
      return (
        <section className="panel">
          <div className="panel-title">
            <h2>Hiring</h2>
            <p className="panel-subtext">
              Candidates approved from applications, awaiting a final hire
              decision.
            </p>
          </div>
          <HiringTable
            rows={hiringPipeline}
            emptyText="No candidates in the hiring stage yet."
            mode="hiring"
            revealedRows={revealedRows}
            toggleReveal={toggleReveal}
            setApplicationStatus={setApplicationStatus}
          />
        </section>
      );
    }

    if (view === "hiredCandidates") {
      return (
        <section className="panel">
          <div className="panel-title">
            <h2>Hired Candidates</h2>
          </div>
          <HiringTable
            rows={hiredCandidates}
            emptyText="No hired candidates yet."
            mode="hired"
            revealedRows={revealedRows}
            toggleReveal={toggleReveal}
            setApplicationStatus={setApplicationStatus}
          />
        </section>
      );
    }

    if (view === "fired") {
      return (
        <section className="panel">
          <div className="panel-title">
            <h2>Fired</h2>
          </div>
          <HiringTable
            rows={firedCandidates}
            emptyText="No records here yet."
            mode="fired"
            revealedRows={revealedRows}
            toggleReveal={toggleReveal}
            setApplicationStatus={setApplicationStatus}
          />
        </section>
      );
    }

    return (
      <>
        <CompanyDashboardHeader
          companyName={companyName}
          statCards={statCards}
          openWizard={openWizard}
        />

        <div className="company-content-grid">
          <CompanyDashboardMain
            opportunities={opportunities}
            applications={applications}
            openWizard={openWizard}
            setView={setView}
            formatDate={formatDate}
            onRowClick={handleViewOpportunity}
          />
          <CompanyDashboardSide
            opportunities={opportunities}
            openWizard={openWizard}
            setView={setView}
            formatDate={formatDate}
            onOpenAssessments={() => setAssessmentBankOpen(true)}
          />
        </div>
      </>
    );
  }

  return (
    <div
      className={`company-portal ${sidebarExpanded ? "sidebar-expanded" : "sidebar-collapsed"}`}
    >
      <CompanySidebar
        view={view}
        sidebarExpanded={sidebarExpanded}
        setSidebarExpanded={setSidebarExpanded}
        opportunitiesOpen={opportunitiesOpen}
        setOpportunitiesOpen={setOpportunitiesOpen}
        openWizard={openWizard}
        setView={setView}
      />

      <div className="company-main">
        <div className="company-main-content">{renderView()}</div>
      </div>

      {wizardOpen && (
        <PostOpportunityWizard
          companyId={companyId}
          companyName={companyName}
          initialType={wizardInitialType}
          editingOpportunity={editingOpportunity}
          onClose={closeWizard}
        />
      )}

      {detailOpportunity && (
        <OpportunityDetailModal
          opportunity={detailOpportunity}
          onClose={() => setDetailOpportunity(null)}
          onEdit={handleEditOpportunity}
          onDelete={handleDeleteOpportunity}
        />
      )}

      {assessmentBankOpen && (
        <AssessmentBank companyId={companyId} onClose={() => setAssessmentBankOpen(false)} />
      )}
    </div>
  );
}
