import { get, ref, update } from "firebase/database";
import { db } from "../firebase";

// Trims, lowercases, collapses runs of whitespace (including the
// non-breaking spaces Excel sometimes inserts), and normalizes en/em
// dash variants to a plain hyphen — Excel can visually show "2023-2027"
// while the underlying character is a different dash, which would
// otherwise fail a strict string match silently.
const clean = (value) =>
  String(value ?? "")
    .replace(/\u00a0/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[\u2010-\u2015]/g, "-");

export async function findVerifiedStudentRecord(studentId, rollNumber, session) {
  const snapshot = await get(ref(db, "institutionStudents"));
  if (!snapshot.exists()) return { match: null, foundButUnapproved: false };

  const wantedStudentId = clean(studentId);
  const wantedRoll = clean(rollNumber);
  const wantedSession = clean(session);
  const institutionsSnapshot = await get(ref(db, "institutions"));
  const institutions = institutionsSnapshot.exists() ? institutionsSnapshot.val() : {};

  let match = null;
  let foundButUnapproved = false;

  Object.entries(snapshot.val() || {}).forEach(([institutionId, records]) => {
    const institution = institutions[institutionId];

    Object.entries(records || {}).forEach(([recordId, record]) => {
      if (match) return;

      const studentMatch = wantedStudentId && clean(record.studentId) === wantedStudentId;
      const rollMatch = wantedRoll && clean(record.rollNumber) === wantedRoll;
      const idOrRollMatch = studentMatch || rollMatch;
      if (!idOrRollMatch || clean(record.session) !== wantedSession) return;

      if (!institution || institution.verificationStatus !== "approved") {
        foundButUnapproved = true;
        return;
      }

      match = { ...record, recordId, institutionId, institutionName: institution.name || "" };
    });
  });

  return { match, foundButUnapproved };
}

export async function findVerifiedAcademicianRecord(facultyId) {
  const snapshot = await get(ref(db, "institutionAcademicians"));
  if (!snapshot.exists()) return { match: null, foundButUnapproved: false };

  const institutionsSnapshot = await get(ref(db, "institutions"));
  const institutions = institutionsSnapshot.exists() ? institutionsSnapshot.val() : {};
  const wantedFacultyId = clean(facultyId);

  let match = null;
  let foundButUnapproved = false;

  Object.entries(snapshot.val() || {}).forEach(([institutionId, records]) => {
    const institution = institutions[institutionId];

    Object.entries(records || {}).forEach(([recordId, record]) => {
      if (match) return;
      if (clean(record.facultyId) !== wantedFacultyId) return;

      if (!institution || institution.verificationStatus !== "approved") {
        foundButUnapproved = true;
        return;
      }

      match = { ...record, recordId, institutionId, institutionName: institution.name || "" };
    });
  });

  return { match, foundButUnapproved };
}

export async function markInstitutionalRegistration({ type, institutionId, recordId, appId }) {
  const path = type === "student"
    ? `institutionStudents/${institutionId}/${recordId}`
    : `institutionAcademicians/${institutionId}/${recordId}`;

  await update(ref(db, path), {
    registeredAppId: appId,
    registeredAt: Date.now(),
  });
}
