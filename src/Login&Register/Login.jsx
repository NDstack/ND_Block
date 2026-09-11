import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ref, get } from "firebase/database";
import { auth, db } from "../firebase";
import "./Login.css";

export default function Login({ role, onRegister, onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      alert("Please enter both username and password.");
      return;
    }

    setLoading(true);

    try {
      // 1. ADMIN LOGIN
      if (role === "admin") {
        // Admin Details
        const adminEmail = "niloydebnath710@gmail.com";
        const adminUsername = "admin";

        if (username.trim().toLowerCase() !== adminUsername) {
          alert("Invalid admin username.");
          setLoading(false);
          return;
        }

        await signInWithEmailAndPassword(auth, adminEmail, password);
        alert("Admin login successful!");
        onLoginSuccess(role, {
          appId: null,
          username: adminUsername,
          name: "Administrator",
          email: adminEmail,
          role: "admin",
        });
        return;
      }

      // 2. USER LOGIN (Student / Academician / Company)
      const normalizedUsername = username.trim().toLowerCase();

      // Look up Application ID by username
      const usernameRef = ref(db, `usernames/${normalizedUsername}`);
      const usernameSnapshot = await get(usernameRef);

      if (!usernameSnapshot.exists()) {
        alert("Username not found.");
        setLoading(false);
        return;
      }

      const appId = usernameSnapshot.val().appId;

      // Fetch user profile
      const userRef = ref(db, `users/${appId}`);
      const userSnapshot = await get(userRef);

      if (!userSnapshot.exists()) {
        alert("User record not found.");
        setLoading(false);
        return;
      }

      const userData = userSnapshot.val();
      const databaseRole = String(userData.role || "").trim().toLowerCase();
      const selectedRole = String(role || "").trim().toLowerCase();

      if (databaseRole !== selectedRole) {
        alert(`This account belongs to ${userData.role}, not ${role}.`);
        setLoading(false);
        return;
      }

      // Sign in with Firebase Auth
      await signInWithEmailAndPassword(auth, userData.email, password);

      alert(`Welcome ${userData.name}!\nID: ${userData.appId}\nRole: ${userData.role}`);
      onLoginSuccess(role, userData);
    } catch (error) {
      console.error("Login Error:", error);
      alert(
        `Login failed\n\nCode: ${error.code || "Database/Auth Error"}\nMessage: ${error.message || "Permission denied or network issue"}`
      );
    } finally {
      setLoading(false);
      setUsername("");
      setPassword("");
    }
  };

  return (
    <div className="auth-content">
      <div className="auth-heading">
        <h2>
          {role === "admin"
            ? "Admin Login"
            : `${role.charAt(0).toUpperCase() + role.slice(1)} Login`}
        </h2>
        <p>Sign in to access your portal</p>
      </div>

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <button className="login-submit" type="submit" disabled={loading}>
          {loading ? "Authenticating..." : "Login"}
        </button>
      </form>

      {role !== "admin" && (
        <div className="auth-footer">
          <span>New to the portal?</span>
          <button
            type="button"
            className="auth-link"
            onClick={onRegister}
            disabled={loading}
          >
            Create an account
          </button>
        </div>
      )}
    </div>
  );
}