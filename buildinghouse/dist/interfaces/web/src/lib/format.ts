// Number, currency, and dimension formatting helpers.

export function formatMoney(n: number, opts?: { compact?: boolean }): string {
  if (opts?.compact) {
    if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + 'M';
    if (n >= 1_000) return '$' + Math.round(n / 1_000) + 'k';
  }
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function formatMoneyRange(low: number, high: number, compact = false): string {
  return `${formatMoney(low, { compact })} — ${formatMoney(high, { compact })}`;
}

export function formatSqft(n: number): string {
  return Math.round(n).toLocaleString('en-US') + ' sf';
}

export function formatFt(n: number): string {
  // Render whole feet plus inches when fractional
  const whole = Math.floor(n);
  const inches = Math.round((n - whole) * 12);
  if (inches === 0) return `${whole}' 0"`;
  if (inches === 12) return `${whole + 1}' 0"`;
  return `${whole}' ${inches}"`;
}

export function formatProjectType(t: string): string {
  return t
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('-');
}

export function formatRelativeDate(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / (60 * 1000));
  const hours = Math.floor(diff / (60 * 60 * 1000));
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  if (minutes < 60) return minutes <= 1 ? 'just now' : `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
