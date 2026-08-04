import { useState } from "react";
import { CATEGORIES, CATEGORY_COLORS } from "../constants.js";
import { fmtMoney } from "../utils/format.js";
import { inputStyle } from "../styles.js";
import { CountryFilterBar } from "./CountryFilterBar.jsx";
import { SortTh } from "./SortTh.jsx";

export function RecordsTab({
  countries, countryMap, records, filterCountry, setFilterCountry, singleCountry,
  showForm, setShowForm, editId, setEditId, form, setForm, handleSubmit,
  filterCat, setFilterCat, filteredRecords, sortKey, sortDir, handleSort,
  handleEdit, handleDelete,
}) {
  const [deletePendingId, setDeletePendingId] = useState(null);

  function confirmDelete() {
    handleDelete(deletePendingId);
    setDeletePendingId(null);
  }

  return (
    <div>
      <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, marginBottom: 14, overflow: "hidden" }}>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ date: new Date().toISOString().slice(0, 10), category: "競馬", countryId: "JP", bet: "", win: "", memo: "" }); }}
          style={{ width: "100%", padding: "13px 16px", background: "transparent", border: "none", color: "#e2e2f0", cursor: "pointer", textAlign: "left", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", background: "#7c3aed", fontSize: 15 }}>+</span>
          {editId !== null ? "記録を編集" : "新しい記録を追加"}
        </button>
        {showForm && (
          <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>日付</div>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inputStyle} />
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>種類</div>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={inputStyle}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>国</div>
                <select value={form.countryId} onChange={e => setForm(f => ({ ...f, countryId: e.target.value }))} style={inputStyle}>
                  {countries.map(c => <option key={c.id} value={c.id}>{c.name} ({c.currencyCode})</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>
                  投資額 ({countryMap[form.countryId]?.currencyCode})
                </div>
                <input type="number" placeholder="例: 5000" value={form.bet} onChange={e => setForm(f => ({ ...f, bet: e.target.value }))} style={inputStyle} />
              </div>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>
                  払戻額 ({countryMap[form.countryId]?.currencyCode})
                </div>
                <input type="number" placeholder="0" value={form.win} onChange={e => setForm(f => ({ ...f, win: e.target.value }))} style={inputStyle} />
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>メモ</div>
              <input type="text" placeholder="レース名、会場、戦略など" value={form.memo} onChange={e => setForm(f => ({ ...f, memo: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={handleSubmit} style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                {editId !== null ? "更新する" : "追加する"}
              </button>
              <button onClick={() => { setShowForm(false); setEditId(null); }} style={{ background: "#2d2d4e", color: "#6b6b8a", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontSize: 14 }}>
                キャンセル
              </button>
            </div>
          </div>
        )}
      </div>

      <CountryFilterBar countries={countries} countryMap={countryMap} records={records} filterCountry={filterCountry} setFilterCountry={setFilterCountry} singleCountry={singleCountry} />

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        <span style={{ color: "#6b6b8a", fontSize: 12, alignSelf: "center", marginRight: 2 }}>種類:</span>
        {["全て", ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilterCat(c)} style={{
            padding: "5px 10px", borderRadius: 20, fontSize: 12, cursor: "pointer",
            background: filterCat === c ? (CATEGORY_COLORS[c] || "#7c3aed") : "#1a1a2e",
            color: filterCat === c ? "#fff" : "#6b6b8a",
            border: `1px solid ${filterCat === c ? "transparent" : "#2d2d4e"}`,
            fontWeight: filterCat === c ? 600 : 400,
          }}>{c}</button>
        ))}
      </div>

      <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, overflowX: "auto" }}>
        {filteredRecords.length === 0 ? (
          <div style={{ textAlign: "center", color: "#6b6b8a", padding: 40 }}>まだ記録がありません</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 680 }}>
            <thead>
              <tr style={{ background: "#111128" }}>
                <SortTh label="日付" k="date" align="left" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <SortTh label="種類" k="category" align="left" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <SortTh label="国" k="country" align="left" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <SortTh label="投資額" k="bet" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <SortTh label="払戻額" k="win" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <SortTh label="収支" k="pnl" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <SortTh label="回収率" k="recovery" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                <th style={{ padding: "9px 11px", color: "#6b6b8a", fontSize: 12, borderBottom: "1px solid #2d2d4e", textAlign: "left" }}>メモ</th>
                <th style={{ padding: "9px 11px", borderBottom: "1px solid #2d2d4e" }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((r, idx) => {
                const country = countryMap[r.countryId];
                const pnl = r.win - r.bet;
                const rec = r.bet > 0 ? (r.win / r.bet * 100).toFixed(1) : "-";
                return (
                  <tr key={r.id} style={{ borderBottom: "1px solid #1e1e3a", background: idx % 2 === 0 ? "transparent" : "#111128" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#1e1e3a"}
                    onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "#111128"}>
                    <td style={{ padding: "10px 11px", color: "#6b6b8a", whiteSpace: "nowrap" }}>{r.date}</td>
                    <td style={{ padding: "10px 11px", whiteSpace: "nowrap" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: CATEGORY_COLORS[r.category] + "22", color: CATEGORY_COLORS[r.category], borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 600 }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: CATEGORY_COLORS[r.category], display: "inline-block" }} />{r.category}
                      </span>
                    </td>
                    <td style={{ padding: "10px 11px", whiteSpace: "nowrap" }}>
                      <span style={{ background: "#1e1e3a", color: "#a0a0c0", borderRadius: 5, padding: "2px 7px", fontSize: 12 }}>{country?.name || r.countryId}</span>
                    </td>
                    <td style={{ padding: "10px 11px", textAlign: "right" }}>{country ? fmtMoney(r.bet, country, false) : r.bet}</td>
                    <td style={{ padding: "10px 11px", textAlign: "right" }}>{country ? fmtMoney(r.win, country, false) : r.win}</td>
                    <td style={{ padding: "10px 11px", textAlign: "right", fontWeight: 700, color: pnl >= 0 ? "#10b981" : "#ef4444" }}>{country ? fmtMoney(pnl, country) : pnl}</td>
                    <td style={{ padding: "10px 11px", textAlign: "right", color: parseFloat(rec) >= 100 ? "#10b981" : "#ef4444" }}>{rec !== "-" ? `${rec}%` : "-"}</td>
                    <td style={{ padding: "10px 11px", color: "#6b6b8a", maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.memo || <span style={{ color: "#3a3a5a" }}>—</span>}</td>
                    <td style={{ padding: "10px 11px", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", gap: 5, justifyContent: "flex-end" }}>
                        <button onClick={() => handleEdit(r)} style={{ background: "#2d2d4e", border: "none", color: "#a0a0c0", borderRadius: 6, padding: "5px 9px", cursor: "pointer", fontSize: 11 }}>編集</button>
                        <button onClick={() => setDeletePendingId(r.id)} style={{ background: "#3a1a1a", border: "none", color: "#ef4444", borderRadius: 6, padding: "5px 9px", cursor: "pointer", fontSize: 11 }}>削除</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* 記録削除確認モーダル */}
      {deletePendingId !== null && (
        <div
          onClick={() => setDeletePendingId(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 20, maxWidth: 320, width: "100%" }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>記録を削除しますか？</div>
            <div style={{ fontSize: 13, color: "#a0a0c0", marginBottom: 18 }}>この操作は元に戻せません。</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setDeletePendingId(null)} style={{ background: "#2d2d4e", color: "#e2e2f0", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>キャンセル</button>
              <button onClick={confirmDelete} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>削除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
