export function useThrottle<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
  delay: number,
): (...args: TArgs) => TResult | undefined {
  let lastCall = 0;

  return (...args: TArgs): TResult | undefined => {
    const now = Date.now();

    if (now - lastCall >= delay) {
      lastCall = now;
      return fn(...args);
    }

    return undefined;
  };
}

