<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import ActivityFeed from '@/components/dashboard/ActivityFeed.vue';
import ChartsGrid from '@/components/dashboard/ChartsGrid.vue';
import DashboardHeader from '@/components/dashboard/DashboardHeader.vue';
import KPIRow from '@/components/dashboard/KPIRow.vue';
import StreamControls from '@/components/dashboard/StreamControls.vue';
import ErrorState from '@/components/shared/ErrorState.vue';
import { useDataStream } from '@/composables/useDataStream';
import { useAlertStore } from '@/stores/alertStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useStreamStore } from '@/stores/streamStore';

const streamStore = useStreamStore();
const settingsStore = useSettingsStore();
const alertStore = useAlertStore();
const { filteredEvents, filteredMetrics, threatDistribution, status, isPaused } = storeToRefs(streamStore);
const { threatChartMode } = storeToRefs(settingsStore);
const { latestToast } = storeToRefs(alertStore);
const { startStream } = useDataStream();

let toastTimeout: ReturnType<typeof setTimeout> | null = null;

const showError = computed(() => status.value === 'error');

function clearToastTimer(): void {
  if (toastTimeout) {
    clearTimeout(toastTimeout);
    toastTimeout = null;
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return target.isContentEditable || tagName === 'input' || tagName === 'select' || tagName === 'textarea';
}

function confirmClearHistory(): void {
  if (window.confirm('Clear all streamed security history?')) {
    streamStore.clearHistory();
  }
}

function handleKeyboard(event: KeyboardEvent): void {
  if (isEditableTarget(event.target)) return;

  if (event.code === 'Space') {
    event.preventDefault();
    streamStore.togglePause();
  }

  if (event.key.toLowerCase() === 't') {
    settingsStore.toggleTheme();
  }

  if (event.key.toLowerCase() === 'c') {
    confirmClearHistory();
  }
}

watch(
  () => latestToast.value?.id,
  (toastId) => {
    clearToastTimer();

    if (toastId) {
      toastTimeout = setTimeout(() => {
        alertStore.dismissToast(toastId);
      }, 4_500);
    }
  },
);

onMounted(() => {
  settingsStore.initTheme();
  window.addEventListener('keydown', handleKeyboard);
});

onUnmounted(() => {
  clearToastTimer();
  window.removeEventListener('keydown', handleKeyboard);
});
</script>

<template>
  <main class="min-h-screen bg-surface-primary text-copy-primary">
    <div class="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-5 md:px-6 lg:px-8">
      <DashboardHeader :events="filteredEvents" />
      <StreamControls />
      <ErrorState v-if="showError" @retry="startStream" />
      <KPIRow />
      <ChartsGrid
        :metrics="filteredMetrics"
        :distribution="threatDistribution"
        :status="status"
        :is-paused="isPaused"
        :threat-chart-mode="threatChartMode"
      />
      <ActivityFeed :events="filteredEvents" />
    </div>

    <Transition name="toast">
      <aside v-if="latestToast" class="critical-toast" role="status" aria-live="polite">
        <div class="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--critical)]" />
        <div class="min-w-0">
          <p class="text-sm font-semibold text-copy-primary">{{ latestToast.title }}</p>
          <p class="truncate text-xs text-copy-secondary">{{ latestToast.message }}</p>
        </div>
        <button type="button" class="toast-close" aria-label="Dismiss alert" @click="alertStore.dismissToast(latestToast.id)">×</button>
      </aside>
    </Transition>
  </main>
</template>
