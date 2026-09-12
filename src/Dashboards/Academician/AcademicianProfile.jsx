import { useState } from "react";
import { ref, update } from "firebase/database";
import { db } from "../../firebase";
import "./AcademicianProfileStyle.css";

export default function AcademicianProfile({
  academicianData,
  onBack,
}) {
  const [department, setDepartment] = useState(
    academicianData?.department || ""
  );

  const [college, setCollege] = useState(
    academicianData?.college || ""
  );

  const [university, setUniversity] = useState(
    academicianData?.university || ""
  );

  const [designation, setDesignation] = useState(
    academicianData?.designation || ""
  );

  const [qualification, setQualification] = useState(
    academicianData?.qualification || ""
  );

  const [specialization, setSpecialization] = useState(
    academicianData?.specialization || ""
  );

  const [researchInterests, setResearchInterests] = useState(
    academicianData?.researchInterests || ""
  );

  const [skills, setSkills] = useState(
    academicianData?.skills || ""
  );

  const [experience, setExperience] = useState(
    academicianData?.experience || ""
  );

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!academicianData?.appId) {
      alert("Academician ID not found.");
      return;
    }

    setSaving(true);

    try {
      const updatedFields = {
        department,
        college,
        university,
        designation,
        qualification,
        specialization,
        researchInterests,
        skills,
        experience,
      };

      await update(
        ref(db, `academicians/${academicianData.appId}`),
        updatedFields
      );

      await update(
        ref(db, `users/${academicianData.appId}`),
        updatedFields
      );

      alert("Profile updated successfully.");
    } catch (error) {
      console.error(error);
      alert("Failed to update profile.");
    }

    setSaving(false);
  };

  return (
    <div className="academician-profile">

      {/* Header */}
      <div className="academic-profile-header">
        <button onClick={onBack}>
          ← Back
        </button>

        <h1>My Profile</h1>
      </div>

      {/* Gradient banner strip */}
      <div className="academic-profile-banner" />

      {/* Profile Summary */}
      <section className="academic-profile-summary">

        <div className="academic-profile-avatar">
          {academicianData?.name
            ? academicianData.name.charAt(0).toUpperCase()
            : "A"}
        </div>

        <div className="academic-profile-info">
          <h2>{academicianData?.name || "Academician"}</h2>

          <div className="academic-profile-details">

            <div>
              <span>Application ID</span>
              <strong>
                {academicianData?.appId || "-"}
              </strong>
            </div>

            <div>
              <span>Username</span>
              <strong>
                {academicianData?.username || "-"}
              </strong>
            </div>

            <div>
              <span>Email</span>
              <strong>
                {academicianData?.email || "-"}
              </strong>
            </div>

            <div>
              <span>Role</span>
              <strong>Academician</strong>
            </div>

          </div>
        </div>

      </section>

      {/* Academic Information */}
      <section className="academic-profile-form">

        <h2>Academic Information</h2>

        <div className="academic-form-grid">

          <div className="academic-form-group">
            <label>Department</label>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Enter department"
            />
          </div>

          <div className="academic-form-group">
            <label>College / Institution</label>
            <input
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="Enter college"
            />
          </div>

          <div className="academic-form-group">
            <label>University</label>
            <input
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Enter university"
            />
          </div>

          <div className="academic-form-group">
            <label>Designation</label>
            <input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Assistant Professor"
            />
          </div>

          <div className="academic-form-group">
            <label>Qualification</label>
            <input
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="Enter qualification"
            />
          </div>

          <div className="academic-form-group">
            <label>Area of Specialization</label>
            <input
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Enter specialization"
            />
          </div>

          <div className="academic-form-group academic-full-width">
            <label>Research Interests</label>
            <textarea
              value={researchInterests}
              onChange={(e) =>
                setResearchInterests(e.target.value)
              }
              placeholder="Enter research interests"
            />
          </div>

          <div className="academic-form-group">
            <label>Skills / Expertise</label>
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. AI, ML, Python"
            />
          </div>

          <div className="academic-form-group">
            <label>Experience</label>
            <input
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Enter experience"
            />
          </div>

        </div>

        <button
          className="academic-save-btn"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

      </section>

    </div>
  );
}