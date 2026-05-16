<script setup lang="ts">
import { computed, ref } from 'vue';
import { useStreamStore } from '@/stores/streamStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { TIME_RANGE_OPTIONS } from '@/composables/useTimeRange';
import type { ThreatChartMode } from '@/types/chart';
import type { ThreatLevel } from '@/types/stream';

const streamStore = useStreamStore();
const settingsStore = useSettingsStore();
const isExpanded = ref(false);

const threatOptions: ReadonlyArray<{ value: ThreatLevel | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'info', label: 'Info' },
];

const chartModeOptions: ReadonlyArray<{ value: ThreatChartMode; label: string }> = [
  { value: 'split', label: 'Split' },
  { value: 'bar', label: 'Bars' },
  { value: 'radar', label: 'Radar' },
];

const selectedThreat = computed<ThreatLevel | 'all'>({
  get: () => streamStore.threatFilter,
  set: (value) => streamStore.setThreatFilter(value),
});

const statusLabel = computed(() => {
  if (streamStore.isPaused) return 'PAUSED';
  return streamStore.status.toUpperCase();
});

const statusColor = computed(() => {
  if (streamStore.status === 'error') return 'var(--danger)';
  if (streamStore.status === 'paused' || streamStore.status === 'reconnecting') return 'var(--warning)';
  if (streamStore.status === 'connecting') return 'var(--accent)';
  return 'var(--success)';
});

function confirmClear(): void {
  if (window.confirm('Clear all streamed security history?')) {
    streamStore.clearHistory();
  }
}
</script>

<template>
  <section class="control-panel">
    <div class="flex items-center justify-between gap-3 md:hidden">
      <div class="flex items-center gap-2 text-sm font-semibold text-copy-primary">
        <span class="status-dot" :style="{ '--status-color': statusColor }" />
        {{ statusLabel }}
      </div>
      <button type="button" class="control-button compact-button" @click="isExpanded = !isExpanded">
        {{ isExpanded ? 'Hide Controls' : 'Show Controls' }}
      </button>
    </div>

    <div class="control-grid" :class="{ 'control-grid-collapsed': !isExpanded }">
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="control-button primary-button" @click="streamStore.togglePause">
          <span v-if="streamStore.isPaused" class="inline-flex items-center gap-2">
            <span class="h-2 w-2 animate-pulse rounded-full bg-[var(--danger)]" />
            ▶ Resume Stream
          </span>
          <span v-else>⏸ Pause Stream</span>
        </button>

        <div class="status-pill">
          <span class="status-dot" :style="{ '--status-color': statusColor }" />
          {{ statusLabel }}
        </div>
      </div>

      <div class="pill-group" aria-label="Time range selector">
        <button
          v-for="option in TIME_RANGE_OPTIONS"
          :key="option.value"
          type="button"
          class="pill-button"
          :class="{ 'pill-active': streamStore.timeRange === option.value }"
          @click="streamStore.setTimeRange(option.value)"
        >
          {{ option.label }}
        </button>
      </div>

      <label class="select-label">
        <span>Threat</span>
        <select v-model="selectedThreat" class="select-input">
          <option v-for="option in threatOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>

      <div class="chart-mode-group" aria-label="Threat chart type selector">
        <span class="chart-mode-label">View</span>
        <button
          v-for="option in chartModeOptions"
          :key="option.value"
          type="button"
          class="pill-button"
          :class="{ 'pill-active': settingsStore.threatChartMode === option.value }"
          @click="settingsStore.setThreatChartMode(option.value)"
        >
          {{ option.label }}
        </button>
      </div>

      <button type="button" class="control-button danger-button" @click="confirmClear">Clear History</button>
    </div>
  </section>
</template>
