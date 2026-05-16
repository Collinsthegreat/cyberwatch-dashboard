<script setup lang="ts">
import { computed, ref } from 'vue';
import EmptyState from '@/components/shared/EmptyState.vue';
import { formatRelativeTime } from '@/utils/formatters';
import type { NetworkEvent, ThreatLevel } from '@/types/stream';

const props = defineProps<{
  events: NetworkEvent[];
}>();

const search = ref('');

function threatLabel(level: ThreatLevel): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

function threatStyle(level: ThreatLevel): Record<string, string> {
  return {
    '--severity-color': `var(--${level})`,
  };
}

function actionIcon(action: NetworkEvent['action']): string {
  if (action === 'blocked') return '🚫';
  if (action === 'allowed') return '✅';
  return '⚠️';
}

const rows = computed(() => {
  const query = search.value.trim().toLowerCase();
  const filtered = query
    ? props.events.filter((event) => {
        const ipMatch = event.sourceIP.toLowerCase().includes(query);
        const typeMatch = event.eventType.toLowerCase().includes(query);
        return ipMatch || typeMatch;
      })
    : props.events;

  return [...filtered].sort((a, b) => b.timestamp - a.timestamp).slice(0, 50);
});
</script>

<template>
  <section class="activity-panel">
    <header class="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase text-copy-secondary">Live event feed</p>
        <h2 class="mt-1 text-lg font-semibold text-copy-primary">Security Activity</h2>
      </div>
      <label class="search-label">
        <span class="sr-only">Search events</span>
        <input v-model="search" type="search" class="search-input" placeholder="Search IP or event type" />
      </label>
    </header>

    <EmptyState v-if="rows.length === 0" />

    <div v-else class="activity-scroll">
      <table class="activity-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th class="hidden md:table-cell">Source IP</th>
            <th>Event Type</th>
            <th class="hidden lg:table-cell">Protocol</th>
            <th class="hidden md:table-cell">Action</th>
            <th>Threat Level</th>
          </tr>
        </thead>
        <TransitionGroup name="feed" tag="tbody">
          <tr v-for="event in rows" :key="event.id" class="severity-row" :style="threatStyle(event.threatLevel)">
            <td class="whitespace-nowrap text-copy-secondary">{{ formatRelativeTime(event.timestamp) }}</td>
            <td class="hidden font-mono text-xs text-copy-primary md:table-cell">{{ event.sourceIP }}</td>
            <td class="min-w-44 text-copy-primary">{{ event.eventType }}</td>
            <td class="hidden text-copy-secondary lg:table-cell">{{ event.protocol }}</td>
            <td class="hidden text-copy-secondary md:table-cell">
              <span class="mr-2" aria-hidden="true">{{ actionIcon(event.action) }}</span>{{ event.action }}
            </td>
            <td>
              <span class="threat-badge" :style="threatStyle(event.threatLevel)">{{ threatLabel(event.threatLevel) }}</span>
            </td>
          </tr>
        </TransitionGroup>
      </table>
    </div>
  </section>
</template>
