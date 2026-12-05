export function computeRemainingSeconds(
  endAt: number | null,
  nowMs = Date.now()
): number {
  if (endAt === null) {
    return 0;
  }
  return Math.max(0, Math.ceil((endAt - nowMs) / 1000));
}

export function adjustTimerEndAt(
  endAt: number,
  deltaSeconds: number,
  durationSeconds: number,
  nowMs = Date.now()
): { endAt: number | null; durationSeconds: number } {
  const nextEndAt = endAt + deltaSeconds * 1000;
  const remaining = computeRemainingSeconds(nextEndAt, nowMs);
  if (remaining <= 0) {
    return {
      endAt: null,
      durationSeconds: 0,
    };
  }

  return {
    endAt: nextEndAt,
    durationSeconds: Math.max(durationSeconds, remaining),
  };
}

export function isTimerFinished(
  endAt: number | null,
  nowMs = Date.now()
): boolean {
  return endAt !== null && nowMs >= endAt;
}

export function computeElapsedSeconds(
  startedAtIso: string | null,
  nowMs = Date.now()
): number {
  if (!startedAtIso) {
    return 0;
  }
  const startedMs = new Date(startedAtIso).getTime();
  if (!Number.isFinite(startedMs)) {
    return 0;
  }
  return Math.max(0, Math.floor((nowMs - startedMs) / 1000));
}

export function isRecentlyFinished(
  endAt: number | null,
  nowMs = Date.now(),
  windowMs = 5 * 60 * 1000
): boolean {
  return endAt !== null && nowMs >= endAt && nowMs - endAt <= windowMs;
}
