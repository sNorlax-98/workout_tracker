import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Play, Pencil, Trash2, LayoutTemplate, Loader2 } from 'lucide-react';
import client from '../api/client.js';
import { useWorkout } from '../context/WorkoutContext.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Templates() {
  const { startWorkout } = useWorkout();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    client
      .get('/templates')
      .then(({ data }) => setTemplates(data.templates))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const start = async (t) => {
    await startWorkout({ templateId: t._id });
    navigate('/workout');
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete template "${t.name}"?`)) return;
    await client.delete(`/templates/${t._id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Templates</h1>
          <p className="text-sm text-zinc-500">Reusable workout plans</p>
        </div>
        <Link to="/templates/new" className="btn-primary">
          <Plus size={16} /> New template
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-zinc-500">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          icon={LayoutTemplate}
          title="No templates yet"
          message="Create a plan once and start it with one tap whenever you train."
          action={
            <Link to="/templates/new" className="btn-ghost">
              <Plus size={16} /> Create your first template
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {templates.map((t) => (
            <div key={t._id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.exercises.length} exercises</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => start(t)} title="Start workout" className="rounded-lg p-2 text-zinc-400 hover:bg-surface-card2 hover:text-accent">
                    <Play size={16} />
                  </button>
                  <button onClick={() => navigate(`/templates/${t._id}`)} title="Edit" className="rounded-lg p-2 text-zinc-400 hover:bg-surface-card2 hover:text-white">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => remove(t)} title="Delete" className="rounded-lg p-2 text-zinc-400 hover:bg-surface-card2 hover:text-red-400">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {t.exercises.map((ex) => (
                  <span key={ex._id} className="rounded-full bg-surface-card2 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                    {ex.exerciseName}
                    {ex.targetSets ? ` ×${ex.targetSets}` : ''}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
