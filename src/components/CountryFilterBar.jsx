export function CountryFilterBar({ countries, countryMap, records, filterCountry, setFilterCountry, singleCountry }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }}>
      <span style={{ color: "#6b6b8a", fontSize: 12, marginRight: 2 }}>国:</span>
      {["全て", ...countries.map(c => c.id)].map(id => {
        const c = id === "全て" ? null : countryMap[id];
        const cnt = id === "全て" ? records.length : records.filter(r => r.countryId === id).length;
        return (
          <button key={id} onClick={() => setFilterCountry(id)} style={{
            padding: "5px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer",
            background: filterCountry === id ? "#7c3aed" : "#1a1a2e",
            color: filterCountry === id ? "#fff" : "#6b6b8a",
            border: `1px solid ${filterCountry === id ? "#7c3aed" : "#2d2d4e"}`,
            fontWeight: filterCountry === id ? 600 : 400,
          }}>
            {id === "全て" ? `全て (${cnt})` : `${c.name} (${cnt})`}
          </button>
        );
      })}
      {!singleCountry && <span style={{ color: "#f59e0b", fontSize: 11, marginLeft: 2 }}>※ 国を選ぶと統計が表示されます</span>}
    </div>
  );
}
