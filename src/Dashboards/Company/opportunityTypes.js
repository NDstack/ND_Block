// Defines the opportunity types a company can post, and the fields the
// posting wizard asks for, one at a time, for each type.
//
// `audience` marks who the posting is for: "student" (job/internship/
// course — shown on the student dashboard, gated behind a skill
// assessment) or "academician" (workshop/training/research/faculty
// internship/FDP/consultancy — posted via the sidebar's Opportunities
// sub-menu, read by the academician side).
//
// Every type shares: title, description, deadline.
// Each type additionally has its own specific fields.
//
// To add a field to a type later, add an entry to that type's `fields`
// array — nothing else needs to change, the wizard reads this list.

export const OPPORTUNITY_TYPES = [
  {
    id: "job",
    label: "Job",
    icon: "💼",
    prefix: "JOB",
    audience: "student",
    blurb: "Full-time or part-time roles",
    fields: [
      { key: "title", label: "Job title", type: "text", placeholder: "e.g. Frontend Developer" },
      {
        key: "jobType",
        label: "Job type",
        type: "select",
        options: ["Work-From-Home", "Work-From-Sector-Location"],
      },
      { key: "location", label: "Location", type: "text", placeholder: "e.g. Kolkata, or Remote" },
      {
        key: "employmentType",
        label: "Employment type",
        type: "select",
        options: ["Full-time", "Part-time", "Contract", "Remote"],
      },
      { key: "salary", label: "Salary / CTC (LPA)", type: "text", placeholder: "e.g. ₹6-8 LPA" },
      { key: "skills", label: "Required Skills", type: "skills", placeholder: "e.g. react, css, sql" },
      { key: "description", label: "Job description", type: "textarea", placeholder: "Responsibilities" },
      { key: "perks", label: "Perks", type: "text", placeholder: "e.g. required documents" },
      { key: "deadline", label: "Application deadline", type: "date" },
    ],
  },
  {
    id: "internship",
    label: "Internship",
    icon: "🎓",
    prefix: "INT",
    audience: "student",
    blurb: "Short-term roles for students",
    fields: [
      { key: "title", label: "Internship title", type: "text", placeholder: "e.g. Data Analyst Intern" },
      { key: "location", label: "Location", type: "text", placeholder: "e.g. Kolkata, or Remote" },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 3 months" },
      { key: "skills", label: "Required Skills", type: "skills", placeholder: "e.g. figma, communication" },
      { key: "stipend", label: "Stipend", type: "text", placeholder: "e.g. ₹15,000/month" },
      { key: "description", label: "Internship description", type: "textarea", placeholder: "What the intern will work on..." },
      { key: "deadline", label: "Application deadline", type: "date" },
    ],
  },
  {
    id: "workshop",
    label: "Workshop",
    icon: "🛠️",
    prefix: "WOR",
    audience: "academician",
    blurb: "Hands-on sessions",
    fields: [
      { key: "title", label: "Workshop title", type: "text", placeholder: "e.g. Intro to Cloud Deployment" },
      { key: "mode", label: "Mode", type: "select", options: ["Online", "Offline"] },
      { key: "eventDate", label: "Workshop date", type: "date" },
      { key: "fee", label: "Fee (leave blank if free)", type: "text", placeholder: "e.g. Free, or ₹500" },
      { key: "description", label: "Workshop description", type: "textarea", placeholder: "What this workshop covers..." },
      { key: "deadline", label: "Registration deadline", type: "date" },
    ],
  },
  {
    id: "research",
    label: "Research",
    icon: "🔬",
    prefix: "RES",
    audience: "academician",
    blurb: "Research assistantships & collaborations",
    fields: [
      { key: "title", label: "Research opportunity title", type: "text", placeholder: "e.g. ML for Healthcare RA position" },
      { key: "domain", label: "Domain / field", type: "text", placeholder: "e.g. Machine Learning, Biotech" },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 6 months" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Scope of research, expected outcomes..." },
      { key: "deadline", label: "Application deadline", type: "date" },
    ],
  },
  {
    id: "training",
    label: "Training",
    icon: "📘",
    prefix: "TRA",
    audience: "academician",
    blurb: "Structured skill-building programs",
    fields: [
      { key: "title", label: "Training program title", type: "text", placeholder: "e.g. Cybersecurity Fundamentals" },
      { key: "mode", label: "Mode", type: "select", options: ["Online", "Offline"] },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 4 weeks" },
      { key: "fee", label: "Fee (leave blank if free)", type: "text", placeholder: "e.g. Free, or ₹2,000" },
      { key: "description", label: "Program description", type: "textarea", placeholder: "What this training covers..." },
      { key: "deadline", label: "Enrollment deadline", type: "date" },
    ],
  },
  {
    id: "course",
    label: "Course",
    icon: "📚",
    prefix: "COU",
    audience: "student",
    blurb: "Self-paced or scheduled courses",
    fields: [
      { key: "title", label: "Course title", type: "text", placeholder: "e.g. Full-Stack Web Development" },
      { key: "price", label: "Price (leave blank if free)", type: "text", placeholder: "e.g. Free, or ₹4,999" },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 8 weeks" },
      { key: "skills", label: "Skills covered", type: "skills", placeholder: "e.g. react, javascript" },
      { key: "syllabusLink", label: "Syllabus link (optional)", type: "text", placeholder: "https://..." },
      { key: "description", label: "Course description", type: "textarea", placeholder: "What students will learn..." },
      { key: "deadline", label: "Enrollment deadline", type: "date" },
    ],
  },
  {
    id: "facultyInternship",
    label: "Faculty Internship",
    icon: "🎓",
    prefix: "FAC",
    audience: "academician",
    blurb: "Internship placements designed for teaching faculty",
    fields: [
      { key: "title", label: "Faculty internship title", type: "text", placeholder: "e.g. Summer Faculty Internship 2026" },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 4 weeks" },
      { key: "stipend", label: "Stipend", type: "text", placeholder: "e.g. ₹20,000" },
      { key: "eligibility", label: "Eligibility", type: "text", placeholder: "e.g. Assistant Professor & above" },
      { key: "description", label: "Description", type: "textarea", placeholder: "What the internship involves..." },
      { key: "deadline", label: "Application deadline", type: "date" },
    ],
  },
  {
    id: "fdp",
    label: "Faculty Development Program",
    icon: "📈",
    prefix: "FDP",
    audience: "academician",
    blurb: "Structured programs to upskill faculty members",
    fields: [
      { key: "title", label: "FDP title", type: "text", placeholder: "e.g. AI in Higher Education" },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 5 days" },
      { key: "certification", label: "Certification provided", type: "text", placeholder: "e.g. Yes, joint certificate" },
      { key: "description", label: "Description", type: "textarea", placeholder: "What this FDP covers..." },
      { key: "deadline", label: "Enrollment deadline", type: "date" },
    ],
  },
  {
    id: "consultancy",
    label: "Consultancy",
    icon: "🧭",
    prefix: "CON",
    audience: "academician",
    blurb: "Paid consultancy assignments for domain experts",
    fields: [
      { key: "title", label: "Consultancy title", type: "text", placeholder: "e.g. Curriculum Design Consultancy" },
      { key: "budget", label: "Budget", type: "text", placeholder: "e.g. ₹50,000" },
      { key: "duration", label: "Duration", type: "text", placeholder: "e.g. 3 months" },
      { key: "deliverables", label: "Key deliverables", type: "textarea", placeholder: "What should the consultant deliver?" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Additional context..." },
      { key: "deadline", label: "Application deadline", type: "date" },
    ],
  },
];

export function getOpportunityType(typeId) {
  return OPPORTUNITY_TYPES.find((t) => t.id === typeId);
}

// Splits postings by who they're for — the company Opportunities sidebar
// posts academician-audience types (Workshop/Training/Research/Faculty
// Internship/FDP/Consultancy) as sub-items, while the student dashboard
// only ever reads job/internship/course (see STUDENT_OPP_TYPES in
// opportunityService.js).
export function getAcademicianTypes() {
  return OPPORTUNITY_TYPES.filter((t) => t.audience === "academician");
}

export function getStudentTypes() {
  return OPPORTUNITY_TYPES.filter((t) => t.audience === "student");
}

export function isExpired(deadline) {
  if (!deadline) return false;
  // deadline stored as "YYYY-MM-DD"; compare against today's date only.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(deadline);
  return d < today;
}

// --- Skill-assessment settings (shared by the company's posting wizard
// and the student's apply-time assessment) ---

// A company can write at most this many MCQs per skill it lists.
export const MAX_QUESTIONS_PER_SKILL = 10;

// Regardless of how many skills/questions exist, a student only ever
// answers this many, picked at random across the skills.
export const ASSESSMENT_QUESTION_COUNT = 20;

// Whole-assessment countdown, in seconds.
export const ASSESSMENT_TIME_LIMIT_SECONDS = 60;

// Types that gate "Apply" behind a skill assessment (only the ones
// students actually apply to from the dashboard).
export const ASSESSABLE_TYPES = ["job", "internship", "course"];