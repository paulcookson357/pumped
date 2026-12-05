"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { ActiveWorkoutMiniBar } from "@/components/workout/ActiveWorkoutMiniBar";
import { ActiveWorkoutSheet } from "@/components/workout/ActiveWorkoutSheet";
import { WorkoutFinishModal } from "@/components/workout/WorkoutFinishModal";
import { playRestCompleteFeedback } from "@/lib/audio/restChime";
import { isTimerFinished } from "@/lib/workouts/restTimer";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { useAppDataStore } from "@/stores/useAppDataStore";
import { useRestTimerStore } from "@/stores/useRestTimerStore";

export function ActiveWorkoutHost() {
  const {
    activeWorkout,
    pendingStartRequest,
    finishSummary,
    hydrate: hydrateWorkout,
    clearPendingStart,
    confirmReplaceAndStart,
    openSheet,
    dismissSummary,
  } = useActiveWorkoutStore();

  const settings = useAppDataStore((state) => state.settings);
  const restEndAt = useRestTimerStore((state) => state.endAt);
  const hydrateTimer = useRestTimerStore((state) => state.hydrate);
  const syncTimerFromStorage = useRestTimerStore(
    (state) => state.syncFromStorage
  );
  const markRestCompleted = useRestTimerStore((state) => state.markCompleted);

  useEffect(() => {
    hydrateWorkout();
    hydrateTimer();
  }, [hydrateWorkout, hydrateTimer]);

  useEffect(() => {
    const checkRestTimer = () => {
      const currentEndAt = useRestTimerStore.getState().endAt;
      if (currentEndAt !== null && isTimerFinished(currentEndAt, Date.now())) {
        markRestCompleted();
        playRestCompleteFeedback({
          soundEnabled: settings?.timer_sound_enabled ?? true,
          hapticsEnabled: settings?.timer_haptics_enabled ?? true,
        });
        return;
      }
      syncTimerFromStorage();
    };

    const handleResume = () => {
      if (document.visibilityState === "visible") {
        checkRestTimer();
      }
    };

    const handlePageShow = () => {
      checkRestTimer();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "pumped-rest-timer-v1") {
        syncTimerFromStorage();
      }
    };

    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("focus", handlePageShow);
    window.addEventListener("storage", handleStorage);

    let interval: number | undefined;
    if (restEndAt !== null) {
      checkRestTimer();
      interval = window.setInterval(checkRestTimer, 250);
    }

    return () => {
      if (interval !== undefined) {
        window.clearInterval(interval);
      }
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("focus", handlePageShow);
      window.removeEventListener("storage", handleStorage);
    };
  }, [
    restEndAt,
    markRestCompleted,
    syncTimerFromStorage,
    settings?.timer_sound_enabled,
    settings?.timer_haptics_enabled,
  ]);

  return (
    <>
      <ActiveWorkoutMiniBar />
      <ActiveWorkoutSheet />
      <WorkoutFinishModal summary={finishSummary} onDismiss={dismissSummary} />

      {pendingStartRequest && activeWorkout && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Workout already in progress"
          className="fixed inset-0 z-[65] flex h-dvh w-full flex-col bg-white"
        >
          <header className="pt-safe shrink-0 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={clearPendingStart}
                aria-label="Close"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <h2 className="text-base font-bold text-zinc-950">
                Active Workout
              </h2>
              <span className="w-11" aria-hidden="true" />
            </div>
          </header>

          <div className="pb-safe flex flex-1 flex-col justify-between px-4 py-6 sm:px-6">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-zinc-950">
                  Workout already in progress
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                  &ldquo;{activeWorkout.name}&rdquo; is currently active. Resume
                  it or discard it to start &ldquo;
                  {pendingStartRequest.name ??
                    pendingStartRequest.routine?.name ??
                    "Quick Workout"}
                  &rdquo;.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-6">
              <button
                type="button"
                onClick={() => {
                  clearPendingStart();
                  openSheet();
                }}
                className="min-h-[48px] w-full rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                Resume Current
              </button>
              <button
                type="button"
                onClick={confirmReplaceAndStart}
                className="min-h-[48px] w-full rounded-lg border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                Discard &amp; Start New
              </button>
              <button
                type="button"
                onClick={clearPendingStart}
                className="min-h-[44px] w-full rounded-lg border border-zinc-200 bg-white text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
