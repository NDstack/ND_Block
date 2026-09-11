import { useState, useEffect } from "react";
import { ref, get, update } from "firebase/database";
import { db } from "../../firebase";
import "./CVBuilderStyle.css";

const uid = () => Math.random().toString(36).slice(2, 10);

const defaultPersonal = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
};

const emptyExperience = () => ({
  id: uid(),
  role: "",
  company: "",
  start: "",
  end: "",
  description: "",
});

const emptyEducation = () => ({
  id: uid(),
  degree: "",
  school: "",
  start: "",
  end: "",
  details: "",
});

export default function CVBuilder({ studentData, onBack }) {
  const appId = studentData?.appId;

  const [personal, setPersonal] = useState(defaultPersonal);
  const [summary, setSummary] = useState("");
  const [experience, setExperience] = useState([emptyExperience()]);
  const [education, setEducation] = useState([emptyEducation()]);
  const [skills, setSkills] = useState([]);
  const [skillDraft, setSkillDraft] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [edit, setEdit] = useState(false);

  // Load any previously saved CV for this student
  useEffect(() => {
    let active = true;

    async function loadCV() {
      if (!appId) {
        setLoading(false);
        return;
      }

      try {
        const snapshot = await get(ref(db, `users/${appId}/cv`));

        if (active && snapshot.exists()) {
          const cv = snapshot.val();

          if (cv.personal) setPersonal({ ...defaultPersonal, ...cv.personal });
          if (cv.summary) setSummary(cv.summary);

          if (Array.isArray(cv.experience) && cv.experience.length) {
            setExperience(cv.experience.map((e) => ({ id: e.id || uid(), ...e })));
          }

          if (Array.isArray(cv.education) && cv.education.length) {
            setEducation(cv.education.map((e) => ({ id: e.id || uid(), ...e })));
          }

          if (Array.isArray(cv.skills)) setSkills(cv.skills);
          if (cv.updatedAt) setSavedAt(cv.updatedAt);
        }
      } catch (error) {
        console.error("CV Load Error:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCV();
    return () => {
      active = false;
    };
  }, [appId]);

  const markEdit = () => setEdit(true);

  const setP = (key) => (e) => {
    setPersonal((p) => ({ ...p, [key]: e.target.value }));
    markEdit();
  };

  const updateExp = (id, key, val) => {
    setExperience((list) => list.map((x) => (x.id === id ? { ...x, [key]: val } : x)));
    markEdit();
  };

  const updateEdu = (id, key, val) => {
    setEducation((list) => list.map((x) => (x.id === id ? { ...x, [key]: val } : x)));
    markEdit();
  };

  const addSkill = () => {
    const s = skillDraft.trim();
    if (s && !skills.includes(s)) {
      setSkills((k) => [...k, s]);
      markEdit();
    }
    setSkillDraft("");
  };

  const removeSkill = (s) => {
    setSkills((k) => k.filter((x) => x !== s));
    markEdit();
  };

  const handleSave = async () => {
    if (!appId) {
      alert("Profile data unavailable. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const cvData = {
        personal,
        summary,
        experience,
        education,
        skills,
        updatedAt: Date.now(),
      };

      await update(ref(db, `users/${appId}`), { cv: cvData });
      await update(ref(db, `students/${appId}`), { cv: cvData });

      setSavedAt(cvData.updatedAt);
      setEdit(false);
    } catch (error) {
      console.error("CV Save Error:", error);
      alert(
        `Failed to save your CV\n\nCode: ${error.code || "Unknown"}\nMessage: ${error.message || "Unknown error"}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const hasContent =
    personal.name || personal.title || summary || experience.some((e) => e.role || e.company);

  if (loading) {
    return (
      <div className="cvb-page">
        <div className="cvb-loading">Loading your CV…</div>
      </div>
    );
  }

  return (
    <div className="cvb-page">
      {/* header banner */}
      <div className="cvb-header">
        <button className="cvb-back-btn" onClick={onBack}>
          ← Back to Profile
        </button>
        <h1>Build Your CV</h1>
        <p>Fill in your details — your CV is saved to your student profile.</p>
      </div>

      <div className="cvb-layout">
        {/* Form */}
        <div>
          <section className="cvb-card">
            <div className="cvb-card-head">
              <h2>Personal details</h2>
            </div>
            <p className="cvb-card-subtitle">How employers will identify and reach you.</p>
            <div className="cvb-grid-2">
              <Field label="Full name">
                <input className="cvb-input" value={personal.name} onChange={setP("name")} placeholder="Ajay Roy" />
              </Field>
              <Field label="Professional title">
                <input className="cvb-input" value={personal.title} onChange={setP("title")} placeholder="Data Analyst" />
              </Field>
              <Field label="Email">
                <input className="cvb-input" value={personal.email} onChange={setP("email")} placeholder="ayesha@email.com" />
              </Field>
              <Field label="Phone">
                <input className="cvb-input" value={personal.phone} onChange={setP("phone")} placeholder="+91 98765 43210" />
              </Field>
              <Field label="Location">
                <input className="cvb-input" value={personal.location} onChange={setP("location")} placeholder="Kolkata, India" />
              </Field>
              <Field label="LinkedIn / Portfolio">
                <input className="cvb-input" value={personal.linkedin} onChange={setP("linkedin")} placeholder="linkedin.com/in/ayesha" />
              </Field>
            </div>
          </section>

          <section className="cvb-card">
            <div className="cvb-card-head">
              <h2>Summary</h2>
            </div>
            <p className="cvb-card-subtitle">A short pitch — two or three sentences about who you are.</p>
            <textarea
              className="cvb-textarea"
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                markEdit();
              }}
              placeholder="Final-year computer science student with hands-on experience in data pipelines and a passion for turning messy datasets into clear decisions."
            />
          </section>

          <section className="cvb-card">
            <div className="cvb-card-head">
              <h2>Experience</h2>
              <button
                className="cvb-btn-ghost"
                onClick={() => {
                  setExperience((l) => [...l, emptyExperience()]);
                  markEdit();
                }}
              >
                + Add role
              </button>
            </div>
            <p className="cvb-card-subtitle">Internships, jobs, or industry projects — most recent first.</p>

            {experience.map((exp) => (
              <div key={exp.id} className="cvb-entry">
                <div className="cvb-grid-2">
                  <Field label="Role">
                    <input
                      className="cvb-input"
                      value={exp.role}
                      onChange={(e) => updateExp(exp.id, "role", e.target.value)}
                      placeholder="Software Engineering Intern"
                    />
                  </Field>
                  <Field label="Company">
                    <input
                      className="cvb-input"
                      value={exp.company}
                      onChange={(e) => updateExp(exp.id, "company", e.target.value)}
                      placeholder="Northwind Analytics"
                    />
                  </Field>
                  <Field label="Start">
                    <input
                      className="cvb-input"
                      value={exp.start}
                      onChange={(e) => updateExp(exp.id, "start", e.target.value)}
                      placeholder="Jun 2025"
                    />
                  </Field>
                  <Field label="End">
                    <input
                      className="cvb-input"
                      value={exp.end}
                      onChange={(e) => updateExp(exp.id, "end", e.target.value)}
                      placeholder="Present"
                    />
                  </Field>
                  <Field label="What you did" span>
                    <textarea
                      className="cvb-textarea"
                      value={exp.description}
                      onChange={(e) => updateExp(exp.id, "description", e.target.value)}
                      placeholder="Built and shipped a dashboard that cut weekly reporting time from 4 hours to 20 minutes."
                    />
                  </Field>
                </div>
                {experience.length > 1 && (
                  <div className="cvb-entry-remove">
                    <button
                      className="cvb-btn-ghost danger"
                      onClick={() => {
                        setExperience((l) => l.filter((x) => x.id !== exp.id));
                        markEdit();
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>

          <section className="cvb-card">
            <div className="cvb-card-head">
              <h2>Education</h2>
              <button
                className="cvb-btn-ghost"
                onClick={() => {
                  setEducation((l) => [...l, emptyEducation()]);
                  markEdit();
                }}
              >
                + Add education
              </button>
            </div>
            <p className="cvb-card-subtitle">Degrees, diplomas, and relevant coursework.</p>

            {education.map((edu) => (
              <div key={edu.id} className="cvb-entry">
                <div className="cvb-grid-2">
                  <Field label="Degree / Program">
                    <input
                      className="cvb-input"
                      value={edu.degree}
                      onChange={(e) => updateEdu(edu.id, "degree", e.target.value)}
                      placeholder="B.Tech in Computer Science"
                    />
                  </Field>
                  <Field label="Institution">
                    <input
                      className="cvb-input"
                      value={edu.school}
                      onChange={(e) => updateEdu(edu.id, "school", e.target.value)}
                      placeholder="IIEST Shibpur"
                    />
                  </Field>
                  <Field label="Start">
                    <input
                      className="cvb-input"
                      value={edu.start}
                      onChange={(e) => updateEdu(edu.id, "start", e.target.value)}
                      placeholder="2022"
                    />
                  </Field>
                  <Field label="End">
                    <input
                      className="cvb-input"
                      value={edu.end}
                      onChange={(e) => updateEdu(edu.id, "end", e.target.value)}
                      placeholder="2026"
                    />
                  </Field>
                  <Field label="Notes" span>
                    <input
                      className="cvb-input"
                      value={edu.details}
                      onChange={(e) => updateEdu(edu.id, "details", e.target.value)}
                      placeholder="CGPA 8.7 · Relevant coursework: Databases, Machine Learning"
                    />
                  </Field>
                </div>
                {education.length > 1 && (
                  <div className="cvb-entry-remove">
                    <button
                      className="cvb-btn-ghost danger"
                      onClick={() => {
                        setEducation((l) => l.filter((x) => x.id !== edu.id));
                        markEdit();
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>

          <section className="cvb-card">
            <div className="cvb-card-head">
              <h2>Skills</h2>
            </div>
            <p className="cvb-card-subtitle">Press Enter or click Add after each skill.</p>
            <div className="cvb-skill-add-row">
              <input
                className="cvb-input"
                value={skillDraft}
                onChange={(e) => setSkillDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                placeholder="Python"
              />
              <button className="cvb-btn-solid" onClick={addSkill}>
                Add
              </button>
            </div>
            {skills.length > 0 && (
              <div className="cvb-skill-list">
                {skills.map((s) => (
                  <span key={s} className="cvb-skill-chip">
                    {s}
                    <button onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <div className="cvb-submit-row">
            <span className="cvb-save-status">
              {saving
                ? "Saving…"
                : edit
                  ? "Unsaved changes"
                  : savedAt
                    ? `Saved · ${new Date(savedAt).toLocaleString()}`
                    : "Not saved yet"}
            </span>
            <button className="cvb-btn-solid large" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save CV"}
            </button>
          </div>
        </div>

        {/* ---------------- PREVIEW COLUMN ---------------- */}
        <div className="cvb-preview-col">
          <div className="cvb-preview">
            <div className="cvb-preview-header">
              <div className="cvb-preview-name">{personal.name || "Your Name"}</div>
              <div className="cvb-preview-title">{personal.title || "Professional title"}</div>
              <div className="cvb-preview-contact">
                {[personal.email, personal.phone, personal.location, personal.linkedin]
                  .filter(Boolean)
                  .map((v, i) => (
                    <span key={i}>{v}</span>
                  ))}
                {![personal.email, personal.phone, personal.location, personal.linkedin].some(Boolean) && (
                  <span>email · phone · location</span>
                )}
              </div>
            </div>

            <div className="cvb-preview-body">
              {!hasContent && (
                <p className="cvb-preview-empty">Your CV preview will appear here as you fill in the form.</p>
              )}

              {summary && (
                <PreviewSection title="Summary">
                  <p className="cvb-preview-summary">{summary}</p>
                </PreviewSection>
              )}

              {experience.some((e) => e.role || e.company) && (
                <PreviewSection title="Experience">
                  {experience
                    .filter((e) => e.role || e.company)
                    .map((e) => (
                      <div key={e.id} className="cvb-preview-entry">
                        <div className="cvb-preview-entry-row">
                          <span className="cvb-preview-entry-title">
                            {e.role || "Role"}
                            {e.company && <span className="cvb-preview-entry-org"> · {e.company}</span>}
                          </span>
                          <span className="cvb-preview-entry-dates">
                            {[e.start, e.end].filter(Boolean).join(" – ")}
                          </span>
                        </div>
                        {e.description && <p className="cvb-preview-entry-desc">{e.description}</p>}
                      </div>
                    ))}
                </PreviewSection>
              )}

              {education.some((e) => e.degree || e.school) && (
                <PreviewSection title="Education">
                  {education
                    .filter((e) => e.degree || e.school)
                    .map((e) => (
                      <div key={e.id} className="cvb-preview-entry">
                        <div className="cvb-preview-entry-row">
                          <span className="cvb-preview-entry-title">
                            {e.degree || "Degree"}
                            {e.school && <span className="cvb-preview-entry-org"> · {e.school}</span>}
                          </span>
                          <span className="cvb-preview-entry-dates">
                            {[e.start, e.end].filter(Boolean).join(" – ")}
                          </span>
                        </div>
                        {e.details && <p className="cvb-preview-entry-desc">{e.details}</p>}
                      </div>
                    ))}
                </PreviewSection>
              )}

              {skills.length > 0 && (
                <PreviewSection title="Skills">
                  <div className="cvb-skill-list" style={{ marginTop: 0 }}>
                    {skills.map((s) => (
                      <span key={s} className="cvb-preview-skill-chip">
                        {s}
                      </span>
                    ))}
                  </div>
                </PreviewSection>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, span }) {
  return (
    <label className={"cvb-field" + (span ? " span" : "")}>
      <span className="cvb-field-label">{label}</span>
      {children}
    </label>
  );
}

function PreviewSection({ title, children }) {
  return (
    <div className="cvb-preview-section">
      <div className="cvb-preview-section-title">{title}</div>
      {children}
    </div>
  );
}
