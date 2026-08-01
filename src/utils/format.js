export function fmtMoney(n, country, showSign = true) {
  const abs = Math.abs(n);
  const formatted = country.decimals === 0
    ? abs.toLocaleString("ja-JP", { maximumFractionDigits: 0 })
    : abs.toLocaleString("en-US", { minimumFractionDigits: country.decimals, maximumFractionDigits: country.decimals });
  const sign = showSign ? (n >= 0 ? "+" : "-") : (n < 0 ? "-" : "");
  return `${sign}${country.currencySymbol}${formatted}`;
}

export function fmtPaco(n, showSign = true) {
  const sign = showSign ? (n >= 0 ? "+" : "-") : (n < 0 ? "-" : "");
  return `${sign}${Math.abs(n).toFixed(2)} P`;
}
