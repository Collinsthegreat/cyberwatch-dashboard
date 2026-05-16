export function formatTimestamp(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(ms));
}

export function formatRelativeTime(ms: number): string {
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - ms) / 1000));

  if (elapsedSeconds < 1) return 'now';
  if (elapsedSeconds < 60) return `${elapsedSeconds}s ago`;

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  return `${elapsedHours}h ago`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1_024) return `${bytes} B`;

  const units = ['KB', 'MB', 'GB', 'TB'] as const;
  let value = bytes / 1_024;
  let unitIndex = 0;

  while (value >= 1_024 && unitIndex < units.length - 1) {
    value /= 1_024;
    unitIndex += 1;
  }

  return `${value.toFixed(1)} ${units[unitIndex] ?? 'KB'}`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export function formatPercent(n: number): string {
  return `${n.toFixed(1)}%`;
}
