<script setup lang="ts">
const emit = defineEmits<{
  retry: [];
}>();
</script>

<template>
  <section class="rounded-token border border-[var(--danger)] bg-surface-card p-6 shadow-dashboard">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase text-[var(--danger)]">Stream error</p>
        <h2 class="mt-2 text-lg font-semibold text-copy-primary">Realtime feed temporarily unavailable</h2>
        <p class="mt-1 max-w-2xl text-sm text-copy-secondary">
          The dashboard kept its last valid data and is using exponential reconnect backoff.
        </p>
      </div>
      <button type="button" class="control-button danger-button" @click="emit('retry')">Retry Stream</button>
    </div>
  </section>
</template>
