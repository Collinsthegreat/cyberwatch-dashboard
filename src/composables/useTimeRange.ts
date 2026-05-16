import type { TimeRange } from '@/types/stream';

export type TimeRangeOption = {
  value: TimeRange;
  label: string;
  description: string;
};

export const TIME_RANGE_OPTIONS: readonly TimeRangeOption[] = [
  { value: '1m', label: '1m', description: 'Last 1 min' },
  { value: '5m', label: '5m', description: 'Last 5 min' },
  { value: '15m', label: '15m', description: 'Last 15 min' },
  { value: '1h', label: '1h', description: 'Last 1 hour' },
  { value: 'live', label: 'Live', description: 'Real-time' },
];

export function useTimeRange() {
  function labelForRange(range: TimeRange): string {
    return TIME_RANGE_OPTIONS.find((option) => option.value === range)?.description ?? 'Real-time';
  }

  return { timeRangeOptions: TIME_RANGE_OPTIONS, labelForRange };
}

