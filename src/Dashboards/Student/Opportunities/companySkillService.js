// Company-wise Skill Assessment flow.
import { ref, onValue, set, serverTimestamp } from "firebase/database";
import { db } from "../../../firebase";

export function listenToAllSkillAssessments(onChange) {
  // Reads the same bank the company side actually writes to when
  // building MCQs in PostOpportunityWizard / AssessmentBank.
  // ("skillAssessments" is a separate, unused path — see skillAssessmentService.js.)
  const libraryRef = ref(db, "companyAssessments");
  const unsubscribe = onValue(
    libraryRef,
    (snapshot) => {
      onChange(snapshot.val() || {});
    },
    (error) => {
      console.error("listenToAllSkillAssessments permission/read error:", error);
      onChange({});
    }
  );
  return unsubscribe;
}

// student's past company-skill attempts
export function listenToCompanySkillAttempts(studentId, onChange) {
  if (!studentId) {
    onChange({});
    return () => {};
  }
  const attemptsRef = ref(db, `companySkillAttempts/${studentId}`);
  const unsubscribe = onValue(
    attemptsRef,
    (snapshot) => {
      onChange(snapshot.val() || {});
    },
    (error) => {
      console.error("listenToCompanySkillAttempts permission/read error:", error);
      onChange({});
    }
  );
  
  return unsubscribe;
}

export function getMatchedSkills(companyBank, studentSkills) {
  if (!companyBank || !studentSkills || studentSkills.length === 0) return [];
  const lowerStudentSkills = studentSkills.map((s) => String(s).trim().toLowerCase());
  return Object.keys(companyBank).filter(
    (skill) =>
      lowerStudentSkills.includes(skill.toLowerCase()) &&
      Array.isArray(companyBank[skill]?.questions) &&
      companyBank[skill].questions.length > 0
  );
}

export function buildAssessmentForSkill(entry, skill) {
  return {
    questions: { [skill]: entry.questions || [] },
    passPercent: { [skill]: entry.passPercent ?? 60 },
  };
}

// Best-effort company display name, read off any posting from that
// company (skillAssessments itself doesn't store a name).
export function getCompanyName(opportunities, companyId) {
  const posting = opportunities.find((o) => o.companyId === companyId);
  return posting?.companyName || companyId;
}

// How many active jobs / internships / courses this company currently
// has posted — shown as the counters on its card.
export function getCompanyOpportunityCounts(opportunities, companyId) {
  const companyPostings = opportunities.filter((o) => o.companyId === companyId);
  return {
    jobs: companyPostings.filter((o) => o.type === "job").length,
    internships: companyPostings.filter((o) => o.type === "internship").length,
    courses: companyPostings.filter((o) => o.type === "course").length,
  };
}

// Active postings from this company, of the given type(s), that list the
// given skill — used to suggest jobs/internships after a passed skill quiz,
// or courses after a failed one.
export function getCompanyOpportunitiesForSkill(opportunities, companyId, skill, types) {
  const lowerSkill = skill.toLowerCase();
  return opportunities.filter((o) => {
    if (o.companyId !== companyId) return false;
    if (!types.includes(o.type)) return false;
    if (o.deadline && isExpiredDate(o.deadline)) return false;
    const skills = Array.isArray(o.skills) ? o.skills.map((s) => String(s).toLowerCase()) : [];
    return skills.includes(lowerSkill);
  });
}

function isExpiredDate(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(deadline) < today;
}

// Records one skill's result against a company's bank. Called after every
// company-skill quiz attempt — a retake simply overwrites the previous one,
// so the profile and application-time scores always show the latest score.
export async function recordCompanySkillAttempt({ studentId, companyId, companyName, skill, scoreEntry }) {
  await set(ref(db, `companySkillAttempts/${studentId}/${companyId}/${skill}`), {
    skill,
    companyId,
    companyName: companyName || "",
    correct: scoreEntry.correct,
    total: scoreEntry.total,
    percent: scoreEntry.percent,
    requiredPercent: scoreEntry.requiredPercent,
    passed: scoreEntry.passed,
    attemptedAt: serverTimestamp(),
  });
}
