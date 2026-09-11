import { useState } from "react";
import { ref, push, set } from "firebase/database";
import { db } from "../firebase";
import { readExcelFile, normalizeRows, validateRows } from "../utils/excelUtils";

export default function InstitutionExcelUploader({ type, institutionId, institutionName, onUploaded }) {
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const label = type === "student" ? "Student" : "Academician";

  const handleFile = async (event) => {
    const selected = event.target.files?.[0];
    setFile(selected || null);
    setRows([]);
    setErrors([]);
    setMessage("");
    if (!selected) return;

    try {
      const parsed = await readExcelFile(selected);
      const normalized = normalizeRows(parsed, type);
      const validationErrors = validateRows(normalized, type);
      setRows(normalized);
      setErrors(validationErrors.slice(0, 20));
      setMessage(validationErrors.length ? `${validationErrors.length} validation issue(s) found.` : `${normalized.length} record(s) ready to upload.`);
    } catch (error) {
      setErrors([error.message]);
    }
  };

  const upload = async () => {
    if (!institutionId || !rows.length || errors.length) return;
    setLoading(true);
    setMessage("");
    try {
      const collection = type === "student" ? "institutionStudents" : "institutionAcademicians";
      const timestamp = Date.now();
      await Promise.all(
        rows.map((row) => {
          const recordRef = push(ref(db, `${collection}/${institutionId}`));
          const { rowNumber, ...record } = row;
          return set(recordRef, {
            ...record,
            institutionId,
            institutionName: institutionName || "",
            uploadedAt: timestamp,
            registeredAppId: null,
          });
        })
      );
      setMessage(`${rows.length} ${label.toLowerCase()} record(s) uploaded successfully.`);
      setRows([]);
      setFile(null);
      onUploaded?.();
    } catch (error) {
      console.error("Excel upload error:", error);
      setMessage(`Upload failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="institution-panel">
      <div className="institution-panel-header">
        <div>
          <h2>Upload {label} Data</h2>
          <p>Upload an .xlsx file. Required: {type === "student" ? "Student ID or Roll Number + Session + Name" : "Faculty ID + Name"}.</p>
        </div>
      </div>

      <input type="file" accept=".xlsx" onChange={handleFile} disabled={loading} />

      {file && <p className="institution-file-name">Selected: {file.name}</p>}
      {message && <p className={`institution-message ${errors.length ? "error" : "success"}`}>{message}</p>}

      {errors.length > 0 && (
        <div className="institution-errors">
          {errors.map((error, index) => <div key={index}>{error}</div>)}
        </div>
      )}

      {rows.length > 0 && !errors.length && (
        <>
          <div className="institution-preview-count">Preview: {rows.length} valid record(s)</div>
          <div className="institution-table-wrap">
            <table className="institution-table">
              <thead>
                <tr>
                  <th>{type === "student" ? "Student ID" : "Faculty ID"}</th>
                  {type === "student" && <th>Roll Number</th>}
                  <th>Name</th>
                  {type === "student" && <th>Session</th>}
                  <th>Department</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 8).map((row) => (
                  <tr key={row.rowNumber}>
                    <td>{type === "student" ? row.studentId || "—" : row.facultyId}</td>
                    {type === "student" && <td>{row.rollNumber || "—"}</td>}
                    <td>{row.name}</td>
                    {type === "student" && <td>{row.session}</td>}
                    <td>{row.department || "—"}</td>
                    <td>{row.email || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="institution-primary-btn" onClick={upload} disabled={loading}>
            {loading ? "Uploading..." : `Upload ${rows.length} Record(s)`}
          </button>
        </>
      )}
    </section>
  );
}
