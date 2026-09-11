import { useState, useRef } from "react";
import { ref, update } from "firebase/database";
import { db } from "../../firebase";
import "./CompanyProfileStyle.css";

const CLOUD_NAME = "w79nqllf";
const UPLOAD_PRESET = "DocsUploadAPI";

async function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
    { method: "POST", body: formData },
  );

  if (!res.ok) throw new Error("Cloudinary upload failed");
  const data = await res.json();
  return data.secure_url;
}

// Mirrors StudentProfile.jsx: read-only summary up top, a logo/avatar
// upload, an editable-details form below, saved with the same
// users/{appId} + <role-collection>/{appId} dual-write pattern.
export default function CompanyProfile({ companyData, onBack }) {
  const [industry, setIndustry] = useState(companyData?.industry || "");
  const [companySize, setCompanySize] = useState(companyData?.companySize || "");
  const [website, setWebsite] = useState(companyData?.website || "");
  const [headquarters, setHeadquarters] = useState(companyData?.headquarters || "");
  const [about, setAbout] = useState(companyData?.about || "");

  const [docFile, setDocFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(companyData?.photoUrl || "");
  const logoInputRef = useRef(null);

  const [saving, setSaving] = useState(false);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!companyData?.appId) {
      alert("Profile data unavailable. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const updatedFields = {
        industry: industry.trim(),
        companySize: companySize.trim(),
        website: website.trim(),
        headquarters: headquarters.trim(),
        about: about.trim(),
      };

      const uploadErrors = [];

      if (logoFile) {
        try {
          updatedFields.photoUrl = await uploadToCloudinary(logoFile);
        } catch {
          uploadErrors.push("company logo");
        }
      }

      if (docFile) {
        try {
          updatedFields.verificationDocUrl = await uploadToCloudinary(docFile);
        } catch {
          uploadErrors.push("verification document");
        }
      }

      // Keep users/{appId} and companies/{appId} in sync, same dual-write
      // pattern StudentProfile uses for users/{appId} + students/{appId}.
      await update(ref(db, `users/${companyData.appId}`), updatedFields);
      await update(ref(db, `companies/${companyData.appId}`), updatedFields);

      if (updatedFields.photoUrl) setLogoPreview(updatedFields.photoUrl);
      setDocFile(null);
      setLogoFile(null);

      if (uploadErrors.length) {
        alert(
          `Profile saved, but failed to upload: ${uploadErrors.join(", ")}. Please try again.`,
        );
      } else {
        alert("Company profile updated successfully.");
      }
    } catch (error) {
      console.error("Company Profile Update Error:", error);
      alert(
        `Failed to update profile\n\nCode: ${error.code || "Unknown"}\nMessage: ${error.message || "Unknown error"}`,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="co-profile">
      <div className="co-profile-header">
        <button className="co-back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <h1>Company Profile</h1>
      </div>

      <section className="co-profile-summary">
        <div className="co-avatar-wrap">
          <div
            className="co-avatar"
            onClick={() => !saving && logoInputRef.current?.click()}
          >
            {logoPreview ? (
              <img src={logoPreview} alt="Company logo" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="#9aa9ba" strokeWidth="1.8">
                <path d="M4 21V6a1 1 0 0 1 1-1h6v16" strokeLinejoin="round" />
                <path d="M11 21V10a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v11" strokeLinejoin="round" />
                <path d="M7.5 9h.01M7.5 12h.01M7.5 15h.01M15.5 13h.01M15.5 16h.01" strokeLinecap="round" />
              </svg>
            )}
          </div>
          <button
            type="button"
            className="co-avatar-add-btn"
            onClick={() => logoInputRef.current?.click()}
            disabled={saving}
          >
            +
          </button>
          <input
            type="file"
            accept="image/*"
            ref={logoInputRef}
            onChange={handleLogoChange}
            hidden
          />
        </div>

        <div className="co-summary-grid">
          <div className="co-summary-item">
            <span className="co-summary-label">Application ID</span>
            <span className="co-summary-value">{companyData?.appId || "—"}</span>
          </div>
          <div className="co-summary-item">
            <span className="co-summary-label">Company Name</span>
            <span className="co-summary-value">{companyData?.name || "—"}</span>
          </div>
          <div className="co-summary-item">
            <span className="co-summary-label">Username</span>
            <span className="co-summary-value">{companyData?.username || "—"}</span>
          </div>
          <div className="co-summary-item">
            <span className="co-summary-label">Email</span>
            <span className="co-summary-value">{companyData?.email || "—"}</span>
          </div>
        </div>
      </section>

      <form className="co-profile-edit-form" onSubmit={handleSave}>
        <h2>Edit Details</h2>

        <div className="co-profile-form-grid">
          <div className="co-form-group">
            <label>Industry</label>
            <input
              type="text"
              placeholder="e.g. Information Technology"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="co-form-group">
            <label>Company Size</label>
            <select
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              disabled={saving}
            >
              <option value="">Select</option>
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="201-500">201-500 employees</option>
              <option value="500+">500+ employees</option>
            </select>
          </div>

          <div className="co-form-group">
            <label>Website</label>
            <input
              type="text"
              placeholder="https://yourcompany.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="co-form-group">
            <label>Headquarters</label>
            <input
              type="text"
              placeholder="e.g. Kolkata, India"
              value={headquarters}
              onChange={(e) => setHeadquarters(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="co-form-group co-full-width">
            <label>About the Company</label>
            <textarea
              rows={4}
              placeholder="Tell students and academicians about your company..."
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="co-form-group co-full-width">
            <label>Verification Document (optional)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.png"
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              disabled={saving}
            />
            {docFile && <span className="co-field-hint">{docFile.name}</span>}
          </div>
        </div>

        <button className="co-profile-save-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
