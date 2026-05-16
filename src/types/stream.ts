export type ThreatLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type NetworkEvent = {
  id: string;
  timestamp: number;
  sourceIP: string;
  destinationPort: number;
  protocol: 'TCP' | 'UDP' | 'ICMP' | 'HTTP' | 'HTTPS';
  action: 'blocked' | 'allowed' | 'flagged';
  threatLevel: ThreatLevel;
  country: string;
  bytesTransferred: number;
  eventType: string;
};

export type MetricSnapshot = {
  timestamp: number;
  requestsPerSecond: number;
  blockedCount: number;
  allowedCount: number;
  activeThreats: number;
  blockRate: number;
};

export type ThreatDistribution = {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
};

export type StreamStatus = 'connecting' | 'live' | 'paused' | 'error' | 'reconnecting';

export type TimeRange = '1m' | '5m' | '15m' | '1h' | 'live';

