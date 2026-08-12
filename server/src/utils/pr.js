// Personal-record math shared by the stats controller.
//
// Estimated 1RM via the Epley formula: weight * (1 + reps/30).
// It loses accuracy below ~2 reps; cap the estimate there.
export function estimateOneRepMax(weight, reps) {
  if (weight <= 0 || reps <= 0) return 0;
  const repsForEpley = Math.max(reps, 2);
  return Math.round((weight * (1 + repsForEpley / 30)) * 10) / 10;
}

// Given the completed sets of one exercise, return the "best" stats across all
// its sets: heaviest weight lifted, best estimated 1RM, and best weight*reps.
export function bestSetAcrossSets(sets) {
  let maxWeight = 0;
  let best1RM = 0;
  let bestVolume = 0;
  let bestSet = null;

  for (const set of sets) {
    if (!set.completed) continue;
    if (set.weight > maxWeight) maxWeight = set.weight;
    const e1rm = estimateOneRepMax(set.weight, set.reps);
    if (e1rm > best1RM) best1RM = e1rm;
    const vol = set.weight * set.reps;
    if (vol > bestVolume) bestVolume = vol;
    if (!bestSet || vol > bestSet.weight * bestSet.reps) bestSet = set;
  }
  return { maxWeight, best1RM, bestVolume, bestSet };
}
