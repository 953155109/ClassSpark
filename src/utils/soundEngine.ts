let cachedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (cachedAudioContext !== null) {
    if (cachedAudioContext.state === "suspended") {
      void cachedAudioContext.resume().catch(() => {});
    }
    return cachedAudioContext;
  }
  if (typeof window.AudioContext !== "function") {
    return null;
  }
  try {
    cachedAudioContext = new window.AudioContext();
    return cachedAudioContext;
  } catch {
    return null;
  }
}

interface ToneSpec {
  frequency: number;
  startOffset: number;
  duration: number;
  type: OscillatorType;
  volume: number;
  endFrequency?: number;
}

function playTones(tones: readonly ToneSpec[], muted: boolean): void {
  if (muted) {
    return;
  }
  const ctx = getAudioContext();
  if (ctx === null) {
    return;
  }
  const now = ctx.currentTime;

  for (const tone of tones) {
    try {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(tone.frequency, now + tone.startOffset);
      if (tone.endFrequency !== undefined) {
        oscillator.frequency.exponentialRampToValueAtTime(
          tone.endFrequency,
          now + tone.startOffset + tone.duration,
        );
      }

      gain.gain.setValueAtTime(0.0001, now + tone.startOffset);
      gain.gain.exponentialRampToValueAtTime(tone.volume, now + tone.startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + tone.startOffset + tone.duration,
      );

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now + tone.startOffset);
      oscillator.stop(now + tone.startOffset + tone.duration + 0.02);
    } catch {
      // Ignore Web Audio scheduling errors in restricted browser environments.
    }
  }
}

export function playClick(muted: boolean): void {
  playTones(
    [
      {
        frequency: 620,
        endFrequency: 460,
        startOffset: 0,
        duration: 0.06,
        type: "triangle",
        volume: 0.14,
      },
    ],
    muted,
  );
}

export function playCorrect(muted: boolean): void {
  playTones(
    [
      { frequency: 523.25, startOffset: 0, duration: 0.14, type: "triangle", volume: 0.2 },
      { frequency: 659.25, startOffset: 0.1, duration: 0.14, type: "triangle", volume: 0.2 },
      { frequency: 783.99, startOffset: 0.2, duration: 0.2, type: "triangle", volume: 0.22 },
      { frequency: 1046.5, startOffset: 0.3, duration: 0.38, type: "sine", volume: 0.24 },
    ],
    muted,
  );
}

export function playWrong(muted: boolean): void {
  playTones(
    [
      {
        frequency: 260,
        endFrequency: 210,
        startOffset: 0,
        duration: 0.18,
        type: "sawtooth",
        volume: 0.12,
      },
      {
        frequency: 195,
        endFrequency: 145,
        startOffset: 0.17,
        duration: 0.28,
        type: "sawtooth",
        volume: 0.12,
      },
    ],
    muted,
  );
}

export function playDailyDouble(muted: boolean): void {
  playTones(
    [
      { frequency: 440, startOffset: 0, duration: 0.1, type: "triangle", volume: 0.2 },
      { frequency: 554.37, startOffset: 0.08, duration: 0.1, type: "triangle", volume: 0.2 },
      { frequency: 659.25, startOffset: 0.16, duration: 0.1, type: "triangle", volume: 0.22 },
      { frequency: 880, startOffset: 0.25, duration: 0.16, type: "square", volume: 0.14 },
      { frequency: 1108.73, startOffset: 0.36, duration: 0.18, type: "triangle", volume: 0.22 },
      { frequency: 1318.5, startOffset: 0.48, duration: 0.42, type: "sine", volume: 0.26 },
    ],
    muted,
  );
}

export function playTimerDone(muted: boolean): void {
  playTones(
    [
      { frequency: 880, startOffset: 0, duration: 0.16, type: "square", volume: 0.16 },
      { frequency: 880, startOffset: 0.24, duration: 0.16, type: "square", volume: 0.16 },
      { frequency: 1046.5, startOffset: 0.48, duration: 0.42, type: "triangle", volume: 0.24 },
    ],
    muted,
  );
}

export function playSpinTick(muted: boolean): void {
  playTones(
    [
      {
        frequency: 760,
        startOffset: 0,
        duration: 0.035,
        type: "sine",
        volume: 0.08,
      },
    ],
    muted,
  );
}

export function playWinner(muted: boolean): void {
  playTones(
    [
      { frequency: 587.33, startOffset: 0, duration: 0.12, type: "triangle", volume: 0.2 },
      { frequency: 783.99, startOffset: 0.1, duration: 0.14, type: "triangle", volume: 0.22 },
      { frequency: 987.77, startOffset: 0.22, duration: 0.35, type: "sine", volume: 0.24 },
    ],
    muted,
  );
}
