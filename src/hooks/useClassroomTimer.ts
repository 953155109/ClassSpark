import { useCallback, useEffect, useState } from "react";
import { playClick, playTimerDone } from "../utils/soundEngine";

export interface TimerPreset {
  readonly label: string;
  readonly seconds: number;
}

export const TIMER_PRESETS: readonly TimerPreset[] = [
  { label: "30s", seconds: 30 },
  { label: "1m", seconds: 60 },
  { label: "3m", seconds: 180 },
  { label: "5m", seconds: 300 },
];

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function useClassroomTimer(soundMuted: boolean, initialSeconds = 60) {
  const [timerPreset, setTimerPreset] = useState(initialSeconds);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          playTimerDone(soundMuted);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [timerRunning, soundMuted]);

  const selectPreset = useCallback(
    (seconds: number) => {
      playClick(soundMuted);
      setTimerRunning(false);
      setTimerFinished(false);
      setTimerPreset(seconds);
      setSecondsLeft(seconds);
    },
    [soundMuted],
  );

  const toggleRunning = useCallback(() => {
    playClick(soundMuted);
    setSecondsLeft((prev) => (prev === 0 ? timerPreset : prev));
    setTimerFinished(false);
    setTimerRunning((prev) => !prev);
  }, [soundMuted, timerPreset]);

  const resetTimer = useCallback(() => {
    selectPreset(timerPreset);
  }, [selectPreset, timerPreset]);

  const progressPercent =
    timerPreset > 0 ? Math.min(100, Math.max(0, (secondsLeft / timerPreset) * 100)) : 0;

  return {
    timerPreset,
    secondsLeft,
    timerRunning,
    timerFinished,
    progressPercent,
    selectPreset,
    toggleRunning,
    resetTimer,
  };
}
