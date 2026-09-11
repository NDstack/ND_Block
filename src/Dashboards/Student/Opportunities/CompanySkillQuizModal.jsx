import { useState, useEffect, useMemo, useRef } from "react";
import { pickAssessmentQuestions, computeAssessmentResult } from "./opportunityService";
import { buildAssessmentForSkill, recordCompanySkillAttempt } from "./companySkillService";
import { ASSESSMENT_TIME_LIMIT_SECONDS, MAX_QUESTIONS_PER_SKILL } from "../../Company/opportunityTypes";

export default function CompanySkillQuizModal({
  companyId,
  companyName,
  skill,
  entry,
  studentData,
  onClose,
  onFinish,
}) {
  const assessment = useMemo(() => buildAssessmentForSkill(entry, skill), [entry, skill]);
  const questions = useMemo(
    () => pickAssessmentQuestions(assessment, MAX_QUESTIONS_PER_SKILL),
    [assessment]
  );

  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(ASSESSMENT_TIME_LIMIT_SECONDS);
  const [phase, setPhase] = useState("quiz"); // "quiz" | "result"
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const submittedRef = useRef(false);

  const handleSubmit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    const computed = computeAssessmentResult(assessment, questions, answers);
    setResult(computed);
    setPhase("result");
    setSaving(true);

    try {
      await recordCompanySkillAttempt({
        studentId: studentData.appId,
        companyId,
        companyName,
        skill,
        scoreEntry: computed.scores[skill],
      });
    } catch (err) {
      console.error("Record Company Skill Attempt Error:", err);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const selectAnswer = (questionIndex, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const scoreEntry = result?.scores?.[skill];

  return (
    <div className="sopp-overlay">
      <div className="sopp-card sopp-assessment-card">
        {phase === "quiz" && (
          <>
            <div className="sopp-heading">
              <h2>
                Skill Assessment — {skill} <span className="casm-quiz-source">({companyName})</span>
              </h2>
              <p>Answer as many as you can before the timer runs out. Unanswered = incorrect.</p>
            </div>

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
                  </p>
                  <div className="assess-quiz-options">
                    {q.options.map((opt, oi) => (
                      <label className="assess-quiz-option" key={oi}>
                        <input
                          type="radio"
                          name={`casm-q-${i}`}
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

        {phase === "result" && scoreEntry && (
          <>
            <div className="sopp-heading">
              <h2>{scoreEntry.passed ? "You cleared it! 🎉" : "Not quite there yet"}</h2>
              <p>
                {scoreEntry.passed
                  ? `You scored ${scoreEntry.percent}% on ${skill} — above ${companyName}'s required ${scoreEntry.requiredPercent}%.`
                  : `You scored ${scoreEntry.percent}% on ${skill} — ${companyName} requires ${scoreEntry.requiredPercent}%. Check the suggested courses below.`}
              </p>
            </div>

            <div className="assess-result-list">
              <div className="assess-result-row">
                <span className="assess-result-skill">{skill}</span>
                <span className="assess-result-bar-wrap">
                  <span
                    className={`assess-result-bar ${scoreEntry.passed ? "assess-result-bar-pass" : "assess-result-bar-fail"}`}
                    style={{ width: `${scoreEntry.percent}%` }}
                  />
                </span>
                <span className="assess-result-percent">
                  {scoreEntry.percent}% (need {scoreEntry.requiredPercent}%)
                </span>
              </div>
            </div>

            <div className="sopp-actions">
              <button
                className="sopp-btn-primary"
                disabled={saving}
                onClick={() => onFinish(scoreEntry.passed, scoreEntry)}
              >
                {scoreEntry.passed ? "See matching jobs" : "See suggested courses"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
