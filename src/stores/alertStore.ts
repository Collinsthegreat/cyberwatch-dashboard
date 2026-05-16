import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { NetworkEvent } from '@/types/stream';

export type SecurityToast = {
  id: string;
  eventId: string;
  title: string;
  message: string;
  createdAt: number;
};

export const useAlertStore = defineStore('alerts', () => {
  const toasts = ref<SecurityToast[]>([]);

  const latestToast = computed(() => toasts.value[0]);

  function addCriticalEvent(event: NetworkEvent): void {
    toasts.value.unshift({
      id: `${event.id}-${event.timestamp}`,
      eventId: event.id,
      title: 'Critical threat blocked',
      message: `${event.eventType} from ${event.sourceIP}`,
      createdAt: Date.now(),
    });

    if (toasts.value.length > 5) toasts.value.pop();
  }

  function dismissToast(id: string): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }

  function clearToasts(): void {
    toasts.value = [];
  }

  return { toasts, latestToast, addCriticalEvent, dismissToast, clearToasts };
});

