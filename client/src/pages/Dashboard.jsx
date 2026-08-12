import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Play,
  Plus,
  LayoutTemplate,
  ArrowRight,
  Dumbbell,
  Flame,
  Trophy,
  History as HistoryIcon,
  Loader2,
} from 'lucide-react';
import client from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkout } from '../context/WorkoutContext.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatDate, formatDateTime } from '../utils.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { activeWorkout, startWorkout, loading: starting } = useWorkout();
  const navigate = useNavigate();

  const [templates, setTemplates] = useState([]);
  const [recent, setRecent] = useState([]);
  const [weekVolume, setWeekVolume] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      client.get('/templates'),
      client.get('/workouts', { params: { status: 'completed', page: 1 } }),
      client.get('/stats/volume', { params: { range: 'week' } }),
    ])
      .then(([t, w, v]) => {
        if (cancelled) return;
        setTemplates(t.data.templates);
        setRecent(w.data.workouts.slice(0, 5));
        setWeekVolume(v.data.series.reduce((sum, s) => sum + s.volume, 0));
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const startBlank = async () => {
    await startWorkout({ name: 'Workout' });
    navigate('/workout');
  };

  const startTemplate = async (templateId) => {
    await startWorkout({ templateId });
    navigate('/workout');
  };

  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 18
      ? 'Good afternoon'
      : 'Good evening';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-500">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            {greeting}, {user?.name?.split(' ')[0] || 'athlete'} 💪
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={startBlank} className="btn-primary">
            <Plus size={16} /> Start Workout
          </button>
        </div>
      </div>

      {/* Active workout banner */}
      {activeWorkout && (
        <Link
          to="/workout"
          className="flex items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 transition hover:bg-accent/15"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-zinc-900">
              <Play size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Workout in progress</p>
              <p className="text-xs text-zinc-400">
                {activeWorkout.exercises.length} exercise{activeWorkout.exercises.length === 1 ? '' : 's'} · {activeWorkout.exercises.flatMap((e) => e.sets).length} sets
              </p>
            </div>
          </div>
          <ArrowRight size={18} className="text-accent" />
        </Link>
      )}

      {/* Quick start from template */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
            <LayoutTemplate size={16} /> Quick start
          </h2>
          <Link to="/templates" className="text-xs font-semibold text-accent hover:text-accent-dim">
            Manage templates
          </Link>
        </div>
        {templates.length === 0 ? (
          <EmptyState
            icon={LayoutTemplate}
            title="No templates yet"
            message="Build a reusable plan once, then start it in one tap."
            action={
              <Link to="/templates/new" className="btn-ghost">
                <Plus size={16} /> Create a template
              </Link>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((t) => (
              <button
                key={t._id}
                onClick={() => startTemplate(t._id)}
                disabled={starting}
                className="card group text-left transition hover:border-accent/50"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">{t.name}</p>
                  <Play size={16} className="text-zinc-600 transition group-hover:text-accent" />
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {t.exercises.length} exercise{t.exercises.length === 1 ? '' : 's'}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Weekly snapshot */}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-card2 text-accent">
            <Flame size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-white">{weekVolume.toLocaleString()}</p>
            <p className="text-xs text-zinc-500">kg lifted this week</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-card2 text-accent">
            <HistoryIcon size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-white">{recent.length}</p>
            <p className="text-xs text-zinc-500">recent workouts</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-card2 text-accent">
            <Trophy size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-white">{recent.reduce((n, w) => n + w.totalVolume, 0).toLocaleString()}</p>
            <p className="text-xs text-zinc-500">kg total volume</p>
          </div>
        </div>
      </section>

      {/* Recent workouts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
            <Dumbbell size={16} /> Recent workouts
          </h2>
          <Link to="/history" className="text-xs font-semibold text-accent hover:text-accent-dim">
            View all
          </Link>
        </div>

        {!loaded ? (
          <div className="flex justify-center py-10 text-zinc-500">
            <Loader2 className="animate-spin" size={22} />
          </div>
        ) : recent.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="No workouts logged yet"
            message="Hit “Start Workout” to log your first session."
          />
        ) : (
          <div className="space-y-2">
            {recent.map((w) => (
              <Link
                key={w._id}
                to={`/history/${w._id}`}
                className="card flex items-center justify-between gap-3 transition hover:border-accent/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{w.name}</p>
                  <p className="text-xs text-zinc-500">
                    {formatDateTime(w.date)} · {w.exercises.length} exercises
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-accent">{w.totalVolume.toLocaleString()} kg</p>
                  <p className="text-xs text-zinc-500">{formatDate(w.date)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
