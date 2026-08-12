import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Loader2 } from 'lucide-react';
import Modal from './Modal.jsx';
import client from '../api/client.js';
import { BODY_PARTS, EQUIPMENT } from '../constants.js';
import { capitalize } from '../utils.js';

// Modal that lists exercises (searchable + filterable) and returns the picked
// one via onPick. Used by ActiveWorkout and TemplateForm.
export default function ExercisePicker({ open, onClose, onPick, title = 'Add Exercise' }) {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [bodyPart, setBodyPart] = useState('');
  const [equipment, setEquipment] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (bodyPart) params.bodyPart = bodyPart;
    if (equipment) params.equipment = equipment;
    client
      .get('/exercises', { params })
      .then(({ data }) => {
        if (!cancelled) setExercises(data.exercises);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, search, bodyPart, equipment]);

  // Debounce search input so we don't hammer the API per keystroke.
  const [debounced, setDebounced] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);
  const effectiveSearch = useMemo(() => debounced, [debounced]);

  const filtered = useMemo(() => {
    const q = effectiveSearch.trim().toLowerCase();
    return exercises.filter(
      (e) =>
        (!q || e.name.toLowerCase().includes(q)) &&
        (!bodyPart || e.bodyPart === bodyPart) &&
        (!equipment || e.equipment === equipment)
    );
  }, [exercises, effectiveSearch, bodyPart, equipment]);

  return (
    <Modal open={open} onClose={onClose} title={title} wide>
      <div className="space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            className="input pl-9"
            placeholder="Search exercises…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select className="input" value={bodyPart} onChange={(e) => setBodyPart(e.target.value)}>
            <option value="">All body parts</option>
            {BODY_PARTS.map((b) => (
              <option key={b} value={b}>{capitalize(b)}</option>
            ))}
          </select>
          <select className="input" value={equipment} onChange={(e) => setEquipment(e.target.value)}>
            <option value="">All equipment</option>
            {EQUIPMENT.map((e) => (
              <option key={e} value={e}>{capitalize(e)}</option>
            ))}
          </select>
        </div>

        <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
          {loading && (
            <div className="flex justify-center py-8 text-zinc-500">
              <Loader2 className="animate-spin" size={22} />
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-zinc-500">No exercises match.</p>
          )}
          {filtered.map((ex) => (
            <button
              key={ex._id}
              onClick={() => {
                onPick(ex);
                onClose();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-surface-border px-3.5 py-3 text-left transition hover:border-accent/50 hover:bg-surface-card2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{ex.name}</p>
                <p className="text-xs text-zinc-500">
                  {capitalize(ex.bodyPart)} · {capitalize(ex.equipment)}
                </p>
              </div>
              <Plus size={18} className="shrink-0 text-accent" />
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
