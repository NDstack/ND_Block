import { useState, useEffect } from "react";
import "@coreui/coreui/dist/css/coreui.min.css";
import { onAuthStateChanged } from "firebase/auth";
import { ref, onValue } from "firebase/database";
import { auth, db } from "./firebase";

import AuthPanel from "./AuthenticationPanel";
import AppBodyContents from "./AppBody";
import StudentDashboard from "./Dashboards/Student/StudentDashboard";
import AcademicianDashboard from "./Dashboards/Academician/AcademicianDashboard";
import CompanyDashboard from "./Dashboards/Company/CompanyDashboard";
import AdminDashboard from "./Dashboards/Admin/AdminDashboard";
import InstitutionDashboard from "./Dashboards/Institution/InstitutionDashboard";
import "./App.css";

import logoImg from "./assets/TalentraLogo.png"

export default function App() {
  const [loggedInRole, setLoggedInRole] = useState(null);
  const [loggedInAppId, setLoggedInAppId] = useState(null);
  const [baseUserData, setBaseUserData] = useState(null);
  const [academicianExtra, setAcademicianExtra] = useState(null);
  const [studentView, setStudentView] = useState("dashboard");
  const [academicianView, setAcademicianView] = useState("dashboard");
  const [companyView, setCompanyView] = useState("dashboard");
  const [adminView, setAdminView] = useState("dashboard");
  const [institutionView, setInstitutionView] = useState("dashboard");
  const [checkingSession, setCheckingSession] = useState(true);

  const loggedInUser = baseUserData
    ? { ...baseUserData, ...(academicianExtra || {}) }
    : null;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const savedAppId = localStorage.getItem("appId");
      const savedRole = localStorage.getItem("role");

      if (!firebaseUser || !savedAppId || !savedRole) {
        setLoggedInRole(null);
        setLoggedInAppId(null);
        setCheckingSession(false);
        return;
      }
      setLoggedInRole(savedRole);
      setLoggedInAppId(savedAppId);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!loggedInAppId) {
      setBaseUserData(null);
      setCheckingSession(false);
      return;
    }

    const unsubscribe = onValue(
      ref(db, `users/${loggedInAppId}`),
      (snapshot) => {
        setBaseUserData(snapshot.exists() ? snapshot.val() : null);
        setCheckingSession(false);
      },
      (error) => {
        console.error("User data listener error:", error);
        setCheckingSession(false);
      }
    );

    return () => unsubscribe();
  }, [loggedInAppId]);

  useEffect(() => {
    if (!loggedInAppId || loggedInRole !== "academician") {
      setAcademicianExtra(null);
      return;
    }

    const unsubscribe = onValue(
      ref(db, `academicians/${loggedInAppId}`),
      (snapshot) => {
        setAcademicianExtra(snapshot.exists() ? snapshot.val() : null);
      },
      (error) => {
        console.error("Academician data listener error:", error);
      }
    );

    return () => unsubscribe();
  }, [loggedInAppId, loggedInRole]);

  const handleLoginSuccess = (role, userData) => {
    const appId = userData?.appId || null;

    setLoggedInRole(role);
    setLoggedInAppId(appId);

    if (appId) {
      localStorage.setItem("appId", appId);
      localStorage.setItem("role", role);
    }

    setStudentView("dashboard");
    setAcademicianView("dashboard");
    setCompanyView("dashboard");
    setInstitutionView("dashboard");
  };

  const handleLogout = () => {
    setLoggedInRole(null);
    setLoggedInAppId(null);
    setBaseUserData(null);
    setAcademicianExtra(null);
    setStudentView("dashboard");
    setAcademicianView("dashboard");
    setCompanyView("dashboard");
    setInstitutionView("dashboard");

    localStorage.removeItem("appId");
    localStorage.removeItem("role");
  };

  const handleViewProfile = () => {
    if (loggedInRole === "student") {
      setStudentView("profile");
    }

    if (loggedInRole === "academician") {
      setAcademicianView("profile");
    }

    if (loggedInRole === "company") {
      setCompanyView("profile");
    }
  };

  const handleHome = () => {
    if (loggedInRole === "student") {
      setStudentView("dashboard");
    }

    if (loggedInRole === "academician") {
      setAcademicianView("dashboard");
    }

    if (loggedInRole === "company") {
      setCompanyView("dashboard");
    }

    if (loggedInRole === "institution") {
      setInstitutionView("dashboard");
    }
  };

  const handleViewApplications = () => {
    if (loggedInRole !== "student") return;
    setStudentView("dashboard");
    setTimeout(() => {
      document.getElementById("applications-section")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  if (checkingSession) return null;

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <img style={{height:"60px",width:"140px"}} src={logoImg} alt="errorLogo" />
        </div>

        {loggedInRole && (
          <div className="navbar-links">
            <button
              className="nav-link"
              onClick={handleHome}
            >
              Home
            </button>

            {loggedInRole === "student" && (
              <>
                <button
                  className={`nav-link ${studentView === "internships" ? "active" : ""}`}
                  onClick={() => setStudentView("internships")}
                >
                  Internships
                </button>

                <button
                  className={`nav-link ${studentView === "jobs" ? "active" : ""}`}
                  onClick={() => setStudentView("jobs")}
                >
                  Jobs
                </button>

                <button
                  className={`nav-link ${studentView === "courses" ? "active" : ""}`}
                  onClick={() => setStudentView("courses")}
                >
                  Courses
                </button>
              </>
            )}

            {loggedInRole === "academician" && (
              <>
                <button
                  className={`nav-link ${academicianView === "facultyInternship" ? "active" : ""}`}
                  onClick={() => setAcademicianView("facultyInternship")}
                >
                  Faculty Internships
                </button>

                <button
                  className={`nav-link ${academicianView === "training" ? "active" : ""}`}
                  onClick={() => setAcademicianView("training")}
                >
                  Industrial Training
                </button>

                <button
                  className={`nav-link ${academicianView === "fdp" ? "active" : ""}`}
                  onClick={() => setAcademicianView("fdp")}
                >
                  FDPs
                </button>

                <button
                  className={`nav-link ${academicianView === "consultancy" ? "active" : ""}`}
                  onClick={() => setAcademicianView("consultancy")}
                >
                  Consultancy
                </button>

                <button
                  className={`nav-link ${academicianView === "research" ? "active" : ""}`}
                  onClick={() => setAcademicianView("research")}
                >
                  Research
                </button>

                <button
                  className={`nav-link ${academicianView === "workshops" ? "active" : ""}`}
                  onClick={() => setAcademicianView("workshops")}
                >
                  Workshops
                </button>

                <button
                  className={`nav-link ${academicianView === "collaboration" ? "active" : ""}`}
                  onClick={() => setAcademicianView("collaboration")}
                >
                  Collaboration
                </button>
              </>
            )}

            {loggedInRole === "institution" && (
              <>
                <button className={`nav-link ${institutionView === "dashboard" ? "active" : ""}`} onClick={() => setInstitutionView("dashboard")}>
                  Dashboard
                </button>
                <button className={`nav-link ${institutionView === "students" ? "active" : ""}`} onClick={() => setInstitutionView("students")}>
                  Students
                </button>
                <button className={`nav-link ${institutionView === "academicians" ? "active" : ""}`} onClick={() => setInstitutionView("academicians")}>
                  Academicians
                </button>
                <button className={`nav-link ${institutionView === "analytics" ? "active" : ""}`} onClick={() => setInstitutionView("analytics")}>
                  Monitoring
                </button>
              </>
            )}

            {loggedInRole === "admin" && (
              <>
                <button className={`nav-link ${adminView === "dashboard" ? "active" : ""}`} onClick={() => setAdminView("dashboard")}>
                  Dashboard
                </button>
                <button className={`nav-link ${adminView === "students" ? "active" : ""}`} onClick={() => setAdminView("students")}>
                  Students
                </button>
                <button className={`nav-link ${adminView === "academicians" ? "active" : ""}`} onClick={() => setAdminView("academicians")}>
                  Academicians
                </button>
                <button className={`nav-link ${adminView === "institutions" ? "active" : ""}`} onClick={() => setAdminView("institutions")}>
                  Institutions
                </button>
              </>
            )}

            {loggedInRole === "company" && (
              <>
                <button
                  className={`nav-link ${companyView === "job" ? "active" : ""}`}
                  onClick={() => setCompanyView("job")}
                >
                  Job
                </button>

                <button
                  className={`nav-link ${companyView === "internship" ? "active" : ""}`}
                  onClick={() => setCompanyView("internship")}
                >
                  Internship
                </button>

                <button
                  className={`nav-link ${companyView === "course" ? "active" : ""}`}
                  onClick={() => setCompanyView("course")}
                >
                  Course
                </button>

                <button className="nav-link nav-link-disabled" disabled title="Coming soon">
                  Collaboration
                </button>
              </>
            )}
          </div>
        )}

        <div className="navbar-right">
          {loggedInRole && (
            <button className="navbar-bell" aria-label="Notifications">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4b5563"
                strokeWidth="1.8"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.7 21a2 2 0 0 1-3.4 0" />
              </svg>
            </button>
          )}

          <AuthPanel
            loggedInRole={loggedInRole}
            loggedInUser={loggedInUser}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            onViewProfile={handleViewProfile}
            onViewApplications={handleViewApplications}
          />
        </div>
      </nav>

      <main className="main-content">
        {!loggedInRole && <AppBodyContents />}

        {loggedInRole === "student" && (
          <StudentDashboard
            studentData={loggedInUser}
            view={studentView}
            onViewChange={setStudentView}
          />
        )}

        {loggedInRole === "academician" && (
          <AcademicianDashboard
            academicianData={loggedInUser}
            view={academicianView}
            onViewChange={setAcademicianView}
          />
        )}

        {loggedInRole === "company" && (
          <CompanyDashboard
            companyData={loggedInUser}
            view={companyView}
            onViewChange={setCompanyView}
          />
        )}

        {loggedInRole === "admin" && (
          <AdminDashboard
            adminData={loggedInUser}
            view={adminView}
            onViewChange={setAdminView}
          />
        )}

        {loggedInRole === "institution" && (
          <InstitutionDashboard
            institutionData={loggedInUser}
            view={institutionView}
            onViewChange={setInstitutionView}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-title"><img style={{height:"60px",width:"140px"}} src={logoImg} alt="errorLogo" /></div>
            <p>
              Connecting students, academicians and industry through skill
              development, internships and placements.
            </p>
          </div>

          <div className="footer-column">
            <h4>Platform</h4>
            <ul>
              <li>Skill Development</li>
              <li>Internships</li>
              <li>Placements</li>
              <li>Digital Portfolios</li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>For</h4>
            <ul>
              <li>Students</li>
              <li>Academicians</li>
              <li>Industry Partners</li>
              <li>Institutions</li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <ul>
              <li>About Us</li>
              <li>Contact Us</li>
              <li>Help Us</li>
              <li>Privacy Policy</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Talentra. All rights reserved.
          </span>

          <span className="footer-tagline">
            Smart India Hackathon Initiative
          </span>
        </div>
      </footer>
    </div>
  );
}