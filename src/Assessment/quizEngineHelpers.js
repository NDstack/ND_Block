import { db } from "../firebase";
import { ref, get, update, push, serverTimestamp } from "firebase/database";

// Tunable settings — not question content, just quiz behavior
export const QUIZ_LENGTH = 10;
export const OFFICIAL_TIME_PER_QUESTION = 30; // seconds
export const OFFICIAL_ATTEMPT_LIMIT = 3;

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Reads the full bank for a skill from questionBank/{skill}
export async function fetchSkillQuestions(skill) {
  const snap = await get(ref(db, `questionBank/${skill}`));
  if (!snap.exists()) return [];
  const data = snap.val();
  return Object.keys(data).map((id) => ({ id, ...data[id] }));
}
// Gets all available skills from questionBank
export async function fetchAvailableSkills() {
  const snap = await get(ref(db, "questionBank"));
  return snap.exists() ? Object.keys(snap.val()) : [];
}
// Reads which question IDs this student has already seen for a skill
export async function fetchSeenIds(appId, skill) {
  const path = `quizProgress/${appId}/${skill}/seenIds`;
  const snap = await get(ref(db, path));
  return snap.exists() ? Object.keys(snap.val()) : [];
}

// Reads current official-mode attempt count + best score for a skill
export async function fetchAssessmentScore(appId, skill) {
  const snap = await get(ref(db, `assessmentScores/${appId}/${skill}`));
  return snap.exists()
    ? snap.val()
    : { bestScore: 0, bestTotal: 0, officialAttemptsUsed: 0 };
}

// Builds a randomized quiz set, resetting rotation once pool is exhausted
export function buildQuizSet(allQuestions, seenIds, count = QUIZ_LENGTH) {
  const unseen = allQuestions.filter((q) => !seenIds.includes(q.id));
  const poolExhausted = unseen.length < count;
  const source = poolExhausted ? allQuestions : unseen;
  const picked = shuffle(source).slice(0, count);

  const withShuffledOptions = picked.map((q) => {
    const optionOrder = shuffle(
      q.options.map((text, originalIndex) => ({ text, originalIndex })),
    );
    return { ...q, optionOrder };
  });

  return { questions: withShuffledOptions, poolExhausted };
}

// Marks these question IDs as seen, replacing the set if the pool reset
export async function recordSeenIds(appId, skill, questionIds, poolExhausted) {
  const path = `quizProgress/${appId}/${skill}/seenIds`;
  const nextIds = poolExhausted ? questionIds : questionIds;
  const seenObject = {};
  nextIds.forEach((id) => (seenObject[id] = true));

  if (poolExhausted) {
    await update(ref(db, `quizProgress/${appId}/${skill}`), {
      seenIds: seenObject,
    });
  } else {
    const existing = await fetchSeenIds(appId, skill);
    existing.forEach((id) => (seenObject[id] = true));
    await update(ref(db, `quizProgress/${appId}/${skill}`), {
      seenIds: seenObject,
    });
  }
}

// Logs the attempt for auditing/history
export async function saveAttempt(
  appId,
  skill,
  mode,
  score,
  total,
  questionIds,
) {
  const attemptsRef = ref(db, `quizAttempts/${appId}/${skill}`);
  await push(attemptsRef, {
    mode,
    score,
    total,
    questionIds,
    timestamp: serverTimestamp(),
  });
}

// Updates the read-only score summary; only called for official attempts
export async function updateAssessmentScore(appId, skill, score, total) {
  const current = await fetchAssessmentScore(appId, skill);
  const isNewBest = score > (current.bestScore || 0);

  await update(ref(db, `assessmentScores/${appId}/${skill}`), {
    bestScore: isNewBest ? score : current.bestScore || 0,
    bestTotal: isNewBest ? total : current.bestTotal || 0,
    latestScore: score,
    latestTotal: total,
    officialAttemptsUsed: (current.officialAttemptsUsed || 0) + 1,
    lastAttemptAt: serverTimestamp(),
  });
}
