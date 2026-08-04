import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase.js";

// user === undefined: 認証状態確認中, null: 未ログイン, User: ログイン済み
export function AuthGate({ children }) {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function handleLogin() {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      setError("ログインに失敗しました: " + e.message);
    }
  }

  if (user === undefined) {
    return (
      <div style={containerStyle}>
        <div style={{ color: "#6b6b8a", fontSize: 13 }}>読み込み中...</div>
      </div>
    );
  }

  if (user === null) {
    return (
      <div style={containerStyle}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>🎰</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>勝負帳</div>
        <div style={{ color: "#6b6b8a", fontSize: 13, marginBottom: 28 }}>ギャンブル成績管理</div>
        <button onClick={handleLogin} style={buttonStyle}>Googleでログイン</button>
        {error && <div style={{ color: "#f87171", fontSize: 12, marginTop: 12 }}>{error}</div>}
      </div>
    );
  }

  return children(user);
}

const containerStyle = {
  minHeight: "100vh", background: "#0d0d1a", color: "#e2e2f0",
  fontFamily: "'Hiragino Sans', 'Yu Gothic UI', sans-serif",
  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
};

const buttonStyle = {
  background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8,
  padding: "11px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer",
};
