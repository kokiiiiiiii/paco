import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell, Legend
} from "recharts";
import { CATEGORY_COLORS } from "../constants.js";
import { fmtMoney } from "../utils/format.js";
import { StatCard } from "./StatCard.jsx";
import { CountryFilterBar } from "./CountryFilterBar.jsx";

export function DashboardTab({
  countries, countryMap, records, filterCountry, setFilterCountry,
  singleCountry, selectedCountry, stats, pnlData, catData,
}) {
  return (
    <div>
      <CountryFilterBar countries={countries} countryMap={countryMap} records={records} filterCountry={filterCountry} setFilterCountry={setFilterCountry} singleCountry={singleCountry} />
      {singleCountry && stats && selectedCountry ? (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
            <StatCard label="累計収支" value={fmtMoney(stats.pnl, selectedCountry)} color={stats.pnl >= 0 ? "#10b981" : "#ef4444"} sub={`${stats.count}回の記録`} />
            <StatCard label="勝率" value={`${stats.winRate}%`} color="#f59e0b" sub={`${stats.winCount}勝 ${stats.loseCount}敗`} />
            <StatCard label="回収率" value={`${stats.recovery}%`} color={parseFloat(stats.recovery) >= 100 ? "#10b981" : "#ef4444"} sub="払戻÷投資×100" />
            <StatCard label="総投資額" value={fmtMoney(stats.totalBet, selectedCountry, false)} sub={`払戻 ${fmtMoney(stats.totalWin, selectedCountry, false)}`} />
          </div>
          <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, marginBottom: 14 }}>
            <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>📈 累計収支推移 — {selectedCountry.name} ({selectedCountry.currencyCode})</div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={pnlData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4e" />
                <XAxis dataKey="date" stroke="#6b6b8a" tick={{ fontSize: 10 }} />
                <YAxis stroke="#6b6b8a" tick={{ fontSize: 10 }} tickFormatter={v => `${selectedCountry.currencySymbol}${selectedCountry.decimals === 0 ? Math.round(v / 1000) + "k" : v.toFixed(0)}`} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 8 }} formatter={v => [fmtMoney(v, selectedCountry), "累計収支"]} />
                <ReferenceLine y={0} stroke="#4b4b6a" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="pnl" stroke="#7c3aed" strokeWidth={2.5} dot={{ fill: "#7c3aed", r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, flex: 2, minWidth: 230 }}>
              <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>📊 各回収支</div>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={pnlData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4e" />
                  <XAxis dataKey="date" stroke="#6b6b8a" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#6b6b8a" tick={{ fontSize: 10 }} tickFormatter={v => `${selectedCountry.currencySymbol}${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 8 }} formatter={v => [fmtMoney(v, selectedCountry), "収支"]} />
                  <ReferenceLine y={0} stroke="#4b4b6a" />
                  <Bar dataKey="single" radius={[4, 4, 0, 0]}>
                    {pnlData.map((e, i) => <Cell key={i} fill={e.single >= 0 ? "#10b981" : "#ef4444"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, flex: 1, minWidth: 190 }}>
              <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>🎯 種類別比率</div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={catData} dataKey="bet" nameKey="name" cx="50%" cy="50%" outerRadius={55} strokeWidth={0}>
                    {catData.map((e, i) => <Cell key={i} fill={CATEGORY_COLORS[e.name] || "#6b7280"} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 8 }} formatter={(v, n) => [fmtMoney(v, selectedCountry, false), n]} />
                  <Legend wrapperStyle={{ fontSize: 10, color: "#6b6b8a" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 16, marginTop: 14, overflowX: "auto" }}>
            <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>📑 種類別集計 — {selectedCountry.name}</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 420 }}>
              <thead>
                <tr style={{ color: "#6b6b8a", borderBottom: "1px solid #2d2d4e" }}>
                  {["種類", "回数", "投資額", "払戻額", "収支", "回収率"].map((h, i) => (
                    <td key={h} style={{ padding: "8px 10px", textAlign: i === 0 ? "left" : "right" }}>{h}</td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {catData.map(c => {
                  const pnl = c.win - c.bet;
                  const rec = c.bet > 0 ? (c.win / c.bet * 100).toFixed(1) : "-";
                  return (
                    <tr key={c.name} style={{ borderBottom: "1px solid #1e1e3a" }}>
                      <td style={{ padding: "9px 10px" }}>
                        <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: CATEGORY_COLORS[c.name], marginRight: 7 }} />{c.name}
                      </td>
                      <td style={{ padding: "9px 10px", textAlign: "right", color: "#6b6b8a" }}>{c.count}回</td>
                      <td style={{ padding: "9px 10px", textAlign: "right" }}>{fmtMoney(c.bet, selectedCountry, false)}</td>
                      <td style={{ padding: "9px 10px", textAlign: "right" }}>{fmtMoney(c.win, selectedCountry, false)}</td>
                      <td style={{ padding: "9px 10px", textAlign: "right", color: pnl >= 0 ? "#10b981" : "#ef4444", fontWeight: 600 }}>{fmtMoney(pnl, selectedCountry)}</td>
                      <td style={{ padding: "9px 10px", textAlign: "right", color: parseFloat(rec) >= 100 ? "#10b981" : "#ef4444" }}>{rec !== "-" ? `${rec}%` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 32, textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>🌏</div>
          <div style={{ color: "#a0a0c0", fontSize: 14, marginBottom: 6 }}>国を選ぶとその国の統計が表示されます</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            {countries.map(c => {
              const cnt = records.filter(r => r.countryId === c.id).length;
              return cnt > 0 ? (
                <button key={c.id} onClick={() => setFilterCountry(c.id)} style={{ background: "#7c3aed22", border: "1px solid #7c3aed", color: "#a78bfa", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>
                  {c.name} ({cnt}件)
                </button>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
