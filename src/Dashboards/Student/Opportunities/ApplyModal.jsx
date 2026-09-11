import { useState } from "react";
import { submitApplication } from "./opportunityService";

function skillsToText(skills) {
  if (Array.isArray(skills)) return skills.join(", ");
  return skills || "";
}

export default function ApplyModal({ opportunity, studentData, skillScores, onClose, onSubmitted }) {
  const personal = studentData?.cv?.personal || {};

  const [name, setName] = useState(personal.name || studentData?.name || "");
  const [email, setEmail] = useState(personal.email || studentData?.email || "");
  const [phone, setPhone] = useState(personal.phone || "");
  const [skills, setSkills] = useState(skillsToText(studentData?.skills));
  const [resume, setResume] = useState(studentData?.resumeUrl || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await submitApplication({
        opportunity,
        studentData,
        formValues: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          skills: skills.trim(),
          resume: resume.trim(),
        },
        skillScores,
      });
      onSubmitted();
    } catch (err) {
      console.error("Apply Error:", err);
      setError(
        `Could not submit your application.\nCode: ${err.code || "Database Error"}\nMessage: ${err.message || "Unknown error"}`
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="sopp-overlay" onClick={onClose}>
      <div className="sopp-card" onClick={(e) => e.stopPropagation()}>
        <button className="sopp-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="sopp-heading">
          <h2>Apply — {opportunity.title}</h2>
          <p>This is pulled from your profile and CV. Edit anything before you submit.</p>
        </div>

        {skillScores && Object.keys(skillScores).length > 0 && (
          <div className="sopp-skill-scores">
            <span className="sopp-skill-scores-label">Your verified skill scores with this company:</span>
            <div className="sopp-skill-scores-row">
              {Object.entries(skillScores).map(([skill, score]) => (
                <span
                  key={skill}
                  className={`sopp-skill-score-chip ${score.passed ? "sopp-skill-score-pass" : "sopp-skill-score-fail"}`}
                >
                  {skill}: {score.percent}%
                </span>
              ))}
            </div>
          </div>
        )}

        {!resume && (
          <div className="sopp-warning">
            No resume found on your profile yet. You can still apply, or add one from your
            Profile page first.
          </div>
        )}

        <div className="sopp-form">
          <div className="sopp-field">
            <label>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} disabled={submitting} />
          </div>
          <div className="sopp-field">
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} disabled={submitting} />
          </div>
          <div className="sopp-field">
            <label>Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              disabled={submitting}
            />
          </div>
          <div className="sopp-field">
            <label>Skills</label>
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Comma separated"
              disabled={submitting}
            />
          </div>
          <div className="sopp-field">
            <label>Resume / CV link</label>
            <input
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Link to your resume"
              disabled={submitting}
            />
          </div>
        </div>

        {error && <div className="sopp-error">{error}</div>}

        <div className="sopp-actions">
          <button className="sopp-btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button className="sopp-btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting..." : "Proceed to Apply"}
          </button>
        </div>
      </div>
    </div>
  );
}
