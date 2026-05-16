import { nextTick, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useSettingsStore } from '@/stores/settingsStore';
import type { ChartPalette } from '@/types/chart';

const CSS_VARIABLES = {
  accent: '--accent',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  border: '--border',
  card: '--bg-card',
  success: '--success',
  warning: '--warning',
  danger: '--danger',
  critical: '--critical',
  high: '--high',
  medium: '--medium',
  low: '--low',
  info: '--info',
} as const;

function cssVariable(name: string): string {
  if (typeof window === 'undefined') return `var(${name})`;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || `var(${name})`;
}

function readPalette(): ChartPalette {
  return {
    accent: cssVariable(CSS_VARIABLES.accent),
    textPrimary: cssVariable(CSS_VARIABLES.textPrimary),
    textSecondary: cssVariable(CSS_VARIABLES.textSecondary),
    border: cssVariable(CSS_VARIABLES.border),
    card: cssVariable(CSS_VARIABLES.card),
    success: cssVariable(CSS_VARIABLES.success),
    warning: cssVariable(CSS_VARIABLES.warning),
    danger: cssVariable(CSS_VARIABLES.danger),
    threat: {
      critical: cssVariable(CSS_VARIABLES.critical),
      high: cssVariable(CSS_VARIABLES.high),
      medium: cssVariable(CSS_VARIABLES.medium),
      low: cssVariable(CSS_VARIABLES.low),
      info: cssVariable(CSS_VARIABLES.info),
    },
  };
}

export function useChartTheme() {
  const settingsStore = useSettingsStore();
  const { theme } = storeToRefs(settingsStore);
  const palette = ref<ChartPalette>(readPalette());

  async function refreshPalette(): Promise<void> {
    await nextTick();
    palette.value = readPalette();
  }

  onMounted(() => {
    void refreshPalette();
  });

  watch(theme, () => {
    void refreshPalette();
  });

  return { theme, palette, refreshPalette };
}

