import { useState } from "react";
import { MAX_QUESTIONS_PER_SKILL } from "./opportunityTypes";

const emptyDraft = { text: "", options: ["", "", "", ""], correct: 0 };

// One screen of the wizard's "assessment" step — authoring questions for
// a single skill. PostOpportunityWizard renders one of these per skill,
// one skill at a time (skillIndex / totalSkills), same step-through
// pattern as the regular fields.
export default function AssessmentBuilder({
  skill,
  skillIndex,
  totalSkills,
  passPercent,
  questions,
  onChangePercent,
  onAddQuestion,
  onRemoveQuestion,
  onBack,
  onNext,
  bankData,
  onUseBank,
}) {
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState("");

  const updateOption = (i, value) => {
    const nextOptions = [...draft.options];
    nextOptions[i] = value;
    setDraft({ ...draft, options: nextOptions });
  };

  const handleAdd = () => {
    if (!draft.text.trim() || draft.options.some((o) => !o.trim())) {
      setError("Fill in the question and all 4 options.");
      return;
    }
    onAddQuestion({
      text: draft.text.trim(),
      options: draft.options.map((o) => o.trim()),
      correct: draft.correct,
    });
    setDraft(emptyDraft);
    setError("");
  };

  const full = questions.length >= MAX_QUESTIONS_PER_SKILL;

  return (
    <>
      <div className="wizard-progress">
        <span>🧪 Assessment · {skill}</span>
        <span className="wizard-progress-count">
          Skill {skillIndex + 1} of {totalSkills}
        </span>
      </div>
      <div className="wizard-progress-bar">
        <div
          className="wizard-progress-fill"
          style={{ width: `${((skillIndex + 1) / totalSkills) * 100}%` }}
        />
      </div>

      <div className="wizard-heading">
        <h2>MCQs for "{skill}"</h2>
        <p>
          Add up to {MAX_QUESTIONS_PER_SKILL} questions. A random mix across all
          skills will be asked when a student applies.
        </p>
      </div>

      {bankData && (
        <div className="assess-bank-banner">
          <span>
            🗂️ You've already built an assessment for <strong>{skill}</strong> before
            ({bankData.questions.length} question(s), pass at {bankData.passPercent}%).
            It's loaded below — edit it, or keep it as is.
          </span>
          <button type="button" className="assess-bank-reload-btn" onClick={onUseBank}>
            Reload saved version
          </button>
        </div>
      )}

      <div className="wizard-field">
        <label className="assess-percent-label">
          Minimum score to pass this skill (%)
        </label>
        <input
          type="number"
          min="0"
          max="100"
          value={passPercent}
          onChange={(e) => onChangePercent(Number(e.target.value) || 0)}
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
                onClick={() => onRemoveQuestion(i)}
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
                name={`correct-${skill}-${questions.length}`}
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
          <button type="button" className="assess-add-btn" onClick={handleAdd}>
            + Add Question ({questions.length}/{MAX_QUESTIONS_PER_SKILL})
          </button>
        </div>
      ) : (
        <p className="assess-full-note">
          Maximum of {MAX_QUESTIONS_PER_SKILL} questions reached for this skill.
        </p>
      )}

      <div className="wizard-actions">
        <button className="wizard-btn-secondary" onClick={onBack}>
          Back
        </button>
        <button className="wizard-btn-primary" onClick={onNext}>
          {skillIndex === totalSkills - 1 ? "Review" : "Next Skill"}
        </button>
      </div>
    </>
  );
}
