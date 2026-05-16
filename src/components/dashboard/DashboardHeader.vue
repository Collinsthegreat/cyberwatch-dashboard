<script setup lang="ts">
import { computed } from 'vue';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatNumber } from '@/utils/formatters';
import type { NetworkEvent } from '@/types/stream';

const props = defineProps<{
  events: NetworkEvent[];
}>();

const settingsStore = useSettingsStore();

const exportedCount = computed(() => formatNumber(props.events.length));

function exportEvents(): void {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      count: props.events.length,
      events: props.events,
    },
    null,
    2,
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `cyberwatch-events-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <header class="dashboard-header">
    <div class="min-w-0">
      <p class="text-sm font-semibold text-[var(--accent)]">Cybersecurity Analytics Dashboard</p>
      <h1 class="mt-1 text-2xl font-semibold text-copy-primary md:text-3xl">CyberWatch</h1>
      <p class="mt-2 max-w-3xl text-sm text-copy-secondary">
        Real-time network defense, threat distribution, and enforcement telemetry.
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="control-button" @click="exportEvents">Export {{ exportedCount }} JSON</button>
      <button type="button" class="control-button" @click="settingsStore.toggleTheme">
        {{ settingsStore.theme === 'dark' ? 'Light Mode' : 'Dark Mode' }}
      </button>
    </div>
  </header>
</template>

