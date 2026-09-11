export default function CompanyAssessmentCard({ companyName, counts, onOpen }) {
  return (
    <div className="casm-company-card" onClick={onOpen}>
      <h3>{companyName}</h3>
      <p className="casm-company-sub">Tap to see skill assessments from this company</p>

      <div className="casm-count-row">
        <span className="casm-count-chip casm-count-job">💼 {counts.jobs} Jobs</span>
        <span className="casm-count-chip casm-count-internship">🎓 {counts.internships} Internships</span>
        <span className="casm-count-chip casm-count-course">📚 {counts.courses} Courses</span>
      </div>
    </div>
  );
}
