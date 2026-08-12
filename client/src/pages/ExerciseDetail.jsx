import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trophy, Loader2, Calendar } from 'lucide-react';
import client from '../api/client.js';
import { useWorkout } from '../context/WorkoutContext.jsx';
import ProgressLineChart from '../components/ProgressLineChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { capitalize, formatDate } from '../utils.js';

export default function ExerciseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeWorkout: aw, setActiveWorkout: setAw } = useWorkout();

  const [exercise, setExercise] = useState(null);
  const [points, setPoints] = useState([]);
  const [pr, setPr] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      client.get(`/exercises/${id}`),
      client.get(`/stats/exercise/${id}`),
      client.get('/stats/prs'),
    ])
      .then(([ex, prog, prs]) => {
        if (cancelled) return;
        setExercise(ex.data.exercise);
        setPoints(prog.data.points);
        setPr(prs.data.prs.find((p) => p.exerciseId === id) || null);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const addToWorkout = () => {
    if (!exercise) return;
    if (aw) {
      setAw((prev) => ({
        ...prev,
        exercises: [
          ...prev.exercises,
          {
            key: crypto.randomUUID(),
            exerciseId: exercise._id,
            exerciseName: exercise.name,
            bodyPart: exercise.bodyPart,
            sets: [{ key: crypto.randomUUID(), weight: 0, reps: 0, completed: false }],
          },
        ],
      }));
      navigate('/workout');
    } else {
      // No active workout — start a blank one with this exercise.
      client
        .post('/workouts', {
          name: 'Workout',
          exercises: [
            { exerciseId: exercise._id, exerciseName: exercise.name, sets: [{ weight: 0, reps: 0 }] },
          ],
        })
        .then(({ data }) => {
          setAw(data.workout);
          navigate('/workout');
        })
        .catch(() => {});
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-zinc-500">
        <Loader2 className="animate-spin" size={24} />
      </div>
    );
  }

  if (!exercise) {
    return <EmptyState title="Exercise not found" />;
  }

  const latest = points.length ? points[points.length - 1] : null;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">{exercise.name}</h1>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-surface-card2 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
              {capitalize(exercise.bodyPart)}
            </span>
            <span className="rounded-full bg-surface-card2 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
              {capitalize(exercise.equipment)}
            </span>
            <span className="rounded-full bg-surface-card2 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
              {capitalize(exercise.category)}
            </span>
          </div>
        </div>
        <button onClick={addToWorkout} className="btn-primary">
          <Plus size={16} /> Add to workout
        </button>
      </div>

      {exercise.instructions && (
        <p className="card text-sm leading-relaxed text-zinc-400">{exercise.instructions}</p>
      )}

      {/* PR stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Max weight" value={pr ? `${pr.maxWeight} kg` : '—'} />
        <Stat label="Est. 1RM" value={pr ? `${pr.best1RM} kg` : '—'} />
        <Stat label="Best set" value={pr?.bestSet ? `${pr.bestSet.weight} × ${pr.bestSet.reps}` : '—'} />
        <Stat label="Workouts" value={pr ? String(pr.workouts) : '—'} />
      </div>

      {/* Progress chart */}
      <section className="card">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
          <Trophy size={15} /> Progress (best 1RM per session)
        </h2>
        {points.length >= 2 ? (
          <ProgressLineChart data={points} dataKey="best1RM" unit="kg" />
        ) : points.length === 1 ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            Log this exercise in {latest?.date ? `a workout from ${formatDate(latest.date)}` : 'another workout'} to see progress over time.
          </p>
        ) : (
          <p className="py-10 text-center text-sm text-zinc-500">No logged sets yet — log it in a workout to start tracking.</p>
        )}
      </section>

      {/* Session history */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
          <Calendar size={15} /> Session history
        </h2>
        {points.length === 0 ? (
          <p className="text-sm text-zinc-500">Nothing logged yet.</p>
        ) : (
          [...points]
            .reverse()
            .slice(0, 10)
            .map((p, i) => (
              <div key={i} className="card flex items-center justify-between">
                <p className="text-sm font-semibold text-white">{formatDate(p.date)}</p>
                <div className="text-right text-sm">
                  <p className="font-bold text-accent">{p.maxWeight} kg max</p>
                  <p className="text-xs text-zinc-500">
                    {p.best1RM} kg e1RM · {p.volume.toLocaleString()} kg volume
                  </p>
                </div>
              </div>
            ))
        )}
      </section>

      <Link to="/exercises" className="text-sm text-zinc-500 hover:text-white">
        ← Back to library
      </Link>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="card text-center">
      <p className="text-lg font-extrabold text-white">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
    </div>
  );
}
