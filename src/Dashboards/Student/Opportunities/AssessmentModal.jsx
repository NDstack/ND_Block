import { useState, useEffect, useMemo, useRef } from "react";
import {
  pickAssessmentQuestions,
  computeAssessmentResult,
  recordAssessmentAttempt,
} from "./opportunityService";
import { ASSESSMENT_TIME_LIMIT_SECONDS } from "../../Company/opportunityTypes";

export default function AssessmentModal({ opportunity, studentData, onClose, onFinish }) {
  // Picked once per open, not on every render, so the question set/order
  // stays put while the student is answering.
  const questions = useMemo(() => pickAssessmentQuestions(opportunity.assessment), [opportunity]);

  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(ASSESSMENT_TIME_LIMIT_SECONDS);
  const [phase, setPhase] = useState("quiz"); // "quiz" | "result"
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const submittedRef = useRef(false);

  const handleSubmit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    const computed = computeAssessmentResult(opportunity.assessment, questions, answers);
    setResult(computed);
    setPhase("result");
    setSaving(true);

    try {
      await recordAssessmentAttempt({
        studentId: studentData.appId,
        opportunity,
        passed: computed.passed,
        scores: computed.scores,
        failedSkills: computed.failedSkills,
      });
    } catch (err) {
      console.error("Record Assessment Attempt Error:", err);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (phase !== "quiz") return;
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);

  }, [secondsLeft, phase]);

  const selectAnswer = (questionIndex, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="sopp-overlay">
      <div className="sopp-card sopp-assessment-card">
        {phase === "quiz" && (
          <>
            <div className="sopp-heading">
              <h2>Skill Assessment — {opportunity.title}</h2>
              <p>Answer as many as you can before the timer runs out. Unanswered = incorrect.</p>
            </div>
            {/* Timer */}
            <div className={`assess-timer ${secondsLeft <= 10 ? "assess-timer-low" : ""}`}>
              ⏱ {minutes}:{seconds}
            </div>

            <div className="assess-quiz-list">
              {questions.map((q, i) => (
                <div className="assess-quiz-item" key={i}>
                  <p className="assess-quiz-question">
                    <span>
                      {i + 1}. {q.text}
                    </span>
                    <span className="assess-quiz-skill">{q.skill}</span>
                  </p>
                  <div className="assess-quiz-options">
                    {q.options.map((opt, oi) => (
                      <label className="assess-quiz-option" key={oi}>
                        <input
                          type="radio"
                          name={`assess-q-${i}`}
                          checked={answers[i] === oi}
                          onChange={() => selectAnswer(i, oi)}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="sopp-actions">
              <button className="sopp-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button className="sopp-btn-primary" onClick={handleSubmit}>
                Submit Assessment
              </button>
            </div>
          </>
        )}

        {phase === "result" && result && (
          <>
            <div className="sopp-heading">
              <h2>{result.passed ? "You cleared the assessment! 🎉" : "Not quite there yet"}</h2>
              <p>
                {result.passed
                  ? "You met the required score on every skill — you can go ahead and apply."
                  : "You didn't meet the required score on one or more skills. You can try again tomorrow — meanwhile, check the suggested courses on your home page."}
              </p>
            </div>

            <div className="assess-result-list">
              {Object.entries(result.scores).map(([skill, s]) => (
                <div className="assess-result-row" key={skill}>
                  <span className="assess-result-skill">{skill}</span>
                  <span className="assess-result-bar-wrap">
                    <span
                      className={`assess-result-bar ${s.passed ? "assess-result-bar-pass" : "assess-result-bar-fail"}`}
                      style={{ width: `${s.percent}%` }}
                    />
                  </span>
                  <span className="assess-result-percent">
                    {s.percent}% (need {s.requiredPercent}%)
                  </span>
                </div>
              ))}
            </div>

            <div className="sopp-actions">
              <button className="sopp-btn-primary" disabled={saving} onClick={() => onFinish(result.passed)}>
                {result.passed ? "Continue to Apply" : "Close"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
