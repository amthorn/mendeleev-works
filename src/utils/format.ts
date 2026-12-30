const CASH_SUFFIXES: [number, string][] = [
  [1e36, 'Ud'],
  [1e33, 'Dc'],
  [1e30, 'No'],
  [1e27, 'Oc'],
  [1e24, 'Sp'],
  [1e21, 'Sx'],
  [1e18, 'Qi'],
  [1e15, 'Qa'],
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
];

export function formatCash(amount: number): string {
  if (!Number.isFinite(amount)) return '$∞';
  const rounded = Math.floor(Math.max(0, amount));
  if (rounded >= 1e39) {
    return `$${rounded.toExponential(2)}`;
  }
  for (const [threshold, suffix] of CASH_SUFFIXES) {
    if (rounded >= threshold) {
      return `$${(rounded / threshold).toFixed(2)}${suffix}`;
    }
  }
  if (rounded >= 100_000) {
    return `$${(rounded / 1_000).toFixed(1)}K`;
  }
  return `$${rounded.toLocaleString()}`;
}

export function formatCount(count: number): string {
  if (count >= 10_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  }
  return Math.floor(count).toLocaleString();
}

export function formatDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
