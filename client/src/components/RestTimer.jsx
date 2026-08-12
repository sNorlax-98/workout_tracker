import { useEffect, useRef } from 'react';
import { Timer, Pause, Play, X } from 'lucide-react';
import Modal from './Modal.jsx';
import useRestTimer from '../hooks/useRestTimer.js';

const PRESETS = [60, 90, 120, 180];

// Opens when a set is marked done. Shows a countdown with quick presets.
export default function RestTimer({ open, onClose }) {
  const { secondsLeft, running, duration, start, stop } = useRestTimer();
  const wasOpen = useRef(false);

  // Auto-start on open using the last-used preset duration.
  useEffect(() => {
    if (open && !wasOpen.current) {
      start(duration || PRESETS[1]);
    }
    wasOpen.current = open;
  }, [open, start, duration]);

  const handleClose = () => {
    stop();
    onClose();
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const fraction = duration ? secondsLeft / duration : 0;

  return (
    <Modal open={open} onClose={handleClose} title="Rest Timer">
      <div className="flex flex-col items-center py-4">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" strokeWidth="6" className="stroke-surface-border" />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              className="stroke-accent transition-[stroke-dashoffset] duration-1000 ease-linear"
              strokeDasharray={2 * Math.PI * 46}
              strokeDashoffset={2 * Math.PI * 46 * (1 - fraction)}
            />
          </svg>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-accent">
              <Timer size={16} />
              <span className="font-mono text-4xl font-bold text-white">
                {mm}:{ss}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">{running ? 'Resting' : 'Paused'}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2">
          {PRESETS.map((s) => (
            <button
              key={s}
              onClick={() => start(s)}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                duration === s
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-surface-border text-zinc-300 hover:bg-surface-card2'
              }`}
            >
              {s >= 60 ? `${s / 60} min` : `${s}s`}
            </button>
          ))}
        </div>

        <div className="mt-6 flex w-full gap-2">
          <button
            onClick={() => (running ? stop() : start(secondsLeft || duration))}
            className="btn-ghost flex-1"
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? 'Pause' : 'Resume'}
          </button>
          <button onClick={handleClose} className="btn-ghost flex-1">
            <X size={16} />
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
