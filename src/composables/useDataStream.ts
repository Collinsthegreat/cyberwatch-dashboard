import { onMounted, onUnmounted } from 'vue';
import { useAlertStore } from '@/stores/alertStore';
import { useStreamStore } from '@/stores/streamStore';
import { generateMetricSnapshot, generateNetworkEvent } from '@/utils/dataGenerator';
import { validateMetricSnapshot, validateNetworkEvent } from '@/utils/validators';

export function useDataStream() {
  const store = useStreamStore();
  const alertStore = useAlertStore();
  let eventInterval: ReturnType<typeof setInterval> | null = null;
  let metricInterval: ReturnType<typeof setInterval> | null = null;
  let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  let reconnectAttempt = 0;

  function clearReconnectTimer(): void {
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout);
      reconnectTimeout = null;
    }
  }

  function stopIntervals(): void {
    if (eventInterval) {
      clearInterval(eventInterval);
      eventInterval = null;
    }

    if (metricInterval) {
      clearInterval(metricInterval);
      metricInterval = null;
    }
  }

  function scheduleReconnect(): void {
    stopIntervals();
    clearReconnectTimer();
    store.setStatus('error');
    const delay = Math.min(8_000, 1_000 * 2 ** reconnectAttempt);
    reconnectAttempt += 1;

    reconnectTimeout = setTimeout(() => {
      store.setStatus('reconnecting');
      startStream();
    }, delay);
  }

  function handleStreamError(error: unknown): void {
    console.warn('Stream error:', error);
    scheduleReconnect();
  }

  function startStream(): void {
    stopIntervals();
    clearReconnectTimer();
    store.setStatus(store.isPaused ? 'paused' : 'live');
    reconnectAttempt = 0;

    eventInterval = setInterval(() => {
      if (store.isPaused) return;

      try {
        const count = Math.floor(Math.random() * 3) + 1;

        for (let i = 0; i < count; i += 1) {
          const event = generateNetworkEvent();

          if (validateNetworkEvent(event)) {
            store.addEvent(event);
            if (event.threatLevel === 'critical') alertStore.addCriticalEvent(event);
          }
        }
      } catch (error) {
        console.warn('Stream event error:', error);
        handleStreamError(error);
      }
    }, 800);

    metricInterval = setInterval(() => {
      if (store.isPaused) return;

      try {
        const metric = generateMetricSnapshot(store.latestMetric);
        if (validateMetricSnapshot(metric)) store.addMetric(metric);
      } catch (error) {
        console.warn('Stream metric error:', error);
        handleStreamError(error);
      }
    }, 1_000);
  }

  function stopStream(): void {
    stopIntervals();
    clearReconnectTimer();
  }

  onMounted(() => startStream());
  onUnmounted(() => stopStream());

  return { startStream, stopStream };
}

