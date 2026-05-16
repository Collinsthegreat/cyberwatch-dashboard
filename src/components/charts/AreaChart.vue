<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { LineChart as ELineChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { useThrottle } from '@/composables/useThrottle';
import type { ChartPalette, DashboardTheme } from '@/types/chart';
import type { MetricSnapshot } from '@/types/stream';

use([CanvasRenderer, ELineChart, GridComponent, TooltipComponent, LegendComponent]);

const props = withDefaults(
  defineProps<{
    data: MetricSnapshot[];
    title: string;
    blockedColor?: string;
    allowedColor?: string;
    height?: string;
    theme: DashboardTheme;
    palette: ChartPalette;
    isPaused?: boolean;
  }>(),
  {
    blockedColor: undefined,
    allowedColor: undefined,
    height: '300px',
    isPaused: false,
  },
);

const yAxisMax = ref(100);

const updateAxisMax = useThrottle((data: MetricSnapshot[]) => {
  const maxValue = data.reduce((max, point) => Math.max(max, point.blockedCount, point.allowedCount), 0);
  yAxisMax.value = Math.max(100, Math.ceil(maxValue * 1.2));
}, 500);

watch(
  () => props.data,
  (data) => {
    updateAxisMax(data);
  },
  { immediate: true },
);

const blockedData = computed(() => props.data.map((point) => [point.timestamp, point.blockedCount]));
const allowedData = computed(() => props.data.map((point) => [point.timestamp, point.allowedCount]));

const option = computed(() => ({
  animation: true,
  animationDuration: 300,
  animationEasing: 'cubicOut' as const,
  color: [props.blockedColor ?? props.palette.danger, props.allowedColor ?? props.palette.success],
  grid: { left: '3%', right: '4%', bottom: '8%', top: '12%', containLabel: true },
  tooltip: {
    trigger: 'axis',
    backgroundColor: props.palette.card,
    borderColor: props.palette.border,
    textStyle: { color: props.palette.textPrimary },
  },
  legend: {
    top: 0,
    textStyle: { color: props.palette.textSecondary },
  },
  xAxis: {
    type: 'time',
    axisLine: { lineStyle: { color: props.palette.border } },
    axisLabel: { color: props.palette.textSecondary },
    splitLine: { show: false },
  },
  yAxis: {
    type: 'value',
    max: yAxisMax.value,
    axisLabel: { color: props.palette.textSecondary },
    splitLine: { lineStyle: { color: props.palette.border, opacity: 0.55 } },
  },
  series: [
    {
      name: 'Blocked',
      type: 'line',
      data: blockedData.value,
      smooth: true,
      symbol: 'none',
      sampling: 'lttb',
      stack: 'traffic',
      areaStyle: { opacity: 0.22 },
      lineStyle: { width: 2 },
    },
    {
      name: 'Allowed',
      type: 'line',
      data: allowedData.value,
      smooth: true,
      symbol: 'none',
      sampling: 'lttb',
      stack: 'traffic',
      areaStyle: { opacity: 0.14 },
      lineStyle: { width: 2 },
    },
  ],
}));
</script>

<template>
  <section class="chart-panel">
    <header class="mb-4 flex items-center justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase text-copy-secondary">Enforcement</p>
        <h2 class="text-base font-semibold text-copy-primary">{{ title }}</h2>
      </div>
      <span v-if="isPaused" class="paused-badge">PAUSED</span>
    </header>
    <v-chart :option="option" :theme="theme === 'dark' ? 'dark' : undefined" :style="{ height }" autoresize />
  </section>
</template>
