<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { BarChart as EBarChart, RadarChart as ERadarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { GridComponent, LegendComponent, RadarComponent, TooltipComponent } from 'echarts/components';
import type { ChartPalette, DashboardTheme } from '@/types/chart';
import type { ThreatDistribution, ThreatLevel } from '@/types/stream';

use([CanvasRenderer, EBarChart, ERadarChart, GridComponent, TooltipComponent, LegendComponent, RadarComponent]);

const THREAT_LEVELS: readonly ThreatLevel[] = ['critical', 'high', 'medium', 'low', 'info'];

const props = withDefaults(
  defineProps<{
    distribution: ThreatDistribution;
    title: string;
    mode?: 'bar' | 'radar';
    height?: string;
    theme: DashboardTheme;
    palette: ChartPalette;
    isPaused?: boolean;
  }>(),
  {
    mode: 'bar',
    height: '300px',
    isPaused: false,
  },
);

function labelForLevel(level: ThreatLevel): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

const values = computed(() => THREAT_LEVELS.map((level) => props.distribution[level]));
const maxValue = computed(() => Math.max(10, Math.ceil(Math.max(...values.value) * 1.25)));

const barOption = computed(() => ({
  animation: true,
  animationDuration: 300,
  animationEasing: 'cubicOut' as const,
  grid: { left: '3%', right: '4%', bottom: '8%', top: '10%', containLabel: true },
  tooltip: {
    trigger: 'axis',
    backgroundColor: props.palette.card,
    borderColor: props.palette.border,
    textStyle: { color: props.palette.textPrimary },
  },
  legend: {
    show: false,
    textStyle: { color: props.palette.textSecondary },
  },
  xAxis: {
    type: 'category',
    data: THREAT_LEVELS.map(labelForLevel),
    axisLine: { lineStyle: { color: props.palette.border } },
    axisLabel: { color: props.palette.textSecondary },
  },
  yAxis: {
    type: 'value',
    max: maxValue.value,
    axisLabel: { color: props.palette.textSecondary },
    splitLine: { lineStyle: { color: props.palette.border, opacity: 0.55 } },
  },
  series: [
    {
      name: 'Events',
      type: 'bar',
      barMaxWidth: 34,
      data: THREAT_LEVELS.map((level) => ({
        value: props.distribution[level],
        itemStyle: {
          color: props.palette.threat[level],
          borderRadius: [6, 6, 0, 0],
        },
      })),
    },
  ],
}));

const radarOption = computed(() => ({
  animation: true,
  animationDuration: 300,
  animationEasing: 'cubicOut' as const,
  color: [props.palette.accent],
  tooltip: {
    trigger: 'item',
    backgroundColor: props.palette.card,
    borderColor: props.palette.border,
    textStyle: { color: props.palette.textPrimary },
  },
  legend: {
    top: 0,
    textStyle: { color: props.palette.textSecondary },
  },
  radar: {
    radius: '66%',
    splitNumber: 4,
    axisName: { color: props.palette.textSecondary },
    axisLine: { lineStyle: { color: props.palette.border } },
    splitLine: { lineStyle: { color: props.palette.border } },
    splitArea: {
      areaStyle: {
        color: [props.palette.card, props.palette.card],
      },
    },
    indicator: THREAT_LEVELS.map((level) => ({
      name: labelForLevel(level),
      max: maxValue.value,
    })),
  },
  series: [
    {
      name: 'Threat Distribution',
      type: 'radar',
      data: [
        {
          value: values.value,
          name: 'Events',
          areaStyle: { opacity: 0.26 },
          lineStyle: { width: 2 },
          symbolSize: 4,
        },
      ],
    },
  ],
}));

const option = computed(() => (props.mode === 'radar' ? radarOption.value : barOption.value));
</script>

<template>
  <section class="chart-panel">
    <header class="mb-4 flex items-center justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase text-copy-secondary">
          {{ mode === 'radar' ? 'Exposure' : 'Severity' }}
        </p>
        <h2 class="text-base font-semibold text-copy-primary">{{ title }}</h2>
      </div>
      <span v-if="isPaused" class="paused-badge">PAUSED</span>
    </header>
    <v-chart :option="option" :theme="theme === 'dark' ? 'dark' : undefined" :style="{ height }" autoresize />
  </section>
</template>
