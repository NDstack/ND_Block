import { useState, useEffect } from "react";
import { ref, set, update, onValue, runTransaction, serverTimestamp } from "firebase/database";
import { db } from "../../firebase";
import { OPPORTUNITY_TYPES, getOpportunityType, ASSESSABLE_TYPES } from "./opportunityTypes";
import AssessmentBuilder from "./AssessmentBuilder";

export default function PostOpportunityWizard({
  companyId,
  companyName,
  initialType,
  editingOpportunity,
  onClose,
}) {
  const isEditing = !!editingOpportunity;
  const fixedType = initialType || editingOpportunity?.type || null;

  const [selectedType, setSelectedType] = useState(fixedType);
  const [step, setStep] = useState(fixedType ? "field" : "type");
  const [fieldIndex, setFieldIndex] = useState(0);
  const [assessmentIndex, setAssessmentIndex] = useState(0);
  const [formData, setFormData] = useState(() => {
    if (!editingOpportunity) return {};
    const cfg = getOpportunityType(editingOpportunity.type);
    const initial = {};
    (cfg?.fields || []).forEach((f) => {
      if (f.type === "skills") {
        initial[f.key] = Array.isArray(editingOpportunity[f.key]) ? editingOpportunity[f.key] : [];
      } else {
        initial[f.key] = editingOpportunity[f.key] ?? "";
      }
    });
    initial.assessment = editingOpportunity.assessment || { passPercent: {}, questions: {} };
    return initial;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Skills this company has already written MCQs for, on any past posting —
  // stored at companyAssessments/{companyId}/{skill}. Loaded once so a skill
  // typed into any future post can auto-load its existing questionnaire
  // instead of starting from a blank sheet.
  const [bankAssessments, setBankAssessments] = useState({});

  useEffect(() => {
    if (!companyId) return;
    const unsubscribe = onValue(ref(db, `companyAssessments/${companyId}`), (snapshot) => {
      setBankAssessments(snapshot.val() || {});
    });
    return () => unsubscribe();
  }, [companyId]);

  const typeConfig = selectedType ? getOpportunityType(selectedType) : null;
  const fields = typeConfig ? typeConfig.fields : [];
  const currentField = fields[fieldIndex];

  const skillsList = Array.isArray(formData.skills) ? formData.skills : [];
  const usesAssessment = ASSESSABLE_TYPES.includes(selectedType) && skillsList.length > 0;
  const currentSkill = skillsList[assessmentIndex];
  const currentSkillData = {
    passPercent: formData.assessment?.passPercent?.[currentSkill] ?? 60,
    questions: formData.assessment?.questions?.[currentSkill] || [],
  };

  const handleSelectType = (typeId) => {
    setSelectedType(typeId);
    setFieldIndex(0);
    setFormData({});
    setStep("field");
  };

  const handleFieldChange = (value) => {
    setFormData((prev) => ({ ...prev, [currentField.key]: value }));
  };

  const isCurrentFieldFilled = () => {
    const val = formData[currentField?.key];
    if (Array.isArray(val)) return val.length > 0;
    return val !== undefined && String(val).trim() !== "";
  };

  const updateSkillAssessment = (skill, updater) => {
    setFormData((prev) => {
      const prevAssessment = prev.assessment || { passPercent: {}, questions: {} };
      const prevSkillData = {
        passPercent: prevAssessment.passPercent?.[skill] ?? 60,
        questions: prevAssessment.questions?.[skill] || [],
      };
      const updated = updater(prevSkillData);
      return {
        ...prev,
        assessment: {
          passPercent: { ...prevAssessment.passPercent, [skill]: updated.passPercent },
          questions: { ...prevAssessment.questions, [skill]: updated.questions },
        },
      };
    });
  };

  // The first time a skill's assessment screen is opened in this session
  // (i.e. it hasn't been touched yet), silently pull in a saved
  // questionnaire for that skill if this company has one on file.
  useEffect(() => {
    if (step !== "assessment" || !currentSkill) return;
    const alreadyTouched = formData.assessment?.questions?.[currentSkill] !== undefined;
    const banked = bankAssessments[currentSkill];
    if (!alreadyTouched && banked) {
      updateSkillAssessment(currentSkill, () => ({
        passPercent: banked.passPercent ?? 60,
        questions: banked.questions || [],
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, currentSkill, bankAssessments]);

  const handleUseBank = () => {
    const banked = bankAssessments[currentSkill];
    if (!banked) return;
    updateSkillAssessment(currentSkill, () => ({
      passPercent: banked.passPercent ?? 60,
      questions: banked.questions || [],
    }));
  };

  const goNext = () => {
    // Every field is required (including deadline), per spec.
    if (!isCurrentFieldFilled()) {
      setError("This field is required.");
      return;
    }
    setError("");
    if (fieldIndex === fields.length - 1) {
      if (usesAssessment) {
        setAssessmentIndex(0);
        setStep("assessment");
      } else {
        setStep("review");
      }
    } else {
      setFieldIndex((i) => i + 1);
    }
  };

  // Persists one skill's current questions/pass% into the company's
  // reusable bank. Called the moment a skill's questionnaire is finished
  // (Next Skill / Review), not at final submit — so the bank is filled in
  // as you type, and a failure here never blocks or shows an error on the
  // actual "Post Opportunity" action.
  const saveSkillToBank = async (skill) => {
    if (!companyId || !skill) return;
    try {
      await update(ref(db, `companyAssessments/${companyId}/${skill}`), {
        passPercent: formData.assessment?.passPercent?.[skill] ?? 60,
        questions: formData.assessment?.questions?.[skill] || [],
        updatedAt: Date.now(),
      });
    } catch (err) {
      // Non-fatal: the posting itself doesn't depend on this succeeding.
      console.warn(`Could not save "${skill}" to the assessment bank:`, err);
    }
  };

  const goNextAssessment = () => {
    saveSkillToBank(currentSkill);
    if (assessmentIndex === skillsList.length - 1) {
      setStep("review");
    } else {
      setAssessmentIndex((i) => i + 1);
    }
  };

  const goBackAssessment = () => {
    if (assessmentIndex === 0) {
      setStep("field");
      setFieldIndex(fields.length - 1);
    } else {
      setAssessmentIndex((i) => i - 1);
    }
  };

  const goBack = () => {
    setError("");
    if (step === "review") {
      if (usesAssessment) {
        setAssessmentIndex(skillsList.length - 1);
        setStep("assessment");
      } else {
        setStep("field");
        setFieldIndex(fields.length - 1);
      }
      return;
    }
    if (fieldIndex === 0) {
      if (initialType || isEditing) return; // type is fixed, nothing to go back to
      setStep("type");
      setSelectedType(null);
    } else {
      setFieldIndex((i) => i - 1);
    }
  };

  const handlePost = async () => {
    setSubmitting(true);
    setError("");
    try {
      if (isEditing) {
        await update(ref(db, `opportunities/${selectedType}/${editingOpportunity.id}`), {
          ...formData,
          updatedAt: serverTimestamp(),
        });
      } else {
        // Generate a readable, per-type sequential ID: e.g. JOB00001.
        const counterRef = ref(db, `counters/opportunity_${selectedType}`);
        const transactionResult = await runTransaction(counterRef, (current) => (current || 0) + 1);
        const number = transactionResult.snapshot.val();
        const newId = `${typeConfig.prefix}${String(number).padStart(5, "0")}`;

        await set(ref(db, `opportunities/${selectedType}/${newId}`), {
          ...formData,
          id: newId,
          type: selectedType,
          companyId,
          companyName,
          createdAt: serverTimestamp(),
        });
      }

      onClose(true);
    } catch (err) {
      console.error("Post Opportunity Error:", err);
      setError(
        `Could not ${isEditing ? "save changes to" : "post"} this opportunity.\nCode: ${err.code || "Database Error"}\nMessage: ${err.message || "Unknown error"}`
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="wizard-overlay" onClick={() => onClose(false)}>
      <div className="wizard-card" onClick={(e) => e.stopPropagation()}>
        <button className="wizard-close" onClick={() => onClose(false)} aria-label="Close">
          ×
        </button>

        {step === "type" && (
          <>
            <div className="wizard-heading">
              <h2>Post an Opportunity</h2>
              <p>What would you like to post?</p>
            </div>
            <div className="wizard-type-grid">
              {OPPORTUNITY_TYPES.map((t) => (
                <button className="wizard-type-card" key={t.id} onClick={() => handleSelectType(t.id)}>
                  <span className="wizard-type-icon">{t.icon}</span>
                  <span className="wizard-type-label">{t.label}</span>
                  <span className="wizard-type-blurb">{t.blurb}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === "field" && currentField && (
          <>
            <div className="wizard-progress">
              <span>
                {typeConfig.icon} {typeConfig.label}
                {isEditing && ` · Editing ${editingOpportunity.id}`}
              </span>
              <span className="wizard-progress-count">
                Step {fieldIndex + 1} of {fields.length}
              </span>
            </div>
            <div className="wizard-progress-bar">
              <div
                className="wizard-progress-fill"
                style={{ width: `${((fieldIndex + 1) / fields.length) * 100}%` }}
              />
            </div>

            <div className="wizard-heading">
              <h2>{currentField.label}</h2>
            </div>

            <div className="wizard-field">
              {currentField.type === "textarea" && (
                <textarea
                  rows={5}
                  placeholder={currentField.placeholder}
                  value={formData[currentField.key] || ""}
                  onChange={(e) => handleFieldChange(e.target.value)}
                  autoFocus
                />
              )}
              {currentField.type === "select" && (
                <select
                  value={formData[currentField.key] || ""}
                  onChange={(e) => handleFieldChange(e.target.value)}
                  autoFocus
                >
                  <option value="">Select...</option>
                  {currentField.options.map((opt) => (
                    <option value={opt} key={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
              {currentField.type === "skills" && (
                <SkillsInput
                  value={Array.isArray(formData[currentField.key]) ? formData[currentField.key] : []}
                  onChange={handleFieldChange}
                  placeholder={currentField.placeholder}
                />
              )}
              {(currentField.type === "text" || currentField.type === "date") && (
                <input
                  type={currentField.type}
                  placeholder={currentField.placeholder}
                  value={formData[currentField.key] || ""}
                  onChange={(e) => handleFieldChange(e.target.value)}
                  autoFocus
                />
              )}
              {error && <div className="wizard-error">{error}</div>}
            </div>

            <div className="wizard-actions">
              <button className="wizard-btn-secondary" onClick={goBack}>
                Back
              </button>
              <button className="wizard-btn-primary" onClick={goNext}>
                {fieldIndex === fields.length - 1 ? "Review" : "Next"}
              </button>
            </div>
          </>
        )}

        {step === "assessment" && currentSkill && (
          <AssessmentBuilder
            skill={currentSkill}
            skillIndex={assessmentIndex}
            totalSkills={skillsList.length}
            passPercent={currentSkillData.passPercent}
            questions={currentSkillData.questions}
            onChangePercent={(value) =>
              updateSkillAssessment(currentSkill, (s) => ({ ...s, passPercent: value }))
            }
            onAddQuestion={(q) =>
              updateSkillAssessment(currentSkill, (s) => ({ ...s, questions: [...s.questions, q] }))
            }
            onRemoveQuestion={(i) =>
              updateSkillAssessment(currentSkill, (s) => ({
                ...s,
                questions: s.questions.filter((_, idx) => idx !== i),
              }))
            }
            onBack={goBackAssessment}
            onNext={goNextAssessment}
            bankData={bankAssessments[currentSkill] || null}
            onUseBank={handleUseBank}
          />
        )}

        {step === "review" && (
          <>
            <div className="wizard-heading">
              <h2>{isEditing ? "Review your changes" : "Review your posting"}</h2>
              <p>
                {isEditing
                  ? `Confirm the updated details for ${editingOpportunity.id}.`
                  : "Confirm the details before it goes live."}
              </p>
            </div>

            <div className="wizard-review-list">
              <div className="wizard-review-row">
                <span className="wizard-review-label">Type</span>
                <span className="wizard-review-value">
                  {typeConfig.icon} {typeConfig.label}
                </span>
              </div>
              {fields.map((f) => (
                <div className="wizard-review-row" key={f.key}>
                  <span className="wizard-review-label">{f.label}</span>
                  <span className="wizard-review-value">
                    {Array.isArray(formData[f.key]) ? formData[f.key].join(", ") : formData[f.key] || "—"}
                  </span>
                </div>
              ))}
            </div>

            {usesAssessment && (
              <div className="wizard-review-list assess-review-list">
                <div className="wizard-review-row">
                  <span className="wizard-review-label">Assessment</span>
                  <span className="wizard-review-value">
                    {skillsList.length} skill(s) configured
                  </span>
                </div>
                {skillsList.map((skill) => {
                  const data = {
                    passPercent: formData.assessment?.passPercent?.[skill] ?? 60,
                    questions: formData.assessment?.questions?.[skill] || [],
                  };
                  return (
                    <div className="wizard-review-row" key={skill}>
                      <span className="wizard-review-label">{skill}</span>
                      <span className="wizard-review-value">
                        {data.questions.length} question(s) · pass at {data.passPercent}%
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {error && <div className="wizard-error">{error}</div>}

            <div className="wizard-actions">
              <button className="wizard-btn-secondary" onClick={goBack} disabled={submitting}>
                Back
              </button>
              <button className="wizard-btn-primary" onClick={handlePost} disabled={submitting}>
                {submitting
                  ? isEditing
                    ? "Saving..."
                    : "Posting..."
                  : isEditing
                    ? "Save Changes"
                    : "Proceed to Post"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Tag-style input for the "skills" field type: type a skill, press Enter
// or comma to add it as a lowercase chip. Kept in this file since it's
// only ever used inside this wizard.
function SkillsInput({ value, onChange, placeholder }) {
  const [text, setText] = useState("");

  const addSkill = () => {
    const cleaned = text.trim().toLowerCase();
    if (!cleaned) return;
    if (!value.includes(cleaned)) onChange([...value, cleaned]);
    setText("");
  };

  const removeSkill = (skill) => {
    onChange(value.filter((s) => s !== skill));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div className="skills-input">
      {value.length > 0 && (
        <div className="skills-chip-row">
          {value.map((skill) => (
            <span className="skill-chip" key={skill}>
              {skill}
              <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}>
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        type="text"
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addSkill}
        autoFocus
      />
      <span className="field-hint">Press Enter or comma to add a skill.</span>
    </div>
  );
}
