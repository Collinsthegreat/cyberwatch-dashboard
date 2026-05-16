import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { ThreatChartMode } from '@/types/chart';

type Theme = 'dark' | 'light';
const CHART_MODES: readonly ThreatChartMode[] = ['split', 'bar', 'radar'];

function isTheme(value: string | null): value is Theme {
  return value === 'dark' || value === 'light';
}

function isThreatChartMode(value: string | null): value is ThreatChartMode {
  return value !== null && CHART_MODES.includes(value as ThreatChartMode);
}

export const useSettingsStore = defineStore('settings', () => {
  const theme = ref<Theme>('dark');
  const threatChartMode = ref<ThreatChartMode>('split');

  function applyTheme(nextTheme: Theme): void {
    theme.value = nextTheme;
    document.documentElement.setAttribute('data-theme', theme.value);
    localStorage.setItem('theme', theme.value);
  }

  function toggleTheme(): void {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark');
  }

  function setThreatChartMode(mode: ThreatChartMode): void {
    threatChartMode.value = mode;
    localStorage.setItem('threatChartMode', mode);
  }

  function initTheme(): void {
    const saved = localStorage.getItem('theme');
    const savedChartMode = localStorage.getItem('threatChartMode');
    applyTheme(isTheme(saved) ? saved : 'dark');
    threatChartMode.value = isThreatChartMode(savedChartMode) ? savedChartMode : 'split';
  }

  return { theme, threatChartMode, toggleTheme, setThreatChartMode, initTheme };
});
