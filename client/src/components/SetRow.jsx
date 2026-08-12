import { Check } from 'lucide-react';
import { toNearestPlate } from '../utils.js';

// One row in an exercise's set list: weight, reps, and a "done" toggle.
export default function SetRow({ set, index, onChange, onToggle }) {
  return (
    <div className="grid grid-cols-[2rem_1fr_1fr_2.5rem] items-center gap-2 py-1">
      <span className="text-center text-xs font-bold text-zinc-500">#{index + 1}</span>

      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="0.5"
        placeholder="Weight"
        value={set.weight || ''}
        onChange={(e) => onChange({ weight: parseFloat(e.target.value) || 0 })}
        className="input py-2 text-center"
        disabled={set.completed}
      />

      <input
        type="number"
        inputMode="numeric"
        min="0"
        step="1"
        placeholder="Reps"
        value={set.reps || ''}
        onChange={(e) => onChange({ reps: parseInt(e.target.value, 10) || 0 })}
        className="input py-2 text-center"
        disabled={set.completed}
      />

      <button
        onClick={onToggle}
        title={set.completed ? 'Mark as not done' : 'Mark done'}
        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
          set.completed
            ? 'border-accent bg-accent text-zinc-900'
            : 'border-surface-border text-zinc-500 hover:border-accent/50 hover:text-accent'
        }`}
      >
        <Check size={16} />
      </button>
    </div>
  );
}

// Small hint for the last completed weight — used to pre-fill the next set.
export function lastWeight(exercise) {
  const completed = [...exercise.sets].reverse().find((s) => s.completed);
  return completed ? toNearestPlate(completed.weight) : '';
}
