import { useState } from "react";
import { createUserWithEmailAndPassword, deleteUser, updateProfile } from "firebase/auth";
import { get, ref, remove, runTransaction, set } from "firebase/database";
import { auth, db } from "../firebase";
import "./Login.css";

export default function InstitutionRegister({ onLogin }) {
  const [form, setForm] = useState({
    name: "", institutionCode: "", username: "", email: "", contact: "", address: "", verificationType: "", verificationReference: "", password: "",
  });
  const [loading, setLoading] = useState(false);
  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleRegister = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]));
    if (Object.values(values).some((value) => !value)) return alert("Please fill all institution fields.");
    if (!values.email.includes("@")) return alert("Please enter a valid official email.");
    if (values.password.length < 6) return alert("Password must contain at least 6 characters.");
    if (/[.#$[\]]/.test(values.username)) return alert("Username cannot contain . # $ [ or ].");

    let createdUser = null;
    let appId = null;
    try {
      setLoading(true);
      const usernameKey = values.username.toLowerCase();
      const existing = await get(ref(db, `institutionUsernames/${usernameKey}`));
      if (existing.exists()) throw new Error("Institution username already exists.");

      const credential = await createUserWithEmailAndPassword(auth, values.email.toLowerCase(), values.password);
      createdUser = credential.user;
      await updateProfile(createdUser, { displayName: values.name });

      const counter = await runTransaction(ref(db, "counters/institution"), (value) => (value || 0) + 1);
      appId = `INS${String(counter.snapshot.val()).padStart(5, "0")}`;
      const institution = {
        appId, institutionCode: values.institutionCode, name: values.name, username: usernameKey, email: values.email.toLowerCase(),
        contact: values.contact, address: values.address, verificationType: values.verificationType,
        verificationReference: values.verificationReference, verificationStatus: "pending", role: "institution", createdAt: Date.now(), uid: createdUser.uid,
      };
      await set(ref(db, `institutions/${appId}`), institution);
      await set(ref(db, `institutionUsernames/${usernameKey}`), { appId });
      await set(ref(db, `users/${appId}`), institution);
      alert(`Institution registered successfully.\n\nInstitution ID: ${appId}\nVerification status: Pending\n\nAn administrator must approve the institution before its uploaded records can authorize student/academician registration.`);
      onLogin();
    } catch (error) {
      console.error("Institution registration error:", error);
      if (appId) {
        await Promise.allSettled([remove(ref(db, `institutions/${appId}`)), remove(ref(db, `users/${appId}`))]);
      }
      if (createdUser) {
        try { await deleteUser(createdUser); } catch (_) {}
      }
      alert(error.message || "Institution registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    ["name", "Institution Name", "Official university / college name"],
    ["institutionCode", "University / College ID", "Official institution ID"],
    ["username", "Portal Username", "Create an institution username"],
    ["email", "Official Email", "Official institutional email"],
    ["contact", "Contact Details", "Phone / official contact"],
    ["address", "Address", "Institution address"],
    ["verificationType", "Verification Document Type", "NAAC / UGC / AICTE / other"],
    ["verificationReference", "Verification Reference", "Certificate / registration number or document reference"],
  ];

  return (
    <div className="auth-content">
      <div className="auth-heading"><h2>University / College Registration</h2><p>Register your institution for the institutional portal</p></div>
      <form onSubmit={handleRegister}>
        {fields.map(([field, label, placeholder]) => <div className="form-group" key={field}><label>{label}</label><input value={form[field]} onChange={(e) => update(field, e.target.value)} placeholder={placeholder} disabled={loading} /></div>)}
        <div className="form-group"><label>Password</label><input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Create a password" disabled={loading} /></div>
        <button className="login-submit" disabled={loading}>{loading ? "Registering..." : "Register Institution"}</button>
      </form>
      <div className="auth-footer"><span>Already registered?</span><button type="button" className="auth-link" onClick={onLogin}>Login</button></div>
    </div>
  );
}
