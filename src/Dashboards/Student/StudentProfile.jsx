import { useState, useRef, useEffect } from "react";
import { ref, update } from "firebase/database";
import { db } from "../../firebase";
import { listenToCompanySkillAttempts } from "./Opportunities/companySkillService";
import "./StudentProfileStyle.css";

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

export default function StudentProfile({ studentData, onBack, onOpenCV }) {
  const [department, setDepartment] = useState(studentData?.department || "");
  const [college, setCollege] = useState(studentData?.college || "");
  const [university, setUniversity] = useState(studentData?.university || "");
  const [gender, setGender] = useState(studentData?.gender || "");
  const [skills, setSkills] = useState(
    Array.isArray(studentData?.skills)
      ? studentData.skills.join(", ")
      : studentData?.skills || "",
  );

  const [resumeFile, setResumeFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(studentData?.photoUrl || "");
  const photoInputRef = useRef(null);

  const [saving, setSaving] = useState(false);

  // Read-only: every skill-assessment score this student has earned across
  // all companies, from the Skill Assessment section on the dashboard.
  const [companySkillAttempts, setCompanySkillAttempts] = useState({});
  useEffect(() => {
    const unsubscribe = listenToCompanySkillAttempts(studentData?.appId, setCompanySkillAttempts);
    return () => unsubscribe();
  }, [studentData?.appId]);

  const skillScoreRows = Object.entries(companySkillAttempts).flatMap(([, skillsForCompany]) =>
    Object.values(skillsForCompany)
  );

  const hasCV = Boolean(studentData?.cv?.personal?.name || studentData?.cv?.summary);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!studentData?.appId) {
      alert("Profile data unavailable. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      // Stored as a lowercase array so it can be matched directly against
      // the lowercase skills array companies now provide when posting an
      // opportunity (see PostOpportunityWizard's "skills" field).
      const skillsArray = skills
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s.length > 0);

      const updatedFields = {
        department: department.trim(),
        college: college.trim(),
        university: university.trim(),
        gender: gender,
        skills: skillsArray,
      };

      const uploadErrors = [];

      if (photoFile) {
        try {
          updatedFields.photoUrl = await uploadToCloudinary(photoFile);
        } catch {
          uploadErrors.push("profile photo");
        }
      }

      if (resumeFile) {
        try {
          updatedFields.resumeUrl = await uploadToCloudinary(resumeFile);
        } catch {
          uploadErrors.push("resume");
        }
      }

      // Keep users/{appId} and students/{appId} in sync,
      // same dual-write pattern used during registration.
      await update(ref(db, `users/${studentData.appId}`), updatedFields);
      await update(ref(db, `students/${studentData.appId}`), updatedFields);

      if (updatedFields.photoUrl) setPhotoPreview(updatedFields.photoUrl);
      setResumeFile(null);
      setPhotoFile(null);

      if (uploadErrors.length) {
        alert(
          `Profile saved, but failed to upload: ${uploadErrors.join(", ")}. Please try again.`,
        );
      } else {
        alert("Profile updated successfully.");
      }
    } catch (error) {
      console.error("Profile Update Error:", error);
      alert(
        `Failed to update profile\n\nCode: ${error.code || "Unknown"}\nMessage: ${error.message || "Unknown error"}`,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="student-profile">
      <div className="profile-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <h1>Student Profile</h1>
      </div>

      <section className="profile-summary">
        <div className="profile-avatar-wrap">
          <div
            className="profile-avatar"
            onClick={() => !saving && photoInputRef.current?.click()}
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Profile" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="#9aa9ba" strokeWidth="1.8">
                <circle cx="12" cy="8" r="3.2" />
                <path d="M5 20c0-3.5 3.5-6 7-6s7 2.5 7 6" strokeLinecap="round" />
              </svg>
            )}
          </div>
          <button
            type="button"
            className="avatar-add-btn"
            onClick={() => photoInputRef.current?.click()}
            disabled={saving}
          >
            +
          </button>
          <input
            type="file"
            accept="image/*"
            ref={photoInputRef}
            onChange={handlePhotoChange}
            hidden
          />
        </div>

        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Application ID</span>
            <span className="summary-value">{studentData?.appId || "—"}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Name</span>
            <span className="summary-value">{studentData?.name || "—"}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Username</span>
            <span className="summary-value">{studentData?.username || "—"}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Email</span>
            <span className="summary-value">{studentData?.email || "—"}</span>
          </div>
        </div>
      </section>

      <section className="profile-cv-card">
        <div className="profile-cv-text">
          <h2>Curriculum Vitae</h2>
          <p>
            {hasCV
              ? "Your CV is saved to your profile. Open it to review or make changes."
              : "You haven't built a CV yet. Create one to share with employers."}
          </p>
        </div>
        <button type="button" className="profile-cv-btn" onClick={onOpenCV}>
          {hasCV ? "View / Edit CV" : "Create CV"}
        </button>
      </section>

      <section className="profile-skill-scores-card">
        <h2>Skill Assessment Scores</h2>
        <p className="field-hint">
          Read-only — earned by taking company skill assessments from the Skill Assessment section.
        </p>

        {skillScoreRows.length === 0 ? (
          <p className="field-hint">No skill assessments taken yet.</p>
        ) : (
          <div className="skill-score-list">
            {skillScoreRows.map((row) => (
              <div className="skill-score-row" key={`${row.companyId}-${row.skill}`}>
                <span className="skill-score-name">{row.skill}</span>
                <span className="skill-score-company">{row.companyName}</span>
                <span className={`skill-score-value ${row.passed ? "skill-score-pass" : "skill-score-fail"}`}>
                  {row.percent}%
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <form className="profile-edit-form" onSubmit={handleSave}>
        <h2>Edit Details</h2>

        <div className="profile-form-grid">
          <div className="form-group">
            <label>Department</label>
            <input
              type="text"
              placeholder="e.g. Computer Science"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="form-group">
            <label>College</label>
            <input
              type="text"
              placeholder="Enter your college name"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="form-group">
            <label>University</label>
            <input
              type="text"
              placeholder="Enter your university name"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              disabled={saving}
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label>Skills</label>
            <input
              type="text"
              placeholder="e.g. React, Python, Communication"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              disabled={saving}
            />
            <span className="field-hint">
              Separate multiple skills with commas.
            </span>
          </div>

          <div className="form-group full-width">
            <label>Resume / CV</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              disabled={saving}
            />
            {resumeFile && (
              <span className="field-hint">{resumeFile.name}</span>
            )}
          </div>
        </div>

        <button className="profile-save-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
