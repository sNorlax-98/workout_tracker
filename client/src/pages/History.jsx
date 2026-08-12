import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Dumbbell, Loader2, Timer } from 'lucide-react';
import client from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';
import { formatDate, formatDuration } from '../utils.js';

export default function History() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  const [data, setData] = useState({ workouts: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client
      .get('/workouts', { params: { status: 'completed', page } })
      .then(({ data: d }) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const go = (p) => setParams(p > 1 ? { page: p } : {});

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-white">Workout History</h1>

      {loading ? (
        <div className="flex justify-center py-20 text-zinc-500">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : data.workouts.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title="No workouts yet"
          message="Complete your first workout and it will show up here."
        />
      ) : (
        <>
          <div className="space-y-2">
            {data.workouts.map((w) => (
              <Link key={w._id} to={`/history/${w._id}`} className="card flex items-center justify-between gap-3 transition hover:border-accent/50">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{w.name}</p>
                  <p className="text-xs text-zinc-500">
                    {w.exercises.length} exercises · {w.exercises.flatMap((e) => e.sets).filter((s) => s.completed).length} sets
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-accent">{w.totalVolume.toLocaleString()} kg</p>
                  <p className="flex items-center justify-end gap-1 text-xs text-zinc-500">
                    <Timer size={11} /> {formatDuration(w.durationSeconds)}
                  </p>
                  <p className="text-[11px] text-zinc-600">{formatDate(w.date)}</p>
                </div>
              </Link>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button className="btn-ghost px-3" disabled={page <= 1} onClick={() => go(page - 1)}>
                <ChevronLeft size={16} /> Prev
              </button>
              <span className="text-sm text-zinc-400">
                Page {page} of {data.totalPages}
              </span>
              <button className="btn-ghost px-3" disabled={page >= data.totalPages} onClick={() => go(page + 1)}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
