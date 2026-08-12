import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Loader2, Library as LibraryIcon } from 'lucide-react';
import client from '../api/client.js';
import Modal from '../components/Modal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { BODY_PARTS, EQUIPMENT, CATEGORIES } from '../constants.js';
import { capitalize } from '../utils.js';

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bodyPart, setBodyPart] = useState('');
  const [equipment, setEquipment] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const load = (params = {}) => {
    setLoading(true);
    client
      .get('/exercises', { params })
      .then(({ data }) => setExercises(data.exercises))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  // Fetch on filter change, with a small debounce on the search box.
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => {
    const params = {};
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (bodyPart) params.bodyPart = bodyPart;
    if (equipment) params.equipment = equipment;
    load(params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, bodyPart, equipment]);

  const counts = useMemo(() => {
    const map = {};
    for (const e of exercises) map[e.bodyPart] = (map[e.bodyPart] || 0) + 1;
    return map;
  }, [exercises]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Exercise Library</h1>
          <p className="text-sm text-zinc-500">{exercises.length} exercises available</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus size={16} /> Add custom
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            className="input pl-9"
            placeholder="Search exercises…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input" value={bodyPart} onChange={(e) => setBodyPart(e.target.value)}>
          <option value="">All body parts</option>
          {BODY_PARTS.map((b) => (
            <option key={b} value={b}>
              {capitalize(b)} ({counts[b] || 0})
            </option>
          ))}
        </select>
        <select className="input" value={equipment} onChange={(e) => setEquipment(e.target.value)}>
          <option value="">All equipment</option>
          {EQUIPMENT.map((e) => (
            <option key={e} value={e}>{capitalize(e)}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20 text-zinc-500">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : exercises.length === 0 ? (
        <EmptyState icon={LibraryIcon} title="No exercises found" message="Try adjusting your search or filters." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((ex) => (
            <Link key={ex._id} to={`/exercises/${ex._id}`} className="card group transition hover:border-accent/50">
              <p className="font-semibold text-white group-hover:text-accent">{ex.name}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-surface-card2 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                  {capitalize(ex.bodyPart)}
                </span>
                <span className="rounded-full bg-surface-card2 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                  {capitalize(ex.equipment)}
                </span>
                {ex.createdBy && (
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">
                    Custom
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      <AddExerciseModal open={modalOpen} onClose={() => setModalOpen(false)} onAdded={() => load({})} />
    </div>
  );
}

function AddExerciseModal({ open, onClose, onAdded }) {
  const [form, setForm] = useState({ name: '', bodyPart: 'chest', equipment: 'bodyweight', category: 'strength', instructions: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await client.post('/exercises', form);
      onAdded();
      onClose();
      setForm({ name: '', bodyPart: 'chest', equipment: 'bodyweight', category: 'strength', instructions: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add exercise.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add custom exercise">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Name</label>
          <input
            className="input"
            required
            maxLength={100}
            placeholder="e.g. Sled Push"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Body part</label>
            <select className="input" value={form.bodyPart} onChange={(e) => setForm({ ...form, bodyPart: e.target.value })}>
              {BODY_PARTS.map((b) => (
                <option key={b} value={b}>{capitalize(b)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Equipment</label>
            <select className="input" value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })}>
              {EQUIPMENT.map((eq) => (
                <option key={eq} value={eq}>{capitalize(eq)}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{capitalize(c)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Instructions (optional)</label>
          <textarea className="input resize-none" rows={3} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} />
        </div>
        {error && <p className="rounded-lg bg-red-950/50 px-3 py-2 text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Adding…' : 'Add exercise'}
        </button>
      </form>
    </Modal>
  );
}
