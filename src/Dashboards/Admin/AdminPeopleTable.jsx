import { useMemo, useState } from "react";
import { IconSearch, IconBan, IconCheckCircle } from "./adminIcons";

export default function AdminPeopleTable({
  icon: Icon,
  title,
  subtitle,
  rows,
  columns,
  onToggleStatus,
  emptyText,
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.appId, r.name, r.username, r.email, r.institutionName]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q)),
    );
  }, [rows, query]);

  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-title">
          {Icon && <Icon size={20} />}
          <h2>{title}</h2>
        </div>
        <div className="panel-header-actions">
          <span className="admin-count-chip">{rows.length} total</span>
          <div className="admin-search-box">
            <IconSearch size={15} />
            <input
              type="text"
              placeholder="Search by name, ID, email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>
      {subtitle && <p className="panel-subtext">{subtitle}</p>}

      <div className="admin-institution-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              {columns.map((c) => (
                <th key={c.header}>{c.header}</th>
              ))}
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5 + columns.length} className="table-empty">
                  {emptyText}
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const suspended = row.accountStatus === "suspended";
                return (
                  <tr key={row.appId || row.id}>
                    <td>{row.appId || row.id}</td>
                    <td>{row.name || "—"}</td>
                    <td>{row.email || "—"}</td>
                    {columns.map((c) => (
                      <td key={c.header}>{c.render(row)}</td>
                    ))}
                    <td>
                      <span
                        className={`status-pill ${suspended ? "status-rejected" : "status-active"}`}
                      >
                        {suspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`action-btn ${suspended ? "approve-btn" : "reject-btn"}`}
                        onClick={() => onToggleStatus(row)}
                      >
                        {suspended ? (
                          <>
                            <IconCheckCircle size={12} /> Reactivate
                          </>
                        ) : (
                          <>
                            <IconBan size={12} /> Suspend
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
