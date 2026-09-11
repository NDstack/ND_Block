import { useState, useEffect } from "react";
import {
  listenToSkillAssessments,
  saveSkillAssessment,
  deleteSkillAssessment,
} from "./skillAssessmentService";
import AssessmentBuilder from "./AssessmentBuilder";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// Reached from the Quick Actions card on the dashboard home, or from the
// sidebar. Every skill a company has ever written questions for (via the
// posting wizard's assessment step) lands here automatically, so this is
// also where they can review or touch up a skill's question bank without
// having to open a whole new posting.
export default function SkillAssessmentLibrary({ companyId }) {
  const [library, setLibrary] = useState({});
  const [editingSkill, setEditingSkill] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = listenToSkillAssessments(companyId, setLibrary);
    return () => unsubscribe();
  }, [companyId]);

  const skills = Object.keys(library).sort();
  const editingEntry = editingSkill ? library[editingSkill] : null;

  const handleDelete = async (skill) => {
    const confirmed = window.confirm(
      `Delete the saved assessment for "${skill}"? Postings that already used it keep their own copy — this only removes it from your reuse library.`
    );
    if (!confirmed) return;
    try {
      await deleteSkillAssessment(companyId, skill);
    } catch (err) {
      console.error("Delete Skill Assessment Error:", err);
      alert("Could not delete this assessment. Please try again.");
    }
  };

  const handleSaveEdit = async (skill, data) => {
    setSaving(true);
    try {
      await saveSkillAssessment(companyId, skill, data);
    } catch (err) {
      console.error("Save Skill Assessment Error:", err);
      alert("Could not save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel-title">
        <h2>Skill Assessment Library</h2>
      </div>
      <p className="panel-subtext">
        Every skill you've written MCQs for is saved here. Next time you post a job,
        internship, or course that needs the same skill, it loads automatically —
        edit it there, or right here.
      </p>

      {skills.length === 0 ? (
        <p className="panel-empty-text">
          No saved assessments yet. Add MCQs for a skill while posting an opportunity
          and it'll show up here.
        </p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Skill</th>
              <th>Questions</th>
              <th>Pass %</th>
              <th>Last Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((skill) => {
              const entry = library[skill];
              return (
                <tr key={skill}>
                  <td style={{ textTransform: "capitalize" }}>{skill}</td>
                  <td>{(entry.questions || []).length}</td>
                  <td>{entry.passPercent ?? 60}%</td>
                  <td>{formatDate(entry.updatedAt)}</td>
                  <td className="table-actions">
                    <button className="action-btn edit-btn" onClick={() => setEditingSkill(skill)}>
                      Edit
                    </button>
                    <button className="action-btn delete-btn" onClick={() => handleDelete(skill)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {editingEntry && (
        <div className="wizard-overlay" onClick={() => !saving && setEditingSkill(null)}>
          <div className="wizard-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="wizard-close"
              onClick={() => setEditingSkill(null)}
              aria-label="Close"
              disabled={saving}
            >
              ×
            </button>
            <AssessmentBuilder
              skill={editingSkill}
              skillIndex={0}
              totalSkills={1}
              passPercent={editingEntry.passPercent ?? 60}
              questions={editingEntry.questions || []}
              onChangePercent={(value) =>
                handleSaveEdit(editingSkill, { ...editingEntry, passPercent: value })
              }
              onAddQuestion={(q) =>
                handleSaveEdit(editingSkill, {
                  ...editingEntry,
                  questions: [...(editingEntry.questions || []), q],
                })
              }
              onRemoveQuestion={(i) =>
                handleSaveEdit(editingSkill, {
                  ...editingEntry,
                  questions: (editingEntry.questions || []).filter((_, idx) => idx !== i),
                })
              }
              onClearAll={() => handleSaveEdit(editingSkill, { ...editingEntry, questions: [] })}
              onBack={() => setEditingSkill(null)}
              onNext={() => setEditingSkill(null)}
              backLabel="Cancel"
              nextLabel="Done"
            />
          </div>
        </div>
      )}
    </section>
  );
}
