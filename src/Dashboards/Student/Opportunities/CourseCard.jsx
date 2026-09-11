const COURSE_COLORS = ["#e0f2fe", "#fef3c7", "#dbeafe", "#dcfce7", "#fce7f3", "#ede9fe"];

// Two-letter initials for the icon tile, taken from the course title
// (e.g. "React - Complete Guide" -> "RC").
function initialsFromTitle(title) {
  if (!title) return "C";
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function CourseCard({ course, index, onViewMore }) {
  return (
    <div className="course-card">
      <span className="course-icon" style={{ background: COURSE_COLORS[index % COURSE_COLORS.length] }}>
        {initialsFromTitle(course.title)}
      </span>
      {/* Course name exactly as the company entered it when posting. */}
      <h3>{course.title}</h3>
      <p className="course-subtitle">{course.title}</p>
      <p className="course-rating">{course.duration ? ` ${course.duration}` : "Self-paced"}</p>
      <p className="course-price">{course.price ? `₹${course.price}` : "Free"}</p>
      <button className="view-more-btn" onClick={() => onViewMore(course)}>
        View More →
      </button>
    </div>
  );
}
