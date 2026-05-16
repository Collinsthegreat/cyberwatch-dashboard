<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    message?: string;
  }>(),
  {
    title: 'No events match current filters',
    message: 'Try widening the time range, clearing search, or selecting a different threat level.',
  },
);
</script>

<template>
  <section class="rounded-token border border-dashed border-cyber-border bg-surface-card p-8 text-center">
    <p class="text-sm font-semibold text-copy-primary">{{ title }}</p>
    <p class="mx-auto mt-2 max-w-lg text-sm text-copy-secondary">{{ message }}</p>
  </section>
</template>

