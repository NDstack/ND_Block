import "./StudentDashStyle.css";
import "./Opportunities/Opportunities.css";
import { useState, useRef, useEffect, useMemo } from "react";
import StudentProfile from "./StudentProfile";
import CVBuilder from "./CVBuilder";
import QuizEngine from "../../Assessment/QuizEngine";
import { isExpired } from "../Company/opportunityTypes";
import {
  listenToOpportunities,
  listenToStudentApplications,
  listenToAssessmentAttempts,
  matchScore,
  sortNewestFirst,
  hasAssessmentQuestions,
  isBlockedToday,
  getSuggestedCourses,
} from "./Opportunities/opportunityService";
import { listenToCompanySkillAttempts } from "./Opportunities/companySkillService";
import OpportunityCard from "./Opportunities/OpportunityCard";
import CourseCard from "./Opportunities/CourseCard";
import OpportunityDetailModal from "./Opportunities/OpportunityDetailModal";
import ApplyModal from "./Opportunities/ApplyModal";
import AssessmentModal from "./Opportunities/AssessmentModal";
import CategoryPage from "./Opportunities/CategoryPage";
import ApplicationsSection from "./Opportunities/ApplicationsSection";
import SuggestedCoursesSection from "./Opportunities/SuggestedCoursesSection";
import CompanyAssessments from "./Opportunities/CompanyAssessments";

import skillAssessmentIcon from "../../assets/icons/assessment.png";
import applicationsIcon from "../../assets/icons/applications.png";
import recommendedIcon from "../../assets/icons/recommended.png";
import skillTileIcon from "../../assets/icons/skill-tile.png";

const featureIcons = {
  quiz: skillAssessmentIcon,
  applications: applicationsIcon,
  recommended: recommendedIcon,
};

const skillTileColors = ["#6c5ce7", "#16a34a", "#2563eb", "#f59e0b", "#ec4899", "#0d9488"];

export default function StudentDashboard({ studentData, view, onViewChange }) {
  const [selectedSkill, setSelectedSkill] = useState(null);
  const recommendedRowRef = useRef(null);
  const coursesRowRef = useRef(null);

  const [opportunities, setOpportunities] = useState([]);
  const [studentApplications, setStudentApplications] = useState([]);
  const [assessmentAttempts, setAssessmentAttempts] = useState({});
  const [companySkillAttempts, setCompanySkillAttempts] = useState({});
  const [detailOpportunity, setDetailOpportunity] = useState(null);
  const [applyOpportunity, setApplyOpportunity] = useState(null);
  const [assessmentOpportunity, setAssessmentOpportunity] = useState(null);

  useEffect(() => {
    const unsubscribe = listenToOpportunities(setOpportunities);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = listenToStudentApplications(studentData?.appId, setStudentApplications);
    return () => unsubscribe();
  }, [studentData?.appId]);

  useEffect(() => {
    const unsubscribe = listenToAssessmentAttempts(studentData?.appId, setAssessmentAttempts);
    return () => unsubscribe();
  }, [studentData?.appId]);

  useEffect(() => {
    const unsubscribe = listenToCompanySkillAttempts(studentData?.appId, setCompanySkillAttempts);
    return () => unsubscribe();
  }, [studentData?.appId]);

  const appliedIds = useMemo(
    () => new Set(studentApplications.map((a) => a.opportunityId)),
    [studentApplications]
  );

  const applySkillScores = useMemo(() => {
    if (!applyOpportunity) return {};
    const companyBank = companySkillAttempts[applyOpportunity.companyId] || {};
    const oppSkills = Array.isArray(applyOpportunity.skills) ? applyOpportunity.skills : [];
    const scores = {};
    oppSkills.forEach((skill) => {
      if (companyBank[skill]) scores[skill] = companyBank[skill];
    });
    return scores;
  }, [applyOpportunity, companySkillAttempts]);

  const studentSkills = useMemo(() => {
    const skills = studentData?.skills;
    if (Array.isArray(skills)) return skills;
    if (typeof skills === "string" && skills.length > 0) {
      return skills.split(",").map((s) => s.trim().toLowerCase());
    }
    return [];
  }, [studentData]);

  const recommendedOpportunities = useMemo(() => {
    const active = opportunities.filter((o) => !isExpired(o.deadline));
    return active
      .map((o) => ({ ...o, _score: matchScore(o, studentSkills) }))
      .sort((a, b) => b._score - a._score || (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 8);
  }, [opportunities, studentSkills]);

  const certificationCourses = useMemo(
    () => sortNewestFirst(opportunities.filter((o) => o.type === "course")).slice(0, 8),
    [opportunities]
  );

  const failedSkills = useMemo(() => {
    const set = new Set();
    Object.values(assessmentAttempts).forEach((attempt) => {
      if (!attempt.passed && Array.isArray(attempt.failedSkills)) {
        attempt.failedSkills.forEach((s) => set.add(s));
      }
    });
    return Array.from(set);
  }, [assessmentAttempts]);

  const suggestedCourses = useMemo(
    () => getSuggestedCourses(opportunities, failedSkills),
    [opportunities, failedSkills]
  );

  const scrollToRecommended = () => {
    document.getElementById("recommended-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const openDetail = (opportunity) => setDetailOpportunity(opportunity);
  const closeDetail = () => setDetailOpportunity(null);

  const handleApplyClick = (opportunity) => {
    setDetailOpportunity(null);
    const attempt = assessmentAttempts[opportunity.id];

    if (attempt?.passed) {
      setApplyOpportunity(opportunity);
      return;
    }
    if (isBlockedToday(attempt)) {
      alert(
        "You didn't reach the required score for this opportunity's assessment today. You can try again tomorrow."
      );
      return;
    }
    if (hasAssessmentQuestions(opportunity)) {
      setAssessmentOpportunity(opportunity);
      return;
    }
    setApplyOpportunity(opportunity);
  };

  const closeApply = () => setApplyOpportunity(null);

  const handleApplySubmitted = () => {
    setApplyOpportunity(null);
    alert("Your application has been submitted!");
  };

  const closeAssessment = () => setAssessmentOpportunity(null);

  const handleAssessmentFinish = (passed) => {
    const opportunity = assessmentOpportunity;
    setAssessmentOpportunity(null);
    if (passed && opportunity) {
      setApplyOpportunity(opportunity);
    }
  };

  // Modals are shared across the dashboard view and the category views,
  // so every "View More" / "Apply" button anywhere on this component
  // renders through the same set of overlays.
  const opportunityModals = (
    <>
      {detailOpportunity && (
        <OpportunityDetailModal
          opportunity={detailOpportunity}
          alreadyApplied={appliedIds.has(detailOpportunity.id)}
          onClose={closeDetail}
          onApply={handleApplyClick}
        />
      )}
      {assessmentOpportunity && (
        <AssessmentModal
          opportunity={assessmentOpportunity}
          studentData={studentData}
          onClose={closeAssessment}
          onFinish={handleAssessmentFinish}
        />
      )}
      {applyOpportunity && (
        <ApplyModal
          opportunity={applyOpportunity}
          studentData={studentData}
          skillScores={applySkillScores}
          onClose={closeApply}
          onSubmitted={handleApplySubmitted}
        />
      )}
    </>
  );

  if (view === "profile") {
    return (
      <StudentProfile
        studentData={studentData}
        onBack={() => onViewChange("dashboard")}
        onOpenCV={() => onViewChange("cv")}
      />
    );
  }

  if (view === "cv") {
    return (
      <CVBuilder
        studentData={studentData}
        onBack={() => onViewChange("profile")}
      />
    );
  }

  if (view === "companySkills") {
    return (
      <>
        <CompanyAssessments
          opportunities={opportunities}
          studentData={studentData}
          studentSkills={studentSkills}
          companySkillAttempts={companySkillAttempts}
          appliedIds={appliedIds}
          onViewMore={openDetail}
          onBack={() => onViewChange("dashboard")}
        />
        {opportunityModals}
      </>
    );
  }

  if (view === "quiz") {
    if (!selectedSkill) {
      return (
        <SkillPicker
          skills={studentData.skills}
          onSelect={(skill) => setSelectedSkill(skill)}
          onBack={() => onViewChange("dashboard")}
        />
      );
    }

    return (
      <QuizEngine
        appId={studentData.appId}
        skill={selectedSkill}
        onGoHome={() => {
          setSelectedSkill(null);
          onViewChange("dashboard");
        }}
      />
    );
  }

  if (view === "studentFinder") {
    return (
      <div className="placeholder-page">
        <button className="placeholder-back" onClick={() => onViewChange("dashboard")}>
          ← Back to Dashboard
        </button>
        <div className="placeholder-content">
          <span className="placeholder-icon placeholder-icon-finder">🔍</span>
          <h1>Student Finder</h1>
          <p>This section is coming soon.</p>
        </div>
      </div>
    );
  }

  if (view === "innovationHub") {
    return (
      <div className="placeholder-page">
        <button className="placeholder-back" onClick={() => onViewChange("dashboard")}>
          ← Back to Dashboard
        </button>
        <div className="placeholder-content">
          <span className="placeholder-icon placeholder-icon-hub">💡</span>
          <h1>Innovation Challenge Hub</h1>
          <p>This section is coming soon.</p>
        </div>
      </div>
    );
  }

  if (view === "jobs" || view === "internships" || view === "courses") {
    const typeId = view === "jobs" ? "job" : view === "internships" ? "internship" : "course";
    const label = view === "jobs" ? "Jobs" : view === "internships" ? "Internships" : "Courses";

    return (
      <>
        <CategoryPage
          type={typeId}
          label={label}
          opportunities={opportunities}
          appliedIds={appliedIds}
          onViewMore={openDetail}
        />
        {opportunityModals}
      </>
    );
  }

  const firstName = studentData?.name?.split(" ")[0] || "Student";

  return (
    <div className="student-dashboard">
      <section className="home-hero">
        
        <div className="home-hero-text">
          <h1>
            Welcome <span className="accent">{firstName}!</span>
          </h1>
          <p>Let's help you land your dream career.</p>
          <button className="welcome-cta" onClick={() => onViewChange("profile")}>
            Go to Profile →
          </button>
        </div>
      </section>

      <section className="feature-row">
        <div className="feature-card" onClick={() => onViewChange("companySkills")}>
          <span className="feature-icon icon-purple">
            <img src={featureIcons.quiz} alt="Skill Assessment" />
          </span>
          <div>
            <h3>Skill Assessment</h3>
            <p>Take a company's assessment and see how you match up</p>
          </div>
        </div>

        <div
          className="feature-card"
          onClick={() => document.getElementById("applications-section")?.scrollIntoView({ behavior: "smooth" })}
        >
          <span className="feature-icon icon-green">
            <img src={featureIcons.applications} alt="My Applications" />
          </span>
          <div>
            <h3>My Applications</h3>
            <p>Track your applied opportunities</p>
          </div>
        </div>

        <div className="feature-card" onClick={scrollToRecommended}>
          <span className="feature-icon icon-blue">
            <img src={featureIcons.recommended} alt="Recommended" />
          </span>
          <div>
            <h3>Recommended</h3>
            <p>Top jobs & internships for you</p>
          </div>
        </div>

        <div
          className="feature-card feature-card-highlight feature-card-finder"
          onClick={() => onViewChange("studentFinder")}
        >
          <span className="feature-badge">New</span>
          <span className="feature-icon icon-finder">🔍</span>
          <div>
            <h3>Student Finder</h3>
            <p>Discover and connect with other students</p>
          </div>
        </div>

        <div
          className="feature-card feature-card-highlight feature-card-hub"
          onClick={() => onViewChange("innovationHub")}
        >
          <span className="feature-badge">New</span>
          <span className="feature-icon icon-hub">💡</span>
          <div>
            <h3>Innovation Challenge Hub</h3>
            <p>Explore challenges and showcase your ideas</p>
          </div>
        </div>
      </section>

      {/* Recommended for you */}
      <section id="recommended-section" className="scroll-section">
        <div className="scroll-section-header">
          <h2>Recommended for you</h2>
        </div>

        <div className="scroll-row" ref={recommendedRowRef}>
          {recommendedOpportunities.length === 0 ? (
            <p className="sopp-empty">No matching opportunities yet — check back soon.</p>
          ) : (
            recommendedOpportunities.map((item) => (
              <OpportunityCard
                key={item.id}
                opportunity={item}
                alreadyApplied={appliedIds.has(item.id)}
                onViewMore={openDetail}
              />
            ))
          )}
        </div>
      </section>

      {/* My Applications */}
      <ApplicationsSection applications={studentApplications} />

      {/* Suggested Courses — only shown once a skill has fallen short somewhere */}
      <SuggestedCoursesSection courses={suggestedCourses} onViewMore={openDetail} />

      {/* Certification Courses */}
      <section className="scroll-section">
        <div className="scroll-section-header">
          <h2>Certification Courses</h2>
        </div>

        <div className="scroll-row" ref={coursesRowRef}>
          {certificationCourses.length === 0 ? (
            <p className="sopp-empty">No courses posted yet — check back soon.</p>
          ) : (
            certificationCourses.map((course, index) => (
              <CourseCard key={course.id} course={course} index={index} onViewMore={openDetail} />
            ))
          )}
        </div>
      </section>

      {opportunityModals}
    </div>
  );
}

function SkillPicker({ skills, onSelect, onBack }) {
  const skillList = Array.isArray(skills)
    ? skills
    : typeof skills === "string" && skills.length > 0
      ? skills.split(",").map((s) => s.trim())
      : [];

  return (
    <div className="student-dashboard">
      <section className="student-welcome">
        <div>
          <h1>Skill Assessment</h1>
          <p>Pick a skill to start a practice quiz.</p>
        </div>
      </section>

      <section className="skill-tile-grid">
        {skillList.length === 0 && (
          <p>Add skills to your profile to unlock quizzes.</p>
        )}

        {skillList.map((skill, index) => (
          <div className="skill-tile" key={skill}>
            <span
              className="skill-tile-icon"
              style={{ background: skillTileColors[index % skillTileColors.length] }}
            >
              <img src={skillTileIcon} alt={skill} />
            </span>
            <h3>{skill}</h3>
            <button onClick={() => onSelect(skill)}>Quiz</button>
          </div>
        ))}
      </section>

      <button onClick={onBack} className="skill-picker-back">
        Back to Dashboard
      </button>
    </div>
  );
}