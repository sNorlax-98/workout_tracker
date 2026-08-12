import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  Plus,
  Trash2,
  Activity,
  CheckCircle2,
  Timer,
  LayoutTemplate,
  GripVertical,
  Loader2,
} from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext.jsx';
import ExercisePicker from '../components/ExercisePicker.jsx';
import RestTimer from '../components/RestTimer.jsx';
import SetRow from '../components/SetRow.jsx';
import EmptyState from '../components/EmptyState.jsx';
import client from '../api/client.js';
import { uid, formatDuration } from '../utils.js';

export default function ActiveWorkout() {
  const {
    activeWorkout: workout,
    setActiveWorkout,
    startWorkout,
    saveActive,
    completeWorkout,
    loading,
  } = useWorkout();
  const navigate = useNavigate();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);

  const saveTimer = useRef(null);

  // Live elapsed clock based on when the workout was created.
  useEffect(() => {
    if (!workout?.createdAt) return;
    const started = new Date(workout.createdAt).getTime();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - started) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [workout?.createdAt]);

  // Debounced persistence: sends the whole exercises array; stable `key` fields
  // keep React inputs focused across saves.
  const persistSoon = useCallback(
    (nextWorkout) => {
      if (!nextWorkout?._id) return;
      clearTimeout(saveTimer.current);
      setSaving(true);
      saveTimer.current = setTimeout(async () => {
        try {
          await client.patch(`/workouts/${nextWorkout._id}`, {
            name: nextWorkout.name,
            notes: nextWorkout.notes,
            exercises: nextWorkout.exercises,
          });
        } catch {
          /* offline / race — the context copy stays authoritative */
        } finally {
          setSaving(false);
        }
      }, 700);
    },
    []
  );

  const mutate = useCallback(
    (fn) => {
      setActiveWorkout((prev) => {
        if (!prev) return prev;
        const next = fn(prev);
        persistSoon(next);
        return next;
      });
    },
    [setActiveWorkout, persistSoon]
  );

  const updateEntry = (exKey, patch) =>
    mutate((w) => ({
      ...w,
      exercises: w.exercises.map((e) => (e.key === exKey ? { ...e, ...patch } : e)),
    }));

  const updateSet = (exKey, setKey, patch) =>
    mutate((w) => ({
      ...w,
      exercises: w.exercises.map((e) =>
        e.key === exKey
          ? {
              ...e,
              sets: e.sets.map((s) => (s.key === setKey ? { ...s, ...patch } : s)),
            }
          : e
      ),
    }));

  const addExercise = (exercise) =>
    mutate((w) => ({
      ...w,
      exercises: [
        ...w.exercises,
        {
          key: uid(),
          exerciseId: exercise._id,
          exerciseName: exercise.name,
          bodyPart: exercise.bodyPart,
          sets: [{ key: uid(), weight: 0, reps: 0, completed: false }],
        },
      ],
    }));

  const addSet = (exKey) =>
    mutate((w) => ({
      ...w,
      exercises: w.exercises.map((e) => {
        if (e.key !== exKey) return e;
        const last = e.sets[e.sets.length - 1];
        return {
          ...e,
          sets: [
            ...e.sets,
            {
              key: uid(),
              weight: last?.weight || 0,
              reps: last?.reps || 0,
              completed: false,
            },
          ],
        };
      }),
    }));

  const removeExercise = (exKey) =>
    mutate((w) => ({ ...w, exercises: w.exercises.filter((e) => e.key !== exKey) }));

  const toggleSet = (exKey, setKey) => {
    let nowCompleting = false;
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        exercises: prev.exercises.map((e) =>
          e.key === exKey
            ? {
                ...e,
                sets: e.sets.map((s) => {
                  if (s.key !== setKey) return s;
                  nowCompleting = !s.completed;
                  return { ...s, completed: !s.completed };
                }),
              }
            : e
        ),
      };
      persistSoon(next);
      return next;
    });
    // Start the rest timer when a set is marked done.
    if (nowCompleting) setTimerOpen(true);
  };

  const handleComplete = async () => {
    const finished = await completeWorkout();
    if (finished) {
      navigate(`/history/${finished._id}`, { replace: true });
    }
  };

  // ---- No active workout: offer to start one ----
  useEffect(() => {
    if (!workout && !loading) {
      client
        .get('/templates')
        .then(({ data }) => setTemplates(data.templates))
        .catch(() => {});
    }
  }, [workout, loading]);

  if (!loading && !workout) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-white">Workout</h1>
        <EmptyState
          icon={Activity}
          title="No active workout"
          message="Start a fresh session or use one of your templates."
          action={
            <button onClick={() => startWorkout({ name: 'Workout' })} className="btn-primary">
              <Plus size={16} /> Start blank workout
            </button>
          }
        />
        {templates.length > 0 && (
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
              <LayoutTemplate size={16} /> Start from a template
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {templates.map((t) => (
                <button
                  key={t._id}
                  onClick={() => startWorkout({ templateId: t._id })}
                  className="card text-left transition hover:border-accent/50"
                >
                  <p className="font-bold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.exercises.length} exercises</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (loading && !workout) {
    return (
      <div className="flex justify-center py-20 text-zinc-500">
        <Loader2 className="animate-spin" size={24} />
      </div>
    );
  }

  const completedSets = workout.exercises.flatMap((e) => e.sets).filter((s) => s.completed).length;
  const totalSets = workout.exercises.flatMap((e) => e.sets).length;
  const volume = workout.totalVolume || workout.exercises.reduce(
    (sum, e) => sum + e.sets.reduce((s, set) => s + (set.completed ? set.weight * set.reps : 0), 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <input
            value={workout.name}
            onChange={(e) => mutate((w) => ({ ...w, name: e.target.value }))}
            className="w-full max-w-xs bg-transparent text-2xl font-extrabold text-white outline-none focus:underline decoration-accent/50"
            placeholder="Workout name"
          />
          <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <Timer size={13} /> {formatDuration(elapsed)}
            </span>
            {saving ? <span>saving…</span> : <span className="text-accent">✓ saved</span>}
          </div>
        </div>
        <button onClick={handleComplete} className="btn-primary">
          <CheckCircle2 size={16} /> Complete workout
        </button>
      </div>

      {/* Progress bar */}
      <div className="card flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Progress</p>
          <p className="text-sm font-bold text-white">
            {completedSets} / {totalSets} sets · <span className="text-accent">{volume.toLocaleString()} kg</span>
          </p>
        </div>
        <div className="h-2 w-40 overflow-hidden rounded-full bg-surface-border sm:w-64">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${totalSets ? (completedSets / totalSets) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Exercise list */}
      <div className="space-y-4">
        {workout.exercises.length === 0 && (
          <EmptyState
            icon={Plus}
            title="No exercises yet"
            message="Add exercises to start logging sets."
          />
        )}
        {workout.exercises.map((ex) => {
          const done = ex.sets.filter((s) => s.completed).length;
          return (
            <div key={ex.key} className="card">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <GripVertical size={18} className="mt-0.5 shrink-0 text-zinc-700" />
                  <div>
                    <p className="font-bold text-white">{ex.exerciseName}</p>
                    {ex.targetSets > 0 && (
                      <p className="text-xs text-zinc-500">
                        Target: {ex.targetSets} sets × {ex.targetReps || '—'} reps
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-surface-card2 px-2 py-0.5 text-xs font-semibold text-accent">
                    {done}/{ex.sets.length}
                  </span>
                  <button
                    onClick={() => removeExercise(ex.key)}
                    title="Remove exercise"
                    className="text-zinc-600 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="mb-1 grid grid-cols-[2rem_1fr_1fr_2.5rem] items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-600">
                <span className="text-center">Set</span>
                <span className="text-center">Weight (kg)</span>
                <span className="text-center">Reps</span>
                <span />
              </div>

              {ex.sets.map((s, i) => (
                <SetRow
                  key={s.key}
                  set={s}
                  index={i}
                  onChange={(patch) => updateSet(ex.key, s.key, patch)}
                  onToggle={() => toggleSet(ex.key, s.key)}
                />
              ))}

              <button
                onClick={() => addSet(ex.key)}
                className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-surface-border py-2 text-xs font-semibold text-zinc-400 transition hover:border-accent/50 hover:text-accent"
              >
                <Plus size={14} /> Add set
              </button>
            </div>
          );
        })}
      </div>

      {/* Add exercise + notes */}
      <div className="space-y-3">
        <button onClick={() => setPickerOpen(true)} className="btn-ghost w-full">
          <Plus size={16} /> Add exercise
        </button>
        <textarea
          value={workout.notes || ''}
          onChange={(e) => mutate((w) => ({ ...w, notes: e.target.value }))}
          placeholder="Notes for this workout…"
          rows={2}
          className="input resize-none"
        />
      </div>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addExercise}
      />
      <RestTimer open={timerOpen} onClose={() => setTimerOpen(false)} />
    </div>
  );
}
