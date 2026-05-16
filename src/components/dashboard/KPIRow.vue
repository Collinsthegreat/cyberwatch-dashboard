<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import MetricCard from '@/components/charts/MetricCard.vue';
import { useChartTheme } from '@/composables/useChartTheme';
import { useStreamStore } from '@/stores/streamStore';
import type { ChartPoint, MetricCardTone, MetricFormat, MetricKind, TrendDirection } from '@/types/chart';
import type { MetricSnapshot } from '@/types/stream';

type MetricCardViewModel = {
  key: MetricKind;
  label: string;
  value: number;
  format: MetricFormat;
  trend: TrendDirection;
  tone: MetricCardTone;
  icon: string;
  sparkline: ChartPoint[];
};

const streamStore = useStreamStore();
const { kpis, filteredMetrics } = storeToRefs(streamStore);
const { theme, palette } = useChartTheme();

function valueForMetric(metric: MetricKind, snapshot: MetricSnapshot): number {
  if (metric === 'requestsPerSecond') return snapshot.requestsPerSecond;
  if (metric === 'activeThreats') return snapshot.activeThreats;
  if (metric === 'blockRate') return snapshot.blockRate;
  return snapshot.blockedCount + snapshot.allowedCount;
}

function sparklineFor(metric: MetricKind): ChartPoint[] {
  return filteredMetrics.value.slice(-20).map((snapshot) => [snapshot.timestamp, valueForMetric(metric, snapshot)]);
}

function trendFor(metric: MetricKind): TrendDirection {
  const recent = filteredMetrics.value.slice(-2);
  const previous = recent[0];
  const current = recent[1];

  if (!previous || !current) return 'flat';

  const delta = valueForMetric(metric, current) - valueForMetric(metric, previous);
  const threshold = metric === 'blockRate' ? 0.2 : 2;

  if (delta > threshold) return 'up';
  if (delta < -threshold) return 'down';
  return 'flat';
}

const cards = computed<MetricCardViewModel[]>(() => [
  {
    key: 'requestsPerSecond',
    label: 'Requests/sec',
    value: kpis.value.requestsPerSecond,
    format: 'number',
    trend: trendFor('requestsPerSecond'),
    tone: 'blue',
    icon: 'RPS',
    sparkline: sparklineFor('requestsPerSecond'),
  },
  {
    key: 'activeThreats',
    label: 'Active Threats',
    value: kpis.value.activeThreats,
    format: 'number',
    trend: trendFor('activeThreats'),
    tone: 'red',
    icon: 'ALR',
    sparkline: sparklineFor('activeThreats'),
  },
  {
    key: 'blockRate',
    label: 'Block Rate',
    value: kpis.value.blockRate,
    format: 'percent',
    trend: trendFor('blockRate'),
    tone: 'orange',
    icon: 'BLK',
    sparkline: sparklineFor('blockRate'),
  },
  {
    key: 'totalEvents',
    label: 'Total Events',
    value: kpis.value.totalEvents,
    format: 'number',
    trend: trendFor('totalEvents'),
    tone: 'green',
    icon: 'EVT',
    sparkline: sparklineFor('totalEvents'),
  },
]);
</script>

<template>
  <section class="kpi-grid" aria-label="Live security metrics">
    <MetricCard
      v-for="card in cards"
      :key="card.key"
      :label="card.label"
      :value="card.value"
      :format="card.format"
      :trend="card.trend"
      :tone="card.tone"
      :icon="card.icon"
      :sparkline="card.sparkline"
      :theme="theme"
      :palette="palette"
    />
  </section>
</template>

