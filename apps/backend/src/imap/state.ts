let lastCheckedAt: Date | null = null;

export function getLastCheckedAt(): Date | null {
  return lastCheckedAt;
}

export function setLastCheckedAt(date: Date): void {
  lastCheckedAt = date;
}

