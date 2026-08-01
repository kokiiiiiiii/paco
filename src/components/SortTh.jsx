export function SortTh({ label, k, align = "right", sortKey, sortDir, onSort }) {
  const active = sortKey === k;
  return (
    <th onClick={() => onSort(k)} style={{ padding: "9px 11px", textAlign: align, cursor: "pointer", userSelect: "none", color: active ? "#a78bfa" : "#6b6b8a", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", borderBottom: "1px solid #2d2d4e", background: active ? "#1e1e3a" : "transparent" }}>
      {label}{active ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
    </th>
  );
}
