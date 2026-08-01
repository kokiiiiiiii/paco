import { CATEGORY_COLORS } from "../constants.js";
import { fmtPaco } from "../utils/format.js";
import { smallInputStyle } from "../styles.js";

export function PacoTab({
  countries, records,
  pacoCountryId, setPacoCountryId,
  editingRateId, setEditingRateId, rateInput, setRateInput, handleSaveRate,
  showAddCountry, setShowAddCountry, newCountry, setNewCountry, handleAddCountry,
  requestDeleteCountry, countryDeleteDialog, setCountryDeleteDialog, confirmDeleteCountry,
  pacoCountry, pacoSummary, pacoCatSummary, pacoRecords,
}) {
  const countryPendingDelete = countryDeleteDialog ? countries.find(c => c.id === countryDeleteDialog.id) : null;
  return (
    <div>
      {/* 国選択 + Pacoレート設定 */}
      <div style={{ background: "linear-gradient(135deg, #1a0a3e, #1a1a2e)", border: "1px solid #3d2a6e", borderRadius: 12, padding: 16, marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>🪙</span>
            <span style={{ fontWeight: 700, fontSize: 15 }}>国別 Pacoレート</span>
          </div>
          <button onClick={() => setShowAddCountry(!showAddCountry)} style={{ background: "#2d2d4e", color: "#a0a0c0", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12 }}>
            ＋ 国を追加
          </button>
        </div>

        {/* 国追加フォーム */}
        {showAddCountry && (
          <div style={{ background: "#0d0d1a", border: "1px solid #2d2d4e", borderRadius: 10, padding: 14, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: "#a78bfa" }}>新しい国を追加</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 80 }}>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>ID (例: KR)</div>
                <input value={newCountry.id} onChange={e => setNewCountry(p => ({ ...p, id: e.target.value.toUpperCase() }))} style={smallInputStyle} placeholder="KR" maxLength={3} />
              </div>
              <div style={{ flex: 2, minWidth: 120 }}>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>国名 (例: 🇰🇷 韓国)</div>
                <input value={newCountry.name} onChange={e => setNewCountry(p => ({ ...p, name: e.target.value }))} style={smallInputStyle} placeholder="🇰🇷 韓国" />
              </div>
              <div style={{ flex: 1, minWidth: 80 }}>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>通貨コード</div>
                <input value={newCountry.currencyCode} onChange={e => setNewCountry(p => ({ ...p, currencyCode: e.target.value.toUpperCase() }))} style={smallInputStyle} placeholder="KRW" maxLength={3} />
              </div>
              <div style={{ flex: 1, minWidth: 60 }}>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>記号</div>
                <input value={newCountry.currencySymbol} onChange={e => setNewCountry(p => ({ ...p, currencySymbol: e.target.value }))} style={smallInputStyle} placeholder="₩" maxLength={3} />
              </div>
              <div style={{ flex: 1, minWidth: 80 }}>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>小数点桁数</div>
                <input type="number" value={newCountry.decimals} onChange={e => setNewCountry(p => ({ ...p, decimals: e.target.value }))} style={smallInputStyle} min={0} max={4} />
              </div>
              <div style={{ flex: 1, minWidth: 100 }}>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>1 Paco = ?</div>
                <input type="number" value={newCountry.pacoRate} onChange={e => setNewCountry(p => ({ ...p, pacoRate: e.target.value }))} style={smallInputStyle} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={handleAddCountry} style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>追加</button>
              <button onClick={() => setShowAddCountry(false)} style={{ background: "#2d2d4e", color: "#6b6b8a", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 13 }}>キャンセル</button>
            </div>
          </div>
        )}

        {/* 国カード一覧 */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {countries.map(c => {
            const recCnt = records.filter(r => r.countryId === c.id).length;
            const isSelected = pacoCountryId === c.id;
            const isEditing = editingRateId === c.id;
            return (
              <div key={c.id} onClick={() => { if (!isEditing) setPacoCountryId(c.id); }}
                style={{ background: isSelected ? "#1e0a4e" : "#0d0d1a", border: `1px solid ${isSelected ? "#7c3aed" : "#2d2d4e"}`, borderRadius: 10, padding: "12px 14px", flex: 1, minWidth: 150, cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: isSelected ? "#a78bfa" : "#e2e2f0" }}>{c.name}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {isSelected && <span style={{ fontSize: 10, background: "#7c3aed", color: "#fff", borderRadius: 4, padding: "1px 6px" }}>選択中</span>}
                    <button
                      onClick={e => { e.stopPropagation(); requestDeleteCountry(c.id); }}
                      style={{
                        background: "transparent", border: "none", borderRadius: 5, padding: "2px 4px",
                        cursor: "pointer", fontSize: 12, color: "#6b6b8a",
                      }}>🗑️</button>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 8 }}>{c.currencySymbol} {c.currencyCode} · {recCnt}件</div>
                <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 4 }}>1 Paco =</div>
                {isEditing ? (
                  <div style={{ display: "flex", gap: 5 }} onClick={e => e.stopPropagation()}>
                    <input type="number" value={rateInput} onChange={e => setRateInput(e.target.value)}
                      style={{ ...smallInputStyle, fontSize: 14, fontWeight: 700, color: "#a78bfa", padding: "4px 6px" }} autoFocus />
                    <button onClick={() => handleSaveRate(c.id)} style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 11, whiteSpace: "nowrap" }}>保存</button>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#a78bfa" }}>{c.pacoRate.toLocaleString()}</span>
                    <span style={{ fontSize: 11, color: "#6b6b8a" }}>{c.currencyCode}</span>
                    <button onClick={e => { e.stopPropagation(); setEditingRateId(c.id); setRateInput(String(c.pacoRate)); }}
                      style={{ marginLeft: "auto", background: "#2d2d4e", color: "#6b6b8a", border: "none", borderRadius: 5, padding: "3px 7px", cursor: "pointer", fontSize: 11 }}>✏️</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 選択国のPacoサマリー */}
      {pacoCountry && (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
            {[
              { label: "総投資 (Paco)", val: fmtPaco(pacoSummary.pacoBet, false), color: "#e2e2f0" },
              { label: "総払戻 (Paco)", val: fmtPaco(pacoSummary.pacoWin, false), color: "#e2e2f0" },
              { label: "収支 (Paco)", val: fmtPaco(pacoSummary.pacoPnl), color: pacoSummary.pacoPnl >= 0 ? "#10b981" : "#ef4444" },
              { label: "記録数", val: `${pacoSummary.count}件`, color: "#e2e2f0" },
            ].map(item => (
              <div key={item.label} style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: "16px 18px", flex: 1, minWidth: 130 }}>
                <div style={{ color: "#6b6b8a", fontSize: 11, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</div>
                <div style={{ color: item.color, fontSize: 18, fontWeight: 700 }}>{item.val}</div>
              </div>
            ))}
          </div>

          {/* 種類別Paco換算表 */}
          <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, marginBottom: 14, overflowX: "auto" }}>
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>🎯 種類別 Paco換算 — {pacoCountry.name}</div>
            <div style={{ fontSize: 11, color: "#6b6b8a", marginBottom: 10 }}>1 Paco = {pacoCountry.pacoRate.toLocaleString()} {pacoCountry.currencyCode}</div>
            {pacoCatSummary.length === 0 ? (
              <div style={{ color: "#6b6b8a", textAlign: "center", padding: 20 }}>この国の記録がありません</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 340 }}>
                <thead>
                  <tr style={{ background: "#111128", color: "#a78bfa", borderBottom: "1px solid #2d2d4e" }}>
                    <th style={{ padding: "9px 11px", textAlign: "left", fontWeight: 600, fontSize: 12, color: "#6b6b8a" }}>種類</th>
                    <th style={{ padding: "9px 11px", textAlign: "right", fontWeight: 600, fontSize: 12, color: "#6b6b8a" }}>回数</th>
                    <th style={{ padding: "9px 11px", textAlign: "right", fontWeight: 600, fontSize: 12 }}>投資 (Paco)</th>
                    <th style={{ padding: "9px 11px", textAlign: "right", fontWeight: 600, fontSize: 12 }}>払戻 (Paco)</th>
                    <th style={{ padding: "9px 11px", textAlign: "right", fontWeight: 600, fontSize: 12 }}>収支 (Paco)</th>
                  </tr>
                </thead>
                <tbody>
                  {pacoCatSummary.map((c, idx) => (
                    <tr key={c.category} style={{ borderBottom: "1px solid #1e1e3a", background: idx % 2 === 0 ? "transparent" : "#111128" }}>
                      <td style={{ padding: "10px 11px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: CATEGORY_COLORS[c.category] + "22", color: CATEGORY_COLORS[c.category], borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 600 }}>
                          <span style={{ width: 5, height: 5, borderRadius: "50%", background: CATEGORY_COLORS[c.category], display: "inline-block" }} />{c.category}
                        </span>
                      </td>
                      <td style={{ padding: "10px 11px", textAlign: "right", color: "#6b6b8a" }}>{c.count}回</td>
                      <td style={{ padding: "10px 11px", textAlign: "right", color: "#a78bfa", fontWeight: 600 }}>{fmtPaco(c.pacoBet, false)}</td>
                      <td style={{ padding: "10px 11px", textAlign: "right", color: "#a78bfa", fontWeight: 600 }}>{fmtPaco(c.pacoWin, false)}</td>
                      <td style={{ padding: "10px 11px", textAlign: "right", fontWeight: 700, color: c.pacoPnl >= 0 ? "#10b981" : "#ef4444" }}>{fmtPaco(c.pacoPnl)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: "2px solid #2d2d4e", background: "#111128" }}>
                    <td colSpan={2} style={{ padding: "10px 11px", color: "#6b6b8a", fontSize: 12 }}>合計</td>
                    <td style={{ padding: "10px 11px", textAlign: "right", fontWeight: 700, color: "#a78bfa" }}>{fmtPaco(pacoSummary.pacoBet, false)}</td>
                    <td style={{ padding: "10px 11px", textAlign: "right", fontWeight: 700, color: "#a78bfa" }}>{fmtPaco(pacoSummary.pacoWin, false)}</td>
                    <td style={{ padding: "10px 11px", textAlign: "right", fontWeight: 700, color: pacoSummary.pacoPnl >= 0 ? "#10b981" : "#ef4444" }}>{fmtPaco(pacoSummary.pacoPnl)}</td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>

          {/* 記録別Paco換算表 */}
          <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, overflowX: "auto" }}>
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>📋 記録別 Paco換算 — {pacoCountry.name}</div>
            {pacoRecords.length === 0 ? (
              <div style={{ color: "#6b6b8a", textAlign: "center", padding: 20 }}>この国の記録がありません</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 380 }}>
                <thead>
                  <tr style={{ background: "#111128", color: "#a78bfa", borderBottom: "1px solid #2d2d4e" }}>
                    <th style={{ padding: "9px 10px", textAlign: "left", fontWeight: 600, color: "#6b6b8a" }}>日付</th>
                    <th style={{ padding: "9px 10px", textAlign: "left", fontWeight: 600, color: "#6b6b8a" }}>種類</th>
                    <th style={{ padding: "9px 10px", textAlign: "right", fontWeight: 600 }}>投資 (Paco)</th>
                    <th style={{ padding: "9px 10px", textAlign: "right", fontWeight: 600 }}>払戻 (Paco)</th>
                    <th style={{ padding: "9px 10px", textAlign: "right", fontWeight: 600 }}>収支 (Paco)</th>
                  </tr>
                </thead>
                <tbody>
                  {pacoRecords.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: "1px solid #1e1e3a", background: idx % 2 === 0 ? "transparent" : "#111128" }}>
                      <td style={{ padding: "9px 10px", color: "#6b6b8a", whiteSpace: "nowrap" }}>{r.date}</td>
                      <td style={{ padding: "9px 10px", whiteSpace: "nowrap" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: CATEGORY_COLORS[r.category] + "22", color: CATEGORY_COLORS[r.category], borderRadius: 5, padding: "2px 7px", fontSize: 11, fontWeight: 600 }}>
                          {r.category}
                        </span>
                      </td>
                      <td style={{ padding: "9px 10px", textAlign: "right", color: "#a78bfa" }}>{fmtPaco(r.pacoBet, false)}</td>
                      <td style={{ padding: "9px 10px", textAlign: "right", color: "#a78bfa" }}>{fmtPaco(r.pacoWin, false)}</td>
                      <td style={{ padding: "9px 10px", textAlign: "right", fontWeight: 700, color: r.pacoPnl >= 0 ? "#10b981" : "#ef4444" }}>{fmtPaco(r.pacoPnl)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* 国削除確認モーダル */}
      {countryPendingDelete && (
        <div
          onClick={() => setCountryDeleteDialog(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 20, maxWidth: 320, width: "100%" }}>
            {countryDeleteDialog.blocked ? (
              <>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>削除できません</div>
                <div style={{ fontSize: 13, color: "#a0a0c0", marginBottom: 18 }}>{countryPendingDelete.name} には記録が残っているため削除できません。先に記録帳でこの国の記録を削除してください。</div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={() => setCountryDeleteDialog(null)} style={{ background: "#2d2d4e", color: "#e2e2f0", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>閉じる</button>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>国を削除しますか？</div>
                <div style={{ fontSize: 13, color: "#a0a0c0", marginBottom: 18 }}>{countryPendingDelete.name} を削除します。この操作は元に戻せません。</div>
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button onClick={() => setCountryDeleteDialog(null)} style={{ background: "#2d2d4e", color: "#e2e2f0", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>キャンセル</button>
                  <button onClick={confirmDeleteCountry} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>削除</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
