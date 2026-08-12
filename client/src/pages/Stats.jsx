import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Trophy, Loader2, Flame, TrendingUp } from 'lucide-react';
import client from '../api/client.js';
import VolumeChart from '../components/VolumeChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatDate } from '../utils.js';

const RANGES = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'all', label: 'All time' },
];

export default function Stats() {
  const [range, setRange] = useState('week');
  const [volume, setVolume] = useState({ series: [] });
  const [prs, setPrs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      client.get('/stats/volume', { params: { range } }),
      client.get('/stats/prs'),
    ])
      .then(([v, p]) => {
        setVolume(v.data);
        setPrs(p.data.prs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [range]);

  const totalVolume = volume.series.reduce((s, x) => s + x.volume, 0);
  const bestDay = volume.series.reduce((best, x) => (x.volume > (best?.volume || 0) ? x : best), null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Stats</h1>
        <p className="text-sm text-zinc-500">Your training at a glance</p>
      </div>

      {/* Volume chart */}
      <section className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
            <BarChart3 size={15} /> Volume
          </h2>
          <div className="flex rounded-xl border border-surface-border p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  range === r.key ? 'bg-accent text-zinc-900' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-zinc-500">
            <Loader2 className="animate-spin" size={22} />
          </div>
        ) : totalVolume === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="No volume yet"
            message="Complete a workout and your lifting volume will show up here."
          />
        ) : (
          <VolumeChart data={volume.series} unit="kg" />
        )}
      </section>

      {/* Totals */}
      <section className="grid grid-cols-2 gap-3">
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-card2 text-accent">
            <Flame size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-white">{totalVolume.toLocaleString()}</p>
            <p className="text-xs text-zinc-500">kg lifted</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-card2 text-accent">
            <Trophy size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-white">{prs.length}</p>
            <p className="text-xs text-zinc-500">exercises with PRs</p>
          </div>
        </div>
      </section>

      {bestDay && bestDay.volume > 0 && (
        <p className="text-xs text-zinc-500">
          Heaviest day: <span className="font-semibold text-accent">{bestDay.volume.toLocaleString()} kg</span> on {formatDate(bestDay.date)}
        </p>
      )}

      {/* PR leaderboard */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
          <Trophy size={15} /> Personal records
        </h2>
        {prs.length === 0 ? (
          <EmptyState icon={Trophy} title="No personal records yet" message="Log workouts and your best lifts will rank here." />
        ) : (
          <div className="space-y-2">
            {prs.map((pr, i) => (
              <Link key={pr.exerciseId} to={`/exercises/${pr.exerciseId}`} className="card flex items-center gap-3 transition hover:border-accent/50">
                <span className="w-6 text-center text-sm font-extrabold text-zinc-600">#{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{pr.exerciseName}</p>
                  <p className="text-xs text-zinc-500">
                    Best: {pr.maxWeight} kg · {pr.workouts} workout{pr.workouts === 1 ? '' : 's'}
                    {pr.lastPerformed ? ` · last ${formatDate(pr.lastPerformed)}` : ''}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-extrabold text-accent">{pr.best1RM} kg</p>
                  <p className="text-[11px] text-zinc-500">est. 1RM</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
