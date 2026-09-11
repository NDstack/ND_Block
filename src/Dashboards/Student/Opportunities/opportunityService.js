import { ref, onValue, push, set, serverTimestamp } from "firebase/database";
import { db } from "../../../firebase";
import { ASSESSMENT_QUESTION_COUNT } from "../../Company/opportunityTypes";

export const STUDENT_OPP_TYPES = ["job", "internship", "course"];

export function listenToOpportunities(onChange) {
  const oppRef = ref(db, "opportunities");

  const unsubscribe = onValue(oppRef, (snapshot) => {
    const val = snapshot.val() || {};
    const list = [];

    Object.entries(val).forEach(([typeId, typeNode]) => {
      if (!STUDENT_OPP_TYPES.includes(typeId)) return;

      Object.entries(typeNode || {}).forEach(([oppId, data]) => {
        list.push({
          ...data,
          id: data.id || oppId,
          type: data.type || typeId,
        });
      });
    });

    onChange(list);
  });

  return unsubscribe;
}

// "Already Applied" showing
export function listenToStudentApplications(studentId, onChange) {
  if (!studentId) {
    onChange([]);
    return () => {};
  }

  const appsRef = ref(db, "applications");

  const unsubscribe = onValue(appsRef, (snapshot) => {
    const val = snapshot.val() || {};
    const list = Object.entries(val)
      .map(([id, data]) => ({ id, ...data }))
      .filter((a) => a.studentId === studentId);

    onChange(list);
  });

  return unsubscribe;
}

// `skillScores` (optional) is this student's company-skill assessment
// results for whichever of this opportunity's required skills they've
// taken with this company — see companySkillService.js. Stored on the
// application separately from the free-text `applicantSkills` field so
// the company can see verified scores, not just a self-reported list.
export async function submitApplication({ opportunity, studentData, formValues, skillScores }) {
  const newApplicationRef = push(ref(db, "applications"));

  await set(newApplicationRef, {
    studentId: studentData.appId,
    companyId: opportunity.companyId,
    companyName: opportunity.companyName || "",
    opportunityId: opportunity.id,
    opportunityType: opportunity.type,
    oppTitle: opportunity.title || "",
    applicantType: "student",
    status: "pending",
    applicantName: formValues.name,
    applicantSkills: formValues.skills,
    applicantPhone: formValues.phone,
    applicantEmail: formValues.email,
    applicantResume: formValues.resume,
    applicantSkillScores: skillScores || {},
    appliedAt: serverTimestamp(),
  });

  return newApplicationRef.key;
}

// Match score for "Recommended for you": both the student's profile and
// company postings now store skills the same way — a lowercase array —
// so this is a straight overlap count. Older postings that only have the
// legacy free-text "skill" field fall back to a text search.
export function matchScore(opportunity, studentSkills) {
  if (!studentSkills || studentSkills.length === 0) return 0;

  const cleanedStudentSkills = studentSkills.map((s) => String(s).trim().toLowerCase());
  const oppSkills = Array.isArray(opportunity.skills)
    ? opportunity.skills.map((s) => String(s).trim().toLowerCase())
    : [];

  if (oppSkills.length > 0) {
    return cleanedStudentSkills.filter((s) => oppSkills.includes(s)).length;
  }

  // Legacy fallback for opportunities posted before skills became an array.
  const haystack = `${opportunity.skill || ""} ${opportunity.title || ""} ${opportunity.description || ""}`.toLowerCase();
  let score = 0;
  cleanedStudentSkills.forEach((skill) => {
    if (skill && haystack.includes(skill)) score += 1;
  });
  return score;
}

export function sortNewestFirst(list) {
  return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// --- Skill assessment (apply-time MCQ gate) ---

export function hasAssessmentQuestions(opportunity) {
  const questionsBySkill = opportunity?.assessment?.questions || {};
  return Object.values(questionsBySkill).some((list) => Array.isArray(list) && list.length > 0);
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Picks up to ASSESSMENT_QUESTION_COUNT questions, drawn round-robin
// across every skill so no single skill can flood the quiz, then shuffles
// the final order. Each returned question is tagged with its skill so
// scoring can be broken down per skill afterwards.
export function pickAssessmentQuestions(assessment, count = ASSESSMENT_QUESTION_COUNT) {
  const questionsBySkill = assessment?.questions || {};
  const pools = Object.entries(questionsBySkill).map(([skill, questions]) => ({
    skill,
    items: shuffle(questions || []).map((q) => ({ ...q, skill })),
  }));

  const picked = [];
  let round = 0;
  let addedThisRound = true;

  while (picked.length < count && addedThisRound) {
    addedThisRound = false;
    for (const pool of pools) {
      if (picked.length >= count) break;
      if (pool.items[round]) {
        picked.push(pool.items[round]);
        addedThisRound = true;
      }
    }
    round += 1;
  }

  return shuffle(picked);
}

// Scores answers per skill against the company's pass percentage for
// that skill. `answers` is { [questionIndex]: chosenOptionIndex }.
export function computeAssessmentResult(assessment, pickedQuestions, answers) {
  const bySkill = {};

  pickedQuestions.forEach((q, i) => {
    if (!bySkill[q.skill]) bySkill[q.skill] = { correct: 0, total: 0 };
    bySkill[q.skill].total += 1;
    if (answers[i] === q.correct) bySkill[q.skill].correct += 1;
  });

  const scores = {};
  const failedSkills = [];
  let passed = true;

  Object.entries(bySkill).forEach(([skill, { correct, total }]) => {
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    const requiredPercent = assessment?.passPercent?.[skill] ?? 60;
    const skillPassed = percent >= requiredPercent;

    scores[skill] = { correct, total, percent, requiredPercent, passed: skillPassed };
    if (!skillPassed) {
      passed = false;
      failedSkills.push(skill);
    }
  });

  return { scores, failedSkills, passed };
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// Subscribes to this student's assessment attempts, keyed by opportunity
// ID, e.g. { JOB00001: { passed, date, failedSkills, scores } }.
export function listenToAssessmentAttempts(studentId, onChange) {
  if (!studentId) {
    onChange({});
    return () => {};
  }

  const attemptsRef = ref(db, `assessmentAttempts/${studentId}`);
  const unsubscribe = onValue(attemptsRef, (snapshot) => {
    onChange(snapshot.val() || {});
  });

  return unsubscribe;
}

// Records the result of one assessment attempt. A failing attempt blocks
// re-applying to this opportunity until the date changes (checked against
// `date` by the caller); a passing attempt lets the student go straight to
// Apply, no need to retake it later.
export async function recordAssessmentAttempt({ studentId, opportunity, passed, scores, failedSkills }) {
  await set(ref(db, `assessmentAttempts/${studentId}/${opportunity.id}`), {
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title || "",
    date: todayStr(),
    passed,
    scores,
    failedSkills,
    attemptedAt: serverTimestamp(),
  });
}

export function isBlockedToday(attempt) {
  return !!attempt && !attempt.passed && attempt.date === todayStr();
}

// Courses to recommend when a student falls short of the required score
// on a skill: any company-posted course whose own skills list includes
// that skill.
export function getSuggestedCourses(opportunities, failedSkills) {
  if (!failedSkills || failedSkills.length === 0) return [];

  const lowerFailed = failedSkills.map((s) => String(s).toLowerCase());
  return opportunities.filter((o) => {
    if (o.type !== "course") return false;
    const courseSkills = Array.isArray(o.skills) ? o.skills.map((s) => String(s).toLowerCase()) : [];
    return courseSkills.some((s) => lowerFailed.includes(s));
  });
}
