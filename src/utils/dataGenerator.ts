import type { MetricSnapshot, NetworkEvent, ThreatLevel } from '@/types/stream';

const EVENT_TYPES = [
  'Port Scan',
  'SQL Injection Attempt',
  'DDoS Traffic',
  'Brute Force Login',
  'XSS Attempt',
  'Normal Request',
  'API Rate Limit',
  'Suspicious User Agent',
  'Known Malware IP',
  'Data Exfiltration Attempt',
] as const;

const COUNTRIES = ['CN', 'RU', 'US', 'BR', 'IN', 'DE', 'KR', 'IR', 'NG', 'UA'] as const;

const PROTOCOLS: NetworkEvent['protocol'][] = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS'];
const WEB_PROTOCOLS: readonly NetworkEvent['protocol'][] = ['HTTP', 'HTTPS'];

const PORTS = [22, 25, 53, 80, 110, 143, 443, 445, 587, 993, 995, 1433, 3306, 3389, 5432, 8080] as const;

const THREAT_WEIGHTS: Array<{ level: ThreatLevel; weight: number }> = [
  { level: 'critical', weight: 5 },
  { level: 'high', weight: 10 },
  { level: 'medium', weight: 15 },
  { level: 'low', weight: 30 },
  { level: 'info', weight: 40 },
];

function r(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: readonly T[]): T {
  return items[r(0, items.length - 1)] as T;
}

function weightedThreatLevel(): ThreatLevel {
  const total = THREAT_WEIGHTS.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * total;

  for (const item of THREAT_WEIGHTS) {
    cursor -= item.weight;
    if (cursor <= 0) return item.level;
  }

  return 'info';
}

function realisticEventType(level: ThreatLevel): (typeof EVENT_TYPES)[number] {
  if (level === 'critical') return pick(['DDoS Traffic', 'Known Malware IP', 'Data Exfiltration Attempt']);
  if (level === 'high') return pick(['SQL Injection Attempt', 'Brute Force Login', 'Known Malware IP']);
  if (level === 'medium') return pick(['Port Scan', 'XSS Attempt', 'Suspicious User Agent']);
  if (level === 'low') return pick(['API Rate Limit', 'Suspicious User Agent', 'Port Scan']);
  return pick(['Normal Request', 'API Rate Limit', 'Suspicious User Agent']);
}

function actionForThreat(level: ThreatLevel): NetworkEvent['action'] {
  const roll = Math.random();
  if (level === 'critical') return roll < 0.88 ? 'blocked' : 'flagged';
  if (level === 'high') return roll < 0.72 ? 'blocked' : 'flagged';
  if (level === 'medium') return roll < 0.36 ? 'blocked' : roll < 0.82 ? 'flagged' : 'allowed';
  if (level === 'low') return roll < 0.16 ? 'blocked' : roll < 0.46 ? 'flagged' : 'allowed';
  return roll < 0.06 ? 'flagged' : 'allowed';
}

function bytesForEvent(level: ThreatLevel, eventType: string): number {
  const multiplier = eventType === 'Data Exfiltration Attempt' ? 12 : eventType === 'DDoS Traffic' ? 6 : 1;
  const baseRange: Record<ThreatLevel, [number, number]> = {
    critical: [160_000, 2_800_000],
    high: [80_000, 1_200_000],
    medium: [14_000, 520_000],
    low: [2_000, 120_000],
    info: [350, 52_000],
  };
  const [min, max] = baseRange[level];
  return r(min, max) * multiplier;
}

function sourceIP(): string {
  return `${r(1, 254)}.${r(0, 255)}.${r(0, 255)}.${r(1, 254)}`;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${r(100_000, 999_999)}`;
}

export function generateNetworkEvent(): NetworkEvent {
  const threatLevel = weightedThreatLevel();
  const eventType = realisticEventType(threatLevel);
  const protocol: NetworkEvent['protocol'] = eventType === 'Normal Request' ? pick(WEB_PROTOCOLS) : pick(PROTOCOLS);

  return {
    id: makeId(),
    timestamp: Date.now(),
    sourceIP: sourceIP(),
    destinationPort: protocol === 'HTTPS' ? 443 : protocol === 'HTTP' ? pick([80, 8080]) : pick(PORTS),
    protocol,
    action: actionForThreat(threatLevel),
    threatLevel,
    country: pick(COUNTRIES),
    bytesTransferred: bytesForEvent(threatLevel, eventType),
    eventType,
  };
}

export function generateMetricSnapshot(previous?: MetricSnapshot): MetricSnapshot {
  const previousRps = previous?.requestsPerSecond ?? r(780, 1_420);
  const directionalPressure = Math.sin(Date.now() / 12_000) * 0.04;
  const randomMovement = (Math.random() - 0.5) * 0.16;
  const changeRatio = Math.max(-0.18, Math.min(0.18, directionalPressure + randomMovement));
  const requestsPerSecond = Math.max(120, Math.round(previousRps * (1 + changeRatio)));
  const incidentPressure = Math.max(0, Math.sin(Date.now() / 18_000) * 7 + r(-2, 8));
  const blockRate = Math.max(4, Math.min(38, (previous?.blockRate ?? r(8, 18)) * 0.74 + incidentPressure * 0.26));
  const blockedCount = Math.round((requestsPerSecond * blockRate) / 100);
  const allowedCount = Math.max(0, requestsPerSecond - blockedCount);
  const activeThreats = Math.max(
    0,
    Math.round((previous?.activeThreats ?? r(18, 48)) * 0.82 + blockedCount * 0.018 + r(-3, 5)),
  );

  return {
    timestamp: Date.now(),
    requestsPerSecond,
    blockedCount,
    allowedCount,
    activeThreats,
    blockRate: Number(blockRate.toFixed(1)),
  };
}
