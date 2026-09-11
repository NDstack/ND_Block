import { useState, useEffect } from "react";
import { ref, onValue, update, remove, serverTimestamp } from "firebase/database";
import { db } from "../../firebase";
import { MAX_QUESTIONS_PER_SKILL } from "./opportunityTypes";

const emptyDraft = { text: "", options: ["", "", "", ""], correct: 0 };

// Quick-access manager for a company's skill assessment bank
// (companyAssessments/{companyId}/{skill}). Lets a company browse, edit,
// delete, or pre-build a skill's MCQ set outside of any specific job
// posting — the same bank that PostOpportunityWizard reads from and
// writes back to automatically.
export default function AssessmentBank({ companyId, onClose }) {
  const [bank, setBank] = useState({});
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [newSkillName, setNewSkillName] = useState("");
  const [passPercent, setPassPercent] = useState(60);
  const [questions, setQuestions] = useState([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!companyId) return;
    const unsubscribe = onValue(ref(db, `companyAssessments/${companyId}`), (snapshot) => {
      setBank(snapshot.val() || {});
    });
    return () => unsubscribe();
  }, [companyId]);

  const skills = Object.keys(bank).sort();

  const openSkill = (skill) => {
    setSelectedSkill(skill);
    setPassPercent(bank[skill]?.passPercent ?? 60);
    setQuestions(bank[skill]?.questions || []);
    setDraft(emptyDraft);
    setError("");
  };

  const startNewSkill = () => {
    const cleaned = newSkillName.trim().toLowerCase();
    if (!cleaned) return;
    setNewSkillName("");
    openSkill(cleaned);
  };

  const updateOption = (i, value) => {
    const next = [...draft.options];
    next[i] = value;
    setDraft({ ...draft, options: next });
  };

  const handleAddQuestion = () => {
    if (!draft.text.trim() || draft.options.some((o) => !o.trim())) {
      setError("Fill in the question and all 4 options.");
      return;
    }
    setQuestions((prev) => [
      ...prev,
      { text: draft.text.trim(), options: draft.options.map((o) => o.trim()), correct: draft.correct },
    ]);
    setDraft(emptyDraft);
    setError("");
  };

  const handleRemoveQuestion = (i) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handleSave = async () => {
    if (!selectedSkill) return;
    setSaving(true);
    try {
      await update(ref(db, `companyAssessments/${companyId}/${selectedSkill}`), {
        passPercent,
        questions,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Save Assessment Error:", err);
      alert(`Could not save this assessment.\nMessage: ${err.message || "Unknown error"}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill) => {
    const confirmed = window.confirm(`Delete the saved assessment for "${skill}"? This can't be undone.`);
    if (!confirmed) return;
    try {
      await remove(ref(db, `companyAssessments/${companyId}/${skill}`));
      if (selectedSkill === skill) setSelectedSkill(null);
    } catch (err) {
      console.error("Delete Assessment Error:", err);
      alert(`Could not delete this assessment.\nMessage: ${err.message || "Unknown error"}`);
    }
  };

  const full = questions.length >= MAX_QUESTIONS_PER_SKILL;

  return (
    <div className="wizard-overlay" onClick={onClose}>
      <div className="wizard-card assessment-bank-card" onClick={(e) => e.stopPropagation()}>
        <button className="wizard-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="wizard-heading">
          <h2>Skill Assessments</h2>
          <p>
            Questionnaires you've already written. They're reused automatically the
            next time you post a job, internship, or course that lists the same skill.
          </p>
        </div>

        <div className="assessment-bank-layout">
          <div className="assessment-bank-list">
            <div className="assessment-bank-add">
              <input
                type="text"
                placeholder="New skill (e.g. react)"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && startNewSkill()}
              />
              <button type="button" className="assess-add-btn" onClick={startNewSkill}>
                + Add
              </button>
            </div>

            {skills.length === 0 ? (
              <p className="panel-empty-text">No saved assessments yet.</p>
            ) : (
              <ul className="assessment-bank-skills">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className={`assessment-bank-skill ${selectedSkill === skill ? "active" : ""}`}
                    onClick={() => openSkill(skill)}
                  >
                    <div>
                      <span className="assessment-bank-skill-name">{skill}</span>
                      <span className="assessment-bank-skill-meta">
                        {(bank[skill]?.questions || []).length} question(s) · pass at{" "}
                        {bank[skill]?.passPercent ?? 60}%
                      </span>
                    </div>
                    <button
                      type="button"
                      className="assess-remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(skill);
                      }}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="assessment-bank-editor">
            {!selectedSkill ? (
              <p className="panel-empty-text">
                Select a skill on the left, or add a new one, to view and edit its questions.
              </p>
            ) : (
              <>
                <h3 className="assessment-bank-editor-title">MCQs for "{selectedSkill}"</h3>

                <div className="wizard-field">
                  <label className="assess-percent-label">
                    Minimum score to pass this skill (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={passPercent}
                    onChange={(e) => setPassPercent(Number(e.target.value) || 0)}
                  />
                </div>

                {questions.length > 0 && (
                  <ul className="assess-question-list">
                    {questions.map((q, i) => (
                      <li key={i}>
                        <span>
                          {i + 1}. {q.text}
                        </span>
                        <button
                          type="button"
                          className="assess-remove-btn"
                          onClick={() => handleRemoveQuestion(i)}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {!full ? (
                  <div className="assess-draft">
                    <input
                      className="assess-question-input"
                      placeholder="Question text"
                      value={draft.text}
                      onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                    />
                    {draft.options.map((opt, i) => (
                      <div className="assess-option-row" key={i}>
                        <input
                          type="radio"
                          name={`bank-correct-${selectedSkill}-${questions.length}`}
                          checked={draft.correct === i}
                          onChange={() => setDraft({ ...draft, correct: i })}
                          title="Mark as the correct option"
                        />
                        <input
                          className="assess-option-input"
                          placeholder={`Option ${i + 1}`}
                          value={opt}
                          onChange={(e) => updateOption(i, e.target.value)}
                        />
                      </div>
                    ))}
                    {error && <div className="wizard-error">{error}</div>}
                    <button type="button" className="assess-add-btn" onClick={handleAddQuestion}>
                      + Add Question ({questions.length}/{MAX_QUESTIONS_PER_SKILL})
                    </button>
                  </div>
                ) : (
                  <p className="assess-full-note">
                    Maximum of {MAX_QUESTIONS_PER_SKILL} questions reached for this skill.
                  </p>
                )}

                <div className="wizard-actions">
                  <button className="wizard-btn-secondary" onClick={() => setSelectedSkill(null)}>
                    Cancel
                  </button>
                  <button className="wizard-btn-primary" onClick={handleSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Assessment"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
