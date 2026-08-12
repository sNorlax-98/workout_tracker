import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Trash2, RotateCcw, Timer, Check, Loader2 } from 'lucide-react';
import client from '../api/client.js';
import { useWorkout } from '../context/WorkoutContext.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatDateTime, formatDuration } from '../utils.js';

export default function WorkoutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setActiveWorkout } = useWorkout();

  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client
      .get(`/workouts/${id}`)
      .then(({ data }) => setWorkout(data.workout))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const rerun = async () => {
    const { data } = await client.post('/workouts', {
      name: `${workout.name} (copy)`,
      exercises: workout.exercises.map((e) => ({
        exerciseId: e.exerciseId,
        exerciseName: e.exerciseName,
        targetSets: e.sets.length,
        targetReps: e.targetReps,
        sets: [],
      })),
    });
    setActiveWorkout(data.workout);
    navigate('/workout');
  };

  const remove = async () => {
    if (!window.confirm('Delete this workout? This cannot be undone.')) return;
    await client.delete(`/workouts/${id}`);
    navigate('/history');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-zinc-500">
        <Loader2 className="animate-spin" size={24} />
      </div>
    );
  }

  if (!workout) return <EmptyState title="Workout not found" />;

  const totalSets = workout.exercises.flatMap((e) => e.sets);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex gap-2">
          <button onClick={rerun} className="btn-ghost">
            <RotateCcw size={16} /> Re-run
          </button>
          <button onClick={remove} className="btn-danger">
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold text-white">{workout.name}</h1>
        <p className="text-sm text-zinc-500">{formatDateTime(workout.date)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-surface-card2 px-3 py-1 text-xs font-semibold text-zinc-300">
            {workout.totalVolume.toLocaleString()} kg volume
          </span>
          <span className="rounded-full bg-surface-card2 px-3 py-1 text-xs font-semibold text-zinc-300">
            {totalSets.length} sets
          </span>
          <span className="flex items-center gap-1 rounded-full bg-surface-card2 px-3 py-1 text-xs font-semibold text-zinc-300">
            <Timer size={12} /> {formatDuration(workout.durationSeconds)}
          </span>
        </div>
        {workout.notes && <p className="card mt-3 text-sm text-zinc-400">{workout.notes}</p>}
      </div>

      {workout.exercises.length === 0 && (
        <EmptyState title="No exercises in this workout" />
      )}

      <div className="space-y-4">
        {workout.exercises.map((ex) => (
          <div key={ex._id} className="card">
            <div className="mb-2 flex items-center justify-between">
              <Link to={`/exercises/${ex.exerciseId}`} className="font-bold text-white hover:text-accent">
                {ex.exerciseName}
              </Link>
              <span className="text-xs text-zinc-500">
                {ex.sets.filter((s) => s.completed).length} completed
              </span>
            </div>
            <div className="space-y-1">
              {ex.sets.map((s, i) => (
                <div
                  key={s._id || i}
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm ${
                    s.completed ? 'bg-surface-card2' : 'bg-surface'
                  }`}
                >
                  <span className="flex items-center gap-2 text-zinc-500">
                    <span className="font-bold">#{i + 1}</span>
                    {s.completed ? (
                      <Check size={14} className="text-accent" />
                    ) : (
                      <span className="text-zinc-700">—</span>
                    )}
                  </span>
                  <span className={s.completed ? 'font-semibold text-white' : 'text-zinc-600'}>
                    {s.completed ? `${s.weight || 0} kg × ${s.reps || 0}` : 'Not completed'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
