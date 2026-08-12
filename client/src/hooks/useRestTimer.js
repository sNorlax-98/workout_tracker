import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_SECONDS = 90;

// Countdown hook with an optional Web-Audio beep when time runs out.
export default function useRestTimer() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [duration, setDuration] = useState(DEFAULT_SECONDS);
  const intervalRef = useRef(null);

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRunning(false);
    setSecondsLeft(0);
  }, []);

  const start = useCallback(
    (seconds) => {
      stop();
      const secs = Math.max(1, Math.round(seconds) || DEFAULT_SECONDS);
      setDuration(secs);
      setSecondsLeft(secs);
      setRunning(true);
    },
    [stop]
  );

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          stop();
          beep();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return stop;
  }, [running, stop]);

  return {
    secondsLeft,
    running,
    duration,
    start,
    stop,
  };
}

// Short two-tone beep via Web Audio — no asset file needed.
function beep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const play = (freq, t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.6);
    };
    play(660, 0);
    play(880, 0.25);
  } catch {
    /* audio unavailable — ignore */
  }
}
