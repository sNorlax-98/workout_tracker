import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import client from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const WorkoutContext = createContext(null);

// Holds the user's in-progress workout. The source of truth is the backend
// (status: 'active'); this context keeps a live copy so the ActiveWorkout
// screen stays responsive without refetching on every keystroke.
export function WorkoutProvider({ children }) {
  const { user } = useAuth();
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshActive = useCallback(async () => {
    if (!user) {
      setActiveWorkout(null);
      return;
    }
    try {
      const { data } = await client.get('/workouts/active');
      setActiveWorkout(data.workout || null);
    } catch {
      setActiveWorkout(null);
    }
  }, [user]);

  useEffect(() => {
    refreshActive();
  }, [refreshActive]);

  const saveActive = useCallback(
    async (updates) => {
      if (!activeWorkout?._id) return null;
      const { data } = await client.patch(`/workouts/${activeWorkout._id}`, updates);
      setActiveWorkout(data.workout);
      return data.workout;
    },
    [activeWorkout]
  );

  const startWorkout = useCallback(
    async ({ templateId, name, exercises } = {}) => {
      setLoading(true);
      try {
        const { data } = await client.post('/workouts', { templateId, name, exercises });
        setActiveWorkout(data.workout);
        return data.workout;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const completeWorkout = useCallback(async () => {
    if (!activeWorkout?._id) return null;
    const { data } = await client.post(`/workouts/${activeWorkout._id}/complete`);
    setActiveWorkout(null);
    return data.workout;
  }, [activeWorkout]);

  return (
    <WorkoutContext.Provider
      value={{
        activeWorkout,
        setActiveWorkout,
        refreshActive,
        saveActive,
        startWorkout,
        completeWorkout,
        loading,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  return useContext(WorkoutContext);
}
