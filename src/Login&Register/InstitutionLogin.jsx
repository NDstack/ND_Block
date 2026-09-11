import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { get, ref } from "firebase/database";
import { auth, db } from "../firebase";
import "./Login.css";

export default function InstitutionLogin({ onRegister, onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!username.trim() || !password) return alert("Please enter both username and password.");
    setLoading(true);
    try {
      const normalized = username.trim().toLowerCase();
      const usernameSnapshot = await get(ref(db, `institutionUsernames/${normalized}`));
      if (!usernameSnapshot.exists()) throw new Error("Institution username not found.");
      const institutionId = usernameSnapshot.val().appId;
      const institutionSnapshot = await get(ref(db, `institutions/${institutionId}`));
      if (!institutionSnapshot.exists()) throw new Error("Institution record not found.");
      const institution = institutionSnapshot.val();
      await signInWithEmailAndPassword(auth, institution.email, password);
      onLoginSuccess("institution", { ...institution, appId: institutionId, role: "institution" });
    } catch (error) {
      console.error("Institution login error:", error);
      alert(error.message || "Institution login failed.");
    } finally {
      setLoading(false);
      setPassword("");
    }
  };

  return (
    <div className="auth-content">
      <div className="auth-heading"><h2>University / College Login</h2><p>Sign in to your institutional portal</p></div>
      <form onSubmit={handleLogin}>
        <div className="form-group"><label>Username</label><input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Institution username" disabled={loading} /></div>
        <div className="form-group"><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" disabled={loading} /></div>
        <button className="login-submit" disabled={loading}>{loading ? "Authenticating..." : "Login"}</button>
      </form>
      <div className="auth-footer"><span>Institution not registered?</span><button type="button" className="auth-link" onClick={onRegister}>Register institution</button></div>
    </div>
  );
}
