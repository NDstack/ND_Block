import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import Login from "./Login&Register/Login";
import Register from "./Login&Register/Register";
import InstitutionLogin from "./Login&Register/InstitutionLogin";
import InstitutionRegister from "./Login&Register/InstitutionRegister";

export default function AuthPanel({
  loggedInRole,
  loggedInUser,
  onLoginSuccess,
  onLogout,
  onViewProfile,
  onViewApplications,
}) {
  const [role, setRole] = useState(null);
  const [page, setPage] = useState("login");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const selectRole = (selectedRole) => {
    setRole(selectedRole);
    setMenuOpen(false);
    if (selectedRole === "admin" || selectedRole === "institution") {
      setPage("login");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onLogout();
      setRole(null);
      setPage("login");
      setMenuOpen(false);
      setAccountMenuOpen(false);
    } catch (error) {
      console.error("Logout Error:", error);
      alert("Logout failed. Please try again.");
    }
  };

  if (loggedInRole) {
    return (
      <div className="navbar-account">
        <button
          className="navbar-avatar-btn"
          onClick={() => setAccountMenuOpen((prev) => !prev)}
        >
          <span className="navbar-avatar">
            {loggedInUser?.photoUrl ? (
              <img src={loggedInUser.photoUrl} alt="Profile" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8">
                <circle cx="12" cy="8" r="3.2" />
                <path d="M5 20c0-3.5 3.5-6 7-6s7 2.5 7 6" strokeLinecap="round" />
              </svg>
            )}
          </span>
          <span className="navbar-username">{loggedInUser?.name || "Account"}</span>
          <svg className="navbar-chevron" viewBox="0 0 24 24" width="14" height="14">
            <path
              d="M6 9l6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {accountMenuOpen && (
          <div className="navbar-account-menu">
            <div className="navbar-account-info">
              <strong>{loggedInUser?.name}</strong>
              <span>{loggedInUser?.email}</span>
            </div>

            <button
              className="menu-item"
              onClick={() => {
                onViewApplications?.();
                setAccountMenuOpen(false);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="1.8">
                <rect x="3" y="7" width="18" height="12" rx="2" />
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              My Applications
            </button>

            <button className="menu-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="1.6">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a7.97 7.97 0 0 0 .1-3l2-1.5-2-3.5-2.4.6a8 8 0 0 0-2.6-1.5L14 3h-4l-.5 2.4a8 8 0 0 0-2.6 1.5l-2.4-.6-2 3.5L4.5 12a7.97 7.97 0 0 0 .1 3l-2 1.5 2 3.5 2.4-.6a8 8 0 0 0 2.6 1.5L10 21h4l.5-2.4a8 8 0 0 0 2.6-1.5l2.4.6 2-3.5z" />
              </svg>
              Preferences
            </button>

            <button className="menu-item menu-item-gold">
              <svg viewBox="0 0 24 24" fill="#d97706" stroke="none">
                <path d="M4 18h16l-1-9-4 3-3-6-3 6-4-3z" />
              </svg>
              Subscription
            </button>

            <div className="menu-divider" />

            <div className="menu-more-label">
              More
              <svg viewBox="0 0 24 24" width="12" height="12">
                <path
                  d="M6 9l6 6 6-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <button
              className="menu-item"
              onClick={() => {
                onViewProfile();
                setAccountMenuOpen(false);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="1.8">
                <circle cx="12" cy="8" r="3.2" />
                <path d="M5 20c0-3.5 3.5-6 7-6s7 2.5 7 6" strokeLinecap="round" />
              </svg>
              Manage Account
            </button>

            <button className="menu-item menu-item-red" onClick={handleLogout}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="1.8">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
              </svg>
              Logout
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="login-menu-wrapper">
        <button
          className={`login-toggle-btn ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span>Login</span>
          <svg
            className="login-toggle-icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
          >
            <path
              d="M6 9l6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={`role-dropdown ${menuOpen ? "show" : ""}`}>
          <button className="nav-role-btn" onClick={() => selectRole("student")}>
            Student
          </button>
          <button className="nav-role-btn" onClick={() => selectRole("academician")}>
            Academician
          </button>
          <button className="nav-role-btn" onClick={() => selectRole("company")}>
            Company
          </button>
          <button className="nav-role-btn" onClick={() => selectRole("institution")}>
            University / College
          </button>
          <button className="nav-role-btn" onClick={() => selectRole("admin")}>
            Admin
          </button>
        </div>
      </div>

      {role && (
        <div className="auth-overlay" onClick={() => setRole(null)}>
          <div className="auth-card" onClick={(e) => e.stopPropagation()}>
            {page === "login" && role === "institution" && (
              <InstitutionLogin
                onRegister={() => setPage("register")}
                onLoginSuccess={(r, userData) => {
                  setRole(null);
                  onLoginSuccess(r, userData);
                }}
              />
            )}

            {page === "login" && role !== "institution" && (
              <Login
                role={role}
                onRegister={() => setPage("register")}
                onLoginSuccess={(r, userData) => {
                  setRole(null);
                  onLoginSuccess(r, userData);
                }}
              />
            )}

            {page === "register" && role === "institution" && (
              <InstitutionRegister onLogin={() => setPage("login")} />
            )}

            {page === "register" && role !== "admin" && role !== "institution" && (
              <Register role={role} onLogin={() => setPage("login")} />
            )}
          </div>
        </div>
      )}
    </>
  );
}
