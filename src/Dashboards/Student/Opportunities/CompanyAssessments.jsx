import { useState, useEffect } from "react";
import {
  listenToAllSkillAssessments,
  getMatchedSkills,
  getCompanyName,
  getCompanyOpportunityCounts,
  getCompanyOpportunitiesForSkill,
} from "./companySkillService";
import CompanyAssessmentCard from "./CompanyAssessmentCard";
import SkillAssessmentCard from "./SkillAssessmentCard";
import CompanySkillQuizModal from "./CompanySkillQuizModal";
import OpportunityCard from "./OpportunityCard";
import CourseCard from "./CourseCard";

// Reached from the "Skill Assessment" feature card on the student home
// screen. Browse companies that have uploaded skill assessments -> pick a
// company -> take a quiz on any skill you share with them -> see the
// matching jobs/internships (if you cleared it) or courses (if you didn't).
export default function CompanyAssessments({
  opportunities,
  studentData,
  studentSkills,
  companySkillAttempts,
  appliedIds,
  onViewMore,
  onBack,
}) {
  const [allSkillBanks, setAllSkillBanks] = useState({});
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [quizSkill, setQuizSkill] = useState(null);
  // The suggestion panel shown right after a quiz finishes: which skill,
  // and whether to point at jobs or at courses.
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    const unsubscribe = listenToAllSkillAssessments(setAllSkillBanks);
    return () => unsubscribe();
  }, []);

  const companyIds = Object.keys(allSkillBanks);

  // --- Company detail view ---
  if (selectedCompanyId) {
    const companyBank = allSkillBanks[selectedCompanyId] || {};
    const companyName = getCompanyName(opportunities, selectedCompanyId);
    const matchedSkills = getMatchedSkills(companyBank, studentSkills);
    const attemptsForCompany = companySkillAttempts?.[selectedCompanyId] || {};

    return (
      <div className="student-dashboard">
        <section className="student-welcome">
          <div>
            <h1>{companyName}</h1>
            <p>Skill assessments this company has uploaded, matched against your profile.</p>
          </div>
        </section>

        <button
          className="skill-picker-back"
          onClick={() => {
            setSelectedCompanyId(null);
            setLastResult(null);
          }}
        >
          ← Back to Companies
        </button>

        {matchedSkills.length === 0 ? (
          <p className="sopp-empty" style={{ marginTop: 20 }}>
            {studentSkills.length === 0
              ? "Add skills to your profile to unlock assessments from this company."
              : "None of your profile skills match an assessment this company has uploaded yet."}
          </p>
        ) : (
          <section className="casm-skill-grid" style={{ marginTop: 20 }}>
            {matchedSkills.map((skill) => (
              <SkillAssessmentCard
                key={skill}
                skill={skill}
                entry={companyBank[skill]}
                attempt={attemptsForCompany[skill]}
                onStart={() => setQuizSkill(skill)}
              />
            ))}
          </section>
        )}

        {quizSkill && (
          <CompanySkillQuizModal
            companyId={selectedCompanyId}
            companyName={companyName}
            skill={quizSkill}
            entry={companyBank[quizSkill]}
            studentData={studentData}
            onClose={() => setQuizSkill(null)}
            onFinish={(passed, scoreEntry) => {
              setQuizSkill(null);
              setLastResult({ skill: quizSkill, passed, scoreEntry });
            }}
          />
        )}

        {lastResult && (
          <ResultSuggestions
            companyId={selectedCompanyId}
            companyName={companyName}
            skill={lastResult.skill}
            passed={lastResult.passed}
            opportunities={opportunities}
            appliedIds={appliedIds}
            onViewMore={onViewMore}
          />
        )}
      </div>
    );
  }

  // --- Company grid view ---
  return (
    <div className="student-dashboard">
      <section className="student-welcome">
        <div>
          <h1>Skill Assessment</h1>
          <p>Pick a company to see the skill assessments it has uploaded.</p>
        </div>
      </section>

      {companyIds.length === 0 ? (
        <p className="sopp-empty">No companies have uploaded skill assessments yet — check back soon.</p>
      ) : (
        <section className="casm-company-grid">
          {companyIds.map((companyId) => (
            <CompanyAssessmentCard
              key={companyId}
              companyName={getCompanyName(opportunities, companyId)}
              counts={getCompanyOpportunityCounts(opportunities, companyId)}
              onOpen={() => setSelectedCompanyId(companyId)}
            />
          ))}
        </section>
      )}

      <button className="skill-picker-back" onClick={onBack}>
        Back to Dashboard
      </button>
    </div>
  );
}

// Shown right under the skill cards after a quiz: matching active jobs +
// internships from this company if the student cleared the pass mark,
// otherwise this company's courses covering the same skill.
function ResultSuggestions({ companyId, companyName, skill, passed, opportunities, appliedIds, onViewMore }) {
  const types = passed ? ["job", "internship"] : ["course"];
  const matches = getCompanyOpportunitiesForSkill(opportunities, companyId, skill, types);

  return (
    <section className="scroll-section" style={{ marginTop: 30 }}>
      <div className="scroll-section-header">
        <h2>
          {passed
            ? `${companyName} roles matching ${skill}`
            : `Courses to build up ${skill} at ${companyName}`}
        </h2>
      </div>

      {matches.length === 0 ? (
        <p className="sopp-empty">
          {passed
            ? "No open jobs or internships from this company need that skill right now."
            : "This company hasn't posted a course for that skill yet."}
        </p>
      ) : (
        <div className="scroll-row">
          {matches.map((item, index) =>
            item.type === "course" ? (
              <CourseCard key={item.id} course={item} index={index} onViewMore={onViewMore} />
            ) : (
              <OpportunityCard
                key={item.id}
                opportunity={item}
                alreadyApplied={appliedIds.has(item.id)}
                onViewMore={onViewMore}
              />
            )
          )}
        </div>
      )}
    </section>
  );
}
