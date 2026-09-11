import CourseCard from "./CourseCard";

export default function SuggestedCoursesSection({ courses, onViewMore }) {
  if (!courses || courses.length === 0) return null;

  return (
    <section id="suggested-courses-section" className="scroll-section">
      <div className="scroll-section-header">
        <div>
          <h2>Suggested Courses for You</h2>
          <p className="sopp-section-subtext">
            Based on skills that scored below the required bar in a recent assessment.
          </p>
        </div>
      </div>

      <div className="scroll-row">
        {courses.map((course, index) => (
          <CourseCard key={course.id} course={course} index={index} onViewMore={onViewMore} />
        ))}
      </div>
    </section>
  );
}
