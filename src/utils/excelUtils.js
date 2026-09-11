import * as XLSX from "xlsx";

const normalizeHeader = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "")
    .replace(/[()./]/g, "");

const HEADER_ALIASES = {
  studentId: ["studentid", "studentno", "studentnumber", "id"],
  rollNumber: ["rollnumber", "rollno", "roll", "registrationnumber", "regno"],
  name: ["name", "fullname", "studentname", "facultyname"],
  session: ["session", "academicsession", "batch"],
  department: ["department", "dept", "branch"],
  email: ["email", "emailid", "mail"],
  facultyId: ["facultyid", "facultyidno", "facultycode", "employeeid", "employeeidno"],
  designation: ["designation", "post", "position"],
};

function mapHeaders(headers) {
  const mapping = {};
  headers.forEach((header) => {
    const normalized = normalizeHeader(header);
    Object.entries(HEADER_ALIASES).forEach(([field, aliases]) => {
      if (!mapping[field] && aliases.includes(normalized)) mapping[field] = header;
    });
  });
  return mapping;
}

export async function readExcelFile(file) {
  if (!file || !file.name.toLowerCase().endsWith(".xlsx")) {
    throw new Error("Please select an Excel .xlsx file.");
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });

  if (!rows.length) throw new Error("The selected Excel sheet is empty.");
  return rows;
}

export function normalizeRows(rows, type) {
  if (!Array.isArray(rows) || !rows.length) return [];
  const mapping = mapHeaders(Object.keys(rows[0] || {}));

  return rows.map((row, index) => {
    const getValue = (field) => mapping[field] ? String(row[mapping[field]] ?? "").trim() : "";
    const base = {
      rowNumber: index + 2,
      name: getValue("name"),
      department: getValue("department"),
      email: getValue("email").toLowerCase(),
    };

    if (type === "student") {
      return {
        ...base,
        studentId: getValue("studentId"),
        rollNumber: getValue("rollNumber"),
        session: getValue("session"),
      };
    }

    return {
      ...base,
      facultyId: getValue("facultyId"),
      designation: getValue("designation"),
    };
  });
}

export function validateRows(rows, type) {
  const errors = [];
  const seen = new Set();

  rows.forEach((row) => {
    if (!row.name) errors.push(`Row ${row.rowNumber}: Name is required.`);

    if (type === "student") {
      if (!row.studentId && !row.rollNumber) {
        errors.push(`Row ${row.rowNumber}: Student ID or Roll Number is required.`);
      }
      if (!row.session) errors.push(`Row ${row.rowNumber}: Session is required.`);
      const key = `${row.studentId.toLowerCase()}|${row.rollNumber.toLowerCase()}|${row.session.toLowerCase()}`;
      if (seen.has(key)) errors.push(`Row ${row.rowNumber}: Duplicate student record in this file.`);
      seen.add(key);
    } else {
      if (!row.facultyId) errors.push(`Row ${row.rowNumber}: Faculty ID is required.`);
      const key = row.facultyId.toLowerCase();
      if (seen.has(key)) errors.push(`Row ${row.rowNumber}: Duplicate Faculty ID in this file.`);
      seen.add(key);
    }
  });

  return errors;
}
