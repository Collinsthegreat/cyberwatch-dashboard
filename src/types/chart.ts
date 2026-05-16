import type { ThreatLevel } from './stream';

export type DashboardTheme = 'dark' | 'light';

export type TrendDirection = 'up' | 'down' | 'flat';

export type MetricKind = 'requestsPerSecond' | 'activeThreats' | 'blockRate' | 'totalEvents';

export type MetricFormat = 'number' | 'percent';

export type ChartPoint = [timestamp: number, value: number];

export type MetricCardTone = 'blue' | 'red' | 'orange' | 'green';

export type ThreatChartMode = 'split' | 'bar' | 'radar';

export type ChartPalette = {
  accent: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  card: string;
  success: string;
  warning: string;
  danger: string;
  threat: Record<ThreatLevel, string>;
};
