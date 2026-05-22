/**
 * Pure functions for date handling using the native Date object.
 */

/**
 * Checks if a target date has passed compared to now.
 * @param targetDate ISO string or Date object
 */
export function isUnlocked(targetDate: string | Date): boolean {
  const target = new Date(targetDate).getTime();
  const now = Date.now();
  return now >= target;
}

export interface RemainingTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Gets the remaining time between now and a target date.
 * Returns an object with days, hours, minutes, and seconds.
 * @param targetDate ISO string or Date object
 */
export function getRemainingTime(targetDate: string | Date): RemainingTime {
  const target = new Date(targetDate).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Formats remaining time into a beautifully readable string (e.g., "2d 14h 5m 30s")
 * @param remainingTime RemainingTime object
 */
export function formatCountdown(remainingTime: RemainingTime): string {
  const parts: string[] = [];
  if (remainingTime.days > 0) parts.push(`${remainingTime.days}d`);
  if (remainingTime.hours > 0 || remainingTime.days > 0) parts.push(`${remainingTime.hours}h`);
  if (remainingTime.minutes > 0 || remainingTime.hours > 0 || remainingTime.days > 0) parts.push(`${remainingTime.minutes}m`);
  parts.push(`${remainingTime.seconds}s`);
  return parts.join(' ');
}
