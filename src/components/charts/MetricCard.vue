<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { LineChart as ELineChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { formatNumber, formatPercent } from '@/utils/formatters';
import type { ChartPalette, ChartPoint, DashboardTheme, MetricCardTone, MetricFormat, TrendDirection } from '@/types/chart';

use([CanvasRenderer, ELineChart, GridComponent, TooltipComponent]);

const props = defineProps<{
  label: string;
  value: number;
  format: MetricFormat;
  trend: TrendDirection;
  tone: MetricCardTone;
  icon: string;
  sparkline: ChartPoint[];
  theme: DashboardTheme;
  palette: ChartPalette;
}>();

const animatedValue = ref(props.value);
let animationFrameId: number | null = null;

function toneColor(tone: MetricCardTone): string {
  if (tone === 'red') return 'var(--danger)';
  if (tone === 'orange') return 'var(--warning)';
  if (tone === 'green') return 'var(--success)';
  return 'var(--low)';
}

function numericToneColor(tone: MetricCardTone): string {
  if (tone === 'red') return props.palette.danger;
  if (tone === 'orange') return props.palette.warning;
  if (tone === 'green') return props.palette.success;
  return props.palette.threat.low;
}

function animateTo(nextValue: number): void {
  if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);

  const startValue = animatedValue.value;
  const delta = nextValue - startValue;
  const startTime = performance.now();
  const duration = 420;

  const tick = (now: number): void => {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - (1 - progress) ** 3;
    animatedValue.value = startValue + delta * eased;

    if (progress < 1) {
      animationFrameId = requestAnimationFrame(tick);
    } else {
      animatedValue.value = nextValue;
      animationFrameId = null;
    }
  };

  animationFrameId = requestAnimationFrame(tick);
}

watch(
  () => props.value,
  (value) => {
    animateTo(value);
  },
);

onUnmounted(() => {
  if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
});

const formattedValue = computed(() => (props.format === 'percent' ? formatPercent(animatedValue.value) : formatNumber(animatedValue.value)));

const trendSymbol = computed(() => {
  if (props.trend === 'up') return '↑';
  if (props.trend === 'down') return '↓';
  return '→';
});

const trendLabel = computed(() => {
  if (props.trend === 'up') return 'Rising';
  if (props.trend === 'down') return 'Falling';
  return 'Flat';
});

const sparklineOption = computed(() => ({
  animation: true,
  animationDuration: 300,
  animationEasing: 'cubicOut' as const,
  grid: { left: 0, right: 0, top: 8, bottom: 0 },
  tooltip: {
    trigger: 'axis',
    backgroundColor: props.palette.card,
    borderColor: props.palette.border,
    textStyle: { color: props.palette.textPrimary },
  },
  xAxis: {
    type: 'time',
    show: false,
  },
  yAxis: {
    type: 'value',
    show: false,
    scale: true,
  },
  series: [
    {
      type: 'line',
      data: props.sparkline,
      smooth: true,
      symbol: 'none',
      sampling: 'lttb',
      lineStyle: { color: numericToneColor(props.tone), width: 2 },
      areaStyle: { color: numericToneColor(props.tone), opacity: 0.14 },
    },
  ],
}));
</script>

<template>
  <article class="metric-card" :style="{ '--metric-color': toneColor(tone) }">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="truncate text-xs font-semibold uppercase text-copy-secondary">{{ label }}</p>
        <div class="mt-2 flex items-baseline gap-2">
          <p class="metric-value">{{ formattedValue }}</p>
          <span class="trend-pill" :class="`trend-${trend}`">{{ trendSymbol }} {{ trendLabel }}</span>
        </div>
      </div>
      <div class="metric-icon" aria-hidden="true">{{ icon }}</div>
    </div>
    <v-chart class="mt-3" :option="sparklineOption" :theme="theme === 'dark' ? 'dark' : undefined" style="height: 52px" autoresize />
  </article>
</template>
