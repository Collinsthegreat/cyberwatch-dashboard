import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { MetricSnapshot, NetworkEvent, ThreatDistribution, ThreatLevel, TimeRange, StreamStatus } from '@/types/stream';

const EVENT_CAP = 500;
const METRIC_CAP = 300;

const TIME_WINDOWS: Record<TimeRange, number> = {
  '1m': 60_000,
  '5m': 5 * 60_000,
  '15m': 15 * 60_000,
  '1h': 60 * 60_000,
  live: 60_000,
};

function windowStart(range: TimeRange, latestTimestamp: number): number {
  return latestTimestamp - TIME_WINDOWS[range];
}

function emptyDistribution(): ThreatDistribution {
  return {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };
}

export const useStreamStore = defineStore('stream', () => {
  const status = ref<StreamStatus>('connecting');
  const events = ref<NetworkEvent[]>([]);
  const metrics = ref<MetricSnapshot[]>([]);
  const isPaused = ref(false);
  const timeRange = ref<TimeRange>('5m');
  const threatFilter = ref<ThreatLevel | 'all'>('all');

  const latestMetric = computed(() => metrics.value.at(-1));

  const filteredEvents = computed((): NetworkEvent[] => {
    const latestTimestamp = Math.max(events.value.at(-1)?.timestamp ?? Date.now(), latestMetric.value?.timestamp ?? Date.now());
    const start = windowStart(timeRange.value, latestTimestamp);

    return events.value.filter((event) => {
      const inTimeRange = event.timestamp >= start;
      const inThreatFilter = threatFilter.value === 'all' || event.threatLevel === threatFilter.value;
      return inTimeRange && inThreatFilter;
    });
  });

  const filteredMetrics = computed((): MetricSnapshot[] => {
    const latestTimestamp = latestMetric.value?.timestamp ?? Date.now();
    const start = windowStart(timeRange.value, latestTimestamp);
    return metrics.value.filter((metric) => metric.timestamp >= start);
  });

  const threatDistribution = computed((): ThreatDistribution => {
    const distribution = emptyDistribution();

    for (const event of filteredEvents.value) {
      distribution[event.threatLevel] += 1;
    }

    return distribution;
  });

  const kpis = computed(() => ({
    activeThreats: filteredEvents.value.filter((event) => event.threatLevel === 'critical' || event.threatLevel === 'high').length,
    requestsPerSecond: latestMetric.value?.requestsPerSecond ?? 0,
    blockRate: latestMetric.value?.blockRate ?? 0,
    totalEvents: filteredEvents.value.length,
  }));

  function addEvent(event: NetworkEvent): void {
    if (events.value.length >= EVENT_CAP) events.value.shift();
    events.value.push(event);
  }

  function addMetric(metric: MetricSnapshot): void {
    if (metrics.value.length >= METRIC_CAP) metrics.value.shift();
    metrics.value.push(metric);
  }

  function togglePause(): void {
    isPaused.value = !isPaused.value;
    status.value = isPaused.value ? 'paused' : 'live';
  }

  function setTimeRange(range: TimeRange): void {
    timeRange.value = range;
  }

  function setThreatFilter(level: ThreatLevel | 'all'): void {
    threatFilter.value = level;
  }

  function clearHistory(): void {
    events.value = [];
    metrics.value = [];
  }

  function setStatus(nextStatus: StreamStatus): void {
    status.value = nextStatus;
  }

  return {
    status,
    events,
    metrics,
    latestMetric,
    isPaused,
    timeRange,
    threatFilter,
    filteredEvents,
    filteredMetrics,
    threatDistribution,
    kpis,
    addEvent,
    addMetric,
    togglePause,
    setTimeRange,
    setThreatFilter,
    clearHistory,
    setStatus,
  };
});

