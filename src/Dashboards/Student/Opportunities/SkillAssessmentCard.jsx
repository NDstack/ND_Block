export default function SkillAssessmentCard({ skill, entry, attempt, onStart }) {
  return (
    <div className="casm-skill-card">
      <h3>{skill}</h3>
      <p className="casm-skill-sub">
        {(entry.questions || []).length} questions · Pass mark {entry.passPercent ?? 60}%
      </p>

      {attempt && (
        <p className={`casm-skill-score ${attempt.passed ? "casm-skill-score-pass" : "casm-skill-score-fail"}`}>
          Last score: {attempt.percent}% {attempt.passed ? "· Passed" : "· Below required"}
        </p>
      )}

      <button className="casm-start-btn" onClick={onStart}>
        {attempt ? "Retake Quiz" : "Start Quiz"}
      </button>
    </div>
  );
}
