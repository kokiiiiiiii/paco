import { useState, useMemo } from "react";
import { MEMORY_CRITERIA } from "../constants.js";
import { fmtJPY, fmtRate } from "../utils/format.js";
import { inputStyle, smallInputStyle } from "../styles.js";
import { CountryFilterBar } from "./CountryFilterBar.jsx";
import { StatCard } from "./StatCard.jsx";

const MAX_TOTAL = MEMORY_CRITERIA.length * 10;

function emptyForm(countryId) {
  return {
    date: new Date().toISOString().slice(0, 10),
    countryId, place: "", cost: "", memo: "",
    scores: Object.fromEntries(MEMORY_CRITERIA.map(c => [c.key, 5])),
  };
}

function computeCospa(m, countryMap) {
  const country = countryMap[m.countryId];
  const jpyRate = country?.jpyRate ?? 1;
  const costJPY = (parseFloat(m.cost) || 0) * jpyRate;
  const total = MEMORY_CRITERIA.reduce((s, c) => s + (Number(m.scores?.[c.key]) || 0), 0);
  const index = costJPY > 0 ? (total / costJPY) * 1000 : null;
  return { costJPY, total, index };
}

// 50点・10,000円 → 神パコスパ、40点・15,000円ちょうど → パコスパ良好の上限、という基準
const GOD_THRESHOLD = (50 / 10000) * 1000;   // = 5.0
const GOOD_THRESHOLD = (40 / 15000) * 1000;  // ≈2.67
const NORMAL_THRESHOLD = GOOD_THRESHOLD / 2; // ≈1.33

function cospaLevel(index) {
  if (index === null) return { label: "無料！", color: "#10b981" };
  if (index >= GOD_THRESHOLD) return { label: "神パコスパ", color: "#10b981" };
  if (index >= GOOD_THRESHOLD) return { label: "パコスパ良好", color: "#7c3aed" };
  if (index >= NORMAL_THRESHOLD) return { label: "普通", color: "#f59e0b" };
  return { label: "パコスパ微妙", color: "#ef4444" };
}

export function MemoriesTab({ countries, countryMap, setCountries, memories, setMemories }) {
  const [filterCountry, setFilterCountry] = useState("全て");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(() => emptyForm(countries[0]?.id ?? ""));
  const [editingRateId, setEditingRateId] = useState(null);
  const [rateInput, setRateInput] = useState("");
  const [costError, setCostError] = useState(false);
  const [showCostErrorDialog, setShowCostErrorDialog] = useState(false);
  const [deletePendingId, setDeletePendingId] = useState(null);

  const list = useMemo(() => {
    const l = filterCountry === "全て" ? memories : memories.filter(m => m.countryId === filterCountry);
    return [...l].sort((a, b) => b.date.localeCompare(a.date));
  }, [memories, filterCountry]);

  const summary = useMemo(() => {
    if (list.length === 0) return null;
    const rows = list.map(m => computeCospa(m, countryMap));
    const withIndex = rows.filter(r => r.index !== null);
    const avgIndex = withIndex.length ? withIndex.reduce((s, r) => s + r.index, 0) / withIndex.length : null;
    const totalSpentJPY = rows.reduce((s, r) => s + r.costJPY, 0);
    return { count: list.length, avgIndex, totalSpentJPY };
  }, [list, countryMap]);

  function resetForm() {
    setForm(emptyForm(filterCountry !== "全て" ? filterCountry : (countries[0]?.id ?? "")));
    setEditId(null);
    setCostError(false);
  }

  function handleSubmit() {
    if (!form.date || !form.countryId) return;
    const cost = parseFloat(form.cost);
    if (form.cost === "" || isNaN(cost) || cost < 0) {
      setCostError(true);
      setShowCostErrorDialog(true);
      return;
    }
    const payload = { ...form, cost };
    if (editId !== null) {
      setMemories(prev => prev.map(m => (m.id === editId ? { ...m, ...payload } : m)));
    } else {
      setMemories(prev => [...prev, { id: Date.now(), ...payload }]);
    }
    resetForm();
    setShowForm(false);
  }

  function handleEdit(m) {
    setForm({
      date: m.date, countryId: m.countryId, place: m.place || "", cost: String(m.cost), memo: m.memo || "",
      scores: Object.fromEntries(MEMORY_CRITERIA.map(c => [c.key, m.scores?.[c.key] ?? 5])),
    });
    setEditId(m.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    setMemories(prev => prev.filter(m => m.id !== id));
  }

  function confirmDelete() {
    handleDelete(deletePendingId);
    setDeletePendingId(null);
  }

  function handleSaveRate(countryId) {
    const val = parseFloat(rateInput);
    if (!isNaN(val) && val >= 0) {
      setCountries(prev => prev.map(c => (c.id === countryId ? { ...c, jpyRate: val } : c)));
    }
    setEditingRateId(null);
  }

  return (
    <div>
      {/* 円換算レート */}
      <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 10 }}>💴 円換算レート（パコスパ計算に使用・編集可）</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {countries.map(c => {
            const isEditing = editingRateId === c.id;
            return (
              <div key={c.id} style={{ background: "#0d0d1a", border: "1px solid #2d2d4e", borderRadius: 8, padding: "6px 10px", display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                <span style={{ color: "#a0a0c0" }}>{c.name.split(" ")[0]} 1{c.currencySymbol} =</span>
                {isEditing ? (
                  <>
                    <input type="number" value={rateInput} onChange={e => setRateInput(e.target.value)}
                      style={{ ...smallInputStyle, width: 80, padding: "3px 6px", fontSize: 12 }} autoFocus />
                    <button onClick={() => handleSaveRate(c.id)} style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 5, padding: "3px 7px", cursor: "pointer", fontSize: 11 }}>保存</button>
                  </>
                ) : (
                  <>
                    <span style={{ color: "#a78bfa", fontWeight: 700 }}>{fmtRate(c.jpyRate ?? 1)}円</span>
                    <button onClick={() => { setEditingRateId(c.id); setRateInput(String(c.jpyRate ?? 1)); }}
                      style={{ background: "transparent", border: "none", color: "#6b6b8a", cursor: "pointer", fontSize: 11 }}>✏️</button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 追加フォーム */}
      <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, marginBottom: 14, overflow: "hidden" }}>
        <button onClick={() => { setShowForm(!showForm); resetForm(); }}
          style={{ width: "100%", padding: "13px 16px", background: "transparent", border: "none", color: "#e2e2f0", cursor: "pointer", textAlign: "left", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", background: "#7c3aed", fontSize: 15 }}>+</span>
          {editId !== null ? "思ひでを編集" : "新しい思ひでを追加"}
        </button>
        {showForm && (
          <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>日付</div>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inputStyle} />
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>国</div>
                <select value={form.countryId} onChange={e => setForm(f => ({ ...f, countryId: e.target.value }))} style={inputStyle}>
                  {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>場所</div>
                <input type="text" placeholder="例: ホイアン旧市街" value={form.place} onChange={e => setForm(f => ({ ...f, place: e.target.value }))} style={inputStyle} />
              </div>
            </div>
            <div style={{ maxWidth: 220 }}>
              <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>
                費用 ({countryMap[form.countryId]?.currencyCode}) <span style={{ color: "#ef4444" }}>*</span>
              </div>
              <input type="number" required placeholder="例: 500" value={form.cost}
                onChange={e => { setForm(f => ({ ...f, cost: e.target.value })); setCostError(false); }}
                style={{ ...inputStyle, ...(costError ? { border: "1px solid #ef4444" } : {}) }} />
              {costError && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>費用を入力してください</div>}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              {MEMORY_CRITERIA.map(c => (
                <div key={c.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b6b8a", marginBottom: 4 }}>
                    <span>{c.emoji} {c.label}</span>
                    <span style={{ color: "#a78bfa", fontWeight: 700 }}>{form.scores[c.key]}</span>
                  </div>
                  <input type="range" min={1} max={10} step={1} value={form.scores[c.key]}
                    onChange={e => setForm(f => ({ ...f, scores: { ...f.scores, [c.key]: Number(e.target.value) } }))}
                    style={{ width: "100%", accentColor: "#7c3aed" }} />
                </div>
              ))}
            </div>

            <div>
              <div style={{ fontSize: 12, color: "#6b6b8a", marginBottom: 5 }}>メモ</div>
              <textarea placeholder="旅の記録、食べたもの、印象に残ったことなど" value={form.memo} onChange={e => setForm(f => ({ ...f, memo: e.target.value }))}
                rows={3} style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }} />
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={handleSubmit} style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                {editId !== null ? "更新する" : "追加する"}
              </button>
              <button onClick={() => { setShowForm(false); resetForm(); }} style={{ background: "#2d2d4e", color: "#6b6b8a", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontSize: 14 }}>
                キャンセル
              </button>
            </div>
          </div>
        )}
      </div>

      <CountryFilterBar countries={countries} countryMap={countryMap} records={memories} filterCountry={filterCountry} setFilterCountry={setFilterCountry} singleCountry={filterCountry !== "全て"} />

      {summary && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <StatCard label="記録数" value={`${summary.count}件`} />
          <StatCard label="総費用 (円換算)" value={fmtJPY(summary.totalSpentJPY)} />
          <StatCard label="平均パコスパ指数" value={summary.avgIndex !== null ? summary.avgIndex.toFixed(2) : "-"} color="#a78bfa" sub="合計点÷円換算費用×1000" />
        </div>
      )}

      {list.length === 0 ? (
        <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, textAlign: "center", color: "#6b6b8a", padding: 40 }}>まだ思ひでがありません</div>
      ) : (
        list.map(m => {
          const country = countryMap[m.countryId];
          const { costJPY, total, index } = computeCospa(m, countryMap);
          const level = cospaLevel(index);
          return (
            <div key={m.id} style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{country?.name || m.countryId}{m.place && ` · ${m.place}`}</div>
                  <div style={{ fontSize: 11, color: "#6b6b8a" }}>{m.date}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: "#6b6b8a" }}>パコスパ指数</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: level.color }}>{index === null ? "∞" : index.toFixed(2)}</div>
                  </div>
                  <span style={{ background: level.color + "22", color: level.color, borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 600, whiteSpace: "nowrap" }}>{level.label}</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {MEMORY_CRITERIA.map(c => (
                  <span key={c.key} style={{ background: "#111128", border: "1px solid #2d2d4e", borderRadius: 6, padding: "3px 8px", fontSize: 11, color: "#a0a0c0" }}>
                    {c.emoji} {c.label} {m.scores?.[c.key] ?? "-"}
                  </span>
                ))}
                <span style={{ background: "#2d2d4e", borderRadius: 6, padding: "3px 8px", fontSize: 11, color: "#a78bfa", fontWeight: 700 }}>合計 {total}/{MAX_TOTAL}</span>
              </div>

              {m.memo && <div style={{ fontSize: 12, color: "#a0a0c0", marginBottom: 10, whiteSpace: "pre-wrap" }}>{m.memo}</div>}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{country ? `${country.currencySymbol}${m.cost}` : m.cost}</span>
                  <span style={{ fontSize: 11, color: "#6b6b8a", marginLeft: 6 }}>({fmtJPY(costJPY)})</span>
                </div>
                <div style={{ display: "flex", gap: 5 }}>
                  <button onClick={() => handleEdit(m)} style={{ background: "#2d2d4e", border: "none", color: "#a0a0c0", borderRadius: 6, padding: "5px 9px", cursor: "pointer", fontSize: 11 }}>編集</button>
                  <button onClick={() => setDeletePendingId(m.id)} style={{ background: "#3a1a1a", border: "none", color: "#ef4444", borderRadius: 6, padding: "5px 9px", cursor: "pointer", fontSize: 11 }}>削除</button>
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* 費用未入力エラーモーダル */}
      {showCostErrorDialog && (
        <div
          onClick={() => setShowCostErrorDialog(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 20, maxWidth: 320, width: "100%" }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>費用が未入力です</div>
            <div style={{ fontSize: 13, color: "#a0a0c0", marginBottom: 18 }}>パコスパ指数を計算するため、費用を入力してください。</div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={() => setShowCostErrorDialog(false)} style={{ background: "#2d2d4e", color: "#e2e2f0", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>閉じる</button>
            </div>
          </div>
        </div>
      )}

      {/* 思ひで削除確認モーダル */}
      {deletePendingId !== null && (
        <div
          onClick={() => setDeletePendingId(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 20, maxWidth: 320, width: "100%" }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>思ひでを削除しますか？</div>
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
