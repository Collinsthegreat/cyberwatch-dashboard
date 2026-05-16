import type { MetricSnapshot, NetworkEvent, StreamStatus, ThreatLevel } from '@/types/stream';

const THREAT_LEVELS: readonly ThreatLevel[] = ['critical', 'high', 'medium', 'low', 'info'];
const PROTOCOLS: readonly NetworkEvent['protocol'][] = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS'];
const ACTIONS: readonly NetworkEvent['action'][] = ['blocked', 'allowed', 'flagged'];
const STATUSES: readonly StreamStatus[] = ['connecting', 'live', 'paused', 'error', 'reconnecting'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isEnumValue<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && allowed.includes(value as T);
}

export function validateNetworkEvent(event: unknown): event is NetworkEvent {
  if (!isRecord(event)) return false;

  return (
    isString(event.id) &&
    isFiniteNumber(event.timestamp) &&
    isString(event.sourceIP) &&
    /^\d{1,3}(\.\d{1,3}){3}$/.test(event.sourceIP) &&
    isFiniteNumber(event.destinationPort) &&
    event.destinationPort >= 1 &&
    event.destinationPort <= 65_535 &&
    isEnumValue(event.protocol, PROTOCOLS) &&
    isEnumValue(event.action, ACTIONS) &&
    isEnumValue(event.threatLevel, THREAT_LEVELS) &&
    isString(event.country) &&
    isFiniteNumber(event.bytesTransferred) &&
    event.bytesTransferred >= 0 &&
    isString(event.eventType)
  );
}

export function validateMetricSnapshot(metric: unknown): metric is MetricSnapshot {
  if (!isRecord(metric)) return false;

  return (
    isFiniteNumber(metric.timestamp) &&
    isFiniteNumber(metric.requestsPerSecond) &&
    metric.requestsPerSecond >= 0 &&
    isFiniteNumber(metric.blockedCount) &&
    metric.blockedCount >= 0 &&
    isFiniteNumber(metric.allowedCount) &&
    metric.allowedCount >= 0 &&
    isFiniteNumber(metric.activeThreats) &&
    metric.activeThreats >= 0 &&
    isFiniteNumber(metric.blockRate) &&
    metric.blockRate >= 0 &&
    metric.blockRate <= 100
  );
}

export function validateStreamStatus(status: unknown): status is StreamStatus {
  return isEnumValue(status, STATUSES);
}

