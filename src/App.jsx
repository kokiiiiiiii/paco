import { useState, useMemo, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { db, auth } from "./firebase.js";
import { CATEGORIES, DEFAULT_COUNTRIES, initialRecords, initialMemories } from "./constants.js";
import { DashboardTab } from "./components/DashboardTab.jsx";
import { RecordsTab } from "./components/RecordsTab.jsx";
import { PacoTab } from "./components/PacoTab.jsx";
import { MemoriesTab } from "./components/MemoriesTab.jsx";

const COUNTRIES_KEY = "paco-countries";
const RECORDS_KEY = "paco-records";
const MEMORIES_KEY = "paco-memories";

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App({ user }) {
  const uid = user.uid;

  // 国マスタ（pacoRateは編集可能）
  const [countries, setCountries] = useState(() => loadFromStorage(COUNTRIES_KEY, DEFAULT_COUNTRIES));
  const countryMap = useMemo(() => Object.fromEntries(countries.map(c => [c.id, c])), [countries]);

  const [records, setRecords] = useState(() => loadFromStorage(RECORDS_KEY, initialRecords));
  const [memories, setMemories] = useState(() => loadFromStorage(MEMORIES_KEY, initialMemories));

  // Firestore: 初回ログイン時はローカルの既存データをクラウドへ引き継ぎ、
  // 2回目以降はクラウドのデータを正として読み込む
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    (async () => {
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (cancelled) return;
      if (snap.exists()) {
        const data = snap.data();
        setCountries(data.countries ?? DEFAULT_COUNTRIES);
        setRecords(data.records ?? []);
        setMemories(data.memories ?? initialMemories);
      } else {
        await setDoc(ref, { countries, records, memories });
      }
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  useEffect(() => {
    if (!loaded) return;
    setDoc(doc(db, "users", uid), { countries, records, memories }).catch(() => {});
  }, [uid, loaded, countries, records, memories]);

  const [tab, setTab] = useState("dashboard");
  const [showForm, setShowForm] = useState(false);
  const [filterCountry, setFilterCountry] = useState("全て");
  const [filterCat, setFilterCat] = useState("全て");
  const [editId, setEditId] = useState(null);
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: "競馬", countryId: "JP", bet: "", win: "", memo: "",
  });

  // Paco tab: 選択中の国
  const [pacoCountryId, setPacoCountryId] = useState("JP");
  // レート編集中の国ID
  const [editingRateId, setEditingRateId] = useState(null);
  const [rateInput, setRateInput] = useState("");

  // 国追加モーダル
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [newCountry, setNewCountry] = useState({ id: "", name: "", currencyCode: "", currencySymbol: "", decimals: 0, pacoRate: 1000, jpyRate: 1 });
  // 国削除確認モーダル（{ id, blocked } 未表示時はnull。blockedは記録が残っていて削除できない場合true）
  const [countryDeleteDialog, setCountryDeleteDialog] = useState(null);
  // ログアウト確認モーダル
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  function toPaco(amount, countryId) {
    const c = countryMap[countryId];
    return c ? amount / c.pacoRate : 0;
  }

  // ダッシュボード・記録帳: 国でフィルタ
  const baseRecords = useMemo(() =>
    filterCountry === "全て" ? records : records.filter(r => r.countryId === filterCountry),
    [records, filterCountry]
  );

  const singleCountry = filterCountry !== "全て";
  const selectedCountry = singleCountry ? countryMap[filterCountry] : null;

  const stats = useMemo(() => {
    if (!singleCountry || !selectedCountry) return null;
    const totalBet = baseRecords.reduce((s, r) => s + r.bet, 0);
    const totalWin = baseRecords.reduce((s, r) => s + r.win, 0);
    const pnl = totalWin - totalBet;
    const winCount = baseRecords.filter(r => r.win > r.bet).length;
    const winRate = baseRecords.length > 0 ? (winCount / baseRecords.length * 100).toFixed(1) : 0;
    const recovery = totalBet > 0 ? (totalWin / totalBet * 100).toFixed(1) : 0;
    return { totalBet, totalWin, pnl, winRate, recovery, count: baseRecords.length, winCount, loseCount: baseRecords.length - winCount };
  }, [baseRecords, singleCountry, selectedCountry]);

  const pnlData = useMemo(() => {
    if (!singleCountry) return [];
    return [...baseRecords].sort((a, b) => a.date.localeCompare(b.date)).reduce((acc, r) => {
      const cum = (acc.length > 0 ? acc[acc.length - 1].pnl : 0) + (r.win - r.bet);
      return [...acc, { date: r.date.slice(5), pnl: cum, single: r.win - r.bet }];
    }, []);
  }, [baseRecords, singleCountry]);

  const catData = useMemo(() => {
    if (!singleCountry) return [];
    const map = {};
    baseRecords.forEach(r => {
      if (!map[r.category]) map[r.category] = { name: r.category, bet: 0, win: 0, count: 0 };
      map[r.category].bet += r.bet; map[r.category].win += r.win; map[r.category].count++;
    });
    return Object.values(map);
  }, [baseRecords, singleCountry]);

  const filteredRecords = useMemo(() => {
    let list = baseRecords.filter(r => filterCat === "全て" || r.category === filterCat);
    return [...list].sort((a, b) => {
      let av, bv;
      if (sortKey === "date") { av = a.date; bv = b.date; }
      else if (sortKey === "category") { av = a.category; bv = b.category; }
      else if (sortKey === "country") { av = a.countryId; bv = b.countryId; }
      else if (sortKey === "bet") { av = a.bet; bv = b.bet; }
      else if (sortKey === "win") { av = a.win; bv = b.win; }
      else if (sortKey === "pnl") { av = a.win - a.bet; bv = b.win - b.bet; }
      else if (sortKey === "recovery") { av = a.bet > 0 ? a.win / a.bet : 0; bv = b.bet > 0 ? b.win / b.bet : 0; }
      else { av = a.memo || ""; bv = b.memo || ""; }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [baseRecords, filterCat, sortKey, sortDir]);

  // Paco換算: 選択国の記録だけ、その国のレートで換算
  const pacoCountry = countryMap[pacoCountryId];
  const pacoRecords = useMemo(() => {
    if (!pacoCountry) return [];
    return [...records]
      .filter(r => r.countryId === pacoCountryId)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(r => ({
        ...r,
        pacoBet: toPaco(r.bet, r.countryId),
        pacoWin: toPaco(r.win, r.countryId),
        pacoPnl: toPaco(r.win - r.bet, r.countryId),
      }));
  }, [records, pacoCountryId, countries]);

  const pacoCatSummary = useMemo(() => {
    if (!pacoCountry) return [];
    const recs = records.filter(r => r.countryId === pacoCountryId);
    return CATEGORIES.map(cat => {
      const cr = recs.filter(r => r.category === cat);
      if (!cr.length) return null;
      const bet = cr.reduce((s, r) => s + r.bet, 0);
      const win = cr.reduce((s, r) => s + r.win, 0);
      return { category: cat, count: cr.length, bet, win, pnl: win - bet, pacoBet: toPaco(bet, pacoCountryId), pacoWin: toPaco(win, pacoCountryId), pacoPnl: toPaco(win - bet, pacoCountryId) };
    }).filter(Boolean);
  }, [records, pacoCountryId, countries]);

  const pacoSummary = useMemo(() => {
    const recs = records.filter(r => r.countryId === pacoCountryId);
    const bet = recs.reduce((s, r) => s + r.bet, 0);
    const win = recs.reduce((s, r) => s + r.win, 0);
    return { bet, win, pnl: win - bet, pacoBet: toPaco(bet, pacoCountryId), pacoWin: toPaco(win, pacoCountryId), pacoPnl: toPaco(win - bet, pacoCountryId), count: recs.length };
  }, [records, pacoCountryId, countries]);

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  }

  function handleSubmit() {
    if (!form.date || !form.bet || form.win === "") return;
    const bet = parseFloat(form.bet), win = parseFloat(form.win);
    if (isNaN(bet) || isNaN(win)) return;
    if (editId !== null) {
      setRecords(prev => prev.map(r => r.id === editId ? { ...r, ...form, bet, win } : r));
      setEditId(null);
    } else {
      setRecords(prev => [...prev, { id: Date.now(), ...form, bet, win }]);
    }
    setForm({ date: new Date().toISOString().slice(0, 10), category: "競馬", countryId: "JP", bet: "", win: "", memo: "" });
    setShowForm(false);
  }

  function handleEdit(r) {
    setForm({ date: r.date, category: r.category, countryId: r.countryId, bet: String(r.bet), win: String(r.win), memo: r.memo || "" });
    setEditId(r.id); setShowForm(true); setTab("records");
  }

  function handleDelete(id) { setRecords(prev => prev.filter(r => r.id !== id)); }

  function handleSaveRate(countryId) {
    const val = parseFloat(rateInput);
    if (!isNaN(val) && val > 0) {
      setCountries(prev => prev.map(c => c.id === countryId ? { ...c, pacoRate: val } : c));
    }
    setEditingRateId(null);
  }

  function handleAddCountry() {
    if (!newCountry.id || !newCountry.name || !newCountry.currencyCode || !newCountry.currencySymbol) return;
    if (countryMap[newCountry.id]) return; // duplicate
    setCountries(prev => [...prev, { ...newCountry, pacoRate: parseFloat(newCountry.pacoRate) || 1000, decimals: parseInt(newCountry.decimals) || 0, jpyRate: parseFloat(newCountry.jpyRate) || 1 }]);
    setNewCountry({ id: "", name: "", currencyCode: "", currencySymbol: "", decimals: 0, pacoRate: 1000, jpyRate: 1 });
    setShowAddCountry(false);
  }

  function requestDeleteCountry(countryId) {
    const blocked = records.some(r => r.countryId === countryId);
    setCountryDeleteDialog({ id: countryId, blocked });
  }

  function confirmDeleteCountry() {
    const countryId = countryDeleteDialog?.id;
    if (!countryId || countryDeleteDialog.blocked) return;
    setCountries(prev => prev.filter(c => c.id !== countryId));
    setPacoCountryId(prev => prev !== countryId ? prev : (countries.find(c => c.id !== countryId)?.id ?? ""));
    setFilterCountry(prev => prev !== countryId ? prev : "全て");
    setEditingRateId(prev => prev !== countryId ? prev : null);
    setCountryDeleteDialog(null);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", color: "#e2e2f0", fontFamily: "'Hiragino Sans', 'Yu Gothic UI', sans-serif" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a0a3e 0%, #0d0d1a 100%)", borderBottom: "1px solid #1e1e3a", padding: "12px 16px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 20 }}>🎰</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>勝負帳</div>
          <div style={{ color: "#6b6b8a", fontSize: 11 }}>ギャンブル成績管理</div>
        </div>
        {user.photoURL && (
          <img src={user.photoURL} alt="" onClick={() => setShowLogoutDialog(true)}
            style={{ width: 28, height: 28, borderRadius: "50%", cursor: "pointer" }} referrerPolicy="no-referrer" />
        )}
      </div>

      {/* ログアウト確認モーダル */}
      {showLogoutDialog && (
        <div
          onClick={() => setShowLogoutDialog(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: 20, maxWidth: 320, width: "100%" }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>ログアウトしますか？</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowLogoutDialog(false)} style={{ background: "#2d2d4e", color: "#e2e2f0", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>キャンセル</button>
              <button onClick={() => { setShowLogoutDialog(false); signOut(auth); }} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>ログアウト</button>
            </div>
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div style={{ background: "#111128", borderBottom: "1px solid #1e1e3a", display: "flex" }}>
        {[["dashboard", "📊 ダッシュボード"], ["records", "📋 記録帳"], ["paco", "🪙 Paco換算表"], ["memories", "📔 思ひで"]].map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "11px 4px", background: "transparent", border: "none",
            borderBottom: tab === t ? "2px solid #7c3aed" : "2px solid transparent",
            color: tab === t ? "#a78bfa" : "#6b6b8a", cursor: "pointer", fontSize: 13, fontWeight: tab === t ? 600 : 400,
          }}>{label}</button>
        ))}
      </div>

      <div style={{ padding: "16px", maxWidth: 1100, margin: "0 auto" }}>

        {/* ===== DASHBOARD ===== */}
        {tab === "dashboard" && (
          <DashboardTab
            countries={countries} countryMap={countryMap} records={records}
            filterCountry={filterCountry} setFilterCountry={setFilterCountry}
            singleCountry={singleCountry} selectedCountry={selectedCountry}
            stats={stats} pnlData={pnlData} catData={catData}
          />
        )}

        {/* ===== RECORDS ===== */}
        {tab === "records" && (
          <RecordsTab
            countries={countries} countryMap={countryMap} records={records}
            filterCountry={filterCountry} setFilterCountry={setFilterCountry} singleCountry={singleCountry}
            showForm={showForm} setShowForm={setShowForm} editId={editId} setEditId={setEditId}
            form={form} setForm={setForm} handleSubmit={handleSubmit}
            filterCat={filterCat} setFilterCat={setFilterCat} filteredRecords={filteredRecords}
            sortKey={sortKey} sortDir={sortDir} handleSort={handleSort}
            handleEdit={handleEdit} handleDelete={handleDelete}
          />
        )}

        {/* ===== PACO ===== */}
        {tab === "paco" && (
          <PacoTab
            countries={countries} records={records}
            pacoCountryId={pacoCountryId} setPacoCountryId={setPacoCountryId}
            editingRateId={editingRateId} setEditingRateId={setEditingRateId}
            rateInput={rateInput} setRateInput={setRateInput} handleSaveRate={handleSaveRate}
            showAddCountry={showAddCountry} setShowAddCountry={setShowAddCountry}
            newCountry={newCountry} setNewCountry={setNewCountry} handleAddCountry={handleAddCountry}
            requestDeleteCountry={requestDeleteCountry}
            countryDeleteDialog={countryDeleteDialog} setCountryDeleteDialog={setCountryDeleteDialog}
            confirmDeleteCountry={confirmDeleteCountry}
            pacoCountry={pacoCountry} pacoSummary={pacoSummary} pacoCatSummary={pacoCatSummary} pacoRecords={pacoRecords}
          />
        )}

        {/* ===== MEMORIES ===== */}
        {tab === "memories" && (
          <MemoriesTab
            countries={countries} countryMap={countryMap} setCountries={setCountries}
            memories={memories} setMemories={setMemories}
          />
        )}
      </div>
    </div>
  );
}
