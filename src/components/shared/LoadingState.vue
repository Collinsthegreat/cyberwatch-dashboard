<script setup lang="ts">
withDefaults(
  defineProps<{
    rows?: number;
    label?: string;
  }>(),
  {
    rows: 3,
    label: 'Connecting to stream',
  },
);
</script>

<template>
  <section class="rounded-token border border-cyber-border bg-surface-card p-5 shadow-dashboard">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <p class="text-xs font-semibold uppercase text-copy-secondary">{{ label }}</p>
        <div class="mt-2 h-5 w-44 shimmer rounded-token-sm" />
      </div>
      <div class="h-9 w-9 shimmer rounded-full" />
    </div>
    <div class="space-y-3">
      <div v-for="row in rows" :key="row" class="h-10 shimmer rounded-token-sm" />
    </div>
  </section>
</template>
