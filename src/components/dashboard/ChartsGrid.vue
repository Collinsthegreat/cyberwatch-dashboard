<script setup lang="ts">
import AreaChart from '@/components/charts/AreaChart.vue';
import BarChart from '@/components/charts/BarChart.vue';
import LineChart from '@/components/charts/LineChart.vue';
import LoadingState from '@/components/shared/LoadingState.vue';
import { useChartTheme } from '@/composables/useChartTheme';
import type { ThreatChartMode } from '@/types/chart';
import type { MetricSnapshot, StreamStatus, ThreatDistribution } from '@/types/stream';

const props = defineProps<{
  metrics: MetricSnapshot[];
  distribution: ThreatDistribution;
  status: StreamStatus;
  isPaused: boolean;
  threatChartMode: ThreatChartMode;
}>();

const { theme, palette } = useChartTheme();
const chartHeight = 'clamp(200px, 32vw, 300px)';
</script>

<template>
  <section class="charts-grid" aria-label="Realtime visualization grid">
    <template v-if="status === 'connecting' && metrics.length === 0">
      <LoadingState v-for="index in 4" :key="index" :rows="4" label="Preparing chart telemetry" />
    </template>

    <template v-else>
      <LineChart
        :data="props.metrics"
        title="Incoming Network Requests"
        :theme="theme"
        :palette="palette"
        :height="chartHeight"
        :is-paused="isPaused"
      />
      <BarChart
        v-if="threatChartMode !== 'radar'"
        :distribution="distribution"
        title="Threat Severity Distribution"
        :theme="theme"
        :palette="palette"
        :height="chartHeight"
        :is-paused="isPaused"
      />
      <AreaChart
        :data="props.metrics"
        title="Blocked vs Allowed Traffic"
        :theme="theme"
        :palette="palette"
        :height="chartHeight"
        :is-paused="isPaused"
      />
      <BarChart
        v-if="threatChartMode !== 'bar'"
        :distribution="distribution"
        :title="threatChartMode === 'split' ? 'Severity Radar' : 'Threat Severity Radar'"
        mode="radar"
        :theme="theme"
        :palette="palette"
        :height="chartHeight"
        :is-paused="isPaused"
      />
    </template>
  </section>
</template>
