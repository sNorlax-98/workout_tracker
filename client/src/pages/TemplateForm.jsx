import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save, Loader2 } from 'lucide-react';
import client from '../api/client.js';
import ExercisePicker from '../components/ExercisePicker.jsx';
import { uid } from '../utils.js';

export default function TemplateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [exercises, setExercises] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    client
      .get(`/templates/${id}`)
      .then(({ data }) => {
        setName(data.template.name);
        setExercises(
          data.template.exercises.map((ex) => ({
            key: uid(),
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            targetSets: ex.targetSets,
            targetReps: ex.targetReps,
            targetWeight: ex.targetWeight,
          }))
        );
      })
      .catch(() => setError('Could not load template.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const addExercise = (ex) =>
    setExercises((prev) => [
      ...prev,
      {
        key: uid(),
        exerciseId: ex._id,
        exerciseName: ex.name,
        targetSets: 3,
        targetReps: 10,
        targetWeight: 0,
      },
    ]);

  const update = (key, patch) =>
    setExercises((prev) => prev.map((e) => (e.key === key ? { ...e, ...patch } : e)));

  const remove = (key) => setExercises((prev) => prev.filter((e) => e.key !== key));

  const save = async () => {
    setError('');
    if (!name.trim()) return setError('Give the template a name.');
    if (exercises.length === 0) return setError('Add at least one exercise.');

    setSaving(true);
    const payload = {
      name: name.trim(),
      exercises: exercises.map(({ exerciseId, exerciseName, targetSets, targetReps, targetWeight }) => ({
        exerciseId,
        exerciseName,
        targetSets: Number(targetSets) || 0,
        targetReps: Number(targetReps) || 0,
        targetWeight: Number(targetWeight) || 0,
      })),
    };
    try {
      if (isEdit) await client.patch(`/templates/${id}`, payload);
      else await client.post('/templates', payload);
      navigate('/templates');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save template.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-zinc-500">
        <Loader2 className="animate-spin" size={24} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/templates')} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
          <ArrowLeft size={16} /> Templates
        </button>
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isEdit ? 'Save changes' : 'Create template'}
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold text-white">{isEdit ? 'Edit template' : 'New template'}</h1>
        <input
          className="input mt-3 text-base"
          placeholder="Template name, e.g. Push Day"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
        />
      </div>

      {exercises.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-surface-border py-12 text-center">
          <p className="text-sm text-zinc-500">No exercises yet — add your first one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {exercises.map((ex) => (
            <div key={ex.key} className="card">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-white">{ex.exerciseName}</p>
                <button onClick={() => remove(ex.key)} className="text-zinc-600 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <label className="block">
                  <span className="label">Sets</span>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={ex.targetSets || ''}
                    onChange={(e) => update(ex.key, { targetSets: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="label">Reps</span>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={ex.targetReps || ''}
                    onChange={(e) => update(ex.key, { targetReps: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="label">Weight (kg)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="input"
                    placeholder="0"
                    value={ex.targetWeight || ''}
                    onChange={(e) => update(ex.key, { targetWeight: e.target.value })}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      <button onClick={() => setPickerOpen(true)} className="btn-ghost w-full">
        <Plus size={16} /> Add exercise
      </button>

      {error && <p className="rounded-lg bg-red-950/50 px-3 py-2 text-sm text-red-400">{error}</p>}

      <Link to="/templates" className="block text-center text-sm text-zinc-500 hover:text-white">
        Cancel
      </Link>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addExercise}
        title="Add exercise to template"
      />
    </div>
  );
}
