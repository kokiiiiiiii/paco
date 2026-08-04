export const CATEGORIES = ["競馬", "競艇", "パチスロ", "バカラ", "ルーレット", "ブラックジャック", "ポーカー"];
export const CATEGORY_COLORS = {
  "競馬": "#f59e0b", "競艇": "#06b6d4", "パチスロ": "#ec4899",
  "バカラ": "#8b5cf6", "ルーレット": "#ef4444", "ブラックジャック": "#10b981", "ポーカー": "#f97316",
};

// 国マスタ: 国ごとに通貨とデフォルトPacoレートを持つ
// jpyRate: 現地通貨1単位あたりの円換算レート（思ひでタブのパコスパ計算に使用、編集可能）
export const DEFAULT_COUNTRIES = [
  { id: "JP", name: "🇯🇵 日本",       currencyCode: "JPY", currencySymbol: "¥",  decimals: 0, pacoRate: 7000,    jpyRate: 1       },
  { id: "PH", name: "🇵🇭 フィリピン", currencyCode: "PHP", currencySymbol: "₱",  decimals: 2, pacoRate: 2800,    jpyRate: 2.7     },
  { id: "VN", name: "🇻🇳 ベトナム",   currencyCode: "VND", currencySymbol: "₫",  decimals: 0, pacoRate: 1250000, jpyRate: 0.0061  },
  { id: "US", name: "🇺🇸 アメリカ",   currencyCode: "USD", currencySymbol: "$",  decimals: 2, pacoRate: 50,      jpyRate: 155     },
];

// 思ひでタブ: 体験を採点する5項目
export const MEMORY_CRITERIA = [
  { key: "face",     label: "顔",   emoji: "👸" },
  { key: "body",       label: "スタイル",   emoji: "💃" },
  { key: "Friendliness",        label: "愛想",     emoji: "😊" },
  { key: "Sex quality",  label: "パコの質", emoji: "💥" },
  { key: "environment",      label: "パコ環境",     emoji: "🏨" },
];

export const initialMemories = [];

export const initialRecords = [
  { id: 1, date: "2025-06-01", category: "競馬",        countryId: "JP", bet: 5000,  win: 12000, memo: "東京競馬場 日本ダービー" },
  { id: 2, date: "2025-06-03", category: "パチスロ",    countryId: "JP", bet: 10000, win: 3000,  memo: "ホールA" },
  { id: 3, date: "2025-06-05", category: "バカラ",      countryId: "PH", bet: 3000,  win: 7500,  memo: "マニラ カジノ" },
  { id: 4, date: "2025-06-08", category: "ルーレット",  countryId: "PH", bet: 2000,  win: 1000,  memo: "セブ カジノ" },
  { id: 5, date: "2025-06-10", category: "競馬",        countryId: "JP", bet: 6000,  win: 0,     memo: "阪神 全外れ" },
  { id: 6, date: "2025-06-12", category: "ポーカー",    countryId: "US", bet: 50,    win: 90,    memo: "テキサスホールデム" },
  { id: 7, date: "2025-06-15", category: "ブラックジャック", countryId: "US", bet: 80, win: 160,  memo: "ダブルダウン成功" },
  { id: 8, date: "2025-06-18", category: "バカラ",      countryId: "VN", bet: 500000, win: 200000, memo: "ホーチミン カジノ" },
];
