import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useStore = create((set, get) => ({
  user: { id: 'default_user' }, // Dummy user temporario hasta implementar auth
  exercises: [],
  workouts: [],
  
  // Actions
  fetchExercises: async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('name');
    if (!error && data) set({ exercises: data });
  },

  fetchWorkouts: async () => {
    // Fetch all workouts and their entries for the current user
    const { data, error } = await supabase
      .from('workouts')
      .select(`
        *,
        workout_entries (*, exercises (name, muscle_group))
      `)
      .eq('user_id', get().user.id)
      .order('workout_date', { ascending: false });
    
    if (!error && data) set({ workouts: data });
  },

  saveWorkoutEntry: async (date, name, entries) => {
    let workoutId;
    const { data: existing } = await supabase
      .from('workouts')
      .select('id')
      .eq('user_id', get().user.id)
      .eq('workout_date', date)
      .single();

    if (existing) {
      workoutId = existing.id;
    } else {
      const { data: newWorkout } = await supabase
        .from('workouts')
        .insert([{ user_id: get().user.id, workout_date: date, name }])
        .select()
        .single();
      workoutId = newWorkout.id;
    }

    const formattedEntries = entries.map((entry, index) => ({
      workout_id: workoutId,
      exercise_id: entry.exercise_id,
      set_number: index + 1,
      weight: entry.weight,
      reps: entry.reps,
      rpe: entry.rpe
    }));

    const { error } = await supabase.from('workout_entries').insert(formattedEntries);
    if (error) console.error("Error inserting workout entries:", error);
    await get().fetchWorkouts();
  },

  deleteWorkout: async (workoutId) => {
    // Delete entries first (if no cascade)
    await supabase.from('workout_entries').delete().eq('workout_id', workoutId);
    const { error } = await supabase.from('workouts').delete().eq('id', workoutId);
    if (error) console.error("Error deleting workout:", error);
    await get().fetchWorkouts();
  },

  updateWorkout: async (workoutId, date, name, entries) => {
    // Update the workout header
    await supabase.from('workouts').update({ name, workout_date: date }).eq('id', workoutId);
    
    // Wipe old entries and insert new ones
    await supabase.from('workout_entries').delete().eq('workout_id', workoutId);
    
    const formattedEntries = entries.map((entry, index) => ({
      workout_id: workoutId,
      exercise_id: entry.exercise_id,
      set_number: index + 1,
      weight: entry.weight,
      reps: entry.reps,
      rpe: entry.rpe
    }));

    const { error } = await supabase.from('workout_entries').insert(formattedEntries);
    if (error) console.error("Error updating entries:", error);
    await get().fetchWorkouts();
  },

  deleteExerciseFromWorkout: async (workoutId, exerciseId) => {
    // Delete all sets for that specific exercise in that specific workout
    await supabase.from('workout_entries').delete().eq('workout_id', workoutId).eq('exercise_id', exerciseId);
    
    // Auto-clean: if no entries left, delete the entire workout log
    const { data: remaining } = await supabase.from('workout_entries').select('id').eq('workout_id', workoutId).limit(1);
    if (!remaining || remaining.length === 0) {
      await supabase.from('workouts').delete().eq('id', workoutId);
    }
    await get().fetchWorkouts();
  }
}));

export default useStore;
