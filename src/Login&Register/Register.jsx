import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile, deleteUser } from "firebase/auth";
import { ref, set, get, runTransaction, remove } from "firebase/database";
import { auth, db } from "../firebase";
import { findVerifiedStudentRecord, findVerifiedAcademicianRecord, markInstitutionalRegistration } from "../utils/institutionVerification";

export default function Register({ role, onLogin }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [session, setSession] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (role === "admin") return alert("Admin registration is not available.");
    if (!name || !username || !email || !password) return alert("Please fill all fields");

    // Institutional verification must pass before an auth account is created.
    let institutionalRecord = null;
    if (role === "student") {
      if ((!studentId && !rollNumber) || !session) {
        return alert("Student registration requires Student ID or Roll Number and Session.");
      }
      const { match, foundButUnapproved } = await findVerifiedStudentRecord(studentId, rollNumber, session);
      if (!match) {
        return alert(
          foundButUnapproved
            ? "A matching student record was found, but that institution hasn't been approved by the admin yet. Please try again once it is approved."
            : "No matching student record was found. Double-check your Student ID/Roll Number and Session exactly as provided by your institution."
        );
      }
      institutionalRecord = match;
      if (institutionalRecord.registeredAppId) {
        return alert("This institutional student record is already linked to an account.");
      }
    } else if (role === "academician") {
      if (!facultyId) return alert("Academician registration requires Faculty ID.");
      const { match, foundButUnapproved } = await findVerifiedAcademicianRecord(facultyId);
      if (!match) {
        return alert(
          foundButUnapproved
            ? "A matching Faculty ID was found, but that institution hasn't been approved by the admin yet. Please try again once it is approved."
            : "No matching Faculty ID was found. Double-check it exactly as provided by your institution."
        );
      }
      institutionalRecord = match;
      if (institutionalRecord.registeredAppId) {
        return alert("This institutional faculty record is already linked to an account.");
      }
    }

    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    if (/[.#$[\]]/.test(cleanUsername)) return alert("Username cannot contain . # $ [ or ]");

    let createdUser = null;
    let appId = null;

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      createdUser = userCredential.user;

      const usernameSnapshot = await get(ref(db, `usernames/${cleanUsername}`));
      if (usernameSnapshot.exists()) {
        await deleteUser(createdUser);
        return alert("Username already exists. Please choose another username.");
      }

      const counterByRole = { student: ["counters/student", "SID"], academician: ["counters/academician", "ACD"], company: ["counters/company", "COM"] };
      const [counterPath, prefix] = counterByRole[role] || [];
      if (!counterPath) {
        await deleteUser(createdUser);
        return alert("Invalid role selected");
      }

      const transactionResult = await runTransaction(ref(db, counterPath), (value) => (value || 0) + 1);
      appId = prefix + String(transactionResult.snapshot.val()).padStart(5, "0");

      await updateProfile(createdUser, { displayName: cleanName });

      const userData = {
        appId,
        username: cleanUsername,
        name: cleanName,
        email: cleanEmail,
        role,
        ...(institutionalRecord ? {
          institutionId: institutionalRecord.institutionId,
          institutionName: institutionalRecord.institutionName || "",
          institutionVerified: true,
          institutionalRecordId: institutionalRecord.recordId,
          ...(role === "student" ? { studentId: institutionalRecord.studentId || studentId, rollNumber: institutionalRecord.rollNumber || rollNumber, session: institutionalRecord.session } : {}),
          ...(role === "academician" ? { facultyId: institutionalRecord.facultyId || facultyId } : {}),
        } : {}),
      };

      await set(ref(db, `users/${appId}`), userData);
      await set(ref(db, `usernames/${cleanUsername}`), { appId });

      if (role === "student") await set(ref(db, `students/${appId}`), userData);
      else if (role === "academician") await set(ref(db, `academicians/${appId}`), userData);
      else if (role === "company") await set(ref(db, `companies/${appId}`), userData);

      if (institutionalRecord) {
        await markInstitutionalRegistration({ type: role, institutionId: institutionalRecord.institutionId, recordId: institutionalRecord.recordId, appId });
      }

      alert(`Registration successful!\n\nYour ID: ${appId}\nUsername: ${cleanUsername}`);
      setName(""); setUsername(""); setEmail(""); setPassword("");
      setStudentId(""); setRollNumber(""); setSession(""); setFacultyId("");
      onLogin();
    } catch (error) {
      console.error("Registration Error:", error);
      if (createdUser) {
        try {
          if (appId) {
            await Promise.allSettled([
              remove(ref(db, `users/${appId}`)),
              remove(ref(db, `students/${appId}`)),
              remove(ref(db, `academicians/${appId}`)),
              remove(ref(db, `companies/${appId}`)),
            ]);
          }
          if (auth.currentUser) await deleteUser(auth.currentUser);
        } catch (cleanupError) {
          console.error("Cleanup Error:", cleanupError);
        }
      }
      alert(`Registration failed\n\nCode: ${error.code || "Unknown"}\nMessage: ${error.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-content">
      <div className="auth-heading">
        <h2>{role.charAt(0).toUpperCase() + role.slice(1)} Registration</h2>
        <p>Create your portal account</p>
      </div>

      <form onSubmit={handleRegister}>
        <div className="form-group"><label>Full Name</label><input type="text" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} disabled={loading} /></div>
        <div className="form-group"><label>Username</label><input type="text" placeholder="Create a username" value={username} onChange={(e) => setUsername(e.target.value)} disabled={loading} /></div>
        <div className="form-group"><label>Email</label><input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} /></div>

        {role === "student" && (
          <>
            <div className="form-group"><label>Student ID</label><input type="text" placeholder="Institutional Student ID" value={studentId} onChange={(e) => setStudentId(e.target.value)} disabled={loading} /></div>
            <div className="form-group"><label>Roll Number</label><input type="text" placeholder="Institutional Roll Number (if applicable)" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} disabled={loading} /></div>
            <div className="form-group"><label>Session</label><input type="text" placeholder="e.g. 2023-2027" value={session} onChange={(e) => setSession(e.target.value)} disabled={loading} /></div>
            <p style={{ fontSize: "12px", color: "#68798a", marginTop: "-8px" }}>Your Student ID/Roll Number and Session must exist in an approved institution's uploaded records.</p>
          </>
        )}

        {role === "academician" && (
          <>
            <div className="form-group"><label>Faculty ID</label><input type="text" placeholder="Institutional Faculty ID" value={facultyId} onChange={(e) => setFacultyId(e.target.value)} disabled={loading} /></div>
            <p style={{ fontSize: "12px", color: "#68798a", marginTop: "-8px" }}>Your Faculty ID must exist in an approved institution's uploaded records.</p>
          </>
        )}

        <div className="form-group"><label>Password</label><input type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} /></div>

        <button className="login-submit" type="submit" disabled={loading}>{loading ? "Creating Account..." : "Create Account"}</button>
      </form>

      <div className="auth-footer">
        <span>Already have an account?</span>
        <button type="button" className="auth-link" onClick={onLogin}>Login</button>
      </div>
    </div>
  );
}
