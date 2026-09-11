// Reusable MCQ question banks, scoped per company and keyed by skill
// name (the same lowercase string used in an opportunity's `skills`
// array). Once a company writes questions for a skill in the posting
// wizard, they're saved here — so the next posting that asks for the
// same skill can load them straight away instead of starting blank.
//
// Firebase shape:  skillAssessments/{companyId}/{skill}
//   { skill, passPercent, questions: [{text, options, correct}], updatedAt }

import { ref, onValue, set, get, remove, serverTimestamp } from "firebase/database";
import { db } from "../../firebase";

export function listenToSkillAssessments(companyId, onChange) {
  if (!companyId) {
    onChange({});
    return () => {};
  }

  const libraryRef = ref(db, `skillAssessments/${companyId}`);
  const unsubscribe = onValue(libraryRef, (snapshot) => {
    onChange(snapshot.val() || {});
  });

  return unsubscribe;
}

// One-off lookup (no live subscription) — used by the wizard the moment
// it lands on a skill's assessment screen.
export async function getSavedSkillAssessment(companyId, skill) {
  if (!companyId || !skill) return null;
  const snapshot = await get(ref(db, `skillAssessments/${companyId}/${skill}`));
  return snapshot.exists() ? snapshot.val() : null;
}

// Upserts a skill's question bank. Called after a posting goes live (or
// is edited) so whatever the company just wrote/edited becomes the new
// saved version for next time. Skips saving a skill with zero questions.
export async function saveSkillAssessment(companyId, skill, { passPercent, questions }) {
  if (!companyId || !skill || !questions || questions.length === 0) return;

  await set(ref(db, `skillAssessments/${companyId}/${skill}`), {
    skill,
    passPercent,
    questions,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSkillAssessment(companyId, skill) {
  if (!companyId || !skill) return;
  await remove(ref(db, `skillAssessments/${companyId}/${skill}`));
}
